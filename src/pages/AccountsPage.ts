import type { Locator, Page } from '@playwright/test';

import { parseCurrency, selectOption } from './helpers';

export class AccountsPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly frozenBanner: Locator;
  readonly addAccountButton: Locator;
  readonly addAccountDialog: Locator;
  readonly nameInput: Locator;
  readonly typeSelect: Locator;
  readonly startingBalanceInput: Locator;
  readonly termsCheckbox: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    const table = page.getByRole('table', { name: 'Accounts' });
    this.rows = table.getByRole('row').filter({ has: page.getByRole('cell') });
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Account Frozen/i });
    this.addAccountButton = page.getByRole('button', { name: 'Add Account' });
    this.addAccountDialog = page.getByRole('dialog', { name: 'Add New Account' });
    this.nameInput = this.addAccountDialog.getByRole('textbox', { name: 'Account Name' });
    this.typeSelect = this.addAccountDialog.getByRole('combobox', { name: 'Account Type' });
    this.startingBalanceInput = this.addAccountDialog.getByRole('spinbutton');
    this.termsCheckbox = this.addAccountDialog.getByRole('checkbox', {
      name: 'I accept the terms and conditions',
    });
    this.saveButton = this.addAccountDialog.getByRole('button', { name: 'Add Account' });
  }

  async navigateToAccounts(): Promise<void> {
    await this.page.goto('/bank/accounts');
  }

  getAccountRow(name: string | RegExp): Locator {
    return this.rows.filter({ hasText: name });
  }

  async getAccountBalance(name: string): Promise<number> {
    const text = await this.getAccountRow(name).getByRole('cell', { name: /\$/ }).innerText();
    return parseCurrency(text);
  }

  async getAccountBalances(): Promise<number[]> {
    const texts = await this.rows.getByRole('cell', { name: /\$/ }).allInnerTexts();
    return texts.map(parseCurrency);
  }

  async openAddAccountDialog(): Promise<void> {
    await this.addAccountButton.click();
    await this.addAccountDialog.waitFor();
  }

  async fillAddAccountForm(name: string, type: string, startingBalance: string): Promise<void> {
    await this.nameInput.fill(name);
    await selectOption(this.page, this.typeSelect, type);
    await this.startingBalanceInput.fill(startingBalance);
    await this.termsCheckbox.click();
  }

  async clickAddAccountButton(): Promise<void> {
    await this.saveButton.click();
  }

  async addAccount(name: string, type: string, startingBalance: string): Promise<void> {
    await this.openAddAccountDialog();
    await this.fillAddAccountForm(name, type, startingBalance);
    await this.clickAddAccountButton();
  }
}
