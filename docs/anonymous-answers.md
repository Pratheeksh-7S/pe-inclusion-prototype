# Anonymous answers and votes

## What a student can choose

| Barrier | Hint on the screen |
|---|---|
| Fear of being judged | Others may laugh, stare or comment. |
| Not enough equipment | There are not enough balls, ropes or bats to go round. |
| Space feels unsafe | The ground, or something around it, does not feel safe. |
| Discomfort during periods | PE is harder or less comfortable during a period. |
| Nothing is stopping me | I can join in when I want to. |

After this, the student can vote for one game or skip the vote.

## What is saved

One number for each barrier and one for each game. An answer adds 1 to the number. For example, after one answer and one vote the browser holds `{"voice": {"equipment": 1}, "votes": {"act-03": 1}}`.

## What is never asked for or saved

Name, class, login, phone number, email or time of answer. In this prototype the counts stay in the browser that was used and are not sent anywhere.

## What a teacher sees

Totals for each barrier and each game. Any total under 10 is hidden. There is no list of responses.

All starting answers and votes are made up. `tests/barriers.py` tries every barrier and checks what is saved.
