// npm install --prefix /tmp/docapod-brand-tools sharp
// node brand/tools/render.mjs (from repository root)
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
const require = createRequire('/tmp/docapod-brand-tools/package.json');
const sharp = require('sharp');
const C={ink:'#000000',teal:'#4167bc',paper:'#f3f6ff',mint:'#b9ccff',orange:'#739aff',peach:'#dbe6ff'};
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const text=(x,y,t,size=30,fill=C.ink,font='Arial',weight=400)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${t}</text>`;
// Original geometry drawn for this project. No paths sampled from the reference.
// Broad palms, relaxed shoulders, and two curved folded legs remain readable small.
const body=`<ellipse cx="128" cy="65" rx="19" ry="24"/>
<path d="M115 84Q116 96 104 99L91 104Q83 109 78 123L64 154Q60 163 50 167L34 167Q29 166 29 171Q29 175 38 177L56 178Q68 177 76 165L93 137L96 163Q94 170 90 175Q66 166 52 177Q41 186 53 198Q67 211 96 211L128 200L160 211Q189 211 203 198Q215 186 204 177Q190 166 166 175Q162 170 160 163L163 137L180 165Q188 177 200 178L218 177Q227 175 227 171Q227 166 222 167L206 167Q196 163 192 154L178 123Q173 109 165 104L152 99Q140 96 141 84Z"/>
<path d="M91 188Q106 190 129 201Q143 207 158 208L164 218Q145 223 128 215Q109 224 91 218L98 208Q115 204 125 199"/>`;
let markSerial=0;
const mark=()=>{const id=`halo${markSerial++}`;return `<defs>
<radialGradient id="${id}r"><stop stop-color="#eff6ff" stop-opacity=".86"/><stop offset=".6" stop-color="#739aff" stop-opacity=".65"/><stop offset="1" stop-color="#2947a0" stop-opacity="0"/></radialGradient>
<filter id="${id}b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
</defs><rect width="256" height="256" fill="#000"/><ellipse cx="128" cy="139" rx="119" ry="113" fill="url(#${id}r)"/><g fill="#e6efff" stroke="#7da5ff" stroke-width="10" filter="url(#${id}b)">${body}</g><g fill="#000">${body}</g>
<path d="M104 64C103 29 153 29 152 64" fill="none" stroke="#b9ccff" stroke-width="4.5" stroke-linecap="round"/>
<rect x="100" y="59" width="8" height="23" rx="4" fill="#9ebcff"/><rect x="148" y="59" width="8" height="23" rx="4" fill="#9ebcff"/>
<path d="M152 80Q163 104 151 121Q142 138 153 149" fill="none" stroke="#9ebcff" stroke-width="2" stroke-linecap="round"/>
<path d="M77 190Q96 188 115 199M179 190Q160 188 141 199" fill="none" stroke="#38538a" stroke-width="2" stroke-linecap="round"/>`;};
const write=async(p,s)=>fs.writeFile(p,s);
const png=async(p,s,w)=>sharp(Buffer.from(s)).resize(w).flatten({background:C.paper}).png().toFile(p);
for(const [name,dark] of [['light',false],['dark',true]]){
 const bg=dark?C.ink:C.paper;
 await write(`brand/logo/mark-${name}.svg`,svg(256,256,`<title>Doc-a-Pod calm seated listener with headphones</title>${mark(dark)}`));
 await write(`brand/logo/wordmark-${name}.svg`,svg(960,256,`<title>Doc-a-Pod</title><rect width="960" height="256" fill="${bg}"/>${mark(dark)}${text(245,159,'Doc-a-Pod',100,dark?C.paper:C.ink,'Arial',700)}`));
}
const icon=svg(1024,1024,`<rect width="1024" height="1024" fill="#000"/><g transform="translate(32 32) scale(3.75)">${mark(true)}</g>`);
await write('brand/icons/app-icon.svg',icon);
for(const [name,size] of [['app-store-1024',1024],['pwa-192',192],['pwa-512',512],['apple-touch-icon-180',180],['favicon-32',32],['favicon-16',16],['preview-60',60],['preview-29',29]]) await png(`brand/icons/${name}.png`,icon,size);
const mask=svg(1024,1024,`<rect width="1024" height="1024" fill="#000"/><g transform="translate(128 128) scale(3)">${mark(true)}</g>`);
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
 const s=svg(1290,2796,`<defs><clipPath id="screen"><rect x="126" y="835" width="1038" height="1740" rx="28"/></clipPath></defs><rect width="1290" height="2796" fill="${bg}"/><circle cx="1250" cy="2600" r="700" fill="${dark?'#101a33':'#e3eafa'}"/><g transform="translate(78 72) scale(.42)">${mark(dark)}</g>${text(204,144,'Doc-a-Pod',46,fg,'Arial',700)}${text(90,324,`0${i+1} / RESEARCH, IN CONVERSATION`,26,dark?C.mint:C.teal,'Arial',700)}${text(84,480,a,110,fg,'Georgia')}${text(84,609,b,110,fg,'Georgia')}${text(90,714,sub,36,dark?C.mint:'#4e5e7a')}<rect x="108" y="817" width="1074" height="1776" rx="46" fill="${dark?'#354a77':'#b9c8e7'}"/><image x="126" y="835" width="1038" height="2250" href="${img}" clip-path="url(#screen)"/>${text(90,2680,'V1 DEMO • Illustrative content; test tones, no speech.',26,fg)}${text(90,2730,'iPhone access requires the app server to stay available.',25,dark?C.mint:'#4e5e7a')}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,1290);
}
for(const [name,w,h] of [['social-square',1080,1080],['link-preview',1200,630]]){
 const square=w===h;
 const s=svg(w,h,`<rect width="${w}" height="${h}" fill="${C.ink}"/><circle cx="${w}" cy="${h}" r="${square?460:370}" fill="#101a33"/><g transform="translate(${square?62:800} ${square?50:95}) scale(${square?.78:1.25})">${mark(true)}</g>${text(square?70:70,square?340:130,'Doc-a-Pod',square?42:32,C.mint,'Arial',700)}${text(64,square?483:245,'Give your',square?106:84,C.paper,'Georgia')}${text(64,square?605:342,'research a voice.',square?106:84,C.paper,'Georgia')}${text(70,square?732:431,'One paper. Maya &amp; Leo. A new way to listen.',square?35:29,C.mint)}<path d="M70 ${square?810:480}H${square?1010:1130}" stroke="#354a77"/>${text(70,square?890:540,'Research papers → two-host podcasts',square?32:26,C.paper)}${text(70,square?990:585,'Doc-a-Pod · Preview',22,C.mint)}`);
 await write(`brand/promo/${name}.svg`,s);await png(`brand/promo/${name}.png`,s,w);
}
const thumbs=await Promise.all(shots.map(async([name],i)=>({input:await sharp(`brand/promo/${name}.png`).resize(322,699).toBuffer(),left:i*342+20,top:90})));
await sharp(Buffer.from(svg(1388,820,`<rect width="1388" height="820" fill="#e3eafa"/>${text(20,50,'Doc-a-Pod / App Store promo review',30)}`))).composite(thumbs).flatten({background:C.paper}).png().toFile('brand/promo/contact-sheet.png');
console.log('Rendered logo, 9 PNG icons, 6 promos, contact sheet.');

