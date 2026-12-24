import type { Locator, Page } from '@playwright/test';

import { selectOption } from './helpers';

export class TransactionsPage {
  readonly page: Page;
  readonly table: Locator;
  readonly searchInput: Locator;
  readonly accountSelect: Locator;
  readonly rows: Locator;
  readonly dateSortHeader: Locator;
  readonly paginationInfo: Locator;
  readonly nextButton: Locator;
  readonly prevButton: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.table = page.getByRole('table', { name: 'All account transactions' });
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.accountSelect = page.getByRole('combobox', { name: 'Account' });
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('cell', { name: /\$/ }) });
    this.dateSortHeader = this.table.getByRole('columnheader', { name: /^Date/ });
    const pagination = page.getByRole('navigation', { name: 'Transaction pagination' });
    this.paginationInfo = pagination.getByText(/Showing|No transactions/);
    this.nextButton = pagination.getByRole('button', { name: 'Next page' });
    this.prevButton = pagination.getByRole('button', { name: 'Previous page' });
    this.emptyMessage = this.table.getByRole('cell', { name: /No transactions/ });
  }

  async navigateToTransactions(): Promise<void> {
    await this.page.goto('/bank/transactions');
  }

  async filterTransactionsByAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.accountSelect, accountName);
  }

  async getTransactionDates(): Promise<number[]> {
    const rows = await this.rows.all();
    const dates: number[] = [];
    for (const row of rows) {
      const text = await row.getByRole('cell').first().innerText();
      dates.push(new Date(text).getTime());
    }
    return dates;
  }
}
