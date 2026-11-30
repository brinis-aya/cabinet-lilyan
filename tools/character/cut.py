import sys, numpy as np, cv2
d = sys.argv[1]
NECK = {"front": .70, "left": .72, "right": .72}
E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
for n in ["front", "left", "right"]:
    img = cv2.imread(f"{d}/{n}.png"); H, W = img.shape[:2]
    mx = cv2.GaussianBlur(img.max(axis=2).astype(np.float32), (0, 0), 0.7)
    yN = int(H * NECK[n])
    base = (mx > 7).astype(np.uint8) * 255
    base = cv2.morphologyEx(base, cv2.MORPH_OPEN, E(5))
    for y in range(yN, H):                                  # pull : plein ligne par ligne
        xs = np.where(base[y] > 0)[0]
        if len(xs) > 20: base[y, xs[0]:xs[-1] + 1] = 255
    nl, lab, st, _ = cv2.connectedComponentsWithStats(base)
    big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); solid = np.where(lab == big, 255, 0).astype(np.uint8)
    inv = cv2.bitwise_not(cv2.copyMakeBorder(solid, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0))
    cv2.floodFill(inv, np.zeros((H + 4, W + 4), np.uint8), (0, 0), 0)
    solid = cv2.bitwise_or(solid, inv[1:-1, 1:-1])          # tous les trous internes bouchés
    # bande extérieure seulement : la luminosité décide (pas de halo noir, mèches fines gardées)
    core = cv2.erode(solid, E(45)).astype(np.float32) / 255
    soft = np.clip((mx - 8) / 24, 0, 1)
    alpha = np.maximum(core, soft * (solid.astype(np.float32) / 255))
    sw = np.zeros((H, W), np.float32); sw[yN + 10:] = 1      # le pull garde un bord net
    alpha = np.where(sw > 0, np.maximum(alpha, cv2.erode(solid, E(3)).astype(np.float32) / 255), alpha)
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.8)
    cv2.imwrite(f"{d}/{n}_cut.png", np.dstack([img, (alpha * 255).astype(np.uint8)]))
    bg = np.full((H, W, 3), (232, 222, 250), np.float32)
    prev = img.astype(np.float32) * alpha[..., None] + bg * (1 - alpha[..., None])
    cv2.imwrite(f"{d}/{n}_prev.jpg", cv2.resize(prev.astype(np.uint8), (W * 600 // H, 600)))
    print(n, "ok")
