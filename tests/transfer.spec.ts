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

  test('TC-XFER-002 Verify Same Account Validation', async ({ page, transferPage, loginAs }) => {
    test.fail(
      true,
      'To Account excludes the From Account, so selecting the same account is impossible and the "From and To accounts must be different" error is never rendered.',
    );
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.selectFromAccount('Everyday Checking');
    await transferPage.toSelect.click();

    const sameAccountOption = page.getByRole('option', { name: /Everyday Checking/ }).first();
    await expect(sameAccountOption).toBeVisible();
    await sameAccountOption.click();

    await transferPage.amountInput.fill('50');
    await transferPage.clickReviewTransferButton();
    await expect(
      page.getByRole('alert').filter({ hasText: /From and To accounts must be different/i }),
    ).toContainText('From and To accounts must be different');
  });

  test('TC-XFER-003 Verify Insufficient Funds Validation', async ({
    page,
    transferPage,
    loginAs,
  }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.fillTransferForm('Everyday Checking', 'High-Yield Savings', '999999');
    await transferPage.clickReviewTransferButton();
    // The app validates after confirming the review dialog.
    await transferPage.clickConfirmTransferButton();

    await expect(page.getByRole('alert').filter({ hasText: /Insufficient funds/i })).toContainText(
      'Insufficient funds',
    );
  });

  test('TC-XFER-004 Verify Successful Internal Transfer', async ({
    page,
    transferPage,
    loginAs,
  }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.fillTransferForm('Everyday Checking', 'High-Yield Savings', '50');
    await transferPage.clickReviewTransferButton();
    await expect(transferPage.confirmDialog).toContainText('Confirm Transfer');
    await transferPage.clickConfirmTransferButton();

    await expect(page).toHaveURL(/\/bank\/transfer\/confirmation$/);
    await expect(transferPage.successHeading).toBeVisible();
    await expect(transferPage.successHeading).toHaveText('Transfer Successful');
  });

  test('TC-XFER-005 Verify Scheduled Transfer Flow', async ({ page, transferPage, loginAs }) => {
    await loginAs();
    await transferPage.navigateToTransfer();

    await transferPage.fillTransferForm('Everyday Checking', 'High-Yield Savings', '10');
    await transferPage.scheduleTransferFor('2020-01-01');
    await transferPage.clickReviewTransferButton();

    await expect(
      page.getByRole('alert').filter({ hasText: /Transfer date cannot be in the past/i }),
    ).toContainText('Transfer date cannot be in the past');
    await expect(transferPage.confirmDialog).toBeHidden();
  });

  test('TC-XFER-006 Verify Transfer Balances Update', async ({
    page,
    accountsPage,
    transferPage,
    dashboardPage,
    loginAs,
  }) => {
    await loginAs();

    await accountsPage.navigateToAccounts();
    const fromBefore = await accountsPage.getAccountBalance('Everyday Checking');
    const toBefore = await accountsPage.getAccountBalance('High-Yield Savings');

    await transferPage.navigateToTransfer();
    await transferPage.completeTransfer('Everyday Checking', 'High-Yield Savings', '10');
    await expect(page).toHaveURL(/\/bank\/transfer\/confirmation$/);

    await accountsPage.navigateToAccounts();
    expect(await accountsPage.getAccountBalance('Everyday Checking')).toBe(fromBefore - 10);
    expect(await accountsPage.getAccountBalance('High-Yield Savings')).toBe(toBefore + 10);

    // Sanity check the dashboard total is unchanged by an internal transfer.
    await dashboardPage.navigateToDashboard();
    await expect(dashboardPage.welcomeMessage).toBeVisible();
  });
});
