import { test, expect} from '@playwright/test';
import { getInputCell, getOutputCell, newTemplateSheet } from './utils.ts';

test('can create formula template spreadsheet', async ({ page }) => {
  await newTemplateSheet(page, "Formula Test");
  const cells = page.locator("tbody");
  await expect(cells).toBeVisible();

  const r0c1 = getInputCell(cells, 0, 1);
  const r1c0 = getInputCell(cells, 1, 0);

  // Initial input values are all 1s
  await expect(r0c1).toHaveValue("1");
  await expect(r1c0).toHaveValue("1");

  // Initial output values are all 1s
  const r1c1 = getOutputCell(cells, 1, 1);
  const r6c3 = getOutputCell(cells, 6, 3);
  await expect(r1c1).toHaveText("1");
  await expect(r6c3).toHaveText("1");

  // Change one of the inputs to 2
  await r0c1.fill("2");
  await r0c1.press('Tab');

  await expect(r1c1).toHaveText("2");
  await expect(r6c3).toHaveText(Math.pow(2, 21).toString());

  // Change the other input to 2
  await r1c0.fill("2");
  await r1c0.press('Tab');

  await expect(r1c1).toHaveText("4");
  await expect(r6c3).toHaveText(Math.pow(4, 21).toString());

  // Show formulas
  const showFormulas = page.getByLabel("Show formulas");
  await showFormulas.check();

  // Remove formula
  const ir1c1 = getInputCell(cells, 1, 1);
  await expect(ir1c1).toBeVisible();
  await ir1c1.fill("");
  await ir1c1.press('Tab');
  await expect(r1c1).not.toBeVisible();
  await expect(ir1c1).toHaveValue("");

  // Enter a value in R1C1
  await ir1c1.fill("1.25");
  await ir1c1.press('Tab');

  await expect(r1c1).toHaveText("1.25");
  await expect(r6c3).toHaveText(Math.pow(1.25, 21).toString());
});
