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
