"""A new version must reach a player by itself, and never in the middle of a game.
Serves two copies of the site itself, so it needs no other server. Name parts to run only those."""
import functools,http.server,os,re,shutil,sys,tempfile,threading
from pathlib import Path
from playwright.sync_api import Error,sync_playwright

ROOT=Path(__file__).parent.parent
class Site(http.server.SimpleHTTPRequestHandler):
 release='old';broken={};asked=[]   # broken: how many more times a file of the second release answers with an error
 def log_message(self,*args):pass
 def send_head(self):
  # Python would call a file unchanged when both releases were written in the same second.
  del self.headers['If-Modified-Since'];name=self.path.split('?')[0].lstrip('/')
  if Site.release=='new':
   Site.asked.append(name)
   if Site.broken.get(name):Site.broken[name]-=1;self.send_error(503);return None
  return super().send_head()
 def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
 def translate_path(self,path):
  # The second release differs in its pages and its worker; every other file is shared.
  name=path.split('?')[0].lstrip('/');changed=Path(self.directory)/name
  return str(changed) if Site.release=='new' and changed.is_file() else str(ROOT/name)

def second_release(folder):
 for page in ['index.html','beybattle.html','foam-rush.html','beyblade-climber.html','how-to-play.html']:
  (folder/page).write_text((ROOT/page).read_text().replace('<html ','<html data-release="new" ',1))
 (folder/'sw.js').write_text(re.sub("VERSION='[^']+'","VERSION='second'",(ROOT/'sw.js').read_text(),count=1))

release="document.documentElement.dataset.release||'old'"
fresh="document.documentElement.dataset.release==='new'"
def until(page,promise):
 # wait_for_function does not wait for a promise, and a reload may interrupt an evaluate.
 for _ in range(200):
  try:
   if page.evaluate(promise):return
  except Error:pass
  page.wait_for_timeout(300)
 raise AssertionError(promise)
def ready(page):until(page,"caches.keys().then(k=>!!navigator.serviceWorker.controller&&k.length===1)")
def publish(page):Site.release='new';page.evaluate("navigator.serviceWorker.getRegistration().then(r=>{r.update();})")
def arrived(page):until(page,"caches.keys().then(k=>k.length===1&&k[0]==='pattern-second')")

def visit(browser,base,path,start=None):
 Site.release='old';context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');context.set_default_timeout(90000)
 context.add_init_script("localStorage.beybattleLeague??=JSON.stringify({sound:false,intro:false,trained:true})")   # past the first-visit question
 page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.loads=0
 def count(_):page.loads+=1
 page.on('load',count);page.goto(base+path+'?offline');ready(page)
 if start:start(page)
 page.wait_for_timeout(2500);assert page.loads==1,(path,'the first copy is not an update',page.loads)
 publish(page);arrived(page)
 return context,page,errors

def renewed(page):
 try:page.wait_for_function(fresh)
 except Exception:print('No update:',page.loads,page.evaluate("[document.hidden,scrollY,!!document.getElementById('new-version'),!!document.querySelector('dialog[open]'),document.readyState]"),flush=True);raise

def patchy(browser,base):
 """A weak signal: a download that fails is tried again, and a try that fails altogether goes on later where it stopped."""
 Site.broken={'how-to-play.html':2};Site.asked=[];context,page,errors=visit(browser,base,'index.html');renewed(page)
 got=[name for name in Site.asked if name!='sw.js'];assert Site.asked.count('how-to-play.html')>=3,got
 # Only what changed is downloaded again: the five pages, and what the page itself asks for after its reload.
 assert not [name for name in got if name.startswith('assets/') and name.rsplit('.')[-1] in ('mp4','webp','woff2','png')],got
 assert not errors,errors;context.close();print('Two failed downloads, and the update still came; unchanged files were not downloaded again',flush=True)
 Site.release='old';Site.broken={'how-to-play.html':5};Site.asked=[];context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');context.set_default_timeout(90000)
 context.add_init_script("{const real=setTimeout;window.setTimeout=(f,ms,...a)=>real(f,ms===30e3?500:ms,...a);}")   # the wait before the page asks again
 page=context.new_page();page.goto(base+'index.html?offline');ready(page);page.wait_for_timeout(2500);publish(page)
 renewed(page);assert Site.asked.count('sw.js')>=2 and Site.asked.count('beybattle.html')==1,('it started again from nothing',Site.asked)
 context.close();Site.broken={};print('A broken update went on by itself where it stopped',flush=True)

