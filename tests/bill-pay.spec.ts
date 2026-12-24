import { expect, test } from '@/fixtures';
import { getDateOffset, getToday } from '@/utils/date';

test.describe('Bill Pay', () => {
  test('TC-BILL-001 Verify Bill Pay Form Load', async ({ billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await expect(billPayPage.fromSelect).toBeVisible();
    await expect(billPayPage.billerSelect).toBeVisible();
    await expect(billPayPage.amountInput).toBeVisible();
    await expect(billPayPage.paymentDateInput).toBeVisible();
    await expect(billPayPage.reviewButton).toBeVisible();
  });

  test('TC-BILL-002 Verify Biller Selection', async ({ billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.selectBiller('City Electric Co.');

    await expect(billPayPage.billerSelectedSummary).toContainText('City Electric Co.');
  });

  test('TC-BILL-003 Verify Add New Biller', async ({ billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.addBiller('My New Biller', 'REF-999');

    await expect(billPayPage.dialogAddBiller).toBeHidden();
    await expect(billPayPage.billerSelectedSummary).toContainText('My New Biller');
    await expect(billPayPage.billerSelectedSummary).toContainText('REF-999');
  });

  test('TC-BILL-004 Verify Successful Bill Payment', async ({
    page,
    billPayPage,
    billPayConfirmationPage,
    loginAs,
  }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.payBill({
      fromAccount: 'Everyday Checking',
      biller: 'City Electric Co.',
      amount: '100.00',
      date: getToday(),
    });

    await expect(page).toHaveURL('/bank/bill-pay/confirmation');
    await expect(billPayConfirmationPage.successHeading).toBeVisible();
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

    const memo = `BILL005-${Date.now()}`;

    await billPayPage.navigateToBillPay();
    await billPayPage.payBill({
      fromAccount: 'Everyday Checking',
      biller: 'City Electric Co.',
      amount: '100',
      date: getDateOffset(5),
      memo,
    });
    await expect(page).toHaveURL('/bank/bill-pay/confirmation');

    await accountsPage.navigateToAccounts();
    expect(await accountsPage.getAccountBalance('Everyday Checking')).toBe(balanceBefore);

    await transactionsPage.navigateToTransactions();
    await expect(transactionsPage.rows.first()).toBeVisible();
    await transactionsPage.search(memo);
    await expect(transactionsPage.emptyMessage).toBeVisible();
    await expect(transactionsPage.rows).toHaveCount(0);
  });

  test('TC-BILL-006 Verify Insufficient Funds', async ({ billPayPage, loginAs }) => {
    await loginAs();
    await billPayPage.navigateToBillPay();

    await billPayPage.payBill({
      fromAccount: 'Everyday Checking',
      biller: 'City Electric Co.',
      amount: '999999',
      date: getToday(),
    });

    await expect(billPayPage.getErrorAlert('Insufficient funds')).toBeVisible();
  });
});
