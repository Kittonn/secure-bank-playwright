import type { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async navigateToLogin(): Promise<void> {
    await this.page.goto('/bank/login');
  }

  async fillLoginForm(username: string, password: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Username', exact: true }).fill(username);
    await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
  }

  async clickLoginButton(): Promise<void> {
    await this.page.getByRole('button', { name: 'Sign in to SecureBank' }).click();
  }
}
