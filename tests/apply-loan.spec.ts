import { expect, test } from '@/fixtures';

test.describe('Apply Loan', () => {
  test('TC-LOAN-001 Verify Apply Loan Form Load', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.clickApplyLoan();

    await expect(applyLoanPage.dialogApply).toBeVisible();
    await expect(applyLoanPage.dialogApplyLoanTypeSelect).toBeVisible();
    await expect(applyLoanPage.dialogApplyAmountInput).toBeVisible();
    await expect(applyLoanPage.dialogApplyTermSelect).toBeVisible();
    await expect(applyLoanPage.dialogApplyInterestRateInput).toBeVisible();
    await expect(applyLoanPage.dialogApplyAccountSelect).toBeVisible();
    await expect(applyLoanPage.dialogApplyPurposeInput).toBeVisible();
  });

  test('TC-LOAN-002 Verify Maximum Loan Amount Validation', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.clickApplyLoan();
    await applyLoanPage.fillLoanApplicationForm({
      type: 'Personal',
      amount: '300000',
      term: '24 months',
      interestRate: '10.5',
      account: 'Everyday Checking',
      purpose: 'Testing maximum loan validation',
    });
    await applyLoanPage.clickReviewApplicationButton();

    await expect(
      applyLoanPage.getDialogErrorAlert('Loan amount cannot exceed $250,000'),
    ).toBeVisible();
  });

  test('TC-LOAN-003 Verify Successful Loan Application', async ({
    page,
    applyLoanPage,
    applyLoanConfirmationPage,
    loginAs,
  }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.applyLoan({
      type: 'Personal',
      amount: '5000',
      term: '24 months',
      interestRate: '10.5',
      account: 'Everyday Checking',
      purpose: 'Testing loan application',
    });

    await expect(page).toHaveURL('/bank/apply-loan/confirmation');
    await expect(applyLoanConfirmationPage.successHeading).toBeVisible();

    await applyLoanPage.navigateToApplyLoan();

    const firstRow = applyLoanPage.historyRows.first();
    await expect(firstRow).toContainText('Personal');
    await expect(firstRow).toContainText('$5,000.00');
    await expect(firstRow).toContainText(/pending/i);
  });

  test('TC-LOAN-005 Verify Frozen Account Block', async ({ applyLoanPage, loginAs }) => {
    await loginAs('frozen_user');
    await applyLoanPage.navigateToApplyLoan();

    await expect(applyLoanPage.frozenBanner).toBeVisible();
    await expect(applyLoanPage.frozenBanner).toContainText('Account Frozen');
    await expect(applyLoanPage.getErrorAlert('Loan applications are disabled')).toBeVisible();
    await expect(applyLoanPage.applyLoanButton).toBeDisabled();
  });

  test('TC-LOAN-006 Verify History Pagination', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await expect(applyLoanPage.historyInfo).toContainText(/Showing 1–5 of \d+/);
    await expect(applyLoanPage.historyPrevButton).toBeDisabled();
    const pageOneIds = await applyLoanPage.getHistoryLoanIds();
    expect(pageOneIds).toHaveLength(5);

    await applyLoanPage.historyNextButton.click();

    await expect(applyLoanPage.historyInfo).toContainText(/Showing 6–\d+ of \d+/);
    await expect(applyLoanPage.historyPrevButton).toBeEnabled();
    await expect(applyLoanPage.historyNextButton).toBeDisabled();
    const pageTwoIds = await applyLoanPage.getHistoryLoanIds();
    expect(pageTwoIds.length).toBeGreaterThan(0);
    expect(pageTwoIds.some((id) => pageOneIds.includes(id))).toBe(false);

    await applyLoanPage.historyPrevButton.click();

    await expect(applyLoanPage.historyInfo).toContainText(/Showing 1–5 of \d+/);
    await expect(applyLoanPage.historyPrevButton).toBeDisabled();
    expect(await applyLoanPage.getHistoryLoanIds()).toEqual(pageOneIds);
  });
});
