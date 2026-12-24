import type { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly welcomeMessage: Locator;
  readonly netWorthValue: Locator;
  readonly recentRows: Locator;
  readonly quickTransfer: Locator;
  readonly quickBillPay: Locator;
  readonly themeToggle: Locator;

  constructor(page: Page) {
    this.page = page;
    const recentTable = page.getByRole('table', { name: 'Recent transactions' });
    this.welcomeMessage = page.getByRole('heading', { level: 1, name: /Welcome back/i });
    // The amount is a plain <p> next to no uniquely-labelled element; keep the test id fallback.
    this.netWorthValue = page.getByTestId('stat-card-net-worth-value');
    this.recentRows = recentTable
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: /\$/ }) });
    this.quickTransfer = page.getByRole('link', { name: /Transfer Money/i });
    this.quickBillPay = page.getByRole('link', { name: /Pay a Bill/i });
    this.themeToggle = page.getByRole('button', { name: /Switch to (dark|light) mode/i });
  }

  async navigateToDashboard(): Promise<void> {
    await this.page.goto('/bank/dashboard');
  }

  async getRecentTransactionDates(): Promise<string[]> {
    const rows = await this.recentRows.all();
    const dates: string[] = [];
    for (const row of rows) {
      dates.push(await row.getByRole('cell').first().innerText());
    }
    return dates;
  }
}
