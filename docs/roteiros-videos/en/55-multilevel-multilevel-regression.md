# Video 55. People within groups: multilevel regression

| Field | Value |
|---|---|
| Key in `videos.json` | `multilevel` |
| Estimated length | about 4 minutes |
| Examples used | Students in 211 schools (n = 3,766) and satisfaction in 48 teams (n = 531, simulated data) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Recognize nested data, read the ICC, understand why ordinary regression misleads and read the effects with the groups counted in.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Ten siblings are not ten families

**Screen:** card with the question.

**Speech:**
> You interview ten siblings about food. There are ten answers.
> But they ate at the same table all their lives. It is almost a single family speaking ten times.
> It is the same with students from one school and employees from one team. They are alike, and ordinary regression does not know it.

### Scene 2. One line per school

**Screen:** card: parallel lines at different heights.

**Speech:**
> The way out is to give each school its own height. All of them gain from IQ, but some start higher.
> That is a multilevel model: one level is the people, and the other, the groups.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when people come from groups: classes, hospitals, teams, cities.
> The number that matters is that of groups, and not of people. Ideally, 50 or more.

### Scene 4. Open the example

**Screen:** schools example; the three fields.

**Speech:**
> I open the example of the Dutch schools. What I want to explain is the language grade.
> This field is what is new: which group each person belongs to. Here, the school.
> And what may explain it: verbal IQ and socioeconomic level. Start.

### Scene 5. Does the group matter?

**Screen:** Does the group weigh on the outcome table.

**Speech:**
> Start with the ICC: 22%. It is the part of the variation in grades that lies between schools.
> The rest is between students of the same school. Changing schools matters, but the largest difference is inside the classroom.
> And the real variance is 4.79 times what the ordinary calculation would find. Those who ignore the groups become overconfident.

### Scene 6. The effects

**Screen:** Effect of each variable table.

**Speech:**
> The effects are read as in regression. One more point of verbal IQ brings 2.268 more points in the grade.
> Socioeconomic level, 0.167, at the same IQ.
> Look at the first row: the right standard error is 0.238, and that of the ordinary calculation would be 0.112. Less than half.

### Scene 7. Two R²

**Screen:** Does the model explain the outcome table.

**Speech:**
> There are two R². The marginal one, 0.388, is what the variables explain.
> The conditional one, 0.510, adds the variables and the school. The distance between them is the weight of the group.

### Scene 8. Schools away from expected

**Screen:** groups chart.

**Speech:**
> The chart shows the schools furthest from what was expected, already discounting the students’ IQ and background.
> Those at the top deserve a visit: what do they do differently? Just do not use it for a ranking. The ranges overlap a lot.

### Scene 9. When the group matters little

**Screen:** teams report.

**Speech:**
> Second example: job satisfaction in 48 teams. These data were simulated by the authors of the study.
> The ICC is only 8%. Not much? Even so, the variance is 1.80 times that of the ordinary calculation. It cannot be ignored.
> Negative leadership lowers satisfaction: −0.535. And a lighter workload raises it: 0.784.

### Scene 10. Within or between?

**Screen:** Change the choices: Compare field.

**Speech:**
> To go further, go back to the choices. The Compare field lets you ask something else.
> An example: does having a bad boss weigh more, or having a boss who is worse to you than to your colleagues? These are different effects, between teams and within each one.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say how many people and how many groups.
> Give the ICC.
> And the effects with their ranges, plus both R².

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: going back to ordinary regression because the ICC is low. With large groups, even a small ICC misleads.
> Another: using it with four or five groups. That is too few to measure the variation between them.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the schools example, remove socioeconomic level and run it again. Does the weight of the school increase?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Colleagues are alike, and the calculation needs to know it.
> The ICC says how much the group matters.
> And count groups, not only people.

## How to write it in the paper

> The language grade was analyzed with a random intercept multilevel model (3,766 students in 211 schools). School accounted for 22% of the variation (ICC). Verbal IQ (b = 2.27; 95% CI [2.16, 2.38]) and socioeconomic level (b = 0.17; 95% CI [0.15, 0.19]) predicted the grade. Marginal R² = 0.39; conditional R² = 0.51.

## Common mistakes

- Ignoring the groups in the analysis.
- Reporting only the number of people.
- Ranking groups whose ranges overlap.
- Using multilevel with very few groups.

## Exercise for the video description

In the schools example, remove socioeconomic level and run it again. Does the weight of the school increase?
