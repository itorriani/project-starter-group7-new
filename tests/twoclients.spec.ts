import { test, expect } from '@playwright/test';
import { getInputCell, getOutputCell, newBlankSheet } from './utils.ts';

test('can see each others changes', async ({ browser }) => {
  const alice = await browser.newContext();
  const bob = await browser.newContext();

  const aPage = await alice.newPage();
  const bPage = await bob.newPage();

  await newBlankSheet(aPage);

  const url = aPage.url();
  await bPage.goto(url);

  await expect(bPage.getByRole("heading", { name: "Poly-Sheets" })).toBeVisible();

  // Alice enters data in R0C0
  const aCells = aPage.locator("tbody");
  const aR0C0 = getInputCell(aCells, 0, 0);
  await aR0C0.fill("Banana")
  await aR0C0.press('Tab');

  // Bob checks R0C0
  const bCells = bPage.locator("tbody");
  const bR0C0 = getInputCell(bCells, 0, 0);
  await expect(bR0C0).toHaveValue("Banana");

  // Bob enters formula in R1C0
  const bR1C0 = getInputCell(bCells, 1, 0);
  await bR1C0.fill("=@R0C0");
  await bR1C0.press('Tab');

  // Alice checks the computed value of R1C0
  const aR1C0 = getOutputCell(aCells, 1, 0);
  await expect(aR1C0).toHaveText("Banana");

  // Alice enters another cell and formula
  const aR0C1 = getInputCell(aCells, 0, 1);
  const aR1C1 = getInputCell(aCells, 1, 1);
  await aR0C1.fill("Pudding");
  await aR1C1.fill('=@R!C-1 + " " + @R-1C!');
  await aR1C1.press('Tab');

  // Bob checks for the result in R1C1
  const bR1C1 = getOutputCell(bCells, 1, 1);
  await expect(bR1C1).toHaveText("Banana Pudding");

  // Alice changes R0C0
  await aR0C0.fill("Pistachio");
  await aR0C0.press('Tab');

  // Bob checks the result in R1C1 has changed
  await expect(bR1C1).toHaveText("Pistachio Pudding");
});

test("can handle (some) race conditions", async ({ browser }) => {
  const alice = await browser.newContext();
  const bob = await browser.newContext();

  const aPage = await alice.newPage();
  const bPage = await bob.newPage();

  await newBlankSheet(aPage);

  const url = aPage.url();
  await bPage.goto(url);

  await expect(bPage.getByRole("heading", { name: "Poly-Sheets" })).toBeVisible();

  const aCells = aPage.locator("tbody");
  const bCells = bPage.locator("tbody");

  // Column 0: 5 inputs
  const fillInputs = async (numbers: number[]) => {
    for (const i of [0, 1, 2, 3, 4]) {
      const cells = i % 2 === 0 ? aCells : bCells;
      const input = getInputCell(cells, i, 0);
      await input.fill(numbers[i].toString());
      await input.press('Tab');
    }
  }

  await fillInputs([111, 222, 333, 444, 555]);

  // Column 1: differences of adjacent inputs
  const diff0 = getInputCell(aCells, 0, 1);
  const diff1 = getInputCell(bCells, 1, 1);
  const diff2 = getInputCell(aCells, 2, 1);
  const diff3 = getInputCell(bCells, 3, 1);

  for (const i of [0, 1, 2, 3]) {
    const cells = i % 2 === 0 ? aCells : bCells;
    const input = getInputCell(cells, i, 1);
    await input.fill("=@R+1C-1 - @R!C-1");
    await input.press('Tab');
  }

  // if we skip these awaits, there may be a race...
  for (const i of [0, 1, 2, 3]) {
    const amid = getOutputCell(aCells, i, 1);
    await expect(amid).toBeVisible();
  }

  // Column 2: sum all 4 differences
  const asum = getInputCell(aCells, 0, 2);
  const bsum = getInputCell(bCells, 1, 2);

  await asum.fill("=@R0C-1 + @R1C-1 + @R2C-1 + @R3C-1");
  await asum.press('Tab');
  await bsum.fill("=@R0C-1 + @R1C-1 + @R2C-1 + @R3C-1");
  await bsum.press('Tab');

  // Read outputs from Column 2
  const aaout = getOutputCell(aCells, 0, 2);
  const about = getOutputCell(bCells, 0, 2);
  const baout = getOutputCell(aCells, 1, 2);
  const bbout = getOutputCell(bCells, 1, 2);

  const checkSums = async (n: number) => {
    for (const cell of [aaout, about, baout, bbout]) {
      await expect(cell).toHaveText(n.toString());
    }
  }

  await checkSums(444);
  await fillInputs([-3, 59, 1001, 45, 80]);
  await checkSums(83);
  await fillInputs([0, Math.pow(2, 20), 0, Math.pow(2, -20), 0]);
  await checkSums(0);
});
