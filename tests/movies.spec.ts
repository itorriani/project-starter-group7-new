import { test, expect} from '@playwright/test';
import { getInputCell, getOutputCell, newTemplateSheet } from './utils.ts';

test('can load all rows', async ({ page }) => {
  await newTemplateSheet(page, "Movies");

  const cells = page.locator("tbody");
  await expect(cells).toBeVisible();

  let rows = 50;
  const totalRows = 950;
  const rowid = cells.locator("tr");
  await expect(rowid).toHaveCount(rows);

  const footer = page.locator("footer");
  const loadMore = footer.getByRole("button", { name: "Load more" });
  await expect(loadMore).toBeVisible();

  while (rows < totalRows) {
    await loadMore.click();
    rows += 50;
    await expect(rowid).toHaveCount(rows);
  }

  await expect(loadMore).not.toBeVisible();
});
