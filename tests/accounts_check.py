"""Real browser → Better Auth → Postgres checks. Run tests/account-server.mjs first."""
import os, shutil, time
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-accounts-qa'));OUT.mkdir(parents=True,exist_ok=True)
PASSWORD='spinning-tops-123'
SUFFIX=str(time.time_ns())[-9:]
NEPHEW='kid_'+SUFFIX
UNCLE='adult_'+SUFFIX
def ready(page):page.wait_for_function('window.patternAccounts && (window.__bey || window.patternClimberReady || window.patternArcadeReady || window.foamRush?.view)')
def open_account(page):page.click('#trainer-button')
def close_account(page):page.click('#trainer-dialog .dialog-close')
def create(page,username,name):
 if page.locator('#create-trainer').is_visible():page.click('#create-trainer')
 else:open_account(page);page.click('[data-form=create]')
 for field,value in [('username',username),('password',PASSWORD)]:page.fill(f'#account-form [name={field}]',value)
 assert page.locator('#account-form input[name]').count()==2
 page.locator('#show-password').check();assert page.locator('[name=password]').get_attribute('type')=='text'
 page.locator('#show-password').uncheck()
 page.click('#account-form button');page.wait_for_selector('.recovery-code')
 with page.expect_download() as saved:page.click('#download-recovery')
 assert saved.value.suggested_filename=='pattern-recovery-code.txt'
 code=page.locator('.recovery-code').inner_text();assert len(code)==44
 page.click('#code-done');ready(page);return code
def signout(page):
 open_account(page);page.click('#account-signout');page.wait_for_function('window.patternAccounts && !window.patternAccounts.user && document.querySelector("#trainer-button").textContent==="Sign in"')
def login(page,username,password=PASSWORD):
 open_account(page);page.fill('[name=username]',username);page.fill('[name=password]',password);page.click('#account-form button');ready(page)
 # Signing in reloads the page: the check above can still see the old one, and the
 # name appears before the game has started.
 page.wait_for_function('document.querySelector("#trainer-button").textContent!=="Sign in"');ready(page)
def league_win(page):
 page.click('#play-league');page.click('[data-tier="0"]');page.click('#start-match');page.click('#first-skip')   # first battle: lessons offered
 for round in range(2):
  page.evaluate("()=>{const b=document.getElementById('skip-intro');if(b?.offsetParent)b.click();}")
  page.click('#auto-launch');page.evaluate('const m=__bey.match;m.blades[1].spin=0;m.step()');page.wait_for_function('__bey.screen==="result"')
  if round==0:page.click('#result-next')
 if page.locator('#unlock-dialog').is_visible():page.click('#unlock-done')   # a first win brings a blade
 page.click('.result-links .back-home');page.wait_for_function('__bey.screen==="home"')
