import { expect, test } from '@/fixtures';
import { parseCurrency } from '@/pages/helpers';

test.describe('Dashboard', () => {
  test('TC-DASH-001 Verify Dashboard Load', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await expect(page).toHaveURL(/\/bank\/dashboard$/);
    await expect(dashboardPage.welcomeMessage).toBeVisible();
    await expect(dashboardPage.welcomeMessage).toContainText('Welcome back');
  });

  test('TC-DASH-002 Verify Total Balance Display', async ({
    dashboardPage,
    accountsPage,
    loginAs,
  }) => {
    await loginAs();

    const displayedTotal = parseCurrency(await dashboardPage.netWorthValue.innerText());

    await accountsPage.navigateToAccounts();
    const balances = await accountsPage.getAccountBalances();
    const summed = balances.reduce((sum, balance) => sum + balance, 0);

    expect(balances.length).toBeGreaterThan(0);
    expect(displayedTotal).toBe(summed);
  });

  test('TC-DASH-003 Verify Recent Transactions Widget', async ({ dashboardPage, loginAs }) => {
    await loginAs();

    const count = await dashboardPage.recentRows.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(5);

    const dateTexts = await dashboardPage.getRecentTransactionDates();
    const timestamps = dateTexts.map((text) => new Date(text).getTime());
    const sortedDesc = [...timestamps].sort((a, b) => b - a);
    expect(timestamps).toEqual(sortedDesc);
  });

  test('TC-DASH-004 Verify Quick Transfer Link', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await dashboardPage.quickTransfer.click();
    await expect(page).toHaveURL(/\/bank\/transfer$/);
  });

  test('TC-DASH-005 Verify Quick Pay Bill Link', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await dashboardPage.quickBillPay.click();
    await expect(page).toHaveURL(/\/bank\/bill-pay$/);
  });

  test('TC-DASH-006 Verify Theme Toggle', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    const html = page.locator('html');
    await expect(html).not.toHaveClass(/\bdark\b/);

    await dashboardPage.themeToggle.click();
    await expect
      .poll(async () => (await html.getAttribute('class')) ?? '', { timeout: 3000 })
      .toMatch(/\bdark\b/);

    await dashboardPage.themeToggle.click();
    await expect
      .poll(async () => (await html.getAttribute('class')) ?? '', { timeout: 3000 })
      .not.toMatch(/\bdark\b/);
  });
});
