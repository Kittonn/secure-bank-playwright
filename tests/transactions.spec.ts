import { expect, test } from '@/fixtures';

test.describe('Transactions', () => {
  test('TC-TXN-001 Verify Transactions Page Load', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await expect(transactionsPage.table).toBeVisible();
    const headers = await transactionsPage.table.getByRole('columnheader').allInnerTexts();
    const normalized = headers.map((text) => text.trim().toLowerCase());
    for (const column of ['date', 'account', 'description', 'category', 'amount']) {
      expect(normalized.some((header) => header.startsWith(column))).toBe(true);
    }
    await expect(transactionsPage.rows.first()).toBeVisible();
  });

  test('TC-TXN-002 Verify Account Filter', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.filterTransactionsByAccount('Everyday Checking');

    const count = await transactionsPage.rows.count();
    expect(count).toBeGreaterThan(0);
    const rows = await transactionsPage.rows.allInnerTexts();
    for (const row of rows) {
      expect(row).toContain('Everyday Checking');
      expect(row).not.toContain('High-Yield Savings');
    }
  });

  test('TC-TXN-003 Verify Search Functionality', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.searchInput.fill('Transfer');

    const count = await transactionsPage.rows.count();
    expect(count).toBeGreaterThan(0);
    const rows = await transactionsPage.rows.allInnerTexts();
    for (const row of rows) {
      expect(row).toMatch(/Transfer/i);
    }
  });

  test('TC-TXN-004 Verify Date Sorting', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.dateSortHeader.click();
    let dates = await transactionsPage.getTransactionDates();
    expect(dates).toEqual([...dates].sort((a, b) => a - b));

    await transactionsPage.dateSortHeader.click();
    dates = await transactionsPage.getTransactionDates();
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('TC-TXN-005 Verify Pagination', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await expect(transactionsPage.nextButton).toBeEnabled();
    const infoBefore = await transactionsPage.paginationInfo.innerText();

    await transactionsPage.nextButton.click();

    await expect(transactionsPage.paginationInfo).not.toHaveText(infoBefore);
    await expect(transactionsPage.paginationInfo).toContainText('11–18');
    const count = await transactionsPage.rows.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(10);
  });

  test('TC-TXN-006 Verify Empty State', async ({ transactionsPage, loginAs }) => {
    await loginAs();
    await transactionsPage.navigateToTransactions();

    await transactionsPage.searchInput.fill('XYZ123NonExistent');

    await expect(transactionsPage.emptyMessage).toBeVisible();
    await expect(transactionsPage.emptyMessage).toContainText(/No transactions/);
    await expect(transactionsPage.rows).toHaveCount(0);
  });
});
