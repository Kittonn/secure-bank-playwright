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
    expect(dates).toEqual([...dates].sort((a, b) => a - b));

    await transactionsPage.clickSortByDate();
    dates = await transactionsPage.getTransactionDates();
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('TC-TXN-005 Verify Pagination', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    const firstRowOnFirstPage = await transactionsPage.rows.first().innerText();

    await transactionsPage.paginationNextButton.click();
    await expect(transactionsPage.paginationInfo).toContainText(/11–\d+/);
    await expect(transactionsPage.rows.first()).not.toHaveText(firstRowOnFirstPage, {
      useInnerText: true,
    });

    await transactionsPage.paginationPrevButton.click();
    await expect(transactionsPage.paginationInfo).toContainText(/\b1–10\b/);
    await expect(transactionsPage.rows.first()).toHaveText(firstRowOnFirstPage, {
      useInnerText: true,
    });
  });

  test('TC-TXN-006 Verify Empty State', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.search('XYZ123NonExistent');

    await expect(transactionsPage.emptyMessage).toBeVisible();
    await expect(transactionsPage.rows).toHaveCount(0);
  });
});
