import type { Locator, Page } from '@playwright/test';

export class ApplyLoanConfirmationPage {
  readonly successHeading: Locator;

  constructor(page: Page) {
    this.successHeading = page.getByRole('heading', { level: 1, name: /Submitted|Received/i });
  }
}
