import { expect, test } from '@playwright/test';

test.describe('GearCheck E2E & Zero-Telemetry Suite', () => {
  test('defaults to Dark mode and Vietnamese, toggles to Light and English', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kiểm tra thiết bị ngoại vi');

    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveClass(/light/);

    await page.getByTestId('lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Technical-Grade Online PC Peripheral Diagnostics');
  });

  test('HomePage module cards navigate on card body click while preserving quick-link pills', async ({ page }) => {
    await page.goto('/');
    const box = await page.getByRole('heading', { name: 'Display Test' }).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page).toHaveURL(/\/display$/);

    await page.goto('/');
    await page.getByRole('link', { name: 'Dead Pixel' }).click();
    await expect(page).toHaveURL(/\/display\/pixel-test$/);
  });

  test('Display Hub & Pixel stage keyboard navigation + Resolution metrics', async ({ page }) => {
    await page.goto('/display');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/display/pixel-test');
    await page.getByTestId('launch-display-stage').click();
    const stage = page.getByTestId('display-stage');
    await expect(stage).toBeVisible();

    const firstLabel = await page.getByTestId('display-stage-label').textContent();
    await page.keyboard.press('ArrowRight');
    const secondLabel = await page.getByTestId('display-stage-label').textContent();
    expect(secondLabel).not.toEqual(firstLabel);

    await page.getByTestId('exit-display-stage').click();
    await expect(stage).toBeHidden();

    await page.goto('/display/resolution');
    await expect(page.getByTestId('resolution-metrics')).toBeVisible();
  });

  test('Keyboard key detection, counters, history, and reset with zero outbound telemetry', async ({ page }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/keyboard/key-test');
    await expect(page.getByTestId('kb-tested-count')).toBeVisible();
    await page.keyboard.press('KeyA');
    await page.keyboard.press('KeyS');

    await expect(page.getByTestId('kb-tested-count')).toHaveText('2');
    await expect(page.getByTestId('kb-total-presses')).toHaveText('2');
    await expect(page.getByTestId('kb-last-code')).toHaveText('KeyS');
    await expect(page.getByTestId('kb-history-list')).toContainText('KeyA');

    await page.getByTestId('keyboard-reset').click();
    await expect(page.getByTestId('kb-tested-count')).toHaveText('0');
    await expect(page.getByTestId('kb-total-presses')).toHaveText('0');

    // F1-F12 are captured without reloading or navigating away
    await page.keyboard.press('F1');
    await page.keyboard.press('F3');
    await page.keyboard.press('F5');
    await page.keyboard.press('F12');
    await expect(page).toHaveURL(/\/keyboard\/key-test$/);
    await expect(page.getByTestId('kb-tested-count')).toHaveText('4');
    await expect(page.getByTestId('kb-last-code')).toHaveText('F12');

    expect(externalRequests).toEqual([]);
  });

  test('Mouse button, right-click suppression, wheel scroll, and reset', async ({ page }) => {
    await page.goto('/mouse/button-test');
    const pad = page.getByTestId('mouse-test-pad');

    await pad.click({ button: 'left' });
    await pad.click({ button: 'right' });

    await expect(page.getByTestId('mouse-btn-count-0')).toHaveText('1');
    await expect(page.getByTestId('mouse-btn-count-2')).toHaveText('1');

    await pad.dispatchEvent('wheel', { deltaY: -120 });
    await pad.dispatchEvent('wheel', { deltaY: 120 });
    await expect(page.getByTestId('mouse-scroll-up')).toContainText('1');
    await expect(page.getByTestId('mouse-scroll-down')).toContainText('1');

    await page.getByTestId('mouse-reset').click();
    await expect(page.getByTestId('mouse-btn-count-0')).toHaveText('0');
    await expect(page.getByTestId('mouse-btn-count-2')).toHaveText('0');
  });

  test('Full Gear Check 4-step wizard produces Final Report', async ({ page }) => {
    await page.goto('/full-test');

    // Step 0: Display manual confirmations
    await page.getByTestId('display-pixel-passed').click();
    await page.getByTestId('display-bleed-passed').click();
    await page.getByTestId('display-color-passed').click();
    await page.getByTestId('fulltest-next').click();

    // Step 1: Keyboard
    await page.keyboard.press('KeyW');
    await page.getByTestId('fulltest-next').click();

    // Step 2: Mouse
    await page.getByTestId('fulltest-mouse-pad').click({ button: 'left' });
    await page.getByTestId('fulltest-next').click();

    // Step 3: Final Report
    const report = page.getByTestId('fulltest-report');
    await expect(report).toBeVisible();
    await expect(report).toContainText('Display');
    await expect(report).toContainText('Keyboard');
    await expect(report).toContainText('Mouse');
    await expect(report).toContainText('1 keys');
  });
});
