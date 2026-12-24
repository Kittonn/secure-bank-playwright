import type { Locator, Page } from '@playwright/test';

import { selectOption } from '@/utils/selectOption';

type PaymentDetails = {
  fromAccount: string;
  biller: string;
  amount: string;
  date: string;
  memo?: string;
};

export class BillPayPage {
  readonly page: Page;

  readonly fromSelect: Locator;
  readonly billerSelect: Locator;
  readonly billerSelectedSummary: Locator;
  readonly addBillerButton: Locator;
  readonly amountInput: Locator;
  readonly paymentDateInput: Locator;
  readonly memoInput: Locator;
  readonly reviewButton: Locator;

  readonly dialogAddBiller: Locator;
  readonly dialogAddBillerNameInput: Locator;
  readonly dialogAddBillerReferenceInput: Locator;
  readonly dialogAddBillerSaveButton: Locator;

  readonly dialogConfirm: Locator;
  readonly dialogConfirmButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.fromSelect = page.getByRole('combobox', { name: 'From Account' });
    this.billerSelect = page.getByRole('combobox', { name: 'Biller' });
    this.billerSelectedSummary = page.getByTestId('biller-selected-summary');
    this.addBillerButton = page.getByRole('button', { name: 'Add', exact: true });
    this.amountInput = page.getByRole('spinbutton', { name: 'Amount' });
    this.paymentDateInput = page.getByLabel('Payment Date');
    this.memoInput = page.getByRole('textbox', { name: /Memo/i });
    this.reviewButton = page.getByRole('button', { name: 'Review Payment' });

    this.dialogAddBiller = page.getByRole('dialog', { name: 'Add New Biller' });
    this.dialogAddBillerNameInput = this.dialogAddBiller.getByRole('textbox', {
      name: 'Biller Name',
    });
    this.dialogAddBillerReferenceInput = this.dialogAddBiller.getByPlaceholder('e.g. ACC-0042');
    this.dialogAddBillerSaveButton = this.dialogAddBiller.getByRole('button', {
      name: 'Add Biller',
    });

    this.dialogConfirm = page.getByRole('dialog', { name: 'Confirm Bill Payment' });
    this.dialogConfirmButton = this.dialogConfirm.getByRole('button', { name: 'Confirm Payment' });
  }

  async navigateToBillPay(): Promise<void> {
    await this.page.goto('/bank/bill-pay');
  }

  getErrorAlert(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: message });
  }

  async selectFromAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.fromSelect, accountName);
  }

  async selectBiller(name: string): Promise<void> {
    await selectOption(this.page, this.billerSelect, name);
  }

  async fillPaymentForm({
    fromAccount,
    biller,
    amount,
    date,
    memo,
  }: PaymentDetails): Promise<void> {
    await this.selectFromAccount(fromAccount);
    await this.selectBiller(biller);
    await this.amountInput.fill(amount);
    await this.paymentDateInput.fill(date);

    if (memo) {
      await this.memoInput.fill(memo);
    }
  }

  async addBiller(name: string, reference: string): Promise<void> {
    await this.addBillerButton.click();
    await this.dialogAddBillerNameInput.fill(name);
    await this.dialogAddBillerReferenceInput.fill(reference);
    await this.dialogAddBillerSaveButton.click();
  }

  async clickReviewPaymentButton(): Promise<void> {
    await this.reviewButton.click();
  }

  async clickConfirmPaymentButton(): Promise<void> {
    await this.dialogConfirmButton.click();
  }

  async payBill(details: PaymentDetails): Promise<void> {
    await this.fillPaymentForm(details);
    await this.clickReviewPaymentButton();
    await this.clickConfirmPaymentButton();
  }
}
