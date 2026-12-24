import type { Locator, Page } from '@playwright/test';

export class AccountDetailPage {
  readonly heading: Locator;
  readonly typeBadge: Locator;
  readonly maskedNumber: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.typeBadge = page.getByTestId('account-detail-type-badge');
    this.maskedNumber = page.getByText(/^\*{4}\d{4}$/);
  }
}
