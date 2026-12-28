import {createTrainerAccounts,createTrainerPreview} from './accounts.js';
import {keepUpdated} from './update.js';

// Offline play (sw.js). Local servers skip it so edits and browser tests see fresh files;
// add ?offline to the address to try it there.
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.search==='?offline')){
 keepUpdated();navigator.serviceWorker.register('sw.js').catch(()=>{});
}

// One shared instance per page, loaded before either game's startup code.
if(document.getElementById('welcome-heading'))window.patternAccountsPreview=createTrainerPreview();
window.patternAccountsReady=createTrainerAccounts().then(accounts=>{
 window.patternAccounts=accounts;
 window.dispatchEvent(new Event('pattern-accounts-ready'));
 return accounts;
});
window.patternAccountsReady.catch(()=>{
 const status=document.getElementById('trainer-status');
 if(status)status.textContent='Could not load your trainer. Please reload this page.';
});
