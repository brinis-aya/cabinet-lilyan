import sys, numpy as np, cv2
src, out_dir = sys.argv[1], sys.argv[2]
img = cv2.imread(src)                       # BGR 1254x1254
H, W = img.shape[:2]
mask = np.full((H, W), cv2.GC_PR_BGD, np.uint8)
# zone probable du personnage
cv2.ellipse(mask, (520, 560), (430, 520), 0, 0, 360, cv2.GC_PR_FGD, -1)
cv2.rectangle(mask, (20, 840), (1254, 1254), cv2.GC_PR_FGD, -1)
# sûr : visage, cheveux, haut bleu
cv2.ellipse(mask, (510, 500), (200, 260), 0, 0, 360, cv2.GC_FGD, -1)
cv2.ellipse(mask, (520, 230), (230, 130), 0, 0, 360, cv2.GC_FGD, -1)
cv2.ellipse(mask, (290, 700), (90, 260), 0, 0, 360, cv2.GC_FGD, -1)
cv2.ellipse(mask, (860, 680), (110, 280), 0, 0, 360, cv2.GC_FGD, -1)
cv2.rectangle(mask, (180, 960), (1150, 1254), cv2.GC_FGD, -1)
# sûr : fond (télé, mur, porte, coins)
cv2.rectangle(mask, (0, 0), (260, 230), cv2.GC_BGD, -1)
cv2.rectangle(mask, (0, 0), (1254, 30), cv2.GC_BGD, -1)
cv2.rectangle(mask, (1080, 0), (1254, 420), cv2.GC_BGD, -1)
cv2.rectangle(mask, (0, 230), (120, 820), cv2.GC_BGD, -1)
cv2.rectangle(mask, (960, 60), (1254, 260), cv2.GC_BGD, -1)
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
# nettoyage : plus grand composant + bouchage des trous + bord doux
n, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]); fg = np.where(lab == big, 255, 0).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
inv = cv2.bitwise_not(fg); n, lab, stats, _ = cv2.connectedComponentsWithStats(inv)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 4000: fg[lab == i] = 255
cv2.imwrite(out_dir + "/mask.png", fg)
preview = img.copy(); preview[fg == 0] = (255, 0, 255)
cv2.imwrite(out_dir + "/preview.jpg", cv2.resize(preview, (627, 627)))
print("fg ratio", round(fg.mean() / 255, 3))
