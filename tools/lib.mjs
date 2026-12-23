import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import { existsSync, mkdirSync } from 'node:fs';
export const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replace(/%20/g, ' '); mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => existsSync(p));
export async function serve() { const s = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }); return { url: s.resolvedUrls.local[0], close: () => s.close() }; }
export const launch = () => puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
export async function open(browser, url, vp, save) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage(); await page.setViewport(vp); const errors = []; page.on('pageerror', (e) => errors.push(e.stack || String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  if (save) await page.evaluateOnNewDocument((s) => localStorage.setItem('shadow-switch-save-v1', s), JSON.stringify(save));
  await page.goto(url, { waitUntil: 'load' }); await page.waitForFunction(() => window.SHADOW?.game.scene.isActive('Camp'), { timeout: 20000 }); return { page, errors };
}
export const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
