let installPrompt;
const installButton=document.getElementById('install');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installButton.hidden=false;});
installButton.onclick=async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;installButton.hidden=true;};
window.addEventListener('appinstalled',()=>installButton.hidden=true);
function mode(value){if(value==='tx')off();if(value==='rx')stop();$('tx').hidden=value==='rx';$('rx').hidden=value==='tx';for(const m of ['tx','rx','both'])$(m+'mode').setAttribute('aria-pressed',String(m===value));}
for(const m of ['tx','rx','both'])$(m+'mode').onclick=()=>mode(m);
mode('tx');
if('serviceWorker' in navigator && window.isSecureContext){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline').textContent='Preparada para abrir sin internet. Puedes instalarla desde el menú del navegador.';}).catch(()=>{$('offline').textContent='No se pudo preparar el modo sin conexión.';});}else{$('offline').textContent='Abre la aplicación mediante HTTPS para instalarla y usar la cámara.';}
