# Personnage vectoriel du Dr Hidour

Génère `img/dr-hidour-rig.svg` (personnage en formes vectorielles, découpé en pièces animables)
à partir de l'illustration `img/dr-hidour.webp`.

    python -m venv venv && venv/Scripts/pip install vtracer opencv-python-headless numpy pillow
    venv/Scripts/python cutout.py   ../../img/dr-hidour.webp  work      # détourage (GrabCut)
    venv/Scripts/python parts.py    ../../img/dr-hidour.webp  work      # pièces + effacement sourcils/bouche/iris
    venv/Scripts/python trace.py    work                                # vectorisation de chaque pièce
    venv/Scripts/python assemble.py work ../../img/dr-hidour-rig.svg    # assemblage

Les zones (yeux, sourcils, bouche, mèches) sont mesurées en pixels sur l'illustration 1254×1254 :
si l'illustration change, il faut les re-mesurer dans `parts.py`.
L'animation est dans `js/character.js`.
