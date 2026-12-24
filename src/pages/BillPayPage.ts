import type { Locator, Page } from '@playwright/test';

import { selectOption } from './helpers';

export class BillPayPage {
  readonly page: Page;
  readonly fromSelect: Locator;
  readonly billerSearchInput: Locator;
  readonly addBillerButton: Locator;
  readonly amountInput: Locator;
  readonly paymentDateInput: Locator;
  readonly reviewButton: Locator;
  readonly confirmDialog: Locator;
  readonly confirmButton: Locator;
  readonly successHeading: Locator;
  readonly addBillerDialog: Locator;
  readonly billerNameInput: Locator;
  readonly billerReferenceInput: Locator;
  readonly saveBillerButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fromSelect = page.getByRole('combobox', { name: 'From Account' });
    this.billerSearchInput = page.getByRole('combobox', { name: 'Biller' });
    this.addBillerButton = page.getByRole('button', { name: 'Add', exact: true });
    this.amountInput = page.getByRole('spinbutton', { name: 'Amount' });
    this.paymentDateInput = page.getByLabel('Payment Date');
    this.reviewButton = page.getByRole('button', { name: 'Review Payment' });
    this.confirmDialog = page.getByRole('dialog', { name: 'Confirm Bill Payment' });
    this.confirmButton = this.confirmDialog.getByRole('button', { name: 'Confirm Payment' });
    this.successHeading = page.getByRole('heading', { level: 1, name: /Scheduled|Successful/i });
    this.addBillerDialog = page.getByRole('dialog', { name: 'Add New Biller' });
    this.billerNameInput = this.addBillerDialog.getByRole('textbox', { name: 'Biller Name' });
    this.billerReferenceInput = this.addBillerDialog.getByPlaceholder('e.g. ACC-0042');
    this.saveBillerButton = this.addBillerDialog.getByRole('button', { name: 'Add Biller' });
  }

  async navigateToBillPay(): Promise<void> {
    await this.page.goto('/bank/bill-pay');
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.fromSelect, accountName);
  }

  async selectBiller(search: string, optionText: string | RegExp): Promise<void> {
    await this.billerSearchInput.click();
    await this.billerSearchInput.fill(search);
    await this.page.getByRole('option', { name: optionText }).first().click();
  }

  async openAddBillerDialog(): Promise<void> {
    await this.addBillerButton.click();
    await this.addBillerDialog.waitFor();
  }

  async fillAddBillerForm(name: string, reference: string): Promise<void> {
    await this.billerNameInput.fill(name);
    await this.billerReferenceInput.fill(reference);
  }

  async clickAddBillerButton(): Promise<void> {
    await this.saveBillerButton.click();
  }

  async addBiller(name: string, reference: string): Promise<void> {
    await this.openAddBillerDialog();
    await this.fillAddBillerForm(name, reference);
    await this.clickAddBillerButton();
  }

  async clickReviewPaymentButton(): Promise<void> {
    await this.reviewButton.click();
  }

  async clickConfirmPaymentButton(): Promise<void> {
    await this.confirmDialog.waitFor();
    await this.confirmButton.click();
  }
}
