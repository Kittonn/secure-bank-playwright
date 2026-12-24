import type { Locator, Page } from '@playwright/test';

export class BillPayConfirmationPage {
  readonly page: Page;

  readonly successHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    this.successHeading = page.getByRole('heading', { level: 1, name: /Scheduled|Successful/i });
  }
}
