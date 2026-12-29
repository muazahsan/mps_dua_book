import cv2
import numpy as np
from PIL import Image

# 1. Load images
base = Image.open('dua-v2/assets/illustrations/dua-02-scene.jpg').convert('RGBA')
open_sneeze = Image.open('dua-v2/assets/illustrations/dua-02-play-open-sneeze.jpg').convert('RGBA')

W, H = base.size # 848, 1264

# In dua-02-scene.jpg, notice the boy in top-right is covering his face.
# Wait! In dua-03-scene.jpg:
# Step 1 is top-right (around x=550..780, y=70..300)
# Step 2 is top-left (around x=100..340, y=100..360)
# Arrow goes from Step 1 (top right) -> Step 2 (top left)
# Then Step 2 curves down to hero!
# In dua-02-scene.jpg right now:
# There is a boy covering face in top-right (x ~ 580..760, y ~ 70..370).
# And the arrow curves from him towards left, then loops down!
# If we place:
# 1. Open sneeze boy at TOP RIGHT!
# 2. Covering face boy at TOP LEFT!
# 3. Arrow from top-right to top-left, then down to hero!
# That matches Dua 3, 4, 6, 7 perfectly!

# Let's crop the covering face boy from dua-02-scene.jpg or dua-02-step1-cover.jpg:
# In dua-02-scene.jpg, the boy covering face is at:
# bbox roughly: x in [560, 780], y in [60, 380]
print("Base size:", W, H)
