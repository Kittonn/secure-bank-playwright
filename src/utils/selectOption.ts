import type { Locator, Page } from '@playwright/test';

/**
 * Select an option from a Base UI combobox.
 * Clicks the trigger, then picks the first visible option matching the text.
 */
export async function selectOption(
  page: Page,
  trigger: Locator,
  optionText: string | RegExp,
): Promise<void> {
  await trigger.click();
  await page.getByRole('option', { name: optionText }).first().click();
}
