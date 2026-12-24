import { expect, test } from '@/fixtures';

const CHECKING_ACCOUNT = 'Everyday Checking';
const SAVINGS_ACCOUNT = 'High-Yield Savings';

test.describe('Accounts', () => {
  test('TC-ACC-001 Verify Accounts List Load', async ({ accountsPage, loginAs }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    await expect(accountsPage.rows.first()).toBeVisible();

    const checking = accountsPage.getAccountRow(CHECKING_ACCOUNT);
    const savings = accountsPage.getAccountRow(SAVINGS_ACCOUNT);

    await expect(checking).toBeVisible();
    await expect(savings).toBeVisible();
    await expect(checking.getByTestId('account-row-type-badge')).toHaveText('Checking');
    await expect(savings.getByTestId('account-row-type-badge')).toHaveText('Savings');
  });

  test('TC-ACC-002 Verify Account Details Display', async ({
    page,
    accountsPage,
    accountDetailPage,
    loginAs,
  }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    const accountId = await accountsPage.getAccountId(CHECKING_ACCOUNT);
    await accountsPage.clickViewAccount(CHECKING_ACCOUNT);

    await expect(page).toHaveURL(`/bank/accounts/${accountId}`);
    await expect(accountDetailPage.heading).toHaveText(CHECKING_ACCOUNT);
    await expect(accountDetailPage.typeBadge).toHaveText('Checking');
    await expect(accountDetailPage.maskedNumber).toHaveText(/^\*{4}\d{4}$/);
  });

  test('TC-ACC-003 Verify Overdraft Banner', async ({ accountsPage, loginAs }) => {
    await loginAs('overdraft_user');
    await accountsPage.navigateToAccounts();

    await expect(accountsPage.getOverdrawnBadge(CHECKING_ACCOUNT)).toBeVisible();
    expect(await accountsPage.getAccountBalance(CHECKING_ACCOUNT)).toBeLessThan(0);
  });

  test('TC-ACC-004 Verify Frozen Account Alert', async ({ accountsPage, loginAs }) => {
    await loginAs('frozen_user');
    await accountsPage.navigateToAccounts();

    await expect(accountsPage.frozenBanner).toBeVisible();
    await expect(accountsPage.frozenBanner).toContainText('Account Frozen');
  });

  test('TC-ACC-006 Verify Add Account Functionality', async ({ accountsPage, loginAs }) => {
    await loginAs();
    await accountsPage.navigateToAccounts();

    const newName = `Vacation Savings ${Date.now()}`;

    await accountsPage.addAccount(newName, 'Savings', '500');

    const newRow = accountsPage.getAccountRow(newName);
    await expect(newRow).toHaveCount(1);
    await expect(newRow.getByTestId('account-row-type-badge')).toHaveText('Savings');
    await expect(newRow.getByTestId('account-row-balance')).toHaveText('$500.00');
  });
});
