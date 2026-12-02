// Protocolo CT1: 8×8 celdas, 2 bits por celda = 16 bytes.
// 4 bytes de cabecera, 11 de contenido, 1 de CRC-8.
const CT = (() => {
 const palette=[[255,0,0],[0,255,0],[0,0,255],[255,255,0]];
 function crc(bytes){let c=0;for(const b of bytes){c^=b;for(let j=0;j<8;j++)c=((c<<1)^((c&128)?7:0))&255;}return c;}
 function frames(data,id=1){if(data.length>2048)throw Error('Paquete demasiado grande');const total=Math.ceil(data.length/11);if(!total)throw Error('Paquete vacío');return Array.from({length:total},(_,i)=>{const f=new Uint8Array(16);f.set([0xC7,id,i,total]);f.set(data.slice(i*11,i*11+11),4);f[15]=crc(f.slice(0,15));return f;});}
 function toCells(f){return Array.from(f).flatMap(b=>[b>>6,(b>>4)&3,(b>>2)&3,b&3]);}
 function fromCells(c){if(c.length!==64||c.some(v=>v<0||v>3))return null;const f=new Uint8Array(16);for(let i=0;i<16;i++)f[i]=c[i*4]*64+c[i*4+1]*16+c[i*4+2]*4+c[i*4+3];return f[0]===0xC7&&f[3]>0&&f[2]<f[3]&&crc(f.slice(0,15))===f[15]?f:null;}
 function pack(name,bytes){const n=new TextEncoder().encode(name);if(n.length>255||bytes.length>1024)throw Error('Archivo o nombre demasiado largo');const out=new Uint8Array(3+n.length+bytes.length);out.set([n.length,bytes.length>>8,bytes.length&255]);out.set(n,3);out.set(bytes,3+n.length);return out;}
 function unpack(data){const n=data[0],len=data[1]*256+data[2];if(len>1024||3+n+len>data.length)throw Error('Paquete inválido');return {name:new TextDecoder().decode(data.slice(3,3+n)),bytes:data.slice(3+n,3+n+len)};}
 return {palette,frames,toCells,fromCells,pack,unpack};
})();
if(typeof module!=='undefined')module.exports=CT;
