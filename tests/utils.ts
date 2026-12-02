import { Locator, Page, expect } from '@playwright/test';

const HOST = "localhost";
const PORT = 3456;

type AriaRole = "status" | "textbox";

export function getCellByRole(
  tbody: Locator, row: number, col: number, role: AriaRole
): Locator {
  return tbody.locator("tr").nth(row)
    .locator("td").nth(col)
    .getByRole(role);
}

export function getInputCell(
  tbody: Locator, row: number, col: number
): Locator {
  return getCellByRole(tbody, row, col, "textbox");
}

export function getOutputCell(
  tbody: Locator, row: number, col: number
): Locator {
  return getCellByRole(tbody, row, col, "status");
}

export async function newBlankSheet(page: Page) {
  await page.goto(`http://${HOST}:${PORT}`);

  // Locate the Create button in New Blank Sheet section
  const heading = page.getByRole("heading", { name: "New Blank Sheet" });
  const section = page.locator("section", { has: heading });
  const createButton = section.getByRole("button", { name: "Create" });

  await createButton.click();

  // Expects page to have a heading with the name of Poly-Sheets.
  await expect(page.getByRole("heading", { name: "Poly-Sheets" })).toBeVisible();
}

export async function newTemplateSheet(page: Page, template: string) {

  await page.goto(`http://${HOST}:${PORT}`);

  // Locate the Create button in New From Formula section
  const heading = page.getByRole("heading", { name: "New from Template" });
  const section = page.locator("section", { has: heading });
  const nameField = section.getByLabel("Sheet Name:");
  const templateSelector = section.getByLabel("Template");
  const createButton = section.getByRole("button", { name: "Create" });

  await templateSelector.selectOption({ label: template });
  await createButton.click();

  // Expects page to have a heading with the name of Poly-Sheets.
  await expect(page.getByRole("heading", { name: "Poly-Sheets" }))
    .toBeVisible();
}