def synced(page):page.wait_for_function('document.querySelector("#trainer-status").textContent.includes("Progress saved to your trainer")')
def delay_bootstrap(route):time.sleep(.7);route.continue_()
PREVIEW_OBSERVER='''Object.defineProperty(window,'patternArcadePreviewReady',{set(value){if(value){window.__previewAt=performance.now();window.__preview={heading:document.querySelector('#welcome-heading').textContent,signInDisabled:document.querySelector('#sign-in-trainer').disabled,trainerButtonDisabled:document.querySelector('#trainer-button').disabled};}}});'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-webgl'])
 context=browser.new_context(viewport={'width':1280,'height':900});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script(PREVIEW_OBSERVER)
 account_requests=[];page.on('request',lambda request:account_requests.append((request.method,request.url)) if '/api/' in request.url else None)
 page.route('**/api/trainer/bootstrap',delay_bootstrap)
 page.goto(BASE+'/');ready(page)
 page.unroute('**/api/trainer/bootstrap',delay_bootstrap)
 assert account_requests==[('GET',BASE+'/api/trainer/bootstrap')],account_requests
 preview=page.evaluate('''() => ({...window.__preview,previewAt:window.__previewAt,bootstrapEnd:performance.getEntriesByType('resource').find(e=>e.name.includes('/api/trainer/bootstrap')).responseEnd})''')
 assert not preview['signInDisabled'] and not preview['trainerButtonDisabled'],preview
 assert preview['previewAt']<preview['bootstrapEnd'],preview
 assert page.locator('#create-trainer').is_visible() and page.locator('#sign-in-trainer').is_visible()
 page.click('#play-guest');assert page.locator('#games-heading').evaluate('(el)=>el===document.activeElement')
 page.evaluate('localStorage.setItem("beybattleSave",JSON.stringify({wins:2}));localStorage.setItem("climberSkybound",JSON.stringify({version:1,medals:[3],blade:"volt"}))');page.reload();ready(page)
 print('Create trainer and export guest progress',flush=True)
 open_account(page)
 with page.expect_download() as downloaded:page.click('#export-guest')
 progress_file=OUT/'guest-progress.json';downloaded.value.save_as(progress_file);close_account(page)
 code=create(page,NEPHEW,'Nephew');synced(page)
 page.route('**/api/trainer/bootstrap',delay_bootstrap)
 page.reload();ready(page)
 page.unroute('**/api/trainer/bootstrap',delay_bootstrap)
 preview=page.evaluate('''() => ({...window.__preview,previewAt:window.__previewAt,bootstrapEnd:performance.getEntriesByType('resource').find(e=>e.name.includes('/api/trainer/bootstrap')).responseEnd})''')
 assert preview['heading'].endswith(NEPHEW+'.') and preview['previewAt']<preview['bootstrapEnd'],preview
 assert page.locator('#welcome-heading').inner_text().endswith(NEPHEW+'.')
 assert not page.locator('#welcome-actions').is_visible()
 assert page.locator('#guest-progress-invite').is_visible()
 page.screenshot(path=str(OUT/'arcade-signed-in.png'),full_page=True)
 page.click('.game.battle');ready(page)
 assert page.locator('#league-preview-stars').inner_text()=='0 / 27 ★'
 assert '2 trophies' not in page.locator('#record-line').inner_text(),'No implicit guest inheritance'
 league_win(page);synced(page);nephew_stars=page.locator('#league-preview-stars').inner_text();assert nephew_stars!='0 / 27 ★'
 page.click('#play-journey');page.fill('#trainer-name','Kid');page.click('#trainer-form button[type=submit]');page.click('[data-journey=leave-field]');page.click('.dock-tab[data-place=home]');synced(page)
 page.goto(BASE+'/beyblade-climber.html');ready(page);assert page.locator('#trainer-button').inner_text()==NEPHEW
 assert page.locator('#medal-total').inner_text()=='0'
 page.click('.dock-tab[data-tab=blades]');page.click('[data-blade=nimbus]');page.click('#settings-button');page.click('#sound-button');page.click('#settings-done')
 # Real steering and unchanged rendering/physics for the first sky stage.
 sky_result=page.evaluate('''()=>{window.requestAnimationFrame=()=>0;startStage(0);for(let frame=0;frame<12000&&state==='playing';frame++){player.prevFocus=focus;autopilot();update();for(const e of events.splice(0)){show(e);happen(e);}if(frame%5===0){look(1);drawBg();drawWorld(1);}}return {state,medals:progress.medals[0],rescues:run.rescues}}''')
 assert sky_result=={'state':'clear','medals':7,'rescues':0},sky_result
 page.click('#result-map');synced(page)
 # A mission won in Foam Rush belongs to this trainer too.
 page.goto(BASE+'/foam-rush.html');ready(page);assert page.locator('#trainer-button').inner_text()==NEPHEW;page.click('#play-button');page.wait_for_function("foamRush.game?.mode==='mission'");page.evaluate('foamRush.game.win()');page.wait_for_selector('#result-dialog[open]');page.click('#result-leave');page.click('.dock-tab[data-tab=play]');synced(page)
 foam_stars=page.evaluate("patternAccounts.read('foamRush').stars[0]");assert foam_stars&1
 print('Switch accounts and isolate every game',flush=True)
 signout(page);create(page,UNCLE,'Uncle');synced(page)
 assert page.evaluate("!patternAccounts.read('foamRush',null)?.stars.some(Boolean)")
 page.goto(BASE+'/beyblade-climber.html');ready(page);assert page.locator('#medal-total').inner_text()=='0'
 assert page.locator('[data-blade=pattern]').get_attribute('aria-pressed')=='true'
 page.goto(BASE+'/beybattle.html');ready(page)
 assert page.locator('#league-preview-stars').inner_text()=='0 / 27 ★'
 page.click('#play-journey');assert page.locator('#trainer-form').count()==1;page.click('.dock-tab[data-place=home]')
 open_account(page);page.set_input_files('#import-file',str(progress_file))
 with page.expect_navigation():page.click('#import-confirm')
 ready(page);synced(page)
 assert '2 trophies' in page.locator('#record-line').inner_text()
 page.goto(BASE+'/beyblade-climber.html');ready(page);assert page.locator('#medal-total').inner_text()=='2'
 assert page.locator('[data-blade=volt]').get_attribute('aria-pressed')=='true'
 page.goto(BASE+'/beybattle.html');ready(page)
 signout(page);login(page,NEPHEW);assert page.locator('#league-preview-stars').inner_text()==nephew_stars
 page.click('#play-journey');assert page.evaluate('__bey.journey.name')=='Kid';page.click('.dock-tab[data-place=home]')
 # A separate browser gets the same cloud progress, with no shared localStorage.
 print('Cross-device restoration and offline conflict',flush=True)
 remote_context=browser.new_context();remote=remote_context.new_page();remote.goto(BASE+'/beybattle.html');ready(remote);login(remote,NEPHEW)
 assert remote.locator('#league-preview-stars').inner_text()==nephew_stars
 remote.goto(BASE+'/beyblade-climber.html');ready(remote)
 assert remote.locator('#medal-total').inner_text()=='3'
 assert remote.locator('[data-blade=nimbus]').get_attribute('aria-pressed')=='true'
 assert remote.locator('#sound-button').text_content()=='Sound Off'
 remote.goto(BASE+'/foam-rush.html');ready(remote);assert remote.evaluate("patternAccounts.read('foamRush').stars[0]")==foam_stars and 'MISSION 2' in remote.locator('#play-view').inner_text().upper()
 remote.goto(BASE+'/beybattle.html');ready(remote)
 # Offline changes persist locally, then encounter a newer cloud revision.
 context.set_offline(True);page.click('#settings-button');page.locator('#music-setting').uncheck();page.locator('#settings-dialog .dialog-close').click()
 remote.click('#settings-button');remote.locator('#sound-setting').uncheck();remote.locator('#settings-dialog .dialog-close').click();synced(remote)
 context.set_offline(False);page.evaluate('window.dispatchEvent(new Event("online"))')
 page.wait_for_function('document.querySelector("#trainer-status").textContent.includes("newer progress")')
 open_account(page);assert page.locator('.save-conflict').count()==1;page.click('[data-conflict=device]');synced(page);close_account(page)
 # Reconnect/reload and recover without email; old sessions are revoked.
 print('Password recovery and mobile dialogs',flush=True)
 signout(page);open_account(page);page.click('[data-form=recover]')
 for field,value in [('username',NEPHEW),('code',code),('password','new-spinning-password')]:page.fill(f'#account-form [name={field}]',value)
 page.click('#account-form button');page.wait_for_selector('.recovery-code');assert page.locator('.recovery-code').inner_text()!=code;page.click('#code-done');close_account(page)
 login(page,NEPHEW,'new-spinning-password');assert page.locator('#league-preview-stars').inner_text()==nephew_stars
 page.goto(BASE+'/');ready(page);assert '3 / 30 medals' in page.locator('#sky-progress').inner_text()
 page.click('#bring-guest-progress')
 assert not page.locator('[data-import-slot=beybattleLeague]').is_checked()
 assert not page.locator('[data-import-slot=climberSkybound]').is_checked()
 page.click('#import-cancel');close_account(page)
 for width,height in [(320,568),(390,844),(844,390),(1280,900)]:
  page.set_viewport_size({'width':width,'height':height});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'Header overflow at {width}';page.screenshot(path=str(OUT/f'arcade-{width}.png'),full_page=True);open_account(page);page.click('#account-recovery');page.screenshot(path=str(OUT/f'account-{width}.png'))
  assert page.locator('#trainer-dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1');close_account(page)
 # A long trainer name never pushes a page sideways or covers the next button, on the smallest phones either.
 for path in ['','beybattle.html','foam-rush.html','beyblade-climber.html','how-to-play.html']:
  page.goto(BASE+'/'+path);ready(page) if path!='how-to-play.html' else page.wait_for_function('window.patternAccounts')
  for width in (320,390):
   page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width,'too wide')
   assert page.evaluate("""()=>{const b=[...document.querySelectorAll('header button,header a')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.game-brand')).map(e=>e.getBoundingClientRect());return b.every((r,i)=>r.left>=-1&&r.right<=innerWidth+1&&b.every((q,j)=>j<=i||r.right<=q.left+1||q.right<=r.left+1||r.bottom<=q.top+1||q.bottom<=r.top+1))}"""),(path,width,'header buttons overlap')
 assert not errors,errors
 browser.close()
 print('Account browser checks passed: separate accounts and journeys, cross-device restore, offline conflict, recovery, responsive dialogs.')
