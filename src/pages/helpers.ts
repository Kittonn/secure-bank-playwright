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

export function parseCurrency(text: string): number {
  return Number(text.replace(/[^0-9.-]/g, ''));
}

export function localISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(): string {
  return localISODate(new Date());
}

export function addDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localISODate(date);
}
