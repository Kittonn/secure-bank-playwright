import { mkdirSync } from 'node:fs';

import { AUTH_DIR, authStatePath, USERS } from '@/config/auth';
import { expect, test as setup } from '@/fixtures';

const getCredentials = (name: string) => {
  const prefix = name.toUpperCase();

  const username = process.env[`${prefix}_USERNAME`];
  const password = process.env[`${prefix}_PASSWORD`];

  if (!username || !password) {
    throw new Error(`Missing ${prefix}_USERNAME or ${prefix}_PASSWORD in .env`);
  }

  return { username, password };
};

mkdirSync(AUTH_DIR, { recursive: true });

for (const name of USERS) {
  setup(`authenticate ${name}`, async ({ page, loginPage }) => {
    const { username, password } = getCredentials(name);

    await loginPage.navigateToLogin();
    await loginPage.fillLoginForm(username, password);
    await loginPage.clickLoginButton();

    await expect(page).toHaveURL(/\/bank\/dashboard/);

    await page.context().storageState({ path: authStatePath(name) });
  });
}
