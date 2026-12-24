import { expect, test } from '@/fixtures';

test.describe('Transactions', () => {
  test('TC-TXN-001 Verify Transactions Page Load', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await expect(transactionsPage.table).toBeVisible();

    const columns = ['Date', 'Account', 'Description', 'Category', 'Amount'];
    for (const column of columns) {
      await expect(transactionsPage.getColumnHeader(column)).toBeVisible();
    }
  });

  test('TC-TXN-002 Verify Account Filter', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.filterByAccount('Everyday Checking');

    await expect(transactionsPage.rows.first()).toBeVisible();
    await expect(transactionsPage.rows.filter({ hasNotText: 'Everyday Checking' })).toHaveCount(0);
    await expect(transactionsPage.rows.filter({ hasText: 'High-Yield Savings' })).toHaveCount(0);
  });

  test('TC-TXN-003 Verify Search Functionality', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.search('Transfer');

    await expect(transactionsPage.rows.filter({ hasNotText: /Transfer/i })).toHaveCount(0);
    await expect(transactionsPage.rows.first()).toBeVisible();
  });

  test('TC-TXN-004 Verify Date Sorting', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.clickSortByDate();
    let dates = await transactionsPage.getTransactionDates();
    expect(dates.length).toBeGreaterThan(1);
    expect(dates).toEqual([...dates].sort((a, b) => a - b));

    await transactionsPage.clickSortByDate();
    dates = await transactionsPage.getTransactionDates();
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('TC-TXN-005 Verify Pagination', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await expect(transactionsPage.paginationInfo).toContainText(/Showing 1–10 of \d+/);
    await expect(transactionsPage.paginationPrevButton).toBeDisabled();
    const pageOneIds = await transactionsPage.getTransactionIds();
    expect(pageOneIds.length).toBeGreaterThan(0);

    await transactionsPage.paginationNextButton.click();

    await expect(transactionsPage.paginationInfo).toContainText(/Showing 11–\d+ of \d+/);
    await expect(transactionsPage.paginationPrevButton).toBeEnabled();
    await expect(transactionsPage.paginationNextButton).toBeDisabled();
    const pageTwoIds = await transactionsPage.getTransactionIds();
    expect(pageTwoIds.length).toBeGreaterThan(0);
    expect(pageTwoIds.some((id) => pageOneIds.includes(id))).toBe(false);

    await transactionsPage.paginationPrevButton.click();

    await expect(transactionsPage.paginationInfo).toContainText(/Showing 1–10 of \d+/);
    await expect(transactionsPage.paginationPrevButton).toBeDisabled();
    expect(await transactionsPage.getTransactionIds()).toEqual(pageOneIds);
  });

  test('TC-TXN-006 Verify Empty State', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.search('XYZ123NonExistent');

    await expect(transactionsPage.emptyMessage).toBeVisible();
    await expect(transactionsPage.rows).toHaveCount(0);
  });
});
