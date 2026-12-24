import type { Locator, Page } from '@playwright/test';

export class TransferConfirmationPage {
  readonly heading: Locator;
  readonly referenceNumber: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Transfer Successful' });
    this.referenceNumber = page.getByText(/^TXN-\d{8}-\d{4}$/);
  }
}
