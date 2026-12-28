(async()=>{
 try{
  await window.patternAccountsReady;
  for(const [file,version] of [['config',8],['engine',8],['sound',1],['art',8],['state',11],['render',10]]){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=`js/climber/${file}.js?v=${version}`;
    script.onload=resolve;script.onerror=reject;document.body.append(script);
   });
  }
  window.patternClimberReady=true;
  document.getElementById('continue-button').disabled=false;
 }catch{
  document.getElementById('save-note').textContent='Skybound could not start. Please reload.';
 }
})();
