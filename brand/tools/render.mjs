// npm install --prefix /tmp/docapod-brand-tools sharp
// node brand/tools/render.mjs (from repository root)
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
const require = createRequire('/tmp/docapod-brand-tools/package.json');
const sharp = require('sharp');
const C={ink:'#173b26',teal:'#355E3B',paper:'#f3f8ed',mint:'#c3f493',orange:'#8fe34f',peach:'#e0f0d1'};
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const text=(x,y,t,size=30,fill=C.ink,font='Arial',weight=400)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${t}</text>`;
// SVG redraw developed from Higgsfield option 03: broad seated pose, clean headset,
// no face, hair, fingers, or clothing detail competing at small sizes.
const body=`<path d="M117 100Q106 92 106 78C106 42 150 42 150 78Q150 92 139 100L139 109Q145 115 157 118Q172 122 177 139L187 164Q190 172 202 174L212 177Q218 181 212 186Q201 191 190 184L169 164L164 188L92 188L87 164L66 184Q55 191 44 186Q38 181 44 177L54 174Q66 172 69 164L79 139Q84 122 99 118Q111 115 117 109Z"/>
<path d="M128 204Q96 180 68 183Q46 184 48 202Q50 223 88 224L168 224Q206 223 208 202Q210 184 188 183Q160 180 128 204Z"/>`;
let markSerial=0;
const mark=()=>{const id=`halo${markSerial++}`;return `<defs>
<radialGradient id="${id}r"><stop stop-color="#c3f493"/><stop offset=".7" stop-color="#8fe34f"/><stop offset="1" stop-color="#8fe34f" stop-opacity="0"/></radialGradient>
</defs><rect width="256" height="256" fill="#355E3B"/>
<circle cx="128" cy="114" r="100" fill="url(#${id}r)"/>
<g fill="#173b26" stroke="#b6f37d" stroke-width="2.5" stroke-linejoin="round">${body}</g>
<path d="M101 77C101 35 155 35 155 77" fill="none" stroke="#d7f9b9" stroke-width="6" stroke-linecap="round"/>
<rect x="98" y="69" width="11" height="27" rx="5.5" fill="#c3f493"/>
<rect x="147" y="69" width="11" height="27" rx="5.5" fill="#c3f493"/>
<path d="M70 190Q101 196 128 211Q158 197 186 190" fill="none" stroke="#8fe34f" stroke-width="3" stroke-linecap="round"/>
<path d="M128 211L106 222" fill="none" stroke="#8fe34f" stroke-width="3" stroke-linecap="round"/>`;};
const write=async(p,s)=>fs.writeFile(p,s);
const png=async(p,s,w)=>sharp(Buffer.from(s)).resize(w).flatten({background:C.paper}).png().toFile(p);
for(const [name,dark] of [['light',false],['dark',true]]){
 const bg=dark?C.ink:C.paper;
 await write(`brand/logo/mark-${name}.svg`,svg(256,256,`<title>Doc-a-Pod calm seated listener with headphones</title>${mark(dark)}`));
 await write(`brand/logo/wordmark-${name}.svg`,svg(960,256,`<title>Doc-a-Pod</title><rect width="960" height="256" fill="${bg}"/>${mark(dark)}${text(245,159,'Doc-a-Pod',100,dark?C.paper:C.ink,'Arial',700)}`));
}
const icon=svg(1024,1024,`<rect width="1024" height="1024" fill="#355E3B"/><g transform="translate(32 32) scale(3.75)">${mark(true)}</g>`);
await write('brand/icons/app-icon.svg',icon);
for(const [name,size] of [['app-store-1024',1024],['pwa-192',192],['pwa-512',512],['apple-touch-icon-180',180],['favicon-32',32],['favicon-16',16],['preview-60',60],['preview-29',29]]) await png(`brand/icons/${name}.png`,icon,size);
const mask=svg(1024,1024,`<rect width="1024" height="1024" fill="#355E3B"/><g transform="translate(128 128) scale(3)">${mark(true)}</g>`);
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
 const s=svg(1290,2796,`<defs><clipPath id="screen"><rect x="126" y="835" width="1038" height="1740" rx="28"/></clipPath></defs><rect width="1290" height="2796" fill="${bg}"/><circle cx="1250" cy="2600" r="700" fill="${dark?'#254a30':'#e0f0d1'}"/><g transform="translate(78 72) scale(.42)">${mark(dark)}</g>${text(204,144,'Doc-a-Pod',46,fg,'Arial',700)}${text(90,324,`0${i+1} / RESEARCH, IN CONVERSATION`,26,dark?C.mint:C.teal,'Arial',700)}${text(84,480,a,110,fg,'Georgia')}${text(84,609,b,110,fg,'Georgia')}${text(90,714,sub,36,dark?C.mint:'#4b654e')}<rect x="108" y="817" width="1074" height="1776" rx="46" fill="${dark?'#5f8057':'#aac49b'}"/><image x="126" y="835" width="1038" height="2250" href="${img}" clip-path="url(#screen)"/>${text(90,2680,'V1 DEMO • Illustrative content; test tones, no speech.',26,fg)}${text(90,2730,'iPhone access requires the app server to stay available.',25,dark?C.mint:'#4b654e')}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,1290);
}
for(const [name,w,h] of [['social-square',1080,1080],['link-preview',1200,630]]){
 const square=w===h;
 const s=svg(w,h,`<rect width="${w}" height="${h}" fill="${C.ink}"/><circle cx="${w}" cy="${h}" r="${square?460:370}" fill="#254a30"/><g transform="translate(${square?62:800} ${square?50:95}) scale(${square?.78:1.25})">${mark(true)}</g>${text(square?70:70,square?340:130,'Doc-a-Pod',square?42:32,C.mint,'Arial',700)}${text(64,square?483:245,'Give your',square?106:84,C.paper,'Georgia')}${text(64,square?605:342,'research a voice.',square?106:84,C.paper,'Georgia')}${text(70,square?732:431,'One paper. Maya &amp; Leo. A new way to listen.',square?35:29,C.mint)}<path d="M70 ${square?810:480}H${square?1010:1130}" stroke="#5f8057"/>${text(70,square?890:540,'Research papers → two-host podcasts',square?32:26,C.paper)}${text(70,square?990:585,'Doc-a-Pod · Preview',22,C.mint)}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,w);
}
const thumbs=await Promise.all(shots.map(async([name],i)=>({input:await sharp(`brand/promo/${name}.png`).resize(322,699).toBuffer(),left:i*342+20,top:90})));
await sharp(Buffer.from(svg(1388,820,`<rect width="1388" height="820" fill="#e0f0d1"/>${text(20,50,'Doc-a-Pod / App Store promo review',30)}`))).composite(thumbs).flatten({background:C.paper}).png().toFile('brand/promo/contact-sheet.png');
console.log('Rendered logo, 9 PNG icons, 6 promos, contact sheet.');

const reviewBase=svg(1500,2020,`<rect width="1500" height="2020" fill="#f3f8ed"/>${text(48,64,'Doc-a-Pod / Identity revision',38)}${text(48,108,'Higgsfield option 03 → simplified vector · green / hunter green',23,'#4b654e')}${text(48,170,'BEFORE',24)}${text(790,170,'AFTER',24)}${text(48,670,'Actual pixels: 180 / 60 / 29',24)}${text(790,670,'Actual pixels: 180 / 60 / 29',24)}${text(48,950,'Previous promos',24)}${text(790,950,'Updated promos',24)}${text(48,1540,'HIGGSFIELD EXPLORATIONS · 01 / 02 / 03 SELECTED / 04',24)}${text(48,1970,'03 selected for simplicity; 01, 02 and 04 rejected for excess detail. Final above is redrawn.',22,'#4b654e')}${text(48,1450,'1024 px source icons shown at 420 px above. Full-size source: brand/icons/app-store-1024.png',22,'#4b654e')}`);
const comps=[];
for(let i=1;i<=4;i++) comps.push({input:await sharp(`brand/promo/review/options/0${i}.png`).resize(320).toBuffer(),left:48+(i-1)*360,top:1600});
for(const [path,x] of [['brand/promo/review/before-icon.png',48],['brand/icons/app-store-1024.png',790]]){
 comps.push({input:await sharp(path).resize(420).toBuffer(),left:x,top:200});
 for(const [n,dx] of [[180,0],[60,230],[29,340]])comps.push({input:await sharp(path).resize(n).toBuffer(),left:x+dx,top:710});
}
for(const [path,x] of [['brand/promo/review/before-promos.png',48],['brand/promo/contact-sheet.png',790]])comps.push({input:await sharp(path).resize(660).toBuffer(),left:x,top:980});
await sharp(Buffer.from(reviewBase)).composite(comps).flatten({background:'#f3f8ed'}).removeAlpha().png().toFile('brand/promo/review/before-after.png');
