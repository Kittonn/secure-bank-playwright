import { expect, test } from '@/fixtures';

test.describe('Accounts', () => {
  test('TC-ACC-001 Verify Accounts List Load', async ({ accountsPage, loginAs }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    await expect(accountsPage.rows.first()).toBeVisible();
    const checking = accountsPage.getAccountRow('Everyday Checking');
    const savings = accountsPage.getAccountRow('High-Yield Savings');
    await expect(checking).toBeVisible();
    await expect(savings).toBeVisible();
    await expect(checking.getByRole('cell', { name: 'Checking', exact: true })).toHaveText(
      'Checking',
    );
    await expect(savings.getByRole('cell', { name: 'Savings', exact: true })).toHaveText('Savings');
  });

  test('TC-ACC-002 Verify Account Details Display', async ({ page, accountsPage, loginAs }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    await accountsPage
      .getAccountRow('Everyday Checking')
      .getByRole('button', { name: 'View' })
      .click();
    await expect(page).toHaveURL(/\/bank\/accounts\/acc-checking-1$/);
    await expect(page.getByRole('heading', { name: 'Everyday Checking', level: 1 })).toHaveText(
      'Everyday Checking',
    );
    await expect(page.getByText('Checking', { exact: true })).toHaveText('Checking');
    await expect(page.getByText(/\*{4}\d{4}/)).toBeVisible();
  });

  test('TC-ACC-003 Verify Overdraft Banner', async ({ accountsPage, loginAs }) => {
    await loginAs('overdraft_user');
    await accountsPage.navigateToAccounts();

    const checkingRow = accountsPage.getAccountRow('Everyday Checking');
    await expect(checkingRow.getByRole('cell', { name: 'Overdrawn', exact: true })).toBeVisible();
    await expect(checkingRow.getByRole('cell', { name: /-\$/ })).toContainText('-');
  });

  test('TC-ACC-004 Verify Frozen Account Alert', async ({ accountsPage, loginAs }) => {
    await loginAs('frozen_user');
    await accountsPage.navigateToAccounts();

    await expect(accountsPage.frozenBanner).toBeVisible();
    await expect(accountsPage.frozenBanner).toContainText('Account Frozen');
  });

  test('TC-ACC-005 Verify Copy Account Number', async ({
    page,
    context,
    accountsPage,
    loginAs,
  }) => {
    test.fail(
      true,
      'Accounts page has no copy-account-number control, so copying/clipboard feedback cannot be verified.',
    );
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await loginAs();
    await accountsPage.navigateToAccounts();

    const copyButton = page.getByRole('button', { name: /copy/i }).first();
    await expect(copyButton).toBeVisible();
    await copyButton.click();

    await expect(page.getByText(/copied|copy success/i)).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toMatch(/\d{4}/);
  });

  test('TC-ACC-006 Verify Add Account Functionality', async ({ accountsPage, loginAs }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    await accountsPage.addAccount('Vacation Savings', 'Savings', '500');

    const newRow = accountsPage.getAccountRow('Vacation Savings');
    await expect(newRow).toBeVisible();
    await expect(newRow.getByRole('cell', { name: 'Savings', exact: true })).toHaveText('Savings');
    await expect(newRow.getByRole('cell', { name: /\$/ })).toContainText('$500.00');
  });
});
