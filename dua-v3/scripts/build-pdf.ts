import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const isDraft = process.argv.includes('--draft');
const outFile = path.join(
  DIST_DIR,
  isDraft ? 'book-ages-3-5-draft.pdf' : 'book-ages-3-5.pdf'
);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function startStaticServer(): Promise<{ server: http.Server; url: string }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const fullPath = path.join(DIST_DIR, rel);
      if (!fullPath.startsWith(DIST_DIR) || !fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') throw new Error('Failed to bind port');
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function findChromeExecutable(): string {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chromium/Chrome binary found. Set CHROME_PATH env var.');
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` first.');
  }

  const { server, url } = await startStaticServer();
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
    const externalRequests: string[] = [];
    const failedRequests: string[] = [];

    page.on('request', (req) => {
      const reqUrl = req.url();
      if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:')) {
        externalRequests.push(reqUrl);
      }
    });

    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    const targetUrl = isDraft ? `${url}/?draft=1` : `${url}/`;
    await page.goto(targetUrl, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });

    // 1. Assert local bundled fonts are loaded
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/['"]/g, ''));
    });

    const requiredFamilies = [
      'Al Qalam Quran Majeed 1',
      'Urdu Khat-e-Naqsh Nastalique',
    ];
    for (const fam of requiredFamilies) {
      if (!loadedFonts.includes(fam)) {
        throw new Error(`Required local font failed to load: "${fam}". Loaded: ${loadedFonts.join(', ')}`);
      }
    }

    // 2. Assert zero external network requests & zero 404s
    if (externalRequests.length > 0) {
      throw new Error(`External CDN/network requests detected:\n  - ${externalRequests.join('\n  - ')}`);
    }
    if (failedRequests.length > 0) {
      throw new Error(`Failed local asset requests:\n  - ${failedRequests.join('\n  - ')}`);
    }

    // 3. Assert every A4 .page fits without vertical overflow
    const pageChecks = await page.evaluate(() => {
      const pages = [...document.querySelectorAll<HTMLElement>('.page')];
      return pages.map((el, idx) => ({
        index: idx + 1,
        dataPage: el.dataset.page || String(idx + 1),
        dua: el.dataset.dua || 'matter',
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        overflowPx: Math.round(el.scrollHeight - el.clientHeight),
      }));
    });

    const overflows = pageChecks.filter((p) => p.overflowPx > 2);
    if (overflows.length > 0) {
      const detail = overflows
        .map((o) => `Page ${o.dataPage} (${o.dua}): +${o.overflowPx}px overflow`)
        .join('\n  - ');
      throw new Error(`A4 page overflow detected:\n  - ${detail}`);
    }

    // 4. Export print-ready A4 PDF
    await page.pdf({
      path: outFile,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    const sizeKb = Math.round(fs.statSync(outFile).size / 1024);
    console.log(
      `✅ PDF generated: ${path.relative(ROOT, outFile)} (${pageChecks.length} A4 pages, ${sizeKb} KB, 0 external requests, 0 overflows, fonts: ${[...new Set(loadedFonts)].join(', ')})`
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ PDF build failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
