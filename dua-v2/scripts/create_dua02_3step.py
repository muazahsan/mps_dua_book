import cv2
import numpy as np
from PIL import Image, ImageDraw

pristine = cv2.imread('/home/muaz/.gemini/antigravity-cli/brain/738f03dd-c40f-48a6-96e6-32cf2c8a40a7/dua_02_scene_v2_1795587553127.jpg')
open_sneeze = cv2.imread('dua-v2/assets/illustrations/dua-02-play-open-sneeze.jpg')
cover_src = cv2.imread('dua-v2/assets/illustrations/dua-02-step1-cover.jpg')

H, W = pristine.shape[:2] # 1264, 848

# To eliminate ANY rectangular boundary or discoloration,
# notice the entire upper background of pristine from x=0..848 and y=0..380 is a smooth 1D vertical gradient!
# At any given y, the color is virtually identical across all x.
# Let's extract the true 1D color curve from pristine using a clean strip (e.g. x=25..65):
clean_strip = np.median(pristine[:, 25:65], axis=1) # shape (H, 3)

clean_base = pristine.copy()

# Overwrite y=0 to y=330 completely across the entire width with the true clean gradient:
for y in range(330):
    clean_base[y, :] = clean_strip[y]

# Smoothly blend from y=330 to y=380 so it transitions seamlessly into the lower hero scene:
for y in range(330, 380):
    alpha = (380 - y) / 50.0
    clean_base[y, :] = np.uint8(clean_strip[y] * alpha + pristine[y, :] * (1.0 - alpha))

# Add soft watercolor noise/smoothing:
clean_base[:380, :] = cv2.GaussianBlur(clean_base[:380, :], (11, 11), 0)

# --- Extract Step 1 (Open Sneeze) ---
diff1 = np.abs(open_sneeze.astype(float) - np.array([218, 243, 253]))
dist1 = np.max(diff1, axis=2)
mask1 = np.uint8(dist1 > 16) * 255
kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
mask1 = cv2.morphologyEx(mask1, cv2.MORPH_CLOSE, kernel)

crop1 = open_sneeze[130:780, 180:880]
m1 = mask1[130:780, 180:880]

fade_h = 100
for fy in range(fade_h):
    f_factor = (fade_h - 1 - fy) / float(fade_h)
    m1[-fy-1, :] = np.uint8(m1[-fy-1, :].astype(float) * (1.0 - f_factor))
m1 = cv2.GaussianBlur(m1, (5, 5), 0)

h1, w1 = crop1.shape[:2]
target_h1 = 285
scale1 = target_h1 / float(h1)
target_w1 = int(w1 * scale1)
crop1_res = cv2.resize(crop1, (target_w1, target_h1), cv2.INTER_AREA)
m1_res = cv2.resize(m1, (target_w1, target_h1), cv2.INTER_AREA)

# Paste Step 1 at top-right:
x1, y1 = 540, 65
for r in range(target_h1):
    for c in range(target_w1):
        if y1+r < H and x1+c < W:
            alpha = m1_res[r, c] / 255.0
            if alpha > 0:
                clean_base[y1+r, x1+c] = np.uint8(crop1_res[r, c] * alpha + clean_base[y1+r, x1+c] * (1 - alpha))

# --- Extract Step 2 (Covering Face) from cover_src ---
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)
gc_mask = np.zeros(cover_src.shape[:2], np.uint8)
rect = (310, 130, 390, 750)
cv2.grabCut(cover_src, gc_mask, rect, bgdModel, fgdModel, 4, cv2.GC_INIT_WITH_RECT)
mask2 = np.where((gc_mask==2)|(gc_mask==0), 0, 255).astype('uint8')

crop2 = cover_src[130:780, 310:700]
m2 = mask2[130:780, 310:700]
for fy in range(fade_h):
    f_factor = (fade_h - 1 - fy) / float(fade_h)
    m2[-fy-1, :] = np.uint8(m2[-fy-1, :].astype(float) * (1.0 - f_factor))
m2 = cv2.GaussianBlur(m2, (5, 5), 0)

h2, w2 = crop2.shape[:2]
target_h2 = 285
scale2 = target_h2 / float(h2)
target_w2 = int(w2 * scale2)
crop2_res = cv2.resize(crop2, (target_w2, target_h2), cv2.INTER_AREA)
m2_res = cv2.resize(m2, (target_w2, target_h2), cv2.INTER_AREA)

# Paste Step 2 at top-left:
x2, y2 = 105, 80
for r in range(target_h2):
    for c in range(target_w2):
        if y2+r < H and x2+c < W:
            alpha = m2_res[r, c] / 255.0
            if alpha > 0:
                clean_base[y2+r, x2+c] = np.uint8(crop2_res[r, c] * alpha + clean_base[y2+r, x2+c] * (1 - alpha))

# Draw crisp, clean arrows:
pil_img = Image.fromarray(cv2.cvtColor(clean_base, cv2.COLOR_BGR2RGB))
draw = ImageDraw.Draw(pil_img)

def draw_dots(pts_list, dot_r=4, spacing=16):
    pts = np.array(pts_list, dtype=float)
    dists = np.sqrt(np.sum(np.diff(pts, axis=0)**2, axis=1))
    total_len = np.sum(dists)
    num_dots = int(total_len // spacing)
    accum_dists = np.insert(np.cumsum(dists), 0, 0)
    for i in range(num_dots + 1):
        curr_d = (i / float(num_dots)) * total_len
        idx = np.searchsorted(accum_dists, curr_d) - 1
        idx = max(0, min(len(dists)-1, idx))
        seg_ratio = (curr_d - accum_dists[idx]) / max(1e-5, dists[idx])
        pt = pts[idx] + seg_ratio * (pts[idx+1] - pts[idx])
        draw.ellipse([pt[0]-dot_r-1, pt[1]-dot_r-1, pt[0]+dot_r+1, pt[1]+dot_r+1], fill=(255, 255, 255, 140))
        draw.ellipse([pt[0]-dot_r, pt[1]-dot_r, pt[0]+dot_r, pt[1]+dot_r], fill=(255, 255, 255, 250))

# Dotted arrow 1 (Step 1 -> Step 2):
curve1 = [[540, 160], [475, 155], [410, 160], [350, 170]]
draw_dots(curve1)
draw.polygon([(342, 170), (362, 158), (360, 182)], fill=(255, 255, 255))

# Connect Step 2 (around x=235, y=360) directly and smoothly to pristine arrow at (x=530, y=380):
curve_conn = [[235, 360], [290, 385], [360, 395], [440, 390], [530, 380]]
draw_dots(curve_conn)

pil_img.save('dua-v2/assets/illustrations/dua-02-scene.jpg', quality=95)
print("Flawless full-width gradient composite complete!")
