# Test record

Date: 25 December 2026. Data: simulated records only.

## How we tested

An automated script (`tests/journeys.py`) opened the site in Chromium at 360 x 740 pixels, the size of a small phone, and used it like a visitor. It compared the numbers on screen with the data file.

| Check | Result |
|---|---|
| Opening scene counts from 6 to 22 children as the visitor scrolls | Pass |
| Equal access, from gap to later check, for all 15 grade and measure pairs | Pass |
| Student voice, from anonymous answer to later check, for all 4 barriers | Pass |
| Student answers are stored only as counts | Pass |
| Equity-check form stops missing numbers, wrong totals and small groups | Pass |
| Activities filter, detail page and class record | Pass |
| Four wellbeing lessons show the "not medical or counselling advice" notice | Pass |
| Editor adds and changes content, and typed code stays harmless | Pass |
| School leader view with no actions, with examples and with 19 actions | Pass |
| Refresh and Back button | Pass |
| 19 addresses fit the phone width, load every picture and have buttons at least 44 pixels tall | Pass |

## Problems found and fixed

| Problem | Fix |
|---|---|
| On the action screen, "Pick one action first" stayed after an action was picked | It now clears as soon as a choice is made |
| "Grades 7-10" broke onto two lines in the activity filter | The filter shows only the grade numbers |
| The feedback box picture was hard to see on its yellow background | Its base was changed to red earth |
| The school leader introduction said "left to right", but cards stack on a phone | The sentence was rewritten |
| On a phone, the button in the header wrapped onto two lines over the opening scene | The header was simplified for small screens |
| The home page said the gap check covers disabled children | It now says the check compares only girls and boys |
| A refresh lost the action a teacher had started | Actions are now saved on the device |
| Pressing Enter in the equity form changed the grade | The grade buttons no longer send the form |
| An equity-form error could appear below the screen | Each error now sits beside the box it is about |
| The first tap after correcting an error could miss, because the page moved | The page now stays still when an error clears |
| A student-voice total under 10 was hidden in the list but not on the theme, action, later check or leader screens | It is hidden on all of them. If only one total is that small, the next smallest is hidden too and the overall total is rounded to the nearest 10, so subtraction gives no exact answer |
| The five-measure chart did not say "girls" and "boys" to a screen reader | Each row now does |
| All grades could be compared only one measure at a time | The Access screen has one table with all 15 comparisons |
| "Let girls choose the space first" could be suggested when boys had less access | An action for girls now appears only when girls get less |
| The adaptations did not say who they were for | The screen now says they suit a child's ability, fitness or confidence |
| The site name and back links were under 44 pixels tall | Both are now at least 44 pixels |
| On a 360-pixel phone, the site name touched the "Open the prototype" button | There is now a clear space between them |

## Not done yet

- Nobody has tested the site on a real phone. The checks above used a phone-sized browser window.
- A teammate who did not build the site still has to try both journeys without help.
- On a shared device, someone who sees the totals just before and after one answer could work out that answer. A real school version should add answers in batches.
- The activities have not been checked against the state PE curriculum.
