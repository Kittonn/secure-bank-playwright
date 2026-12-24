import { expect, test } from '@/fixtures';

test.describe('Transfer', () => {
  test('TC-XFER-001 Verify Internal Transfer Form Load', async ({ transferPage, loginAs }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await expect(transferPage.fromSelect).toBeVisible();
    await expect(transferPage.toSelect).toBeVisible();
    await expect(transferPage.amountInput).toBeVisible();
    await expect(transferPage.reviewButton).toBeVisible();
  });

  test('TC-XFER-003 Verify Insufficient Funds Validation', async ({ transferPage, loginAs }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.transfer('Everyday Checking', 'High-Yield Savings', '999999');

    await expect(transferPage.getErrorAlert('Insufficient funds')).toBeVisible();
  });

  test('TC-XFER-004 Verify Successful Internal Transfer', async ({
    page,
    transferPage,
    transferConfirmationPage,
    loginAs,
  }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.transfer('Everyday Checking', 'High-Yield Savings', '50');

    await expect(page).toHaveURL('/bank/transfer/confirmation');
    await expect(transferConfirmationPage.heading).toBeVisible();
    await expect(transferConfirmationPage.referenceNumber).toBeVisible();
  });

  test('TC-XFER-005 Verify Scheduled Transfer Flow', async ({ transferPage, loginAs }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.fillTransferForm('Everyday Checking', 'High-Yield Savings', '10');
    await transferPage.scheduleTransferFor('2020-01-01');
    await transferPage.clickReviewTransferButton();

    await expect(transferPage.getErrorAlert('Transfer date cannot be in the past')).toBeVisible();
    await expect(transferPage.dialogConfirm).toBeHidden();
  });

  test('TC-XFER-006 Verify Transfer Balances Update', async ({
    page,
    accountsPage,
    transferPage,
    loginAs,
  }) => {
    await loginAs();

    await accountsPage.navigateToAccounts();
    const fromBefore = await accountsPage.getAccountBalance('Everyday Checking');
    const toBefore = await accountsPage.getAccountBalance('High-Yield Savings');

    await transferPage.navigateToTransfer();
    await transferPage.transfer('Everyday Checking', 'High-Yield Savings', '10');
    await expect(page).toHaveURL('/bank/transfer/confirmation');

    await accountsPage.navigateToAccounts();
    expect(await accountsPage.getAccountBalance('Everyday Checking')).toBeCloseTo(
      fromBefore - 10,
      2,
    );
    expect(await accountsPage.getAccountBalance('High-Yield Savings')).toBeCloseTo(
      toBefore + 10,
      2,
    );
  });
});
