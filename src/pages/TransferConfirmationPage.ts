import type { Locator, Page } from '@playwright/test';

export class TransferConfirmationPage {
  readonly page: Page;

  readonly heading: Locator;
  readonly referenceNumber: Locator;

  constructor(page: Page) {
    this.page = page;

    this.heading = page.getByRole('heading', { level: 1, name: 'Transfer Successful' });
    this.referenceNumber = page.getByText(/^TXN-\d{8}-\d{4}$/);
  }
}
