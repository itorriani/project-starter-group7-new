# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: twoclients.spec.ts >> can handle (some) race conditions
- Location: tests/twoclients.spec.ts:57:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody').locator('tr').first().locator('td').nth(2).getByRole('status')
Expected: "0"
Received: "-1048517"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" locator('tbody').locator('tr').first().locator('td').nth(2).getByRole('status') with timeout 5000ms
  - waiting for locator('tbody').locator('tr').first().locator('td').nth(2).getByRole('status')
    14 × locator resolved to <output>-1048517</output>
       - unexpected value "-1048517"

```

```yaml
- status: "-1048517"
```

# Test source

```ts
  22  |   await aR0C0.press('Tab');
  23  | 
  24  |   // Bob checks R0C0
  25  |   const bCells = bPage.locator("tbody");
  26  |   const bR0C0 = getInputCell(bCells, 0, 0);
  27  |   await expect(bR0C0).toHaveValue("Banana");
  28  | 
  29  |   // Bob enters formula in R1C0
  30  |   const bR1C0 = getInputCell(bCells, 1, 0);
  31  |   await bR1C0.fill("=@R0C0");
  32  |   await bR1C0.press('Tab');
  33  | 
  34  |   // Alice checks the computed value of R1C0
  35  |   const aR1C0 = getOutputCell(aCells, 1, 0);
  36  |   await expect(aR1C0).toHaveText("Banana");
  37  | 
  38  |   // Alice enters another cell and formula
  39  |   const aR0C1 = getInputCell(aCells, 0, 1);
  40  |   const aR1C1 = getInputCell(aCells, 1, 1);
  41  |   await aR0C1.fill("Pudding");
  42  |   await aR1C1.fill('=@R!C-1 + " " + @R-1C!');
  43  |   await aR1C1.press('Tab');
  44  | 
  45  |   // Bob checks for the result in R1C1
  46  |   const bR1C1 = getOutputCell(bCells, 1, 1);
  47  |   await expect(bR1C1).toHaveText("Banana Pudding");
  48  | 
  49  |   // Alice changes R0C0
  50  |   await aR0C0.fill("Pistachio");
  51  |   await aR0C0.press('Tab');
  52  | 
  53  |   // Bob checks the result in R1C1 has changed
  54  |   await expect(bR1C1).toHaveText("Pistachio Pudding");
  55  | });
  56  | 
  57  | test("can handle (some) race conditions", async ({ browser }) => {
  58  |   const alice = await browser.newContext();
  59  |   const bob = await browser.newContext();
  60  | 
  61  |   const aPage = await alice.newPage();
  62  |   const bPage = await bob.newPage();
  63  | 
  64  |   await newBlankSheet(aPage);
  65  | 
  66  |   const url = aPage.url();
  67  |   await bPage.goto(url);
  68  | 
  69  |   await expect(bPage.getByRole("heading", { name: "Poly-Sheets" })).toBeVisible();
  70  | 
  71  |   const aCells = aPage.locator("tbody");
  72  |   const bCells = bPage.locator("tbody");
  73  | 
  74  |   // Column 0: 5 inputs
  75  |   const fillInputs = async (numbers: number[]) => {
  76  |     for (const i of [0, 1, 2, 3, 4]) {
  77  |       const cells = i % 2 === 0 ? aCells : bCells;
  78  |       const input = getInputCell(cells, i, 0);
  79  |       await input.fill(numbers[i].toString());
  80  |       await input.press('Tab');
  81  |     }
  82  |   }
  83  | 
  84  |   await fillInputs([111, 222, 333, 444, 555]);
  85  | 
  86  |   // Column 1: differences of adjacent inputs
  87  |   const diff0 = getInputCell(aCells, 0, 1);
  88  |   const diff1 = getInputCell(bCells, 1, 1);
  89  |   const diff2 = getInputCell(aCells, 2, 1);
  90  |   const diff3 = getInputCell(bCells, 3, 1);
  91  | 
  92  |   for (const i of [0, 1, 2, 3]) {
  93  |     const cells = i % 2 === 0 ? aCells : bCells;
  94  |     const input = getInputCell(cells, i, 1);
  95  |     await input.fill("=@R+1C-1 - @R!C-1");
  96  |     await input.press('Tab');
  97  |   }
  98  | 
  99  |   // if we skip these awaits, there may be a race...
  100 |   for (const i of [0, 1, 2, 3]) {
  101 |     const amid = getOutputCell(aCells, i, 1);
  102 |     await expect(amid).toBeVisible();
  103 |   }
  104 | 
  105 |   // Column 2: sum all 4 differences
  106 |   const asum = getInputCell(aCells, 0, 2);
  107 |   const bsum = getInputCell(bCells, 1, 2);
  108 | 
  109 |   await asum.fill("=@R0C-1 + @R1C-1 + @R2C-1 + @R3C-1");
  110 |   await asum.press('Tab');
  111 |   await bsum.fill("=@R0C-1 + @R1C-1 + @R2C-1 + @R3C-1");
  112 |   await bsum.press('Tab');
  113 | 
  114 |   // Read outputs from Column 2
  115 |   const aaout = getOutputCell(aCells, 0, 2);
  116 |   const about = getOutputCell(bCells, 0, 2);
  117 |   const baout = getOutputCell(aCells, 1, 2);
  118 |   const bbout = getOutputCell(bCells, 1, 2);
  119 | 
  120 |   const checkSums = async (n: number) => {
  121 |     for (const cell of [aaout, about, baout, bbout]) {
> 122 |       await expect(cell).toHaveText(n.toString());
      |                          ^ Error: expect(locator).toHaveText(expected) failed
  123 |     }
  124 |   }
  125 | 
  126 |   await checkSums(444);
  127 |   await fillInputs([-3, 59, 1001, 45, 80]);
  128 |   await checkSums(83);
  129 |   await fillInputs([0, Math.pow(2, 20), 0, Math.pow(2, -20), 0]);
  130 |   await checkSums(0);
  131 | });
  132 | 
```