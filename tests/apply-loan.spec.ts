import { expect, test } from '@/fixtures';

test.describe('Apply Loan', () => {
  test('TC-LOAN-001 Verify Apply Loan Form Load', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.openApplyLoanDialog();

    await expect(applyLoanPage.dialog).toBeVisible();
    await expect(applyLoanPage.loanTypeSelect).toBeVisible();
    await expect(applyLoanPage.amountInput).toBeVisible();
    await expect(applyLoanPage.termSelect).toBeVisible();
    await expect(applyLoanPage.interestRateInput).toBeVisible();
    await expect(applyLoanPage.accountSelect).toBeVisible();
    await expect(applyLoanPage.purposeInput).toBeVisible();
  });

  test('TC-LOAN-002 Verify Maximum Loan Amount Validation', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.openApplyLoanDialog();
    await applyLoanPage.fillLoanApplicationForm({
      type: 'Personal',
      amount: '300000',
      term: '24 months',
      interestRate: '10.5',
      account: 'Everyday Checking',
      purpose: 'Testing maximum loan validation',
    });
    await applyLoanPage.clickReviewApplicationButton();

    await expect(applyLoanPage.dialog).toContainText('Loan amount cannot exceed $250,000');
  });

  test('TC-LOAN-003 Verify Successful Loan Application', async ({
    page,
    applyLoanPage,
    loginAs,
  }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await applyLoanPage.openApplyLoanDialog();
    await applyLoanPage.fillLoanApplicationForm({
      type: 'Personal',
      amount: '5000',
      term: '24 months',
      interestRate: '10.5',
      account: 'Everyday Checking',
      purpose: 'Testing loan application',
    });
    await applyLoanPage.clickReviewApplicationButton();
    await expect(applyLoanPage.confirmDialog).toContainText('Confirm Loan Application');
    await applyLoanPage.clickConfirmApplicationButton();

    await expect(page).toHaveURL(/\/bank\/apply-loan\/confirmation$/);
    await expect(applyLoanPage.successHeading).toBeVisible();
    await expect(applyLoanPage.successHeading).toContainText(/Submitted|Received/i);

    await applyLoanPage.navigateToApplyLoan();
    const firstRow = applyLoanPage.historyRows.first();
    await expect(firstRow).toContainText('Personal');
    await expect(firstRow).toContainText('$5,000.00');
    await expect(firstRow).toContainText(/pending/i);
  });

  test('TC-LOAN-004 Verify Loan History Bug Reproduction', async ({ applyLoanPage, loginAs }) => {
    await loginAs('error_user');
    await applyLoanPage.navigateToApplyLoan();

    await expect(applyLoanPage.totalValue).toBeVisible();
    const { displayedTotal, activeTotal, latestAmount } =
      await applyLoanPage.getLoanHistorySummary();

    // Bug: the displayed total omits the most recent loan, so it is lower than the real sum.
    expect(displayedTotal).toBeLessThan(activeTotal);
    expect(activeTotal - displayedTotal).toBe(latestAmount);
  });

  test('TC-LOAN-005 Verify Frozen Account Block', async ({ page, applyLoanPage, loginAs }) => {
    await loginAs('frozen_user');
    await applyLoanPage.navigateToApplyLoan();

    await expect(applyLoanPage.frozenBanner).toBeVisible();
    await expect(applyLoanPage.frozenBanner).toContainText('Account Frozen');
    await expect(
      page.getByRole('alert').filter({ hasText: /Loan applications are disabled/i }),
    ).toContainText('Loan applications are disabled');
    await expect(applyLoanPage.openButton).toBeDisabled();
  });

  test('TC-LOAN-006 Verify History Pagination', async ({ applyLoanPage, loginAs }) => {
    await loginAs();
    await applyLoanPage.navigateToApplyLoan();

    await expect(applyLoanPage.historyRows).toHaveCount(5);
    await expect(applyLoanPage.historyInfo).toContainText('Showing 1–5 of 6');

    await applyLoanPage.historyNext.click();

    await expect(applyLoanPage.historyInfo).toContainText('Showing 6–6 of 6');
    await expect(applyLoanPage.historyRows).toHaveCount(1);
  });
});
