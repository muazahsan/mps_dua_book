import json
import mimetypes
import os
import sys
import urllib.request
import uuid

HOST = "https://trellis-community-trellis.hf.space"
IMG_PATH = "/home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v3/blender/hero-wave-sq.png"
OUT_PATH = "/home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v3/blender/dua-boy-trellis.glb"


def detect_prefix() -> str:
    for p in ("/gradio_api", ""):
        try:
            urllib.request.urlopen(f"{HOST}{p}/info", timeout=10).read()
            print("Detected API prefix:", repr(p), flush=True)
            return p
        except Exception:
            pass
    return ""


def upload_file(prefix: str, filepath: str) -> str:
    boundary = uuid.uuid4().hex
    filename = os.path.basename(filepath)
    mime = mimetypes.guess_type(filepath)[0] or "application/octet-stream"
    with open(filepath, "rb") as f:
        data = f.read()

    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="files"; filename="{filename}"\r\n'
        f"Content-Type: {mime}\r\n\r\n"
    ).encode() + data + f"\r\n--{boundary}--\r\n".encode()

    req = urllib.request.Request(
        f"{HOST}{prefix}/upload",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        res = json.loads(resp.read().decode())
    print("Uploaded:", res, flush=True)
    return res[0]


def run_fn(prefix: str, fn_index: int, data: list, session_hash: str):
    payload = {"data": data, "fn_index": fn_index, "session_hash": session_hash}
    req = urllib.request.Request(
        f"{HOST}{prefix}/queue/join",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        res = json.loads(resp.read().decode())
    print(f"fn {fn_index} joined:", res, flush=True)

    sse_url = f"{HOST}{prefix}/queue/data?session_hash={session_hash}"
    req2 = urllib.request.Request(sse_url)
    with urllib.request.urlopen(req2, timeout=600) as resp:
        for raw_line in resp:
            line = raw_line.decode("utf-8", errors="replace").strip()
            if not line.startswith("data:"):
                continue
            msg = json.loads(line[len("data:"):].strip())
            mtype = msg.get("msg")
            if mtype in ("estimation", "process_starts", "progress"):
                print(f"fn {fn_index} {mtype}:", msg.get("rank"), msg.get("eta"), flush=True)
            elif mtype == "process_completed":
                if not msg.get("success", True) or msg.get("output", {}).get("error"):
                    print(f"fn {fn_index} FAILED:", json.dumps(msg, indent=2), file=sys.stderr, flush=True)
                    sys.exit(1)
                return msg["output"]["data"]
            elif mtype == "close_stream":
                break
    raise RuntimeError(f"fn {fn_index} stream ended without process_completed")


def main():
    prefix = detect_prefix()
    sh = uuid.uuid4().hex[:11]

    # fn 4 = start_session
    try:
        run_fn(prefix, 4, [], sh)
    except Exception as e:
        print("start_session note:", e, flush=True)

    uploaded = upload_file(prefix, IMG_PATH)
    file_data = {
        "path": uploaded,
        "url": f"{HOST}{prefix}/file={uploaded}",
        "orig_name": os.path.basename(IMG_PATH),
        "mime_type": "image/png",
        "meta": {"_type": "gradio.FileData"},
    }

    # fn 8 = preprocess_image
    prep_out = run_fn(prefix, 8, [file_data], sh)
    prep_img = prep_out[0]
    print("Preprocessed image:", prep_img, flush=True)

    # fn 11 = generate_and_extract_glb
    glb_out = run_fn(
        prefix,
        11,
        [
            prep_img,     # Image Prompt
            [],           # Gallery (multi-image)
            False,        # State (is_multiimage)
            42,           # Seed
            7.5,          # SS Guidance Strength
            12,           # SS Sampling Steps
            3.0,          # SLAT Guidance Strength
            12,           # SLAT Sampling Steps
            "stochastic", # Multi-image Algorithm
            0.95,         # Simplify
            1024,         # Texture Size
        ],
        sh,
    )
    print("GLB output:", json.dumps(glb_out, indent=2), flush=True)

    glb_url = None
    for item in glb_out:
        if isinstance(item, dict):
            u = item.get("url")
            p = item.get("path")
            if u and ".glb" in u:
                glb_url = u
                break
            elif p and ".glb" in p:
                glb_url = f"{HOST}{prefix}/file={p}"
                break
        elif isinstance(item, str) and ".glb" in item:
            glb_url = item if item.startswith("http") else f"{HOST}{prefix}/file={item}"
            break

    if not glb_url:
        print("No GLB URL found in output!", file=sys.stderr)
        sys.exit(1)

    print(f"Downloading {glb_url} -> {OUT_PATH}", flush=True)
    urllib.request.urlretrieve(glb_url, OUT_PATH)
    print(f"SUCCESS! Saved {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes)", flush=True)


if __name__ == "__main__":
    main()
