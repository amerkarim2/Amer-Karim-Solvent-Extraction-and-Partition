# Amer Karim · Solvent Extraction and Partition

The partition coefficient, what one extraction removes, why several small portions remove more than one big one, and the volume a target needs. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Solvent-Extraction-and-Partition/

## What it does

1. **The partition coefficient.** `K = c(organic)/c(aqueous)` from two equilibrium concentrations, with a line saying which layer the solute prefers.
2. **One extraction against several.** The fraction left in the water after one extraction is `V_aq/(V_aq + K V_org)`; after `n` portions of the same total volume it is that fraction to the power `n`. With 100 mL of water, 100 mL of solvent, `K = 4` and 10 g of solute, one portion leaves 2 g but four 25 mL portions leave 0.625 g, which is the result the practical is built on.
3. **The volume a target needs.** `V_org = V_aq(1/f - 1)/K`, so leaving a tenth behind needs 225 mL in one go.

Refused in Arabic: a zero or negative volume, coefficient or mass, a zero aqueous concentration, a count of extractions that is not a positive whole number, a wanted fraction of exactly zero or one, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Extraction.partitionCoefficient(8, 2).K                    // 4
Extraction.oneExtraction(100, 100, 4, 10).massLeft          // 2 g
Extraction.repeatedExtraction(100, 100, 4, 10, 4).massLeft  // 0.625 g
Extraction.volumeForTarget(100, 4, 0.1).volumeOrganic       // 225 mL
```

## Tests

```bash
npm test
```

The 11 tests cover the coefficient from two concentrations, a coefficient below one, one extraction with equal volumes, four smaller portions against one big one, more portions always leaving less, the volume for a tenth, a bigger coefficient needing less solvent, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without raising anything to a power itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