const reviewBase=svg(1500,1500,`<rect width="1500" height="1500" fill="#edf2ff"/>${text(48,64,'Doc-a-Pod / Identity revision',38)}${text(48,108,'Original seated-listener illustration · blue-white backlight · black silhouette',23,'#4e5e7a')}${text(48,170,'BEFORE',24)}${text(790,170,'AFTER',24)}${text(48,670,'Actual pixels: 180 / 60 / 29',24)}${text(790,670,'Actual pixels: 180 / 60 / 29',24)}${text(48,950,'Previous promos',24)}${text(790,950,'Updated promos',24)}${text(48,1450,'1024 px source icons shown at 420 px above. Full-size source: brand/icons/app-store-1024.png',22,'#4e5e7a')}`);
const comps=[];
for(const [path,x] of [['brand/promo/review/before-icon.png',48],['brand/icons/app-store-1024.png',790]]){
 comps.push({input:await sharp(path).resize(420).toBuffer(),left:x,top:200});
 for(const [n,dx] of [[180,0],[60,230],[29,340]])comps.push({input:await sharp(path).resize(n).toBuffer(),left:x+dx,top:710});
}
for(const [path,x] of [['brand/promo/review/before-promos.png',48],['brand/promo/contact-sheet.png',790]])comps.push({input:await sharp(path).resize(660).toBuffer(),left:x,top:980});
await sharp(Buffer.from(reviewBase)).composite(comps).flatten({background:'#edf2ff'}).removeAlpha().png().toFile('brand/promo/review/before-after.png');
