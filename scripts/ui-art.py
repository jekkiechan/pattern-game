"""Renders the interface's 3D artwork in code: game logos and chunky icons. Output: assets/ui/.

Serve the repository (after npm ci), then:  python scripts/ui-art.py [logos] [icons] [one name ...]
Needs the tests' Playwright plus fonttools, brotli, skia-pathops and Pillow. GAME_URL and CHROMIUM_PATH
work as in the browser suites. The Pattern Arcade logo wears scripts/art/clash.webp: run
scripts/arcade-art.py icons first if that changes. Letter shapes come from the self-hosted Pattern Display.
"""
import base64, io, json, os, sys
import pathops # overlapping strokes would show as a seam inside a letter
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent;OUT=ROOT/'assets'/'ui';OUT.mkdir(exist_ok=True)
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
def letters(text):
 font=TTFont(ROOT/'assets/fonts/pattern-display.woff2');glyphs,cmap=font.getGlyphSet(),font.getBestCmap();out=[]
 for ch in text:
  name=cmap[ord(ch)];pen=SVGPathPen(glyphs);outline=pathops.Path();glyphs[name].draw(outline.getPen(glyphSet=glyphs));outline.simplify();outline.draw(pen);out.append([pen.getCommands(),glyphs[name].width])
 return out
want=sys.argv[1:] or ['logos','icons'];only=[w for w in want if w not in ('logos','icons')] # or name single pictures: foamrush blaster
LOGOS={'beybattle':[['BEY','ice'],['BATTLE','gold']],'skybound':[['SKY','ice'],['BOUND','mint']],'windroad':[['WIND','mint'],['ROAD','gold']],'foamrush':[['FOAM','ice'],['RUSH','coral']],'arcade':[['PATTERN','gold'],['ARCADE','ice']]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page();page.on('pageerror',lambda e:print('page error',e));page.on('console',lambda m:print(m.text) if m.type=='error' else None)
 page.goto(BASE+'/scripts/ui-art.html');page.wait_for_function('window.uiReady')
 def save(name,url,q=86):
  im=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1])));im=im.crop(im.split()[3].point(lambda a:255 if a>6 else 0).getbbox()) if name.startswith('logo') else im
  im.save(OUT/f'{name}.webp',quality=q,alpha_quality=90,method=6);print(name,im.size,(OUT/f'{name}.webp').stat().st_size)
 if 'logos' in want or set(only)&set(LOGOS):
  for name,parts in LOGOS.items():
   if 'logos' in want or name in only:save('logo-'+name,page.evaluate('a=>renderLogo(...a)',[[[letters(t),tone] for t,tone in parts],name]))
 if 'icons' in want or only:
  for name in page.evaluate('iconNames'):
   if 'icons' in want or name in only:save(name,page.evaluate('n=>renderIcon(n)',name))
 b.close()
