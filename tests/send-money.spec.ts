import { expect, test } from '@/fixtures';

const NEW_PAYEE = {
  name: 'Test User',
  bank: 'Test Bank',
  routing: '021000021',
  account: '1234567890',
};

test.describe('Send Money', () => {
  test('TC-SEND-001 Verify Send Money Form Load', async ({ sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await expect(sendMoneyPage.fromSelect).toBeVisible();
    await expect(sendMoneyPage.payeeSelect).toBeVisible();
    await expect(sendMoneyPage.addPayeeButton).toBeVisible();
    await expect(sendMoneyPage.amountInput).toBeVisible();
    await expect(sendMoneyPage.reviewButton).toBeVisible();
  });

  test('TC-SEND-002 Verify Add New Payee Validation', async ({ sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.addPayee({ ...NEW_PAYEE, routing: '123' });

    await expect(sendMoneyPage.addPayeeDialog.root).toContainText(
      'Routing number must be exactly 9 digits',
    );
  });

  test('TC-SEND-003 Verify Successful Send Money', async ({
    page,
    sendMoneyPage,
    sendMoneyConfirmationPage,
    loginAs,
  }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.send('Everyday Checking', 'Rahul Sharma', '25.00');

    await expect(page).toHaveURL('/bank/send-money/confirmation');
    await expect(sendMoneyConfirmationPage.heading).toBeVisible();
    await expect(sendMoneyConfirmationPage.referenceNumber).toBeVisible();
  });

  test('TC-SEND-004 Verify Save Payee Functionality', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    const payee = { ...NEW_PAYEE, name: `Test User ${Date.now()}` };

    await sendMoneyPage.addPayee(payee);
    await expect(sendMoneyPage.addPayeeDialog.root).toBeHidden();
    await sendMoneyPage.send('Everyday Checking', payee.name, '25');
    await expect(page).toHaveURL('/bank/send-money/confirmation');

    await sendMoneyPage.navigateToSendMoney();
    await sendMoneyPage.payeeSelect.click();
    await expect(sendMoneyPage.getPayeeOption(payee.name)).toBeVisible();
  });

  test('TC-SEND-005 Verify Insufficient Funds', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.send('Everyday Checking', 'Rahul Sharma', '999999');

    await expect(sendMoneyPage.getErrorAlert('Insufficient funds')).toBeVisible();
  });

  test('TC-SEND-006 Verify Frozen Account Block', async ({ sendMoneyPage, loginAs }) => {
    await loginAs('frozen_user');
    await sendMoneyPage.navigateToSendMoney();

    await expect(sendMoneyPage.frozenBanner).toBeVisible();
    await expect(sendMoneyPage.reviewButton).toBeDisabled();
  });
});
