# Content structure

Activities and lessons are kept in `data/pe-sample-data.json`. Words on the screen are in `data/content.en.json`. The screen code holds neither.

## Fields

| Activity | What it holds |
|---|---|
| `title`, `gradeBand`, `minutes` | Name, one grade band, 5 to 60 minutes |
| `space`, `equipment` | Where to play and what to bring |
| `aim`, `steps` | The purpose and the instructions |
| `adaptations` | How to change the space, task, equipment and grouping |
| `roles` | Student roles (optional) |
| `reflectionQuestion` | One question to ask at the end |

| Wellbeing lesson | What it holds |
|---|---|
| `title`, `topic`, `gradeBands`, `minutes` | Name, one of four topics, one or more grade bands, 5 to 60 minutes |
| `teacherIntro` | What the teacher says |
| `classActivity` | What the class does |
| `reflectionQuestion` | One question to ask at the end |
| `teacherNote` | A caution for the teacher (optional) |

The file also has fields that the editor does not show: `id`, `isSimulated`, `effortFocus` for an activity, and `ages` and `material` for a lesson. No field holds a student's name, class, contact detail, health detail or result.

## Paths

- Student: choose Student, pick one reason (`#student`), vote for a game (`#student-vote`), thank you (`#student-thanks`)
- Teacher: choose Teacher (`#teacher`), pick a list (`#activities`, `#wellbeing` or `#voice`), open one item
- Editor: choose Content editor (`#admin`), change or add an item, see it in the teacher's list

## Agreement

The plan was shared in the team group chat, and all five teammates replied that they agree on 30 December 2026.
