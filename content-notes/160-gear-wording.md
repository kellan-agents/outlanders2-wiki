# 160: gear wording

Requested by kellan: gear rows should just say "raises Fun 79". Written as "raises Fun by 79" so the row reads as a sentence.

- Dropped "base" and the "(unconfirmed)" note from `gearRow` in `src/app.js`. The number is the gear's `BaseValueIncrease`, unchanged.
- The need-page table ("Fun: base increase 79") and the stated-effects note ("base +79") are untouched.
- Check 159 no longer covers gear wording; check 160 does. `check-companion.mjs` now looks for "raises Heat by" on the Coat page.
