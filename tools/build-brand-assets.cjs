// Bundle the licensed fonts and Lucide SVGs used by the portfolio.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const modules = path.join(root, 'node_modules');
const fonts = path.join(root, 'assets', 'brand-fonts');
const icons = path.join(root, 'assets', 'lucide');
fs.mkdirSync(fonts, {recursive:true});
fs.mkdirSync(icons, {recursive:true});

const faces = [
  ['cormorant-garamond','Cormorant Garamond',400,'normal'],
  ['cormorant-garamond','Cormorant Garamond',500,'normal'],
  ['pinyon-script','Pinyon Script',400,'normal'],
  ['jost','Jost',300,'normal'],
  ['jost','Jost',400,'normal'],
  ['jost','Jost',500,'normal'],
  ['jost','Jost',700,'normal']
];
let css = '/* Local Fontsource fonts, licensed under the SIL OFL. */\n';
for (const [slug,family,weight,style] of faces) {
  const file = slug+'-latin-'+weight+'-'+style+'.woff2';
  const pkg = path.join(modules,'@fontsource',slug);
  fs.copyFileSync(path.join(pkg,'files',file),path.join(fonts,file));
  css += '@font-face{font-family:"'+family+'";src:url("./'+file+'") format("woff2");font-style:'+style+';font-weight:'+weight+';font-display:swap;}\n';
}
for (const slug of ['cormorant-garamond','pinyon-script','jost']) {
  fs.copyFileSync(path.join(modules,'@fontsource',slug,'LICENSE'),path.join(fonts,slug+'-LICENSE.txt'));
}
// Use the script face for capitals in the 3D scene's canvas lettering.
css += '@font-face{font-family:"Steph Display";src:url("./cormorant-garamond-latin-400-normal.woff2") format("woff2");font-weight:400;font-display:swap;}\n';
css += '@font-face{font-family:"Steph Display";src:url("./pinyon-script-latin-400-normal.woff2") format("woff2");font-weight:400;font-display:swap;unicode-range:U+0041-005A;}\n';
fs.writeFileSync(path.join(fonts,'fonts.css'),css);

const names = ['asterisk','arrow-up-right','arrow-left','chevron-left','chevron-right','volume-2','volume-x','x','flower-2'];
const svg = {};
for (const name of names) {
  svg[name] = fs.readFileSync(path.join(modules,'lucide-static','icons',name+'.svg'),'utf8')
    .replace(/<!--[\s\S]*?-->/g,'').trim().replace(/\s+/g,' ')
    .replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
}
fs.writeFileSync(path.join(icons,'icons.js'),
  '/* Lucide icons, ISC license. */\nconst lucideSvg = '+JSON.stringify(svg)+';\n'+
  'function lucideIcon(name){return lucideSvg[name]||"";}\n'+
  'document.querySelectorAll("[data-lucide]").forEach(el=>{el.innerHTML=lucideIcon(el.dataset.lucide)});\n');
fs.writeFileSync(path.join(icons,'flower.svg'),svg['flower-2'].replace('stroke="currentColor"','stroke="#e83d36"'));
fs.copyFileSync(path.join(modules,'lucide-static','LICENSE'),path.join(icons,'LICENSE.txt'));
