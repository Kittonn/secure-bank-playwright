import type { Locator, Page } from '@playwright/test';

import { selectOption } from '@/utils/selectOption';

type PayeeDetails = {
  name: string;
  bank: string;
  routing: string;
  account: string;
};

export class SendMoneyPage {
  readonly page: Page;

  readonly fromSelect: Locator;
  readonly payeeSelect: Locator;
  readonly addPayeeButton: Locator;
  readonly amountInput: Locator;
  readonly reviewButton: Locator;
  readonly successHeading: Locator;
  readonly frozenBanner: Locator;

  readonly dialogAddPayee: Locator;
  readonly dialogAddPayeeNameInput: Locator;
  readonly dialogAddPayeeBankInput: Locator;
  readonly dialogAddPayeeRoutingInput: Locator;
  readonly dialogAddPayeeAccountInput: Locator;
  readonly dialogAddPayeeSaveButton: Locator;

  readonly dialogConfirm: Locator;
  readonly dialogConfirmButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.fromSelect = page.getByRole('combobox', { name: 'From Account' });
    this.payeeSelect = page.getByRole('combobox', { name: 'Payee' });
    this.addPayeeButton = page.getByRole('button', { name: 'Add', exact: true });
    this.amountInput = page.getByRole('spinbutton', { name: 'Amount' });
    this.reviewButton = page.getByRole('button', { name: 'Review & Send' });
    this.successHeading = page.getByRole('heading', { level: 1, name: /Successfully/i });
    this.frozenBanner = page.getByRole('alert').filter({ hasText: /Sending money is disabled/i });

    this.dialogAddPayee = page.getByRole('dialog', { name: 'Add New Payee' });
    this.dialogAddPayeeNameInput = this.dialogAddPayee.getByRole('textbox', {
      name: 'Payee Name',
    });
    this.dialogAddPayeeBankInput = this.dialogAddPayee.getByRole('textbox', {
      name: 'Bank Name',
    });
    this.dialogAddPayeeRoutingInput =
      this.dialogAddPayee.getByPlaceholder('9-digit routing number');
    this.dialogAddPayeeAccountInput = this.dialogAddPayee.getByRole('textbox', {
      name: 'Account Number',
    });
    this.dialogAddPayeeSaveButton = this.dialogAddPayee.getByRole('button', { name: 'Add Payee' });

    this.dialogConfirm = page.getByRole('dialog', { name: 'Confirm Send Money' });
    this.dialogConfirmButton = this.dialogConfirm.getByRole('button', { name: 'Confirm & Send' });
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
    await this.dialogAddPayeeNameInput.fill(details.name);
    await this.dialogAddPayeeBankInput.fill(details.bank);
    await this.dialogAddPayeeRoutingInput.fill(details.routing);
    await this.dialogAddPayeeAccountInput.fill(details.account);
    await this.dialogAddPayeeSaveButton.click();
  }

  async send(from: string, payee: string, amount: string): Promise<void> {
    await this.selectFromAccount(from);
    await this.selectPayee(payee);
    await this.amountInput.fill(amount);
    await this.reviewButton.click();
    await this.dialogConfirmButton.click();
  }
}
