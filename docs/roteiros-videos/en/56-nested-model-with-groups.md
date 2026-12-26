# Video 56. The PLS model with people within groups

| Field | Value |
|---|---|
| Key in `videos.json` | `nested` |
| Estimated length | about 4 minutes |
| Examples used | Students in 216 schools (n = 4,106) and 50 work teams (n = 750, simulated data) |
| Prerequisite | Videos 4 and 55 |
| Author | Marllus Lustosa |

## Goal

Know when the group structure threatens PLS-SEM conclusions, redo the paths with the groups counted in and see whether any changes from one group to another.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. One classroom, thirty echoes

**Screen:** card with the question.

**Speech:**
> You collected 750 questionnaires. Is your n really 750?
> There are 50 teams. People who work together share the same boss, the same room and the same climate.
> Ordinary PLS-SEM treats everyone as strangers. Let us see whether that changes your conclusions.

### Scene 2. What it does

**Screen:** card with the three steps.

**Speech:**
> The tool takes the scores that your model has already calculated.
> It redoes each equation giving each group its own starting point.
> And it puts it side by side with the ordinary result. If nothing changes, great: you have gained a robustness check.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it whenever data were collected in schools, teams, shops or cities.
> And have a column that says the group of each person. Remember it when designing the questionnaire.

### Scene 4. Open the example

**Screen:** schools example; group column.

**Speech:**
> The first example has 4,106 students. The model goes from family and intelligence to grades.
> There is a single field: the group column. Here, the school.
> Start.

### Scene 5. How much the group matters

**Screen:** How much of the concept depends on the group table.

**Speech:**
> The first table gives the ICC of each concept. Family, 28%: families in the same school are alike.
> Later grades, 26%. The real variance is 5.77 times the one calculated without the groups.

### Scene 6. Do the paths change?

**Screen:** The paths with the groups counted in table.

**Speech:**
> Now what matters. From intelligence to earlier grades, 0.638 in the ordinary one and 0.611 with the groups.
> From earlier to later grades, 0.455 and 0.438. Small changes.
> No conclusion changes. Say so in the paper, with both numbers.

### Scene 7. One path per school?

**Screen:** Does any path change from group to group table.

**Speech:**
> The last table asks a finer question: is the strength of the path the same in every school?
> From intelligence to grades, the deviation between schools is 0.167, with a p-value below 0.001. In some, intelligence decides a lot. In others, much less.
> Why? Maybe the teaching method. This is how a check becomes a new study.

### Scene 8. A concept that belongs to the group

**Screen:** teams report.

**Speech:**
> Second example: 50 work teams, with 15 people each. Simulated data.
> Notice cohesion: 100%. Everyone in the team has the same value. It is a trait of the team, and not of the person.
> So, for cohesion, what counts is 50 teams, and not 750 people.

### Scene 9. The effect at the right size

**Screen:** Cohesion → Satisfaction row.

**Speech:**
> The path from cohesion stays at 0.138, with a range from 0.038 to 0.238.
> The range is wide because now the calculation knows that there are few teams. That is honest uncertainty.

### Scene 10. A limit

**Screen:** note under the paths table.

**Speech:**
> A limit of the method: it treats the scores as certain, without the uncertainty of the weights. Use it as a check, alongside bootstrapping.
> And, with fewer than 50 groups, be cautious when reading how much the groups vary.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the ICC of each construct.
> Show the paths both ways.
> And say whether any conclusion changed.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: reporting 750 people and not saying that they are 50 teams.
> Another: replacing people with the team average. You throw away the difference between them, which is often what matters most.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Think of your data collection. How many places did the people come from? Is there a column that says so?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Collected in groups? Check it.
> Compare the paths both ways.
> And, if the concept belongs to the group, count groups, and not people.

## How to write it in the paper

> As the students came from 216 schools, the paths were re-estimated with random intercepts on the PLS-SEM scores (n = 4,106). The ICC ranged from 13% (intelligence) to 28% (family). The coefficients changed little (for example, from 0.64 to 0.61 on the path from intelligence to earlier grades), and no conclusion changed.

## Common mistakes

- Not keeping the group column when collecting.
- Leaving out the number of groups.
- Treating a team trait as if it belonged to each person.
- Using this check in place of bootstrapping.

## Exercise for the video description

Think of your data collection. How many places did the people come from? Is there a column that says so?
