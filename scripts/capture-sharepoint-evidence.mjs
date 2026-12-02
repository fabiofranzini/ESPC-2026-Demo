import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';

const viewportAtThreshold = { width: 960, height: 720 };

async function assertDialogSize(dialog, viewport) {
  const size = await dialog.boundingBox();
  assert(size, 'The dashboard dialog is visible.');
  assert(Math.abs(size.width - viewport.width * 0.95) <= 1, JSON.stringify(size));
  assert(Math.abs(size.height - viewport.height * 0.95) <= 1, JSON.stringify(size));
  return { width: size.width, height: size.height };
}

async function assertNoOverflow(locator) {
  assert(await locator.evaluate(element => element.scrollWidth <= element.clientWidth + 1));
}

async function assertPanelCard(panel) {
  const card = panel.locator(':scope > .fui-Card');
  await card.waitFor();
  const metrics = await card.evaluate(element => {
    const column = element.parentElement;
    const slot = column.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const border = getComputedStyle(element, '::after');
    return {
      columnWidth: slot.width,
      columnHeight: slot.height,
      dashboardHeight: column.parentElement.getBoundingClientRect().height,
      top: bounds.top - slot.top,
      right: slot.right - bounds.right,
      bottom: slot.bottom - bounds.bottom,
      left: bounds.left - slot.left,
      horizontalToken: parseFloat(style.getPropertyValue('--spacingHorizontalM')),
      verticalToken: parseFloat(style.getPropertyValue('--spacingVerticalM')),
      borderRadius: parseFloat(style.borderTopLeftRadius),
      largeRadiusToken: parseFloat(style.getPropertyValue('--borderRadiusLarge')),
      background: style.backgroundColor,
      dashboardBackground: getComputedStyle(column.parentElement).backgroundColor,
      borderColor: border.borderTopColor,
      shadow: style.boxShadow
    };
  });
  assert.equal(metrics.columnWidth, 380);
  assert.equal(metrics.columnHeight, metrics.dashboardHeight);
  assert.equal(metrics.left, metrics.horizontalToken);
  assert.equal(metrics.right, metrics.horizontalToken);
  assert.equal(metrics.top, metrics.verticalToken);
  assert.equal(metrics.bottom, metrics.verticalToken);
  assert.equal(metrics.borderRadius, metrics.largeRadiusToken);
  assert.notEqual(metrics.background, 'rgba(0, 0, 0, 0)');
  assert.notEqual(metrics.background, metrics.dashboardBackground);
  assert.equal(metrics.borderColor, 'rgba(0, 0, 0, 0)');
  assert.notEqual(metrics.shadow, 'none');
  return metrics;
}

async function assertPanelScroll(panel, dialog) {
  const surface = await dialog.elementHandle();
  const originalHeight = await surface.evaluate(element => element.style.height);
  try {
    // Constrain the available height to exercise overflow even when all suggestions fit.
    await surface.evaluate(element => { element.style.height = '320px'; });
    const result = await panel.locator(':scope > .fui-Card').evaluate(card => {
      const [header, body, footer] = card.children;
      const initialTop = header.getBoundingClientRect().top;
      const initialBottom = footer.getBoundingClientRect().bottom;
      body.scrollTop = body.scrollHeight;
      return {
        scrolled: body.scrollTop > 0,
        headerStayed: header.getBoundingClientRect().top === initialTop,
        footerStayed: footer.getBoundingClientRect().bottom === initialBottom,
        footerVisible: initialBottom <= card.getBoundingClientRect().bottom
      };
    });
    assert.deepEqual(result, { scrolled: true, headerStayed: true, footerStayed: true, footerVisible: true });
  } finally {
    await surface.evaluate((element, height) => { element.style.height = height; }, originalHeight);
  }
}

async function assertStreamingScroll(plan) {
  const body = plan.locator(':scope > .fui-Card > :nth-child(2)');
  await body.evaluate(element => { element.style.maxHeight = '170px'; });
  const advance = () => plan.page().evaluate(() => window.dispatchEvent(new Event('my-day-review-plan-step')));
  const scrollPosition = () => body.evaluate(async element => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const top = element.scrollTop;
    return { top, atBottom: top > 0 && Math.abs(element.scrollHeight - element.clientHeight - top) <= 1 };
  });
  const scrollTo = atBottom => body.evaluate((element, bottom) => new Promise(resolve => {
    element.addEventListener('scroll', resolve, { once: true });
    element.scrollTop = bottom ? element.scrollHeight : 0;
  }), atBottom);

  await advance();
  await plan.getByText('Prepare for', { exact: true }).waitFor();
  assert((await scrollPosition()).atBottom, 'The scrollable body follows newly streamed priorities.');

  await advance();
  await plan.getByRole('heading', { name: 'Why this plan' }).waitFor();
  assert((await scrollPosition()).atBottom, 'The scrollable body follows the explanation when it first appears.');

  await scrollTo(false);
  await advance();
  await plan.getByText('Review mail', { exact: true }).waitFor();
  assert.equal((await scrollPosition()).top, 0, 'Reading earlier content pauses auto-scroll.');

  await scrollTo(true);
  await advance();
  await plan.getByText('Generated by Work IQ using your dashboard snapshot.').waitFor();
  assert((await scrollPosition()).atBottom, 'Returning to the bottom follows the rest of the explanation.');
}

