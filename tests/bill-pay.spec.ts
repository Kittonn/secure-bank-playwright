import { expect, test } from '@/fixtures';
import { addDaysISO, todayISO } from '@/pages/helpers';

test.describe('Bill Pay', () => {
  test('TC-BILL-001 Verify Bill Pay Form Load', async ({ billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await expect(billPayPage.fromSelect).toBeVisible();
    await expect(billPayPage.billerSearchInput).toBeVisible();
    await expect(billPayPage.amountInput).toBeVisible();
    await expect(billPayPage.reviewButton).toBeVisible();
  });

  test('TC-BILL-002 Verify Biller Selection', async ({ page, billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.billerSearchInput.click();
    await billPayPage.billerSearchInput.fill('City Electric');
    const option = page.getByRole('option', { name: /City Electric/ }).first();
    await expect(option).toBeVisible();
    await option.click();

    await expect(page.getByText('City Electric Co.')).toBeVisible();
  });

  test('TC-BILL-003 Verify Add New Biller', async ({ page, billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.addBiller('My New Biller', 'REF-999');

    await expect(billPayPage.addBillerDialog).toBeHidden();
    await expect(page.getByText('My New Biller')).toBeVisible();
    await expect(page.getByText('REF-999')).toBeVisible();
  });

  test('TC-BILL-004 Verify Successful Bill Payment', async ({ page, billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.selectFromAccount('Everyday Checking');
    await billPayPage.selectBiller('City Electric', 'City Electric');
    await billPayPage.amountInput.fill('100.00');
    await billPayPage.paymentDateInput.fill(todayISO());
    await billPayPage.clickReviewPaymentButton();
    await expect(billPayPage.confirmDialog).toContainText('Confirm Bill Payment');
    await billPayPage.clickConfirmPaymentButton();

    await expect(page).toHaveURL(/\/bank\/bill-pay\/confirmation$/);
    await expect(billPayPage.successHeading).toBeVisible();
    await expect(billPayPage.successHeading).toContainText(/Scheduled|Successful/i);
  });

  test('TC-BILL-005 Verify Future Payment Date', async ({
    page,
    accountsPage,
    billPayPage,
    transactionsPage,
    loginAs,
  }) => {
    await loginAs();

    await accountsPage.navigateToAccounts();
    const balanceBefore = await accountsPage.getAccountBalance('Everyday Checking');

    await billPayPage.navigateToBillPay();
    await billPayPage.selectFromAccount('Everyday Checking');
    await billPayPage.selectBiller('City Electric', 'City Electric');
    await billPayPage.amountInput.fill('100');
    await billPayPage.paymentDateInput.fill(addDaysISO(5));
    await billPayPage.clickReviewPaymentButton();
    await billPayPage.clickConfirmPaymentButton();
    await expect(page).toHaveURL(/\/bank\/bill-pay\/confirmation$/);

    await accountsPage.navigateToAccounts();
    expect(await accountsPage.getAccountBalance('Everyday Checking')).toBe(balanceBefore);

    await transactionsPage.navigateToTransactions();
    await expect(transactionsPage.table).toBeVisible();
    const rows = await transactionsPage.rows.allInnerTexts();
    expect(rows.some((row) => row.includes('-$100.00'))).toBe(false);
  });

  test('TC-BILL-006 Verify Insufficient Funds', async ({ page, billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.selectFromAccount('Everyday Checking');
    await billPayPage.selectBiller('City Electric', 'City Electric');
    await billPayPage.amountInput.fill('999999');
    await billPayPage.paymentDateInput.fill(todayISO());
    await billPayPage.clickReviewPaymentButton();
    // The app validates after confirming the review dialog.
    await billPayPage.clickConfirmPaymentButton();

    await expect(page.getByRole('alert').filter({ hasText: /Insufficient funds/i })).toContainText(
      'Insufficient funds',
    );
  });
});
