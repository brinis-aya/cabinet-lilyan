import sys, numpy as np, cv2
from PIL import Image
d, out = sys.argv[1], sys.argv[2]
MID = {"front":(642, 344), "left":(408, 302), "right":(475, 310)}   # milieu des yeux
MOUTH = {"front":(665, 515), "left":(420, 450), "right":(480, 448)}
dist = lambda n: np.hypot(MOUTH[n][0] - MID[n][0], MOUTH[n][1] - MID[n][1])
side_scale = dist("front") / ((dist("left") + dist("right")) / 2)      # même échelle pour les deux poses
RIGHT_S = float(sys.argv[3]) if len(sys.argv) > 3 else side_scale
X0, Y0, CW, CH, SC = 140, 0, 1100, 1086, 0.72                           # cadre commun (coords de la pose de face)
for n in ["front", "left", "right"]:
    im = cv2.imread(f"{d}/{n}_cut.png", cv2.IMREAD_UNCHANGED)
    s = {"front": 1.0, "left": side_scale, "right": RIGHT_S}[n]
    mx, my = MID[n]; fx, fy = MID["front"]
    if n == "right": fx += float(sys.argv[4]) if len(sys.argv) > 4 else 0
    M = np.float32([[s * SC, 0, (fx - s * mx - X0) * SC], [0, s * SC, (fy - s * my - Y0) * SC]])
    W, H = int(CW * SC), int(CH * SC)
    warped = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA if s * SC < 1 else cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    rgba = cv2.cvtColor(warped, cv2.COLOR_BGRA2RGBA)
    Image.fromarray(rgba).save(f"{out}/{n}.webp", "WEBP", quality=88, method=6)
    print(n, "scale", round(s, 3), "->", W, "x", H)
# repères pour l'animation (dans le cadre exporté)
for n in ["front"]:
    e = lambda p: (round((p[0] - X0) * SC, 1), round((p[1] - Y0) * SC, 1))
    print("front eyes", e((560, 360)), e((725, 330)), "mouth", e((665, 515)))