async function waitForFocus(locator) {
  const element = await locator.elementHandle();
  await locator.page().waitForFunction(target => target === document.activeElement, element);
}

async function assertWidgetScroll(dashboard, settingsButton, closeButton) {
  const widgets = dashboard.getByRole('region', { name: 'Dashboard widgets' });
  const fade = (above, below) => dashboard.locator(`[data-scroll-above="${above}"][data-scroll-below="${below}"]`);
  const scrollTo = fraction => widgets.evaluate((element, amount) => {
    element.scrollTop = (element.scrollHeight - element.clientHeight) * amount;
  }, fraction);
  const fixedControls = [
    settingsButton, closeButton,
    dashboard.getByRole('button', { name: 'Plan my day', exact: true }),
    dashboard.getByRole('button', { name: 'Ask my day', exact: true }),
    dashboard.getByText('AI-generated data for the scenario demo', { exact: true })
  ];
  const fixedPositions = () => Promise.all(fixedControls.map(control => control.boundingBox()));
  const before = await fixedPositions();
  assert(before.every(Boolean));
  await fade(false, true).waitFor();
  assert(await widgets.evaluate(element => element.scrollHeight > element.clientHeight));
  assert(await widgets.evaluate(element => {
    const fade = getComputedStyle(element.parentElement, '::after');
    return fade.opacity === '1' && fade.backgroundImage.includes('linear-gradient') && fade.pointerEvents === 'none';
  }));
  await scrollTo(0.5);
  await fade(true, true).waitFor();
  await scrollTo(1);
  await fade(true, false).waitFor();
  assert.deepEqual(await fixedPositions(), before, 'The header, toolbar and footer stay fixed.');
  assert.equal(await dashboard.evaluate(element => element.firstElementChild.scrollTop), 0);
  await scrollTo(0);
  await fade(false, true).waitFor();
}

