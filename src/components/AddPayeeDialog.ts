import type { Locator, Page } from '@playwright/test';

export type PayeeDetails = {
  name: string;
  bank: string;
  routing: string;
  account: string;
};

export class AddPayeeDialog {
  readonly root: Locator;
  readonly nameInput: Locator;
  readonly bankInput: Locator;
  readonly routingInput: Locator;
  readonly accountInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('dialog', { name: 'Add New Payee' });
    this.nameInput = this.root.getByRole('textbox', { name: 'Payee Name' });
    this.bankInput = this.root.getByRole('textbox', { name: 'Bank Name' });
    this.routingInput = this.root.getByPlaceholder('9-digit routing number');
    this.accountInput = this.root.getByRole('textbox', { name: 'Account Number' });
    this.saveButton = this.root.getByRole('button', { name: 'Add Payee' });
  }

  async submit(details: PayeeDetails): Promise<void> {
    await this.nameInput.fill(details.name);
    await this.bankInput.fill(details.bank);
    await this.routingInput.fill(details.routing);
    await this.accountInput.fill(details.account);
    await this.saveButton.click();
  }
}
