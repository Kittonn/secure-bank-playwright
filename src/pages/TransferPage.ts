import type { Locator, Page } from '@playwright/test';

import { selectOption, todayISO } from './helpers';

export class TransferPage {
  readonly page: Page;
  readonly fromSelect: Locator;
  readonly toSelect: Locator;
  readonly amountInput: Locator;
  readonly scheduledRadio: Locator;
  readonly scheduledDateInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmDialog: Locator;
  readonly confirmButton: Locator;
  readonly successHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fromSelect = page.getByRole('combobox', { name: 'From Account' });
    this.toSelect = page.getByRole('combobox', { name: 'To Account' });
    this.amountInput = page.getByRole('spinbutton', { name: 'Amount' });
    this.scheduledRadio = page.getByRole('radio', { name: 'Schedule for later' });
    this.scheduledDateInput = page.getByLabel('Select date');
    this.reviewButton = page.getByRole('button', { name: 'Review Transfer' });
    this.confirmDialog = page.getByRole('dialog', { name: 'Confirm Transfer' });
    this.confirmButton = this.confirmDialog.getByRole('button', { name: 'Confirm Transfer' });
    this.successHeading = page.getByRole('heading', { level: 1, name: 'Transfer Successful' });
  }

  async navigateToTransfer(): Promise<void> {
    await this.page.goto('/bank/transfer');
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.fromSelect, accountName);
  }

  async selectToAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.toSelect, accountName);
  }

  async fillTransferForm(from: string, to: string, amount: string): Promise<void> {
    await this.selectFromAccount(from);
    await this.selectToAccount(to);
    await this.amountInput.fill(amount);
  }

  async clickReviewTransferButton(): Promise<void> {
    await this.reviewButton.click();
  }

  async clickConfirmTransferButton(): Promise<void> {
    await this.confirmDialog.waitFor();
    await this.confirmButton.click();
  }

  async completeTransfer(from: string, to: string, amount: string): Promise<void> {
    await this.fillTransferForm(from, to, amount);
    await this.clickReviewTransferButton();
    await this.clickConfirmTransferButton();
  }

  async scheduleTransferFor(date: string): Promise<void> {
    await this.scheduledRadio.click();
    await this.scheduledDateInput.fill(date);
  }

  async scheduleTransferForToday(): Promise<void> {
    await this.scheduledRadio.click();
    await this.scheduledDateInput.fill(todayISO());
  }
}
