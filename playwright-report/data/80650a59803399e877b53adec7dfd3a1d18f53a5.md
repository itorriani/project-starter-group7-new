# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: formulas.spec.ts >> can create formula template spreadsheet
- Location: tests/formulas.spec.ts:4:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - heading "Poly-Sheets" [level=1] [ref=e3]
  - main [ref=e4]:
    - generic [ref=e5]:
      - heading "New Blank Sheet" [level=2] [ref=e6]
      - generic [ref=e7]:
        - generic [ref=e8]:
          - generic [ref=e9]: "Sheet Name:"
          - textbox "Sheet Name:" [ref=e10]:
            - /placeholder: Unnamed sheet
        - generic [ref=e11]:
          - generic [ref=e12]: "Rows:"
          - spinbutton "Rows:" [ref=e13]: "50"
        - generic [ref=e14]:
          - generic [ref=e15]: "Columns:"
          - spinbutton "Columns:" [ref=e16]: "10"
        - button "Create" [ref=e17]
    - generic [ref=e18]:
      - heading "New from Template" [level=2] [ref=e19]
      - generic [ref=e20]:
        - generic [ref=e21]:
          - generic [ref=e22]: "Sheet Name:"
          - textbox "Sheet Name:" [ref=e23]:
            - /placeholder: Unnamed sheet
        - generic [ref=e24]:
          - generic [ref=e25]: Template
          - combobox "Template" [ref=e26]:
            - option "Gnarly Test"
            - option "Movies"
            - option "Formulas Test"
            - option "Test" [selected]
        - button "Create" [ref=e27]
```