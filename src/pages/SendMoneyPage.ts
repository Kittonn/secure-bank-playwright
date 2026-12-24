import type { Locator, Page } from '@playwright/test';

import { selectOption } from './helpers';

export class SendMoneyPage {
  readonly page: Page;
  readonly fromSelect: Locator;
  readonly payeeSelect: Locator;
  readonly addPayeeButton: Locator;
  readonly amountInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmDialog: Locator;
  readonly confirmButton: Locator;
  readonly successHeading: Locator;
  readonly frozenBanner: Locator;
  readonly addPayeeDialog: Locator;
  readonly payeeNameInput: Locator;
  readonly payeeBankInput: Locator;
  readonly payeeRoutingInput: Locator;
  readonly payeeAccountInput: Locator;
  readonly savePayeeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fromSelect = page.getByRole('combobox', { name: 'From Account' });
    this.payeeSelect = page.getByRole('combobox', { name: 'Payee' });
    this.addPayeeButton = page.getByRole('button', { name: 'Add', exact: true });
    this.amountInput = page.getByRole('spinbutton', { name: 'Amount' });
    this.reviewButton = page.getByRole('button', { name: 'Review & Send' });
    this.confirmDialog = page.getByRole('dialog', { name: 'Confirm Send Money' });
    this.confirmButton = this.confirmDialog.getByRole('button', { name: 'Confirm & Send' });
    this.successHeading = page.getByRole('heading', { level: 1, name: /Successfully/i });
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Sending money is disabled/i });
    this.addPayeeDialog = page.getByRole('dialog', { name: 'Add New Payee' });
    this.payeeNameInput = this.addPayeeDialog.getByRole('textbox', { name: 'Payee Name' });
    this.payeeBankInput = this.addPayeeDialog.getByRole('textbox', { name: 'Bank Name' });
    this.payeeRoutingInput = this.addPayeeDialog.getByPlaceholder('9-digit routing number');
    this.payeeAccountInput = this.addPayeeDialog.getByRole('textbox', { name: 'Account Number' });
    this.savePayeeButton = this.addPayeeDialog.getByRole('button', { name: 'Add Payee' });
  }

  async navigateToSendMoney(): Promise<void> {
    await this.page.goto('/bank/send-money');
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.fromSelect, accountName);
  }

  async selectPayee(payeeName: string): Promise<void> {
    await selectOption(this.page, this.payeeSelect, payeeName);
  }

  async openAddPayeeDialog(): Promise<void> {
    await this.addPayeeButton.click();
    await this.addPayeeDialog.waitFor();
  }

  async fillAddPayeeForm(details: {
    name: string;
    bank: string;
    routing: string;
    account: string;
  }): Promise<void> {
    await this.payeeNameInput.fill(details.name);
    await this.payeeBankInput.fill(details.bank);
    await this.payeeRoutingInput.fill(details.routing);
    await this.payeeAccountInput.fill(details.account);
  }

  async clickAddPayeeButton(): Promise<void> {
    await this.savePayeeButton.click();
  }

  async addPayee(details: {
    name: string;
    bank: string;
    routing: string;
    account: string;
  }): Promise<void> {
    await this.openAddPayeeDialog();
    await this.fillAddPayeeForm(details);
    await this.clickAddPayeeButton();
  }

  async clickReviewSendMoneyButton(): Promise<void> {
    await this.reviewButton.click();
  }

  async clickConfirmSendMoneyButton(): Promise<void> {
    await this.confirmDialog.waitFor();
    await this.confirmButton.click();
  }

  async completeSend(from: string, payee: string, amount: string): Promise<void> {
    await this.selectFromAccount(from);
    await this.selectPayee(payee);
    await this.amountInput.fill(amount);
    await this.clickReviewSendMoneyButton();
    await this.clickConfirmSendMoneyButton();
  }
}
