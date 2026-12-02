const $=id=>document.getElementById(id);
const ctx=$('screen').getContext('2d');
let timer=null,stream=null,scan=null,received=new Map(),session=null,done=false,url=null;
function draw(f){CT.toCells(f).forEach((v,i)=>{ctx.fillStyle=`rgb(${CT.palette[v].join(',')})`;ctx.fillRect(i%8*50,Math.floor(i/8)*50,50,50);});}
function stop(){clearInterval(timer);timer=null;ctx.fillStyle='#222';ctx.fillRect(0,0,400,400);$('txstatus').textContent='Transmisión detenida';}
async function makeFrames(){const file=$('file').files[0];const bytes=file?new Uint8Array(await file.arrayBuffer()):new TextEncoder().encode($('message').value);return CT.frames(CT.pack(file?file.name:'',bytes),crypto.getRandomValues(new Uint8Array(1))[0]);}
$('send').onclick=async()=>{try{stop();const frames=await makeFrames();let i=0;const tick=()=>{draw(frames[i]);$('txstatus').textContent=`Bloque ${i+1}/${frames.length} · repitiendo`;i=(i+1)%frames.length;};tick();timer=setInterval(tick,650);}catch(e){$('txstatus').textContent=e.message;}};
$('stop').onclick=stop;
function reset(){received.clear();session=null;done=false;$('output').textContent='';$('download').hidden=true;if(url)URL.revokeObjectURL(url);url=null;$('rxstatus').textContent='Esperando datos';}
$('reset').onclick=reset;
function accept(f){if(!f||done)return;const key=f[1]+':'+f[3];if(session!==key){received.clear();session=key;}received.set(f[2],f.slice(4,15));$('rxstatus').textContent=`Recibidos ${received.size}/${f[3]} bloques válidos`;if(received.size===f[3]){try{const all=new Uint8Array(f[3]*11);for(let i=0;i<f[3];i++)all.set(received.get(i),i*11);const p=CT.unpack(all);done=true;$('rxstatus').textContent='Recepción completa';if(p.name){url=URL.createObjectURL(new Blob([p.bytes]));$('download').href=url;$('download').download=p.name;$('download').hidden=false;$('output').textContent=p.name+' · '+p.bytes.length+' bytes';}else $('output').textContent=new TextDecoder().decode(p.bytes);}catch(e){reset();$('rxstatus').textContent=e.message;}}}
function classify(r,g,b){const m=Math.max(r,g,b);if(m<45)return -1;const a=[r/m,g/m,b/m];let best=-1,d=Infinity;CT.palette.forEach((p,i)=>{const dist=p.reduce((s,v,j)=>s+(v/255-a[j])**2,0);if(dist<d){d=dist;best=i;}});return d<0.38?best:-1;}
const capture=document.createElement('canvas');capture.width=capture.height=160;const cx=capture.getContext('2d',{willReadFrequently:true});
function read(){const v=$('video');if(v.readyState<2)return;const side=Math.min(v.videoWidth,v.videoHeight)*.7;cx.drawImage(v,(v.videoWidth-side)/2,(v.videoHeight-side)/2,side,side,0,0,160,160);const cells=[];for(let i=0;i<64;i++){const p=cx.getImageData(i%8*20+7,Math.floor(i/8)*20+7,6,6).data;let r=0,g=0,b=0;for(let j=0;j<p.length;j+=4){r+=p[j];g+=p[j+1];b+=p[j+2];}cells.push(classify(r/36,g/36,b/36));}accept(CT.fromCells(cells));}
$('camera').onclick=async()=>{if(stream)return;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});$('video').srcObject=stream;await $('video').play();scan=setInterval(read,150);}catch(e){off();$('rxstatus').textContent='Cámara: '+e.message+' (usa HTTPS o localhost)';}};
function off(){clearInterval(scan);scan=null;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('video').srcObject=null;}
$('off').onclick=off;
$('demo').onclick=async()=>{try{reset();const frames=await makeFrames();for(const f of frames.reverse())accept(CT.fromCells(CT.toCells(f)));}catch(e){$('rxstatus').textContent=e.message;}};