def battle(browser,base):
 def start(page):page.wait_for_function('window.__bey');page.evaluate("__bey.setup('duel')");page.click('#start-match');page.wait_for_function("__bey.screen==='battle'")
 context,page,errors=visit(browser,base,'beybattle.html',start)
 page.wait_for_timeout(3000);assert page.evaluate(release)=='old' and page.loads==1,'reloaded in the middle of a battle'
 page.evaluate("document.getElementById('pause-button').click()");page.wait_for_selector('#pause-dialog[open]');page.wait_for_timeout(2500);assert page.loads==1,'reloaded behind the pause slab'
 page.evaluate("document.getElementById('quit-match').click()");renewed(page)
 page.wait_for_function("window.__bey&&__bey.screen==='home'");page.wait_for_timeout(2500)
 assert page.loads==2,('one reload, not a loop',page.loads);assert not errors,errors;context.close();print('Battle left alone, home updated',flush=True)

def menus(browser,base):
 context,page,errors=visit(browser,base,'index.html');renewed(page);page.wait_for_timeout(2500);assert page.loads==2,page.loads
 # Every other page is the new one too, and works with the line cut.
 context.set_offline(True)
 for path in ['how-to-play.html','beybattle.html']:page.goto(base+path+'?offline');assert page.evaluate(release)=='new',path
 page.wait_for_function('window.__bey');assert not errors,errors;context.close();print('Arcade updated by itself, then played offline',flush=True)

def reading(browser,base):
 def start(page):page.evaluate('scrollTo(0,900)');page.wait_for_timeout(200)
 context,page,errors=visit(browser,base,'how-to-play.html',start);page.wait_for_timeout(3000);assert page.loads==1,'reloaded under a reader'
 page.evaluate('scrollTo(0,0)');renewed(page);assert not errors,errors;context.close();print('A reader is not interrupted',flush=True)

def climb(browser,base):
 def start(page):page.wait_for_function('window.patternClimberReady');page.click('#continue-button');page.wait_for_function("state==='playing'")
 context,page,errors=visit(browser,base,'beyblade-climber.html',start);page.wait_for_timeout(3000);assert page.loads==1,'reloaded in the middle of a climb'
 page.evaluate("paused=false;showHome('climb')");renewed(page);assert not errors,errors;context.close();print('Climb left alone, home updated',flush=True)

def blast(browser,base):
 def start(page):page.wait_for_selector('#play-button:not([disabled])');page.click('#play-button');page.wait_for_function("window.foamRush?.game?.mode==='mission'")
 context,page,errors=visit(browser,base,'foam-rush.html',start);page.wait_for_timeout(3000);assert page.loads==1,'reloaded in the middle of a mission'
 page.click('#pause-button');page.click('#leave-button');page.click('.dock-tab[data-tab=play]');renewed(page);assert not errors,errors;context.close();print('Foam Rush left alone, home updated',flush=True)

def friends(browser,base):
 # Two players need one version at once: the page can ask, and get the new one without waiting for the whole offline copy.
 Site.release='old';context=browser.new_context(viewport={'width':390,'height':844});page=context.new_page();page.goto(base+'beybattle.html?offline');ready(page)
 assert page.evaluate('patternOutdated()')==False;Site.release='new';assert page.evaluate('patternOutdated()')==True and page.evaluate(release)=='old'
 with page.expect_navigation():page.evaluate("patternRenew().then(()=>{location.reload()})")
 page.wait_for_function(fresh);arrived(page);assert page.evaluate('patternOutdated()')==False;context.close();print('A player about to meet a friend gets the new version at once',flush=True)

with tempfile.TemporaryDirectory() as folder,sync_playwright() as p:
 second_release(Path(folder));server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Site,directory=folder))
 threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for part in [menus,patchy,reading,climb,blast,battle,friends]:
  if len(sys.argv)<2 or part.__name__ in sys.argv[1:]:part(browser,base)
 browser.close()
print('Update checks passed: new versions arrive at rest, never during play.')
