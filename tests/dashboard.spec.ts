import { expect, test } from '@/fixtures';
import { parseCurrency } from '@/utils/currency';

test.describe('Dashboard', () => {
  test('TC-DASH-001 Verify Dashboard Load', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await expect(page).toHaveURL('/bank/dashboard');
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
    expect(displayedTotal).toBeCloseTo(summed, 2);
  });

  test('TC-DASH-003 Verify Recent Transactions Widget', async ({ dashboardPage, loginAs }) => {
    await loginAs();

    const count = await dashboardPage.recentRows.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(5);

    const timestamps = await dashboardPage.getRecentTransactionTimestamps();
    const sortedNewestFirst = [...timestamps].sort((a, b) => b - a);
    expect(timestamps).toEqual(sortedNewestFirst);
  });

  test('TC-DASH-004 Verify Quick Transfer Link', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await dashboardPage.clickQuickTransfer();
    await expect(page).toHaveURL('/bank/transfer');
  });

  test('TC-DASH-005 Verify Quick Pay Bill Link', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    await dashboardPage.clickQuickBillPay();
    await expect(page).toHaveURL('/bank/bill-pay');
  });

  test('TC-DASH-006 Verify Theme Toggle', async ({ page, dashboardPage, loginAs }) => {
    await loginAs();

    const html = page.locator('html');

    await dashboardPage.clickThemeToggle();
    await expect(html).toHaveClass(/\bdark\b/);

    await dashboardPage.clickThemeToggle();
    await expect(html).not.toHaveClass(/\bdark\b/);
  });
});
