import type { Locator, Page } from '@playwright/test';

export class BillPayConfirmationPage {
  readonly successHeading: Locator;

  constructor(page: Page) {
    this.successHeading = page.getByRole('heading', { level: 1, name: /Scheduled|Successful/i });
  }
}
