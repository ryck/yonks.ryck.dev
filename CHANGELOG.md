# Changelog

What changed in how yonks works, newest first and grouped by day. Docs, tests and other internal changes are left out.

## 2026-12-29

### Fixed

- On a phone, a yearly event whose title wraps shows its “· 71st” right after the title, not out at the card’s edge.

### Changed

- A new event starts on today’s date, and nothing is required: one with no title is Untitled.
- In the event dialog, Colour is called Tint, as in the sort tabs, its swatches are centred, Unit sits beside Repeats every year, and Add event is just Add.

## 2026-12-28

### Added

- Sort your events by date, A–Z, tint (their colour) or in your own order, from the tabs above them, or with S then D, A, T or C. For your own order, drag a card by the grip under its menu (on a phone, press and hold the grip), or pick it up from the keyboard with Space and move it with the arrows.
- Two-letter keyboard shortcuts, vim style, as on ryck.dev: N then E for a new event, V then S for the suggestions, I then E to import, E then E to export, T then T to switch between light and dark.
- The 404 page’s button says Home, with a home icon.

### Changed

- A new event goes to the top of your own order.
- A yearly event’s time since the first reads like the other counts, with “since the first” beside it, as a milestone has its date.
- Counts and milestones group their digits the way your browser does: 25,000,000, 25.000.000 or 25 000 000.
- Dates and times follow your browser’s language and region: the calendar starts the week on the right day (Monday in the UK, Sunday in the US), and times use a 12 or 24-hour clock to match.
- The emoji picker’s list comes from yonks itself rather than a public CDN: nothing is asked of anyone else, and the picker works offline.
- Counts move on exactly as each minute turns, and the page only updates then, rather than every second.
- Half-year milestones only show within an event’s first year; after that, milestones are whole years.
- On a phone, a long count is a step smaller, and its unit drops under the number when it still won’t fit. A long title gets two lines, and a yearly event’s ordinal always shows.

### Fixed

- The calendar’s month and year dropdowns stay open while you pick, even with a card counting in minutes.
- The keyboard shortcuts, the command palette and the shortcuts dialog work on every page, not just the home page.
- The selected command in the palette is visible in dark mode.
- Screen readers read a space between a title and its ordinal, and card titles sit at the right heading level.

## 2026-12-27

### Added

- Events counting the days since or until a date, each with an emoji, a title, a time, a unit, a colour and notes, and a live preview as you add one.
- Any colour of your own, besides the nine built in, made readable under white text.
- Suggestions to start from, on the first visit and on their own page, each added in one tap.
- Events that repeat every year count to their next time round, show which time it is (“· 70th”), and say “Today” on the day.
- Hover over a count, or tap it on a phone, to see it in every other unit, with the next three milestones it reaches and when.
- Undo after deleting an event.
- Search, once there are more than eight events: by title or notes, with `/` to jump to it.
- A command palette on `⌘K` (`Ctrl+K` elsewhere), and the shortcuts listed on `?`.
- Export your events to a file and import them again, add an event to a calendar, or share one by link.
- Install yonks as an app, and use it offline after one visit.

### Changed

- Every date is counted and shown in your browser’s own timezone. Dates in older backups and share links move to the time they showed where they were made.

### Fixed

- A count’s name for screen readers starts with the text on the card.
