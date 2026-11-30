import sys, os, re, vtracer, numpy as np, cv2
from PIL import Image, ImageFilter
d = sys.argv[1]
CFG = {  # nom : (échelle, nb de couleurs)
  "body":(.38, 14), "head":(.62, 40), "lockL":(.45, 20), "lockR":(.45, 20),
  "browL":(1, 14), "browR":(1, 14), "mouth":(1, 22), "iris":(1, 18)}
rnd = lambda p: re.sub(r"(\d+\.\d+)", lambda n: str(round(float(n.group(1)))), p)
total = 0
for name, (sc, ncol) in CFG.items():
    im = Image.open(f"{d}/part_{name}.png").convert("RGBA")
    a = im.split()[3].point(lambda v: 255 if v > 110 else 0)
    bbox = a.getbbox()
    rgb = im.convert("RGB").crop(bbox); a = a.crop(bbox)
    w, h = rgb.size; sw, sh = max(8, int(w * sc)), max(8, int(h * sc))
    rgb = np.array(rgb.resize((sw, sh), Image.LANCZOS))[:, :, ::-1].copy()
    al = np.array(a.resize((sw, sh), Image.BILINEAR)); al = np.where(al > 127, 255, 0).astype(np.uint8)
    # « bavure » des couleurs de la pièce autour d'elle (pas de halo au bord)
    hole = cv2.bitwise_not(al)
    ring = cv2.bitwise_and(cv2.dilate(al, np.ones((9, 9), np.uint8)), hole)
    rgb = cv2.inpaint(rgb, ring, 4, cv2.INPAINT_TELEA)
    rest = cv2.bitwise_and(hole, cv2.bitwise_not(ring))
    rgb[rest > 0] = cv2.dilate(rgb, np.ones((31, 31), np.uint8))[rest > 0]
    pil = Image.fromarray(rgb[:, :, ::-1]).filter(ImageFilter.SMOOTH_MORE)
    q = pil.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    q.save(f"{d}/k_{name}.png")
    vtracer.convert_image_to_svg_py(f"{d}/k_{name}.png", f"{d}/raw_{name}.svg")
    keep = [rnd(p) for p in re.findall(r"<path[^>]*/>", open(f"{d}/raw_{name}.svg", encoding="utf8").read())]
    # contour exact (vectoriel) depuis le masque
    cs, hier = cv2.findContours(al, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    dd = ""
    for c in cs:
        if cv2.contourArea(c) < 6: continue
        c = cv2.approxPolyDP(c, 0.9, True).reshape(-1, 2)
        dd += "M" + " L".join(f"{x} {y}" for x, y in c) + "Z"
    k = 1 / sc; cid = f"clip-{name}"
    frag = (f'<g transform="translate({bbox[0]} {bbox[1]}) scale({k:.5f})">'
            f'<clipPath id="{cid}"><path clip-rule="evenodd" d="{dd}"/></clipPath>'
            f'<g clip-path="url(#{cid})">' + "".join(keep) + "</g></g>")
    open(f"{d}/vec_{name}.svgfrag", "w", encoding="utf8").write(frag)
    total += len(frag); print(f"{name}: {len(keep)} paths, {len(frag)//1024} KB")
print("TOTAL", total // 1024, "KB")
