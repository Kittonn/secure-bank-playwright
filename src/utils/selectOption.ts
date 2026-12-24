import type { Locator, Page } from '@playwright/test';

export async function selectOption(
  page: Page,
  trigger: Locator,
  optionText: string | RegExp,
): Promise<void> {
  await trigger.click();
  await page.getByRole('option', { name: optionText }).first().click();
}
