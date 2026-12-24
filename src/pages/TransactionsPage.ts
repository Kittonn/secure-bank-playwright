import type { Locator, Page } from '@playwright/test';

import { selectOption } from '@/utils/selectOption';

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

  getColumnHeader(name: string): Locator {
    return this.table.getByRole('columnheader', { name });
  }

  async filterByAccount(accountName: string): Promise<void> {
    await selectOption(this.page, this.accountSelect, accountName);
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async clickSortByDate(): Promise<void> {
    await this.dateSortHeader.click();
  }

  async getTransactionDates(): Promise<number[]> {
    const texts = await this.table.getByTestId('all-txn-date').allInnerTexts();
    return texts.map((text) => Date.parse(text));
  }
}
