# UX review: the core interview loop (2026-11-27)

A walkthrough as a new invited member, at 1280 px and 390 px, covering the
landing page, sign-in, the dashboard, a mock interview and its report, target
readiness, peer practice, interview reports, practice and history. It looked
for friction against the loop the strategy depends on: **set a target → mock
under exam conditions → see what would fail → fix the weakest dimension →
repeat until readiness is stable → report the real interview.**

## Findings and changes

| # | Friction found | Change |
|---|---|---|
| 1 | The dashboard's first call to action was a 3-minute article. The target and readiness sat at the bottom, so new members never met the core value. | The "Your next step" panel follows `nextInterviewStep`: resume an open mock, then the soonest target's readiness action. Without a target it asks "When is your next interview?" with a three-field form; learning and a first mock are secondary links. The target and readiness panel moved above the learning paths, and the metrics count mock interviews. |
| 2 | The Practice archive left out mock interviews: "I just did one and it's not there". | History shows mock interviews (with verdict and exam badge) and practice attempts together, newest first. It is renamed **History**. |
| 3 | Mock setup had six fields, with exam conditions off by default and nothing prefilled. | Company and level are prefilled from the soonest target, a fresh exercise is chosen from the company's curated tracks, exam conditions are the default, and the copy says what the report will tell you. |
| 4 | The report had no next step, kept the old keyword panels that contradicted the verdict, and marked every turn "Below the bar". | A **Your next step** bar sits directly below the heading, with the weakest dimension's probe, its lesson, and "New exercise, exam conditions". Assessed sessions hide the keyword panels and the per-turn badges; the transcript shows the question, the answer, the whiteboard and any examiner note. |
| 5 | Follow-ups asked two questions at once: a keyword topic plus the probe. | When a dimension is missing, the follow-up is that probe alone. |
| 6 | The whiteboard sat below Submit, the countdown scrolled away (worst on phones), and the fine print used queue jargon. | The countdown is pinned at the top of the answer panel. The whiteboard is inside the answer panel, above Submit, and its buttons no longer submit the form. Plain-language save and grading text replaces the jargon, including the expected AI grading time. The subtitle reflects exam conditions. |
| 7 | Navigation hid mock interviews under Practice and scattered the three peer features among content links. | Workspace now holds Overview, **Mock interviews**, History and Study plans. A **Practice with people** section groups live peer mocks, peer reviews and interview reports. Perspective adds "How we check the examiner". |
| 8 | Practice defaulted to Mid-level whatever the target was. | Practice and behavioral setup default to the target level. |
| 9 | Without email, a booked peer session or an arrived review was invisible until you visited the page. | A **Waiting for you** panel on the dashboard lists live or upcoming sessions, unfinished reviews, reviews received in the last 14 days, and how many peers need help. |
| 10 | The interview report form listed all 62 topics. | Topics are filtered to the round's discipline, with a "Show all topics" toggle. |

## Not changed, and why

- **The Premium Studio hub** still lists curated packs. It is reachable but no
  longer on the main path; folding it into mock setup can come later without
  losing its company filter.
- **The learning library** stays on the dashboard, below the interview panels:
  it is remediation, linked from failing dimensions.
- **There is no full-screen exam mode** yet. The pinned countdown covers the
  main problem, and hiding the sidebar while an exam runs is a candidate
  follow-up.