async function screenshot(locator, evidence, filename) {
  const bytes = await locator.screenshot({ path: path.join(evidence, filename), animations: 'disabled' });
  return { filename, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
}

export async function captureSharePointEvidence(browser, base, evidence) {
  const records = [];
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: viewportAtThreshold, colorScheme: theme, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    try {
      await page.clock.setFixedTime(new Date('2026-10-20T09:00:00Z'));
      await page.goto(base + '/?host=sharepoint&instances=2&stream=manual&theme=' + theme, { waitUntil: 'networkidle' });
      const first = page.locator('[data-review-webpart="first"]');
      const second = page.locator('[data-review-webpart="second"]');
      const firstOpener = first.getByRole('button', { name: 'Open full view' });
      const secondOpener = second.getByRole('button', { name: 'Open full view' });
      const firstHeading = first.getByRole('heading', { name: 'My Day', exact: true });
      const dialog = page.getByRole('dialog');
      const dashboard = dialog.locator('[data-display-mode="fullscreen"]');

      await firstOpener.waitFor();
      assert.equal(await firstOpener.count(), 1);
      const column = await first.boundingBox();
      assert(column && column.width <= 360);
      await assertNoOverflow(first);
      records.push({ theme, state: 'compact', ...await screenshot(first, evidence, 'sharepoint-compact-' + theme + '.png') });

      await first.getByRole('button', { name: /^Tasks/ }).click();
      const firstTask = first.getByRole('checkbox').first();
      const taskLabel = await firstTask.getAttribute('aria-label');
      assert(taskLabel);
      await firstTask.check();
      await firstOpener.focus();
      await page.keyboard.press('Enter');
      await dialog.waitFor();
      assert.equal(await page.getByRole('dialog', { name: 'My Day', exact: true }).count(), 1);
      assert.equal(await dialog.getByRole('heading', { name: 'My Day', exact: true }).count(), 0);
      const settingsButton = dialog.getByRole('button', { name: 'Settings', exact: true });
      const closeButton = dialog.getByRole('button', { name: 'Close', exact: true });
      const settingsBox = await settingsButton.boundingBox();
      const closeBox = await closeButton.boundingBox();
      assert(settingsBox && closeBox && closeBox.x >= settingsBox.x + settingsBox.width
        && Math.abs(closeBox.y - settingsBox.y) <= 1, 'Close sits directly to the right of Settings.');
      await settingsButton.focus();
      await page.keyboard.press('Tab');
      await waitForFocus(closeButton);
      const size = await assertDialogSize(dialog, viewportAtThreshold);
      const palette = await dashboard.evaluate(element => {
        const dialog = element.closest('[role="dialog"]');
        const style = getComputedStyle(dialog);
        const backdrop = dialog.parentElement?.querySelector('.fui-DialogSurface__backdrop');
        return {
          surface: style.backgroundColor,
          dashboard: getComputedStyle(element).backgroundColor,
          font: getComputedStyle(element).fontFamily,
          themeToken: style.getPropertyValue('--colorNeutralBackground2').trim(),
          backdrop: backdrop && getComputedStyle(backdrop).backgroundColor
        };
      });
      assert(palette.themeToken, 'The dialog portal must inherit Fluent theme tokens.');
      assert.match(palette.font, /Segoe UI/i);
      assert.notEqual(palette.surface, 'rgba(0, 0, 0, 0)');
      assert.equal(palette.surface, palette.dashboard, 'The dialog and dashboard must share a background.');
      assert(palette.backdrop && palette.backdrop !== 'rgba(0, 0, 0, 0)', 'The modal backdrop must dim the page.');
      await assertWidgetScroll(dashboard, settingsButton, closeButton);
      await assertNoOverflow(dialog);
      await dashboard.getByRole('checkbox', { name: taskLabel }).first().waitFor();
      assert(await dashboard.getByRole('checkbox', { name: taskLabel }).first().isChecked());
      for (let i = 0; i < 16; i++) {
        await page.keyboard.press('Tab');
        assert(await dialog.evaluate(element => element.contains(document.activeElement)));
      }
      await closeButton.focus();
      await dashboard.getByRole('region', { name: 'Dashboard widgets' }).evaluate(element => { element.scrollTop = 0; });
      records.push({ theme, state: 'dialog-at-threshold', size, palette, ...await screenshot(dialog, evidence, 'sharepoint-dialog-' + theme + '.png') });

      await dialog.getByRole('button', { name: 'Settings', exact: true }).click();
      const settings = dialog.getByRole('complementary', { name: 'Settings' });
      await settings.getByRole('switch', { name: /Celsius/ }).click();
      await settings.getByRole('switch', { name: /Fahrenheit/ }).waitFor();
      const settingsCard = await assertPanelCard(settings);
      records.push({ theme, state: 'settings-card-at-threshold', settingsCard, ...await screenshot(settings, evidence, 'sharepoint-settings-card-' + theme + '.png') });
      await assertPanelScroll(settings, dialog);
      await settings.getByRole('button', { name: 'Close panel' }).click();
      const planTrigger = dialog.getByRole('button', { name: 'Plan my day', exact: true });
      await planTrigger.click();
      const plan = dialog.getByRole('complementary', { name: 'Plan my day' });
      await plan.waitFor();
      const skeleton = plan.locator('[data-plan-skeleton]');
      await skeleton.waitFor();
      assert.equal(await skeleton.locator('div').first().evaluate(element => getComputedStyle(element).animationName), 'none');
      records.push({ theme, state: 'plan-stream-loading', ...await screenshot(plan, evidence, 'sharepoint-plan-loading-' + theme + '.png') });
      await page.evaluate(() => window.dispatchEvent(new Event('my-day-review-plan-step')));
      await plan.getByText('Prepare for', { exact: true }).waitFor();
      assert.equal(await skeleton.count(), 1);
      assert.equal(await plan.getByRole('heading', { name: 'Why this plan' }).count(), 0);
      records.push({ theme, state: 'plan-stream-partial', ...await screenshot(plan, evidence, 'sharepoint-plan-streaming-' + theme + '.png') });
      await page.evaluate(() => window.dispatchEvent(new Event('my-day-review-plan-step')));
      const explanation = plan.getByRole('heading', { name: 'Why this plan' }).locator('..');
      await explanation.locator('strong').getByText('Prepare for the meeting first.').waitFor();
      assert.equal(await explanation.getAttribute('aria-busy'), 'true');
      assert.equal(await explanation.locator('li').count(), 1);
      assert.equal(await plan.getByText('Generated by Work IQ using your dashboard snapshot.').count(), 0);
      assert.equal(await skeleton.count(), 0);
      records.push({ theme, state: 'plan-stream-explanation', ...await screenshot(explanation, evidence, 'sharepoint-plan-explanation-' + theme + '.png') });
      await page.evaluate(() => window.dispatchEvent(new Event('my-day-review-plan-step')));
      await explanation.getByText('Review mail', { exact: true }).waitFor();
      await page.evaluate(() => window.dispatchEvent(new Event('my-day-review-plan-step')));
      await plan.getByText('Generated by Work IQ using your dashboard snapshot.').waitFor();
      assert.equal(await skeleton.count(), 0);
      assert.equal(await explanation.getAttribute('aria-busy'), 'false');
      await explanation.locator('strong').getByText('Prepare for the meeting first.').waitFor();
      assert.equal(await explanation.locator('li').count(), 2);
      assert.equal(await explanation.locator('a, img').count(), 0);
      const planCard = await assertPanelCard(plan);
      records.push({ theme, state: 'plan-card-at-threshold', planCard, ...await screenshot(plan, evidence, 'sharepoint-plan-card-' + theme + '.png') });
      await assertPanelScroll(plan, dialog);
      await plan.getByRole('button', { name: 'Close panel' }).click();
      await waitForFocus(planTrigger);
      await planTrigger.click();
      await skeleton.waitFor();
      await assertStreamingScroll(plan);
      await plan.getByRole('button', { name: 'Close panel' }).click();
      await waitForFocus(planTrigger);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await waitForFocus(firstOpener);
      assert(await firstTask.isChecked());

      await second.getByRole('button', { name: /^Tasks/ }).click();
      assert(!await second.getByRole('checkbox', { name: taskLabel }).isChecked());
      await secondOpener.click();
      await page.getByRole('dialog', { name: 'Second My Day' }).waitFor();
      await dialog.getByRole('button', { name: 'Settings', exact: true }).click();
      await dialog.getByRole('switch', { name: /Celsius/ }).waitFor();
      await dialog.getByRole('button', { name: 'Close', exact: true }).press('Enter');
      await dialog.waitFor({ state: 'hidden' });
      await waitForFocus(secondOpener);

      const largerViewport = { width: 1440, height: 900 };
      await page.setViewportSize(largerViewport);
      await firstOpener.click();
      await dialog.waitFor();
      await assertDialogSize(dialog, largerViewport);
      await dialog.getByRole('button', { name: 'Settings', exact: true }).click();
      await dialog.getByRole('switch', { name: /Fahrenheit/ }).waitFor();
      await dialog.getByRole('button', { name: 'Close panel' }).click();
      await planTrigger.click();
      records.push({ theme, state: 'plan-card-wide', viewport: largerViewport, planCard: await assertPanelCard(plan) });
      await plan.getByRole('button', { name: 'Close panel' }).click();

      for (const small of [{ width: 959, height: 720 }, { width: 960, height: 719 }]) {
        await page.setViewportSize(small);
        await dialog.waitFor({ state: 'hidden' });
        await firstOpener.waitFor({ state: 'hidden' });
        await secondOpener.waitFor({ state: 'hidden' });
        await waitForFocus(firstHeading);
        assert(await firstTask.isChecked());
        records.push({ theme, state: 'closed-on-resize', viewport: small });
        await page.setViewportSize(viewportAtThreshold);
        await firstOpener.waitFor();
        assert.equal(await dialog.count(), 0, 'Resizing back must not reopen the dialog.');
        await firstOpener.click();
        await dialog.waitFor();
      }
      await page.mouse.click(5, 5);
      await dialog.waitFor({ state: 'hidden' });
      await waitForFocus(firstOpener);

      const title = 'My Day for the extended SharePoint authoring and design team';
      await page.evaluate(value => window.__MY_DAY_REVIEW__.render({ title: value }), title);
      await first.getByRole('heading', { name: title }).waitFor();
      assert(await firstTask.isChecked(), 'Changing the title must not reset the compact task view.');
      await assertNoOverflow(first);
      await firstOpener.click();
      await page.getByRole('dialog', { name: title }).waitFor();
      await settingsButton.click();
      for (const name of ['Agenda', 'Tasks', 'Important mail', 'News', 'Quick actions']) {
        await settings.getByRole('checkbox', { name, exact: true }).uncheck();
      }
      await settings.getByRole('button', { name: 'Close panel' }).click();
      await dashboard.locator('[data-scroll-above="false"][data-scroll-below="false"]').waitFor();
      assert(await dashboard.getByRole('region', { name: 'Dashboard widgets' })
        .evaluate(element => element.scrollHeight === element.clientHeight));
      assert.deepEqual(errors, [], 'SharePoint runtime/page errors.');
    } finally {
      await page.close();
    }
  }
  const surfaces = records.filter(record => record.palette).map(record => record.palette.surface);
  assert.notEqual(surfaces[0], surfaces[1], 'The dialog must render both light and dark surfaces.');
  return records;
}
