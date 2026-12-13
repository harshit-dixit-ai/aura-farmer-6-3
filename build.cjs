// Package the game as a single HTML file that works without a server.
const fs = require('node:fs');
const path = require('node:path');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(__dirname, file), encoding);
const embed = file => 'data:' + (file.endsWith('woff2') ? 'font/woff2' : 'image/png') + ';base64,' + read(file,'base64');

const html = read('index.html')
  .replace(/ *<link rel="(?:icon|preload)"[^>]*>\r?\n/g, '')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + read('style.css') + '\n</style>')
  .replace(/assets\/[\w.-]+\.(?:woff2|png)/g, embed)
  .replace(/ *<script defer src="[^"]+"><\/script>\r?\n/g,'')
  .replace('</body>', () => ['deck.js','audio.js','art.js','game.js']
    .map(name => '<script>\n'+read(name)+'\n</script>').join('\n')+'\n</body>')
  .replace('</html>', () => '<!-- Jersey 10 font license\n'+read('assets/jersey-10-license.txt')+'\n-->\n</html>');

fs.writeFileSync(path.join(__dirname, 'Aura Farmer.html'), html);
console.log('Built Aura Farmer.html');
