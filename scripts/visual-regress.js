// scripts/visual-regress.js
// Simple Playwright script to capture screenshots of AI dialogs for visual regression.
// Usage:
// 1) Install Playwright: npm i -D playwright
// 2) Start the dev server: npm run dev (or ensure app is served at http://localhost:5173)
// 3) Run: node scripts/visual-regress.js

const { chromium } = require('playwright');
(async () => {
  const base = process.env.VISUAL_BASE_URL || 'http://localhost:5173';
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  try {
    await page.goto(base, { waitUntil: 'networkidle' });
    // Wait for app to load
    await page.waitForTimeout(1000);

    // Navigate to dashboard if necessary (adjust selector as your app uses)
    // Open Explain My Results quick action
    const explainCard = await page.$('text=Explain My Results');
    if (explainCard) {
      await explainCard.click();
      await page.waitForTimeout(500);
      // Fill inputs
      await page.fill('#ai-psa', '3.5');
      await page.fill('#ai-gleason', '3+4');
      await page.click('text=Generate Explanation');
      // wait for result area
      await page.waitForSelector('text=Summary', { timeout: 8000 });
      await page.screenshot({ path: 'screenshots/explain-results.png', fullPage: false });
      console.log('Saved screenshots/explain-results.png');
      // Close dialog
      await page.click('button[aria-label="Close"]', { timeout: 2000 }).catch(() => {});
    }

    // Open Treatment Options quick action
    const treatCard = await page.$('text=Treatment Options');
    if (treatCard) {
      await treatCard.click();
      await page.waitForTimeout(500);
      await page.fill('#ai-diagnosis', 'Localized prostate cancer');
      await page.fill('#ai-concerns', 'Concerned about side effects');
      await page.click('text=Show Options');
      await page.waitForSelector('text=Options', { timeout: 8000 });
      await page.screenshot({ path: 'screenshots/treatment-options.png', fullPage: false });
      console.log('Saved screenshots/treatment-options.png');
    }

  } catch (err) {
    console.error('Visual regression script failed:', err);
  } finally {
    await browser.close();
  }
})();
