import { test, expect} from '@playwright/test';
import { isPropertyAccessOrQualifiedName } from 'typescript';
import { getInputCell } from './utils.ts';

const HOST = "localhost";
const PORT=3456

test('can create blank spreadsheet', async ({ page }) => {
  await page.goto(`http://${HOST}:${PORT}`);

  // Locate the Create button in New Blank Sheet section
  const heading = page.getByRole("heading", { name: "New Blank Sheet" });
  const section = page.locator("section", { has: heading });
  const createButton = section.getByRole("button", { name: "Create" });

  await createButton.click();

  // Expects page to have a heading with the name of Poly-Sheets.
  await expect(page.getByRole("heading", { name: "Poly-Sheets" })).toBeVisible();

  const cells = page.locator("tbody");
  await expect(cells).toBeVisible();

  const r0c0 = getInputCell(cells, 0, 0);
  await r0c0.fill("Banana")
  await r0c0.press('Tab');
  const value = await r0c0.inputValue()
  expect(value).toBe("Banana");
});
