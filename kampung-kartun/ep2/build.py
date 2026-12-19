"""Bina ep2/scene2.html daripada lukisan dunia & haiwan Episod 1 (../scene.html) + ep2_part.js."""
import pathlib
here = pathlib.Path(__file__).parent
s = (here.parent / 'scene.html').read_text()
a = s.index('<script>') + len('<script>')
b = s.index('// ---------- camera ----------')
html = ('<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>Kampung Kita - Episod 2</title>\n'
        '<style>html,body{margin:0;background:#000}canvas{display:block;width:360px;height:640px}</style></head>\n'
        '<body><canvas id="c" width="1080" height="1920"></canvas>\n<script>\n'
        + s[a:b] + '\n' + (here / 'ep2_part.js').read_text() + '\n</script></body></html>\n')
(here / 'scene2.html').write_text(html)
print('scene2.html siap')
