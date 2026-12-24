import type { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;

  readonly welcomeMessage: Locator;
  readonly netWorthValue: Locator;
  readonly quickTransfer: Locator;
  readonly quickBillPay: Locator;
  readonly themeToggle: Locator;

  readonly recentRows: Locator;
  readonly recentDates: Locator;

  constructor(page: Page) {
    this.page = page;

    this.welcomeMessage = page.getByRole('heading', { level: 1, name: /Welcome back/i });
    this.netWorthValue = page.getByTestId('stat-card-net-worth-value');
    this.quickTransfer = page.getByRole('link', { name: /Transfer Money/i });
    this.quickBillPay = page.getByRole('link', { name: /Pay a Bill/i });
    this.themeToggle = page.getByRole('button', { name: /Switch to (dark|light) mode/i });

    const recentTable = page.getByRole('table', { name: 'Recent transactions' });
    this.recentRows = recentTable.getByTestId('recent-txn-row');
    this.recentDates = recentTable.getByTestId('recent-txn-date').locator('time');
  }

  async navigateToDashboard(): Promise<void> {
    await this.page.goto('/bank/dashboard');
  }

  async getRecentTransactionTimestamps(): Promise<number[]> {
    const isoValues = await this.recentDates.evaluateAll((elements) =>
      elements.map((el) => (el as HTMLTimeElement).dateTime),
    );

    return isoValues.map((value) => Date.parse(value));
  }

  async clickQuickTransfer(): Promise<void> {
    await this.quickTransfer.click();
  }

  async clickQuickBillPay(): Promise<void> {
    await this.quickBillPay.click();
  }

  async clickThemeToggle(): Promise<void> {
    await this.themeToggle.click();
  }
}
