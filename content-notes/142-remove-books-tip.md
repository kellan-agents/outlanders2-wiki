# Remove the Books tip from level pages

Maintainer request (12 December 2026): the "Fun here: Books alone will not do it" paragraph under the Villager needs table read as a strategy tip on every level where Books can be made. It was useful for one level, and the wiki has no tips section for it.

**Removed.** `mapNeedTip()` in `src/app.js` and its call in `levelBody()`. The needs table still lists Book (carried) among the Fun sources.

**Kept.** The same facts stay where they belong: the Book page ("A Book alone cannot meet Fun."), the Newspaper page ("Newspapers can meet Fun on their own if you make enough"), the Fun page and the Gear page (check 97). The Heat note about Wheatshine and children and the no-births note stay on level pages: they warn about villagers dying or a map rule, not a play strategy.

**Older check updated:** `97-fun-book-newspaper.mjs` now asserts the tip is absent.

**Check:** `scripts/checks/142-remove-books-tip.mjs`.
