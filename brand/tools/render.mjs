// npm install --prefix /tmp/docapod-brand-tools sharp
// node brand/tools/render.mjs (from repository root)
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
const require = createRequire('/tmp/docapod-brand-tools/package.json');
const sharp = require('sharp');
const C={ink:'#15363c',teal:'#08736c',paper:'#f4f7f6',mint:'#d6e9df',orange:'#b76039',peach:'#f7dfcc'};
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const text=(x,y,t,size=30,fill=C.ink,font='Arial',weight=400)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${t}</text>`;
// Original folded sheet: two interlocking voice bars form a compact conversation.
const mark=(light=false)=>`<path d="M58 26H154L198 70V214H58Z" fill="${light?C.paper:C.ink}"/><path d="M154 26V70H198" fill="none" stroke="${light?C.mint:C.teal}" stroke-width="12" stroke-linejoin="round"/><path d="M87 109V149M113 94V165" stroke="${light?C.teal:C.mint}" stroke-width="14" stroke-linecap="round"/><path d="M143 112V182M169 128V164" stroke="${light?C.orange:C.peach}" stroke-width="14" stroke-linecap="round"/>`;
const write=async(p,s)=>fs.writeFile(p,s);
const png=async(p,s,w)=>sharp(Buffer.from(s)).resize(w).flatten({background:C.paper}).png().toFile(p);
for(const [name,dark] of [['light',false],['dark',true]]){
 const bg=dark?C.ink:C.paper;
 await write(`brand/logo/mark-${name}.svg`,svg(256,256,`<title>Doc-a-Pod folded paper and two voices</title>${mark(dark)}`));
 await write(`brand/logo/wordmark-${name}.svg`,svg(960,256,`<title>Doc-a-Pod</title><rect width="960" height="256" fill="${bg}"/>${mark(dark)}${text(245,159,'Doc-a-Pod',100,dark?C.paper:C.ink,'Arial',700)}`));
}
const icon=svg(1024,1024,`<rect width="1024" height="1024" fill="${C.teal}"/><g transform="translate(128 128) scale(3)">${mark(true)}</g>`);
await write('brand/icons/app-icon.svg',icon);
for(const [name,size] of [['app-store-1024',1024],['pwa-192',192],['pwa-512',512],['apple-touch-icon-180',180],['favicon-32',32],['favicon-16',16]]) await png(`brand/icons/${name}.png`,icon,size);
const mask=svg(1024,1024,`<rect width="1024" height="1024" fill="${C.teal}"/><g transform="translate(192 192) scale(2.5)">${mark(true)}</g>`);
await write('brand/icons/maskable.svg',mask); await png('brand/icons/pwa-maskable-512.png',mask,512);
await write('brand/icons/favicon.svg',icon);
// ICO contains a PNG payload (Windows Vista and later).
const icoPng=await fs.readFile('brand/icons/favicon-32.png'); const hdr=Buffer.alloc(22); hdr.writeUInt16LE(1,2);hdr.writeUInt16LE(1,4);hdr[6]=32;hdr[7]=32;hdr.writeUInt16LE(1,10);hdr.writeUInt16LE(32,12);hdr.writeUInt32LE(icoPng.length,14);hdr.writeUInt32LE(22,18);await fs.writeFile('brand/icons/favicon.ico',Buffer.concat([hdr,icoPng]));
const shots=[
 ['01-upload','A paper in.','A podcast out.','Start with PDF, text, or Markdown.','01-upload'],
 ['02-hosts','Two hosts.','Fresh perspective.','Maya explains. Leo asks the questions.','03-dialogue'],
 ['03-script','Big ideas.','A focused script.','Every conversation stays within 10 pages.','02-library'],
 ['04-download','Keep the audio.','Keep exploring.','Download the audio and save the script.','04-audio']
];
for(let i=0;i<shots.length;i++){
 const [name,a,b,sub,screen]=shots[i]; const dark=i%2===1; const bg=dark?C.ink:C.paper; const fg=dark?C.paper:C.ink;
 const image=await fs.readFile(`brand/promo/screens/${screen}.png`);
 const img=`data:image/png;base64,${image.toString('base64')}`;
 const s=svg(1290,2796,`<defs><clipPath id="screen"><rect x="126" y="835" width="1038" height="1740" rx="28"/></clipPath></defs><rect width="1290" height="2796" fill="${bg}"/><circle cx="1250" cy="2600" r="700" fill="${dark?'#20494d':'#e3eeea'}"/><g transform="translate(78 72) scale(.42)">${mark(dark)}</g>${text(204,144,'Doc-a-Pod',46,fg,'Arial',700)}${text(90,324,`0${i+1} / RESEARCH, IN CONVERSATION`,26,dark?C.mint:C.teal,'Arial',700)}${text(84,480,a,110,fg,'Georgia')}${text(84,609,b,110,fg,'Georgia')}${text(90,714,sub,36,dark?C.mint:'#53696d')}<rect x="108" y="817" width="1074" height="1776" rx="46" fill="${dark?'#48716e':'#c4d8d1'}"/><image x="126" y="835" width="1038" height="2250" href="${img}" clip-path="url(#screen)"/>${text(90,2680,'V1 DEMO • Illustrative content; test tones, no speech.',26,fg)}${text(90,2730,'iPhone access requires the app server to stay available.',25,dark?C.mint:'#53696d')}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,1290);
}
for(const [name,w,h] of [['social-square',1080,1080],['link-preview',1200,630]]){
 const square=w===h;
 const s=svg(w,h,`<rect width="${w}" height="${h}" fill="${C.ink}"/><circle cx="${w}" cy="${h}" r="${square?460:370}" fill="#20494d"/><g transform="translate(${square?62:800} ${square?50:95}) scale(${square?.78:1.25})">${mark(true)}</g>${text(square?70:70,square?340:130,'Doc-a-Pod',square?42:32,C.mint,'Arial',700)}${text(64,square?483:245,'Give your',square?106:84,C.paper,'Georgia')}${text(64,square?605:342,'research a voice.',square?106:84,C.paper,'Georgia')}${text(70,square?732:431,'One paper. Maya &amp; Leo. A new way to listen.',square?35:29,C.mint)}<path d="M70 ${square?810:480}H${square?1010:1130}" stroke="#48716e"/>${text(70,square?890:540,'Research papers → two-host podcasts',square?32:26,C.paper)}${text(70,square?990:585,'Doc-a-Pod · Preview',22,C.mint)}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,w);
}
const thumbs=await Promise.all(shots.map(async([name],i)=>({input:await sharp(`brand/promo/${name}.png`).resize(322,699).toBuffer(),left:i*342+20,top:90})));
await sharp(Buffer.from(svg(1388,820,`<rect width="1388" height="820" fill="#e1eae6"/>${text(20,50,'Doc-a-Pod / App Store promo review',30)}`))).composite(thumbs).flatten({background:C.paper}).png().toFile('brand/promo/contact-sheet.png');
console.log('Rendered logo, 7 PNG icons, 6 promos, contact sheet.');
