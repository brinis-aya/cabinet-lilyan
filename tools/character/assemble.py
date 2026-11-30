import sys
d, out = sys.argv[1], sys.argv[2]
F = lambda n: open(f"{d}/vec_{n}.svgfrag", encoding="utf8").read()
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1254 1254">
<defs>
  <clipPath id="r-sockets">
    <ellipse cx="405" cy="427" rx="41" ry="17" transform="rotate(-4 405 427)"/>
    <ellipse cx="596" cy="386" rx="47" ry="18" transform="rotate(-13 596 386)"/>
  </clipPath>
</defs>
<g id="r-body">{F("body")}</g>
<g id="r-head">
  {F("head")}
  <g id="r-irisClip" clip-path="url(#r-sockets)"><g id="r-iris">{F("iris")}</g></g>
  <g id="r-browL">{F("browL")}</g>
  <g id="r-browR">{F("browR")}</g>
  <g id="r-mouth">{F("mouth")}</g>
</g>
<g id="r-lockL">{F("lockL")}</g>
<g id="r-lockR">{F("lockR")}</g>
</svg>'''
open(out, "w", encoding="utf8").write(svg)
print(len(svg) // 1024, "KB")
