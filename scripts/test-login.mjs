import playwright from 'playwright';
import fs from 'node:fs';

async function main() {
  const browser = await playwright.chromium.launch({
    headless: true,
    channel: 'chrome',
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('Navigating to signup...');
  await page.goto('http://localhost:5173/signup');
  await page.waitForLoadState('networkidle');

  // Fill in test customer details
  const testEmail = `test_responsive_${Date.now()}@example.com`;
  const testPassword = 'Password123!';

  console.log(`Attempting signup with ${testEmail}...`);
  await page.fill('input[placeholder="e.g. Fatima Ali"]', 'Test Customer');
  await page.fill('input[type="email"]', testEmail);
  await page.fill('input[type="password"]', testPassword);

  await page.click('button[type="submit"]');

  // Wait for redirect to /account or error
  try {
    await page.waitForURL('**/account', { timeout: 8000 });
    console.log('Successfully signed up and redirected to /account!');
    
    // Save storage state
    await context.storageState({ path: 'qa-report/customer.auth.json' });
    console.log('Saved storage state to qa-report/customer.auth.json');
  } catch (err) {
    console.log('URL after submit:', page.url());
    const errorText = await page.evaluate(() => {
      const el = document.querySelector('.bg-\\[\\#F8D7DA\\]');
      return el ? el.textContent : null;
    });
    console.log('Error message on page (if any):', errorText);
  }

  await browser.close();
}

main().catch(console.error);
