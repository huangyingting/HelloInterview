import { test, expect, type Page } from './browser-fixtures';
import { browserProAccount } from './browser-account';
import { rubricFor } from '../shared/rubrics';

async function signIn(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email address', { exact: true }).fill(browserProAccount.email);
  await page.getByLabel('Password', { exact: true }).fill(browserProAccount.password);
  await page.getByRole('button', { name: 'Sign in with password', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

const navigationProbe = rubricFor('system-design').dimensions.find(d => d.id === 'navigation')!.probe;
const opening = 'The API is POST /links and a table in the database stores each code. A redirect service sits behind a load balancer with a cache in front of storage. Codes come from a hash and stay unique.';

test('a mock interview probes the missing signal and reports quoted evidence against the level bar', async ({ page }, testInfo) => {
  const failures: string[] = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => { if (response.status() >= 500 && response.url().includes('/api/')) failures.push(`HTTP ${response.status()} ${new URL(response.url()).pathname}`); });
  await signIn(page);
  await page.goto('/premium/mock?problem=short-links&company=Meta&level=Senior');
  await page.getByRole('button', { name: 'Start mock interview' }).click();
  await expect(page).toHaveURL(/\/premium\/mock\/[0-9a-f-]+$/);
  await page.getByLabel('Mock answer').fill(opening);
  await page.getByRole('button', { name: 'Submit and continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: new RegExp(navigationProbe.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })).toBeVisible();
  await page.getByLabel('Mock answer').fill('I would add more servers and a bigger cache so that everything keeps working for everyone.');
  await page.getByRole('button', { name: 'Submit and continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Let’s go deeper/ })).toBeVisible();
  await page.getByLabel('Mock answer').fill('First, I assume 10k reads per second. To summarize, the cache absorbs reads and the database keeps the mapping.');
  await page.getByRole('button', { name: 'Finish interview' }).click();

  const verdict = page.getByRole('region', { name: /the bar|No evidence/ }).first();
  await expect(verdict).toContainText('SENIOR BAR');
  await expect(verdict).toContainText('not a prediction of any company');
  const failing = page.getByRole('region', { name: 'What would keep you below the bar' });
  await expect(failing).toBeVisible();
  await expect(failing.getByRole('link', { name: 'Study the lesson' }).first()).toHaveAttribute('href', /^\/learn\/system-design\//);
  const evidence = page.getByRole('region', { name: 'Evidence by dimension' });
  await expect(evidence.locator('article')).toHaveCount(4);
  await expect(evidence.locator('blockquote').filter({ hasText: 'The API is POST /links' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('mock-assessment-report.png'), fullPage: true });

  await page.goto('/premium/mock');
  await expect(page.locator('.premium-archive').first()).toContainText(/the bar|No evidence/);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goBack();
  await expect(page.getByRole('region', { name: 'Evidence by dimension' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  expect(failures).toEqual([]);
});
