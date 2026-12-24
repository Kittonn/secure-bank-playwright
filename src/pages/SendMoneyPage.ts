import type { Locator, Page } from '@playwright/test';

import { AddPayeeDialog, type PayeeDetails } from '@/components/AddPayeeDialog';
import { selectOption } from '@/utils/selectOption';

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
  readonly addPayeeDialog: AddPayeeDialog;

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
    this.addPayeeDialog = new AddPayeeDialog(page);
  }

  async navigateToSendMoney(): Promise<void> {
    await this.page.goto('/bank/send-money');
  }

  getErrorAlert(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: message });
  }

  getPayeeOption(name: string): Locator {
    return this.page.getByRole('option', { name });
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.fromSelect, accountName);
  }

  async selectPayee(payeeName: string): Promise<void> {
    await selectOption(this.page, this.payeeSelect, payeeName);
  }

  async addPayee(details: PayeeDetails): Promise<void> {
    await this.addPayeeButton.click();
    await this.addPayeeDialog.submit(details);
  }

  async send(from: string, payee: string, amount: string): Promise<void> {
    await this.selectFromAccount(from);
    await this.selectPayee(payee);
    await this.amountInput.fill(amount);
    await this.reviewButton.click();
    await this.confirmButton.click();
  }
}
