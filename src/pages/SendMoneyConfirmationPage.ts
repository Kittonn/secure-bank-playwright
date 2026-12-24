import type { Locator, Page } from '@playwright/test';

export class SendMoneyConfirmationPage {
  readonly page: Page;

  readonly heading: Locator;
  readonly referenceNumber: Locator;

  constructor(page: Page) {
    this.page = page;

    this.heading = page.getByRole('heading', { level: 1, name: 'Money Sent Successfully' });
    this.referenceNumber = page.getByText(/^SND-\d{8}-\d{4}$/);
  }
}
