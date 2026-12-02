const $=id=>document.getElementById(id);
const ctx=$('screen').getContext('2d');
let timer=null,stream=null,scan=null,received=new Map(),session=null,done=false,url=null;
function draw(f){CT.toCells(f).forEach((v,i)=>{ctx.fillStyle=`rgb(${CT.palette[v].join(',')})`;ctx.fillRect(i%8*50,Math.floor(i/8)*50,50,50);});}
function stop(){clearInterval(timer);timer=null;ctx.fillStyle='#222';ctx.fillRect(0,0,400,400);$('txstatus').textContent='Transmisión detenida';}
async function makeFrames(){const file=$('file').files[0];const bytes=file?new Uint8Array(await file.arrayBuffer()):new TextEncoder().encode($('message').value);return CT.frames(CT.pack(file?file.name:'',bytes),crypto.getRandomValues(new Uint8Array(1))[0]);}
$('send').onclick=async()=>{try{stop();const frames=await makeFrames();let i=0;const tick=()=>{draw(frames[i]);$('txstatus').textContent=`Bloque ${i+1}/${frames.length} · repitiendo`;i=(i+1)%frames.length;};tick();timer=setInterval(tick,1100);}catch(e){$('txstatus').textContent=e.message;}};
$('stop').onclick=stop;
function reset(){received.clear();session=null;done=false;$('output').textContent='';$('download').hidden=true;if(url)URL.revokeObjectURL(url);url=null;$('rxstatus').textContent='Esperando datos';}
$('reset').onclick=reset;
function accept(f){if(!f||done)return;const key=f[1]+':'+f[3];if(session!==key){received.clear();session=key;}received.set(f[2],f.slice(4,15));$('rxstatus').textContent=`Recibidos ${received.size}/${f[3]} bloques válidos`;if(received.size===f[3]){try{const all=new Uint8Array(f[3]*11);for(let i=0;i<f[3];i++)all.set(received.get(i),i*11);const p=CT.unpack(all);done=true;$('rxstatus').textContent='Recepción completa';if(p.name){url=URL.createObjectURL(new Blob([p.bytes]));$('download').href=url;$('download').download=p.name;$('download').hidden=false;$('output').textContent=p.name+' · '+p.bytes.length+' bytes';}else $('output').textContent=new TextDecoder().decode(p.bytes);}catch(e){reset();$('rxstatus').textContent=e.message;}}}
function classify(r,g,b){const m=Math.max(r,g,b);if(m<45)return -1;const a=[r/m,g/m,b/m];let best=-1,d=Infinity;CT.palette.forEach((p,i)=>{const dist=p.reduce((s,v,j)=>s+(v/255-a[j])**2,0);if(dist<d){d=dist;best=i;}});return d<0.38?best:-1;}
const capture=document.createElement('canvas');
capture.width=capture.height=320;
const cx=capture.getContext('2d',{willReadFrequently:true});
const preview=$('detected').getContext('2d');
$('size').oninput=()=>{const n=Number($('size').value);$('sizevalue').textContent=n+'%';document.querySelector('.guide').style.inset=(100-n)/2+'%';};
function sampleCells(data,side,ox,oy){
 const cells=[];
 for(let i=0;i<64;i++){
  const x=ox+(i%8+.5)*side/8,y=oy+(Math.floor(i/8)+.5)*side/8;
  let r=0,g=0,b=0,n=0;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const px=Math.round(x)+dx,py=Math.round(y)+dy;
   if(px<0||py<0||px>=320||py>=320)continue;
   const j=(py*320+px)*4;r+=data[j];g+=data[j+1];b+=data[j+2];n++;
  }
  cells.push(n?classify(r/n,g/n,b/n):-1);
 }
 return cells;
}
function showCells(cells){cells.forEach((v,i)=>{preview.fillStyle=v<0?'#555':`rgb(${CT.palette[v].join(',')})`;preview.fillRect(i%8*20,Math.floor(i/8)*20,20,20);});}
function read(){
 const v=$('video');if(v.readyState<2||done)return;
 // La vista usa object-fit: cover en un cuadrado: reproducimos ese recorte.
 const side=Math.min(v.videoWidth,v.videoHeight);
 cx.drawImage(v,(v.videoWidth-side)/2,(v.videoHeight-side)/2,side,side,0,0,320,320);
 const data=cx.getImageData(0,0,320,320).data;
 const base=320*Number($('size').value)/100;
 const scales=$('auto').checked?[1,.94,1.06,.88,1.12,.80,1.20]:[1];
 const offsets=$('auto').checked?[0,-8,8,-16,16]:[0];
 let first=null,best=null,bestScore=-1;
 for(const scale of scales){const size=base*scale;if(size>320)continue;
  for(const dy of offsets)for(const dx of offsets){
   const x=(320-size)/2+dx,y=(320-size)/2+dy;
   if(x<0||y<0||x+size>320||y+size>320)continue;
   const cells=sampleCells(data,size,x,y);if(!first)first=cells;
   const known=cells.filter(c=>c>=0).length;
   const header=[3,0,1,3];const matches=header.filter((c,i)=>cells[i]===c).length;
   const score=known+matches*12;if(score>bestScore){bestScore=score;best=cells;}
   if(matches!==4||known!==64)continue;
   const frame=CT.fromCells(cells);
   if(frame){showCells(cells);$('diagnostic').textContent='Matriz válida · CRC correcto';accept(frame);return;}
  }
 }
 if(best||first){const cells=best||first;showCells(cells);$('diagnostic').textContent=`Colores identificados: ${cells.filter(c=>c>=0).length}/64 · Sin bloque válido. Ajusta el marco, distancia y brillo.`;}
}
$('camera').onclick=async()=>{if(stream)return;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});$('video').srcObject=stream;await $('video').play();scan=setInterval(read,250);}catch(e){off();$('rxstatus').textContent='Cámara: '+e.message+' (usa HTTPS o localhost)';}};
function off(){clearInterval(scan);scan=null;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('video').srcObject=null;$('diagnostic').textContent='Cámara detenida';}
$('off').onclick=off;
$('demo').onclick=async()=>{try{reset();const frames=await makeFrames();for(const f of frames.reverse())accept(CT.fromCells(CT.toCells(f)));}catch(e){$('rxstatus').textContent=e.message;}};
