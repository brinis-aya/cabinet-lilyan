import sys, numpy as np, cv2
src, d = sys.argv[1], sys.argv[2]
img = cv2.imread(src); H, W = img.shape[:2]
fg = cv2.imread(d + "/mask.png", 0)
Z = lambda: np.zeros((H, W), np.uint8)

def ell(m, c, ax, ang=0, v=255): cv2.ellipse(m, c, ax, ang, 0, 360, v, -1); return m

# --- zones mesurées sur l'illustration ---
EYE = {"L": dict(c=(405, 427), ax=(44, 19), ang=-4, iris=(406, 429), r=25),
       "R": dict(c=(596, 386), ax=(50, 20), ang=-13, iris=(600, 387), r=25)}
brow = Z(); cv2.fillPoly(brow, [np.array([(316, 394), (330, 377), (365, 363), (415, 362), (452, 373), (455, 390), (415, 381), (365, 383), (330, 396)])], 255)
cv2.fillPoly(brow, [np.array([(498, 357), (509, 337), (555, 320), (600, 315), (652, 326), (658, 342), (600, 333), (555, 339), (512, 357)])], 255)
browL = brow.copy(); browL[:, 500:] = 0; browR = brow.copy(); browR[:, :500] = 0
mouth = ell(Z(), (532, 607), (90, 34), -8)
sockets = Z()
for e in EYE.values(): ell(sockets, e["c"], e["ax"], e["ang"])
iris = Z()
for e in EYE.values(): cv2.circle(iris, e["iris"], e["r"], 255, -1)
iris = cv2.bitwise_and(iris, sockets)

# --- base « propre » : sourcils, bouche et iris effacés (inpainting) ---
grow = lambda m, k: cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
clean = cv2.inpaint(img, grow(brow, 11), 9, cv2.INPAINT_TELEA)
clean = cv2.inpaint(clean, grow(mouth, 9), 9, cv2.INPAINT_TELEA)
# fond de l'œil : blanc légèrement rosé dégradé, sans iris
for e in EYE.values():
    m = ell(Z(), e["c"], (e["ax"][0] - 10, e["ax"][1] - 8), e["ang"])
    clean[m > 0] = (232, 236, 246)
    clean = cv2.inpaint(clean, cv2.bitwise_and(grow(ell(Z(), e["c"], e["ax"], e["ang"]), 3), cv2.bitwise_not(grow(m, 1))), 3, cv2.INPAINT_TELEA)

# --- masques des calques ---
lockL = Z(); cv2.fillPoly(lockL, [np.array([(120, 470), (300, 430), (360, 600), (380, 800), (420, 990), (330, 1080), (150, 1000), (90, 760)])], 255)
lockR = Z(); cv2.fillPoly(lockR, [np.array([(720, 420), (930, 380), (1080, 600), (1120, 900), (1090, 1100), (930, 1120), (790, 900), (760, 640)])], 255)
face = ell(Z(), (510, 500), (215, 285))
lockL = cv2.bitwise_and(cv2.bitwise_and(lockL, fg), cv2.bitwise_not(face))
lockR = cv2.bitwise_and(cv2.bitwise_and(lockR, fg), cv2.bitwise_not(face))
neckLine = Z(); neckLine[:880, :] = 255
head = cv2.bitwise_and(cv2.bitwise_and(fg, neckLine), cv2.bitwise_not(cv2.bitwise_or(lockL, lockR)))
body = fg.copy(); body[:780, :] = 0
body = cv2.bitwise_or(body, cv2.bitwise_and(fg, cv2.bitwise_or(lockL, lockR)))   # sous les mèches : cheveux aussi

def save(name, base, m, feather=2):
    m = cv2.GaussianBlur(m, (0, 0), feather) if feather else m
    rgba = cv2.cvtColor(base, cv2.COLOR_BGR2BGRA); rgba[:, :, 3] = m
    cv2.imwrite(f"{d}/part_{name}.png", rgba)

save("body", img, body)
save("head", clean, head)
save("lockL", img, lockL)
save("lockR", img, lockR)
save("browL", img, cv2.bitwise_and(browL, fg), 1.5)
save("browR", img, cv2.bitwise_and(browR, fg), 1.5)
save("mouth", img, mouth, 3)
save("iris", img, iris, 1)
prev = np.full_like(img, 255); prev[head > 0] = clean[head > 0]
cv2.imwrite(d + "/clean_head_preview.jpg", cv2.resize(prev[150:750, 250:800], (550, 600)))
print("ok")
