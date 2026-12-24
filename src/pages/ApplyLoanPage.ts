import type { Locator, Page } from '@playwright/test';

import { selectOption } from '@/utils/selectOption';

type LoanDetails = {
  type: string;
  amount: string;
  term: string;
  interestRate: string;
  account: string;
  purpose: string;
};

export class ApplyLoanPage {
  readonly page: Page;

  readonly applyLoanButton: Locator;
  readonly frozenBanner: Locator;

  readonly dialogApply: Locator;
  readonly dialogApplyLoanTypeSelect: Locator;
  readonly dialogApplyAmountInput: Locator;
  readonly dialogApplyTermSelect: Locator;
  readonly dialogApplyInterestRateInput: Locator;
  readonly dialogApplyAccountSelect: Locator;
  readonly dialogApplyPurposeInput: Locator;
  readonly dialogApplyReviewButton: Locator;

  readonly dialogConfirm: Locator;
  readonly dialogConfirmButton: Locator;

  readonly historyRows: Locator;
  readonly historyInfo: Locator;
  readonly historyNextButton: Locator;
  readonly historyPrevButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.applyLoanButton = page.getByRole('button', { name: 'Apply for Loan', exact: true });
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Account Frozen/i });

    this.dialogApply = page.getByRole('dialog', { name: 'Apply for a Loan' });
    this.dialogApplyLoanTypeSelect = this.dialogApply.getByRole('combobox', { name: 'Loan Type' });
    this.dialogApplyAmountInput = this.dialogApply.getByRole('spinbutton', { name: 'Loan Amount' });
    this.dialogApplyTermSelect = this.dialogApply.getByRole('combobox', { name: 'Term Length' });
    this.dialogApplyInterestRateInput = this.dialogApply.getByRole('spinbutton', {
      name: 'Interest Rate (%)',
    });
    this.dialogApplyAccountSelect = this.dialogApply.getByRole('combobox', {
      name: 'Disbursement Account',
    });
    this.dialogApplyPurposeInput = this.dialogApply.getByPlaceholder(
      'What will this loan be used for?',
    );
    this.dialogApplyReviewButton = this.dialogApply.getByRole('button', {
      name: 'Review Application',
    });

    this.dialogConfirm = page.getByRole('dialog', { name: 'Confirm Loan Application' });
    this.dialogConfirmButton = this.dialogConfirm.getByRole('button', {
      name: 'Submit Application',
    });

    const historyTable = page.getByRole('table', { name: 'Applied loans history' });
    const pagination = page.getByRole('navigation', { name: 'Loan history pagination' });
    this.historyRows = historyTable
      .getByRole('row')
      .filter({ has: page.getByRole('button', { name: 'Edit Loan' }) });
    this.historyInfo = pagination.getByTestId('loan-history-pagination-info');
    this.historyNextButton = pagination.getByRole('button', { name: 'Next page' });
    this.historyPrevButton = pagination.getByRole('button', { name: 'Previous page' });
  }

  async navigateToApplyLoan(): Promise<void> {
    await this.page.goto('/bank/apply-loan');
  }

  getErrorAlert(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: message });
  }

  getDialogErrorAlert(message: string): Locator {
    return this.dialogApply.getByRole('alert').filter({ hasText: message });
  }

  async getHistoryLoanIds(): Promise<string[]> {
    return this.historyRows.evaluateAll((rows) =>
      rows.map((row) => row.getAttribute('data-loan-id') ?? ''),
    );
  }

  async clickApplyLoan(): Promise<void> {
    await this.applyLoanButton.click();
  }

  async fillLoanApplicationForm(details: LoanDetails): Promise<void> {
    await selectOption(this.page, this.dialogApplyLoanTypeSelect, details.type);
    await this.dialogApplyAmountInput.fill(details.amount);
    await selectOption(this.page, this.dialogApplyTermSelect, details.term);
    await this.dialogApplyInterestRateInput.fill(details.interestRate);
    await selectOption(this.page, this.dialogApplyAccountSelect, details.account);
    await this.dialogApplyPurposeInput.fill(details.purpose);
  }

  async clickReviewApplicationButton(): Promise<void> {
    await this.dialogApplyReviewButton.click();
  }

  async clickConfirmApplicationButton(): Promise<void> {
    await this.dialogConfirmButton.click();
  }

  async applyLoan(details: LoanDetails): Promise<void> {
    await this.clickApplyLoan();
    await this.fillLoanApplicationForm(details);
    await this.clickReviewApplicationButton();
    await this.clickConfirmApplicationButton();
  }
}
