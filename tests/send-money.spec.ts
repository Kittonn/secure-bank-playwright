import { expect, test } from '@/fixtures';

const NEW_PAYEE = {
  name: 'Test User',
  bank: 'Test Bank',
  routing: '021000021',
  account: '1234567890',
};

test.describe('Send Money', () => {
  test('TC-SEND-001 Verify Send Money Form Load', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await expect(sendMoneyPage.fromSelect).toBeVisible();
    await expect(sendMoneyPage.payeeSelect).toBeVisible();
    await expect(sendMoneyPage.addPayeeButton).toBeVisible();

    await sendMoneyPage.selectFromAccount('Everyday Checking');
    await sendMoneyPage.payeeSelect.click();
    await expect(page.getByRole('option', { name: /Rahul Sharma/ })).toBeVisible();
  });

  test('TC-SEND-002 Verify Add New Payee Validation', async ({ sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.addPayee({
      name: 'Test User',
      bank: 'Test Bank',
      routing: '123',
      account: '1234567890',
    });

    await expect(sendMoneyPage.addPayeeDialog).toContainText(
      'Routing number must be exactly 9 digits',
    );
  });

  test('TC-SEND-003 Verify Successful Send Money', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.selectFromAccount('Everyday Checking');
    await sendMoneyPage.selectPayee('Rahul Sharma');
    await sendMoneyPage.amountInput.fill('25.00');
    await sendMoneyPage.clickReviewSendMoneyButton();
    await expect(sendMoneyPage.confirmDialog).toContainText('Confirm Send Money');
    await sendMoneyPage.clickConfirmSendMoneyButton();

    await expect(page).toHaveURL(/\/bank\/send-money\/confirmation$/);
    await expect(sendMoneyPage.successHeading).toBeVisible();
    await expect(sendMoneyPage.successHeading).toContainText(/Successfully/i);
  });

  test('TC-SEND-004 Verify Save Payee Functionality', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    // The app saves new payees automatically (no explicit "save payee" checkbox).
    await sendMoneyPage.addPayee(NEW_PAYEE);
    await sendMoneyPage.selectFromAccount('Everyday Checking');
    await sendMoneyPage.selectPayee(NEW_PAYEE.name);
    await sendMoneyPage.amountInput.fill('25');
    await sendMoneyPage.clickReviewSendMoneyButton();
    await sendMoneyPage.clickConfirmSendMoneyButton();
    await expect(page).toHaveURL(/\/bank\/send-money\/confirmation$/);

    await sendMoneyPage.navigateToSendMoney();
    await sendMoneyPage.selectFromAccount('Everyday Checking');
    await sendMoneyPage.payeeSelect.click();
    await expect(page.getByRole('option', { name: NEW_PAYEE.name })).toBeVisible();
  });

  test('TC-SEND-005 Verify Insufficient Funds', async ({ page, sendMoneyPage, loginAs }) => {
    await loginAs();
    await sendMoneyPage.navigateToSendMoney();

    await sendMoneyPage.selectFromAccount('Everyday Checking');
    await sendMoneyPage.selectPayee('Rahul Sharma');
    await sendMoneyPage.amountInput.fill('999999');
    await sendMoneyPage.clickReviewSendMoneyButton();
    // The app validates after confirming the review dialog.
    await sendMoneyPage.clickConfirmSendMoneyButton();

    await expect(page.getByRole('alert').filter({ hasText: /Insufficient funds/i })).toContainText(
      'Insufficient funds',
    );
  });

  test('TC-SEND-006 Verify Frozen Account Block', async ({ sendMoneyPage, loginAs }) => {
    await loginAs('frozen_user');
    await sendMoneyPage.navigateToSendMoney();

    await expect(sendMoneyPage.frozenBanner).toBeVisible();
    await expect(sendMoneyPage.frozenBanner).toContainText('Sending money is disabled');
    await expect(sendMoneyPage.reviewButton).toBeDisabled();
  });
});
