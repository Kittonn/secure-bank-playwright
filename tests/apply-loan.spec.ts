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

  test('TC-LOAN-005 Verify Frozen Account Block', async ({ page, applyLoanPage, loginAs }) => {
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

    const firstRowOnFirstPage = await applyLoanPage.historyRows.first().innerText();

    await expect(applyLoanPage.historyRows).toHaveCount(5);
    await expect(applyLoanPage.historyInfo).toContainText(/\b1–5\b/);

    await applyLoanPage.historyNextButton.click();

    await expect(applyLoanPage.historyInfo).toContainText(/6–\d+/);
    await expect(applyLoanPage.historyRows.first()).not.toHaveText(firstRowOnFirstPage, {
      useInnerText: true,
    });
  });
});
