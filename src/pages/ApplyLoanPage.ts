import type { Locator, Page } from '@playwright/test';

import { parseCurrency, selectOption } from './helpers';

export class ApplyLoanPage {
  readonly page: Page;
  readonly openButton: Locator;
  readonly dialog: Locator;
  readonly loanTypeSelect: Locator;
  readonly amountInput: Locator;
  readonly termSelect: Locator;
  readonly interestRateInput: Locator;
  readonly accountSelect: Locator;
  readonly purposeInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmDialog: Locator;
  readonly confirmButton: Locator;
  readonly successHeading: Locator;
  readonly historyRows: Locator;
  readonly totalValue: Locator;
  readonly historyInfo: Locator;
  readonly historyNext: Locator;
  readonly frozenBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.openButton = page.getByRole('button', { name: 'Apply for Loan', exact: true });
    this.dialog = page.getByRole('dialog', { name: 'Apply for a Loan' });
    this.loanTypeSelect = this.dialog.getByRole('combobox', { name: 'Loan Type' });
    this.amountInput = this.dialog.getByRole('spinbutton', { name: 'Loan Amount' });
    this.termSelect = this.dialog.getByRole('combobox', { name: 'Term Length' });
    this.interestRateInput = this.dialog.getByRole('spinbutton', { name: 'Interest Rate (%)' });
    this.accountSelect = this.dialog.getByRole('combobox', { name: 'Disbursement Account' });
    this.purposeInput = this.dialog.getByPlaceholder('What will this loan be used for?');
    this.reviewButton = this.dialog.getByRole('button', { name: 'Review Application' });
    this.confirmDialog = page.getByRole('dialog', { name: 'Confirm Loan Application' });
    this.confirmButton = this.confirmDialog.getByRole('button', { name: 'Submit Application' });
    this.successHeading = page.getByRole('heading', { level: 1, name: /Submitted|Received/i });

    const historyTable = page.getByRole('table', { name: 'Applied loans history' });
    this.historyRows = historyTable
      .getByRole('row')
      .filter({ has: page.getByRole('button', { name: 'Edit Loan' }) });
    this.totalValue = historyTable
      .getByRole('row', { name: /Total \(Active\/Pending\)/ })
      .getByRole('cell', { name: /\$/ });
    const pagination = page.getByRole('navigation', { name: 'Loan history pagination' });
    this.historyInfo = pagination.getByText(/Showing/);
    this.historyNext = pagination.getByRole('button', { name: 'Next page' });
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Account Frozen/i });
  }

  async navigateToApplyLoan(): Promise<void> {
    await this.page.goto('/bank/apply-loan');
  }

  async openApplyLoanDialog(): Promise<void> {
    await this.openButton.click();
    await this.dialog.waitFor();
  }

  async fillLoanApplicationForm(options: {
    type: string;
    amount: string;
    term: string;
    interestRate: string;
    account: string;
    purpose: string;
  }): Promise<void> {
    await selectOption(this.page, this.loanTypeSelect, options.type);
    await this.amountInput.fill(options.amount);
    await selectOption(this.page, this.termSelect, options.term);
    await this.interestRateInput.fill(options.interestRate);
    await selectOption(this.page, this.accountSelect, options.account);
    await this.purposeInput.fill(options.purpose);
  }

  async clickReviewApplicationButton(): Promise<void> {
    await this.reviewButton.click();
  }

  async clickConfirmApplicationButton(): Promise<void> {
    await this.confirmDialog.waitFor();
    await this.confirmButton.click();
  }

  async getLoanHistorySummary(): Promise<{
    displayedTotal: number;
    activeTotal: number;
    latestAmount: number;
  }> {
    const displayedTotal = parseCurrency(await this.totalValue.innerText());
    const latestAmount = parseCurrency(
      await this.historyRows.first().getByRole('cell', { name: /\$/ }).innerText(),
    );

    const rows = await this.historyRows.all();
    let activeTotal = 0;
    for (const row of rows) {
      const status = (await row.getByText(/^(pending|approved|closed)$/i).innerText())
        .trim()
        .toLowerCase();
      if (status === 'pending' || status === 'approved') {
        const amount = await row.getByRole('cell', { name: /\$/ }).innerText();
        activeTotal += parseCurrency(amount);
      }
    }

    return { displayedTotal, activeTotal, latestAmount };
  }
}
