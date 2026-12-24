# Everyone Plays

A phone-friendly prototype that helps a school see who misses out in PE, change one thing, and check again six weeks later. Team AxionX (Atria Institute of Technology) made it for the Dream a Dream brief "Physical Education for Grades 1 to 10".

**[Open the live website](https://pratheeksh-7s.github.io/pe-inclusion-prototype/)**

![The opening scene and three screens of Everyone Plays](docs/preview.webp)

All schools, numbers and responses are simulated. This is a student project and not an official Dream a Dream product.

## Open it

- **On the web:** https://pratheeksh-7s.github.io/pe-inclusion-prototype/
- **Without internet:** run `python tools/build_offline.py`, then open `everyone-plays-offline.html`.
- **While editing:** run `python -m http.server 8123` in this folder and open `http://localhost:8123`.

Opening `index.html` with a double-click will not work, because browsers block pages on your disk from reading the data files.

## Try the two journeys

**Girls get fairer access**
1. Enter as a teacher and open Access.
2. Choose Grades 4-6, then Playground space. The gap is 32 points.
3. Choose an action and start it.
4. Press "Skip ahead six weeks". The gap is now 12 points.

**A student is heard without giving a name**
1. Enter as a student, pick a reason and send it. Vote for a game or skip.
2. Change role to teacher and open Student voice. The total has gone up by one.
3. Open that reason, choose a response and skip ahead to the later check.

Then enter as a school leader to see both journeys side by side.

## Who can do what

| Role | Screens |
|---|---|
| Teacher | Access gaps, equity-check form, activities, class record, student voice, wellbeing lessons |
| Student | One question and one vote, with no name, account or typing |
| School leader | Problem, action and later check for each journey, plus all five measures |
| Content editor | Add or change activities and lessons with a form |

Sign-in is simulated. No password is asked for.

## Where things are

| File | What it holds |
|---|---|
| `data/pe-sample-data.json` | Simulated records |
| `data/content.en.json` | All wording and suggested actions. Copy and translate it for another language |
| `js/core.js` | Navigation, saving, and the shared "action, then later check" steps |
| `js/entry.js` | Entry screens and teacher home |
| `js/equal-access.js` | Equal-access journey |
| `js/equity-form.js` | Equity-check form |
| `js/toolkit.js` | Activities and class record |
| `js/wellbeing.js` | Wellbeing lessons |
| `js/student-voice.js` | Student entry and student-voice journey |
| `js/progress.js` | School leader view |
| `js/admin.js` | Content editor |
| `art/` | 3D pictures, modelled and rendered in Blender for this project. `art/story/` holds the opening scene |
| `tests/journeys.py` | Browser test for both journeys and every role |
| `tests/` (other files) | One short test each for the form, small groups, the all-grades table, actions, adaptations and chart labels |

## Privacy

A student's answer adds 1 to a counter. No name, time or single answer is kept. Staff do not see a total below 10. Everything a visitor tries stays in their own browser, and a school leader can clear it with one button.

## What it does not do yet

- The later numbers are fixed samples. They do not change with the action you pick, and a smaller gap does not prove that an action worked.
- Activities have not been checked against the state PE curriculum.
- Data is not shared between devices.
- The screens are in English only.

## Licence

The code, text and 3D pictures are under the [MIT Licence](LICENSE). The font, Anek Latin by Ek Type, is under the [SIL Open Font License](fonts/OFL.txt).
