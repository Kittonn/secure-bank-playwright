import { expect, test as base } from '@playwright/test';

import { authStatePath, type UserName } from '@/config/auth';
import { AccountDetailPage } from '@/pages/AccountDetailPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { ApplyLoanConfirmationPage } from '@/pages/ApplyLoanConfirmationPage';
import { ApplyLoanPage } from '@/pages/ApplyLoanPage';
import { BillPayConfirmationPage } from '@/pages/BillPayConfirmationPage';
import { BillPayPage } from '@/pages/BillPayPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { SendMoneyConfirmationPage } from '@/pages/SendMoneyConfirmationPage';
import { SendMoneyPage } from '@/pages/SendMoneyPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { TransferConfirmationPage } from '@/pages/TransferConfirmationPage';
import { TransferPage } from '@/pages/TransferPage';

type Fixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  accountsPage: AccountsPage;
  accountDetailPage: AccountDetailPage;
  transferPage: TransferPage;
  transferConfirmationPage: TransferConfirmationPage;
  sendMoneyPage: SendMoneyPage;
  sendMoneyConfirmationPage: SendMoneyConfirmationPage;
  billPayPage: BillPayPage;
  billPayConfirmationPage: BillPayConfirmationPage;
  transactionsPage: TransactionsPage;
  applyLoanPage: ApplyLoanPage;
  applyLoanConfirmationPage: ApplyLoanConfirmationPage;
  loginAs: (user?: UserName) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  accountsPage: async ({ page }, use) => {
    await use(new AccountsPage(page));
  },
  accountDetailPage: async ({ page }, use) => {
    await use(new AccountDetailPage(page));
  },
  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },
  transferConfirmationPage: async ({ page }, use) => {
    await use(new TransferConfirmationPage(page));
  },
  sendMoneyPage: async ({ page }, use) => {
    await use(new SendMoneyPage(page));
  },
  sendMoneyConfirmationPage: async ({ page }, use) => {
    await use(new SendMoneyConfirmationPage(page));
  },
  billPayPage: async ({ page }, use) => {
    await use(new BillPayPage(page));
  },
  billPayConfirmationPage: async ({ page }, use) => {
    await use(new BillPayConfirmationPage(page));
  },
  transactionsPage: async ({ page }, use) => {
    await use(new TransactionsPage(page));
  },
  applyLoanPage: async ({ page }, use) => {
    await use(new ApplyLoanPage(page));
  },
  applyLoanConfirmationPage: async ({ page }, use) => {
    await use(new ApplyLoanConfirmationPage(page));
  },
  loginAs: async ({ context, page }, use) => {
    await use(async (user = 'standard_user') => {
      await context.setStorageState(authStatePath(user));

      await page.goto('/bank/dashboard');

      await expect(page).toHaveURL(/\/bank\/dashboard$/);
    });
  },
});

export { expect };
