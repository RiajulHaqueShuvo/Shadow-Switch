// Joins screenshots into one contact sheet. Usage: node tools/sheet.mjs out.png a.png b.png ...
import { launch, OUT } from './lib.mjs'; import { readFileSync } from 'node:fs';
const [out, ...f] = process.argv.slice(2); const b = await launch(); const p = await b.newPage(); await p.setViewport({ width: 1600, height: 100 });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#000">${f.map((x) => `<img style="width:100%" src="data:image/png;base64,${readFileSync(OUT + x).toString('base64')}">`).join('')}`); await p.screenshot({ path: OUT + out, fullPage: true }); await b.close();
