import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import { captureSharePointEvidence } from './capture-sharepoint-evidence.mjs';
import { captureFoundryChatEvidence } from './capture-foundry-chat-evidence.mjs';
const root = path.resolve(import.meta.dirname, '..');
execFileSync(process.execPath, [path.join(root, 'scripts', 'build-visual-harness.mjs')], { stdio: 'inherit' });
const site = path.join(root, 'temp', 'ux-review');
const evidence = path.join(root, 'ux-review', 'evidence');
fs.mkdirSync(evidence, { recursive: true });
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname;
  const file = path.resolve(site, pathname === '/' ? 'index.html' : pathname.slice(1));
  if (!file.startsWith(`${site}${path.sep}`) || !fs.existsSync(file)) { response.writeHead(404); response.end('Not found'); return; }
  response.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/html');
  fs.createReadStream(file).pipe(response);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const records = [];
let sharePointRecords;
let foundryRecords;

function publishedScreenshot(focus, mode, theme, width, panel) {
  if (mode === 'inline' && theme === 'light' && width === 760) {
    if (focus === 'summary') return 'screenshot-inline.png';
    if (['meetings', 'tasks', 'plan'].includes(focus)) return `screenshot-${focus}.png`;
  }
  if (mode === 'fullscreen' && focus === 'summary' && width === 1440) {
    if (theme === 'light' && panel === 'none') return 'screenshot-fullscreen.png';
    if (theme === 'light' && panel === 'settings') return 'screenshot-settings.png';
    if (theme === 'dark' && panel === 'none') return 'screenshot-dark.png';
  }
  return undefined;
}

