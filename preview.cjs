// A loopback-only preview for the editable source. The standalone game needs no server.
const { createServer } = require('node:http');
const { readFile } = require('node:fs');
const { join, extname } = require('node:path');

const files = new Set([
  'index.html','game.js','deck.js','art.js','audio.js','style.css',
  'assets/valley.png','assets/farmer.png','assets/reactions.png','assets/jersey-10.woff2'
]);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const port = Number(process.env.PORT || 58319);
createServer((req,res)=>{
  let name = req.url.split('?')[0].slice(1) || 'index.html';
  if (!files.has(name)) return res.writeHead(404).end();
  readFile(join(__dirname,name),(err,bytes)=>{
    if(err) return res.writeHead(500).end();
    res.writeHead(200,{'Content-Type': types[extname(name)],'Cache-Control':'no-cache'}).end(bytes);
  });
}).listen(port,'127.0.0.1',()=>console.log('Aura Farmer is ready at http://127.0.0.1:'+port+'/'));
