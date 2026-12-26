# Video 32. See whether the questions mean the same in each group

| Field | Value |
|---|---|
| Key in `videos.json` | `invariance` |
| Estimated length | about 4 minutes |
| Examples used | Ability tests in two schools (n = 145 and 156) and corporate reputation (n = 124 and 212) |
| Prerequisite | Videos 18 and 31 |
| Author | Marllus Lustosa |

## Goal

Climb the ladder of invariance (configural, metric, scalar, strict), stop at the step that fails, know what each step allows and find the question that changes.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. The same question?

**Screen:** card with the question.

**Speech:**
> How are you? In Brazil, that is almost a good morning. Elsewhere, it is a real question, and people answer it.
> The same words, with different meanings. The same happens with a questionnaire.
> Before saying that one group has a higher mean, check that the questions mean the same in both.

### Scene 2. A ladder with four steps

**Screen:** card with the ladder: form, loadings, intercepts, residuals.

**Speech:**
> The test climbs a ladder. On the first step, the same questions form the same concepts in both groups.
> On the second, each question has the same strength. That allows comparing relationships.
> On the third, with the same level of the concept, people give the same answer. Only then can you compare means.
> On the fourth, even the error is equal. Almost nobody needs it.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when you want to compare the mean of a concept between countries, sexes or ages.
> It is for reflective concepts, preferably with three questions or more.
> To compare paths in PLS-SEM, use MICOM, in Compare groups.

### Scene 4. Open the example

**Screen:** abilities by school example.

**Speech:**
> The example is a classic: nine tests, three abilities, two schools. One with 145 pupils, the other with 156.
> I only need to name the column that splits. The model is already drawn.
> Start.

### Scene 5. The first step

**Screen:** row 1 of the table and Criterion section.

**Speech:**
> First step, with the groups free: CFI is 0.921, and RMSEA, 0.099.
> These are two marks of fit. CFI should come close to 0.95, and RMSEA should be near 0.06 or less.
> It did not get there. The very structure of three abilities already does not fit well.

### Scene 6. The loadings hold

**Screen:** row 2 of the table, Change in CFI.

**Speech:**
> Let us follow the ladder to learn how to read it, knowing that the conclusion is already limited.
> Here, the loadings were forced to be equal. CFI changed only −0.001. Almost nothing.
> The rule: the step holds if CFI does not fall by more than 0.01.

### Scene 7. The intercepts break

**Screen:** row 3 of the table.

**Speech:**
> On the third step, the drop was −0.039. Almost four times the limit.
> In other words: two pupils with the same ability, one from each school, get different scores in some test.
> So you cannot say that one school has a higher mean in that ability. Stop here.

### Scene 8. Which question is to blame?

**Screen:** How much each item changes from one group to the other table.

**Speech:**
> This table shows the size of the change in each test. Zero is none.
> The lozenges test changes by 0.55, more than half a standard deviation, just because the person is from the other school.
> Speeded addition changes by 0.41. Dot counting, on the other hand, 0.04, almost nothing.
> Maybe one of the schools drilled that kind of exercise more. Whoever knows the place is the one to explain it.

### Scene 9. When almost everything holds

**Screen:** corporate reputation report.

**Speech:**
> Second example: company reputation, among customers of two services.
> CFI starts at 0.955, good. But RMSEA is 0.087, above the recommended level, and the tool does not take the first step as given.
> From there on, the drops are small. The largest is −0.009, within the limit.
> The p-value of that step is 0.001. Do not be alarmed: with many people, it flags changes that do not matter. Look at the size.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, show CFI and RMSEA of each step, with the changes.
> Say up to which step the scale held.
> And point out the items that change most, with the size.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: comparing means after the second step. Means need the third.
> Another: skipping the fit of the first step and only talking about the changes.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the reputation example, open the table of items. Which loyalty question changes most between the services?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Climb the ladder and stop at the step that fails.
> Means are only compared with equal intercepts.
> And, if it failed, look for the item that changes.

## How to write it in the paper

> Invariance between the schools (n = 145 and 156) was tested in steps. The configural model had fit below the recommended level (CFI = 0.92; RMSEA = 0.10). Equal loadings did not change the fit (ΔCFI = −0.001), but equal intercepts worsened it (ΔCFI = −0.039), mainly in lozenges (dMACS = 0.55) and speeded addition (0.41). Factor means were not compared.

## Common mistakes

- Comparing means without scalar invariance.
- Deciding only by the chi-square p-value.
- Going up the ladder after a step that failed.
- Using this test to allow comparing paths in PLS-SEM.

## Exercise for the video description

In the reputation example, open the table of items. Which loyalty question changes most between the services?