async function capture(focus, mode, theme, width, panel = 'none') {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme: theme, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    await page.clock.setFixedTime(new Date('2026-10-20T09:00:00Z'));
    await page.goto(`${base}/?${new URLSearchParams({ focus, mode, theme })}`, { waitUntil: 'networkidle' });
    await page.locator('[data-display-mode]').waitFor();
    if (panel === 'settings') {
      await page.getByRole('button', { name: 'Settings', exact: true }).click();
      const settings = page.getByRole('complementary', { name: 'Settings' });
      await settings.waitFor();
      assert.equal(await settings.locator(':scope > .fui-Card').count(), 0);
    }
    if (mode === 'fullscreen' && focus === 'plan') {
      await page.locator('aside[aria-label="Plan my day"]').waitFor();
      await page.waitForFunction(() => !document.querySelector('aside[aria-label="Plan my day"] .fui-Spinner'));
      assert.equal(await page.locator('aside[aria-label="Plan my day"] > .fui-Card').count(), 0);
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await page.keyboard.press('Tab');
    const audit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      brokenImages: [...document.images].filter(image => !image.complete || !image.naturalWidth).length,
      focus: document.activeElement !== document.body,
      visibleFocus: document.querySelector('[data-my-day-view]')?.getAttribute('data-my-day-view') || 'fullscreen',
      inputsLabeled: [...document.querySelectorAll('input,select,textarea')].every(input => input.labels?.length || input.getAttribute('aria-label') || input.getAttribute('aria-labelledby'))
    }));
    assert.deepEqual(errors, [], 'Runtime/page errors');
    assert(!audit.overflow && !audit.brokenImages && audit.focus && audit.inputsLabeled, JSON.stringify({ focus, mode, theme, width, panel, audit }));
    if (mode === 'inline') assert.equal(audit.visibleFocus, focus);
    const published = publishedScreenshot(focus, mode, theme, width, panel);
    const filename = published ?? `${focus}-${mode}-${theme}-${width}-${panel}.png`;
    const screenshotPath = published ? `assets/${filename}` : `ux-review/evidence/${filename}`;
    const bytes = await page.locator('#root').screenshot({ path: path.join(root, screenshotPath), animations: 'disabled' });
    records.push({ focus, mode, theme, width, panel, filename, path: screenshotPath, capturedWidth: bytes.readUInt32BE(16), capturedHeight: bytes.readUInt32BE(20), sha256: crypto.createHash('sha256').update(bytes).digest('hex'), ...audit, runtimeErrors: 0 });
  } finally { await page.close(); }
}
try {
  const expandedHost = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  try {
    await expandedHost.route(`${base}/expanded-host`, route => route.fulfill({ contentType: 'text/html', body: `
      <style>body{margin:0}iframe{display:block;width:100%;height:424px;border:0}</style>
      <iframe title="Copilot panel" src="/?mode=fullscreen"></iframe>` }));
    await expandedHost.goto(`${base}/expanded-host`);
    const dashboard = expandedHost.frameLocator('iframe').locator('[data-display-mode="fullscreen"]');
    await dashboard.waitFor();
    const contentHeight = await dashboard.evaluate(element => element.offsetHeight);
    assert(contentHeight > 700, 'The expanded dashboard must expose its natural height to the host observer.');
    await expandedHost.locator('iframe').evaluate((frame, height) => {
      frame.style.height = `${Math.min(innerHeight, height)}px`;
    }, contentHeight);
    const panel = expandedHost.frameLocator('iframe');
    const footer = await panel.getByRole('link', { name: 'Give feedback' }).boundingBox();
    assert(footer && footer.y > 700, 'The footer should follow the expanded dashboard content.');
    await panel.getByRole('link', { name: 'Give feedback' }).scrollIntoViewIfNeeded();
    assert(await panel.getByRole('link', { name: 'Give feedback' }).isVisible());
  } finally { await expandedHost.close(); }
  const shortDashboard = await browser.newPage({ viewport: { width: 1280, height: 424 }, reducedMotion: 'reduce' });
  try {
    await shortDashboard.goto(`${base}/?mode=fullscreen`);
    await shortDashboard.getByRole('button', { name: 'Plan my day', exact: true }).waitFor();
    assert(await shortDashboard.getByText('Start your day smart', { exact: true }).isVisible(),
      'A wide Copilot panel should retain the banner title even when it is short.');
    const widgets = shortDashboard.getByRole('region', { name: 'Dashboard widgets' });
    const widgetSize = await widgets.evaluate(element => ({ height: element.clientHeight, contentHeight: element.scrollHeight }));
    assert(widgetSize.height > 424 && widgetSize.contentHeight <= widgetSize.height + 1, JSON.stringify(widgetSize));
    const footer = shortDashboard.getByRole('link', { name: 'Give feedback' });
    await footer.scrollIntoViewIfNeeded();
    const footerPosition = await footer.boundingBox();
    assert(footerPosition && footerPosition.y + footerPosition.height <= 424,
      'Page scrolling should reach the footer when the host keeps the iframe short.');
    await shortDashboard.setViewportSize({ width: 380, height: 424 });
    assert(!await shortDashboard.getByText('Start your day smart', { exact: true }).isVisible(),
      'The short, narrow dashboard should retain the compact banner.');
    assert(await shortDashboard.getByRole('button', { name: 'Plan my day', exact: true }).isVisible());
  } finally { await shortDashboard.close(); }
  for (const focus of ['summary', 'meetings', 'tasks', 'news', 'mail', 'plan']) {
    await capture(focus, 'inline', 'light', 760);
    await capture(focus, 'inline', 'light', 340);
    await capture(focus, 'inline', 'dark', 760);
  }
  for (const width of [340, 760, 1440]) for (const theme of ['light', 'dark']) await capture('summary', 'fullscreen', theme, width);
  for (const theme of ['light', 'dark']) {
    await capture('plan', 'fullscreen', theme, 760, 'plan');
    await capture('summary', 'fullscreen', theme, 1440, 'settings');
    await capture('summary', 'fullscreen', theme, 340, 'settings');
  }
  sharePointRecords = await captureSharePointEvidence(browser, base, evidence);
  foundryRecords = await captureFoundryChatEvidence(browser, base, evidence);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
assert.equal(records.length, 30);
assert.equal(foundryRecords.length, 4);
fs.writeFileSync(path.join(root, 'assets', 'foundry-chat-visual-evidence.json'), JSON.stringify({
  states: foundryRecords.length, failures: 0, records: foundryRecords
}, null, 2) + '\n');
console.log('Validated 4 Foundry chat scenarios for SharePoint and Teams.');
const report = { generatedAt: new Date().toISOString(), react: '18.3.1', states: records.length, failures: 0, records };
fs.writeFileSync(path.join(root, 'assets', 'rc0-visual-evidence.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log('Validated 30 My Day focus/width/theme/workspace/panel states with zero runtime, image, label or overflow failures.');
assert.equal(sharePointRecords.length, 20);
fs.writeFileSync(path.join(root, 'assets', 'sharepoint-visual-evidence.json'), JSON.stringify({
  generatedAt: report.generatedAt, states: sharePointRecords.length, failures: 0, records: sharePointRecords
}, null, 2) + '\n');
console.log('Validated My Day web part dialog, viewport thresholds, focus and instance isolation in both themes.');
