import type { Locator, Page } from '@playwright/test';

import { parseCurrency } from '@/utils/currency';
import { selectOption } from '@/utils/selectOption';

export class AccountsPage {
  readonly page: Page;

  readonly rows: Locator;
  readonly frozenBanner: Locator;
  readonly addAccountButton: Locator;

  readonly dialogAddAccount: Locator;
  readonly dialogAddAccountNameInput: Locator;
  readonly dialogAddAccountTypeSelect: Locator;
  readonly dialogAddAccountStartingBalanceInput: Locator;
  readonly dialogAddAccountTermsCheckbox: Locator;
  readonly dialogAddAccountSaveButton: Locator;

  constructor(page: Page) {
    this.page = page;

    const table = page.getByRole('table', { name: 'Accounts' });
    this.rows = table.getByTestId('account-row');
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Account Frozen/i });
    this.addAccountButton = page.getByRole('button', { name: 'Add Account' });

    this.dialogAddAccount = page.getByRole('dialog', { name: 'Add New Account' });
    this.dialogAddAccountNameInput = this.dialogAddAccount.getByRole('textbox', {
      name: 'Account Name',
    });
    this.dialogAddAccountTypeSelect = this.dialogAddAccount.getByRole('combobox', {
      name: 'Account Type',
    });
    this.dialogAddAccountStartingBalanceInput = this.dialogAddAccount.getByRole('spinbutton');
    this.dialogAddAccountTermsCheckbox = this.dialogAddAccount.getByRole('checkbox', {
      name: 'I accept the terms and conditions',
    });
    this.dialogAddAccountSaveButton = this.dialogAddAccount.getByRole('button', {
      name: 'Add Account',
    });
  }

  async navigateToAccounts(): Promise<void> {
    await this.page.goto('/bank/accounts');
  }

  getAccountRow(name: string | RegExp): Locator {
    return this.rows.filter({ hasText: name });
  }

  getOverdrawnBadge(name: string | RegExp): Locator {
    return this.getAccountRow(name).getByTestId('account-row-overdrawn');
  }

  async getAccountId(name: string): Promise<string> {
    const id = await this.getAccountRow(name).getAttribute('data-account-id');

    if (!id) {
      throw new Error(`Account ID not found for account: ${name}`);
    }

    return id;
  }

  async getAccountBalance(name: string | RegExp): Promise<number> {
    const text = await this.getAccountRow(name).getByTestId('account-row-balance').innerText();

    return parseCurrency(text);
  }

  async getAccountBalances(): Promise<number[]> {
    const texts = await this.rows.getByTestId('account-row-balance').allInnerTexts();

    return texts.map(parseCurrency);
  }

  async clickViewAccount(name: string): Promise<void> {
    await this.getAccountRow(name).getByRole('button', { name: 'View' }).click();
  }

  async addAccount(name: string, type: string, startingBalance: string): Promise<void> {
    await this.addAccountButton.click();
    await this.fillAddAccountForm(name, type, startingBalance);
    await this.dialogAddAccountSaveButton.click();
  }

  private async fillAddAccountForm(
    name: string,
    type: string,
    startingBalance: string,
  ): Promise<void> {
    await this.dialogAddAccountNameInput.fill(name);
    await selectOption(this.page, this.dialogAddAccountTypeSelect, type);
    await this.dialogAddAccountStartingBalanceInput.fill(startingBalance);
    await this.dialogAddAccountTermsCheckbox.click();
  }
}
