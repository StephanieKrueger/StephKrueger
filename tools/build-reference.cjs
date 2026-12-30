// Bundle the locally stored reference ES modules for both file:// and HTTP previews.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'assets', 'reference', 'runtime');
const files = [
  'settings.B2Qvr569.js',
  'projectColors.C1_iFl3U.js',
  'Quality.DgZASPcW.js',
  'Scene.BmqCWxdo.js'
];
function bindings(list, reverse = false) {
  return list.split(',').map(entry => {
    const [a, b = a] = entry.trim().split(/\s+as\s+/);
    return reverse ? a + ':' + b : b + ':' + a;
  }).join(',');
}
let bundle = '(function(){const modules = Object.create(null);\n';
for (const file of files) {
  let source = fs.readFileSync(path.join(root, file), 'utf8');
  source = source.replace(/import\{([^}]+)\}from"\.\/([^"]+)";/g,
    (_, list, dependency) => 'const {' + bindings(list, true) + '}=modules[' + JSON.stringify(dependency) + '];');
  source = source.replace(/export\{([^}]+)\};?\s*$/,
    (_, list) => 'return {' + bindings(list) + '};');
  bundle += 'modules[' + JSON.stringify(file) + ']=(function(){\n' + source + '\n})();\n';
}
bundle += 'window.ReferenceMeadow={Scene:modules["Scene.BmqCWxdo.js"].Scene,settings:modules["settings.B2Qvr569.js"].t};\n})();';
fs.writeFileSync(path.join(root, '..', 'scene-bundle.js'), bundle);
// Embedded font data also works when the portfolio is opened from disk.
const fontRoot = path.join(root, '..');
function face(family, file, options = '') {
  const data = fs.readFileSync(path.join(fontRoot, file)).toString('base64');
  return '@font-face{font-family:' + family + ';src:url(data:font/woff2;base64,' + data + ') format("woff2");font-display:swap;' + options + '}\n';
}
const fonts = [
  face('Editorial','editorial.woff2','font-weight:200;'),
  face('"PP Editorial New"','editorial.woff2','font-weight:100 900;'),
  face('"PP Editorial New"','script.woff2','font-weight:100 900;unicode-range:U+0041-005A,U+00C0-00D6,U+00D8-00DE,U+0100-017F;size-adjust:125%;'),
  face('Mea','script.woff2'),
  face('Satoshi','satoshi-medium.woff2','font-weight:500;'),
  face('Satoshi','satoshi-bold.woff2','font-weight:700;')
].join('');
fs.writeFileSync(path.join(fontRoot, 'fonts.css'), fonts);
