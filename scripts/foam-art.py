"""Renders every still of Foam Rush from the game's own models: faces, toys, places and the arcade card.

Serve the repository (after npm ci), then:  python scripts/foam-art.py [heroes] [toys] [card] [places]
Output: assets/foam/ and assets/arcade/foam-*. Run it again when a model, a pose or a room changes.
The logo and the blaster icon come from scripts/ui-art.py. GAME_URL and CHROMIUM_PATH work as in the browser suites.
"""
import base64, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent/'assets';(ROOT/'foam').mkdir(exist_ok=True)
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1200,'height':800});page.on('pageerror',lambda e:print('page error',e));page.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
 page.goto(BASE+'/scripts/foam-art.html?quality=2');page.wait_for_function('window.ready')
 for part in sys.argv[1:] or ['heroes','toys','card','places']:
  for name,url in page.evaluate('n=>window.stills[n]()',part):
   data=base64.b64decode(url.split(',')[1]);(ROOT/name).write_bytes(data);print(name,len(data))
 b.close()
