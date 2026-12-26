# Video 31. Compare paths between groups

| Field | Value |
|---|---|
| Key in `videos.json` | `groups` |
| Estimated length | about 4 minutes |
| Examples used | Corporate reputation, customers of two service types (n = 125 and 219), and influencers (n = 122 and 100) |
| Prerequisite | Videos 1 to 5 |
| Author | Marllus Lustosa |

## Goal

Compare a PLS-SEM model between two groups in the right order: first the measurement (MICOM), then the paths, and know when not to compare.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Does it hold for everyone?

**Screen:** card with the question.

**Speech:**
> Your model says that satisfied customers stay. But does that hold equally for every kind of customer?
> Maybe for some satisfaction weighs more, and for others, liking the company.
> If you put everyone together, the average hides both. In this video, we split and compare.

### Scene 2. The trap of comparing by eye

**Screen:** card: two models, 0.60 and 0.44.

**Speech:**
> The most common mistake is to run the model twice and compare by eye.
> One gave 0.60 and the other, 0.44. It looks different. But if you drew the customers into any two groups, different numbers would come out too.
> The question is whether the difference is larger than the one from the draw. That is what the permutation test does.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it once the model is ready, with a column that splits the cases: sex, country, type of customer.
> Each group needs enough people for the model on its own.
> If you think there are groups but do not know which, the videos are others: FIMIX and POS.

### Scene 4. Open the example

**Screen:** corporate reputation example; column and groups.

**Speech:**
> I open the corporate reputation example. The model comes already calculated.
> Here, the column that splits: the type of service. And the two groups, with 125 and 219 customers.
> The tool will shuffle the customers between the groups 1000 times, to learn what difference chance produces.
> Start.

### Scene 5. First the ruler

**Screen:** table 1, Are the constructs measured the same way.

**Speech:**
> Before the paths, the ruler. There is no point comparing heights if one group measured in centimeters and the other in inches.
> This test is called MICOM. It checks whether each construct is built the same way in both groups.
> For competence, the c correlation is 0.993. The minimum expected was 0.986, so it passed.
> They all passed. We can look at the paths.

### Scene 6. Now the paths

**Screen:** table 2, Do the paths change between the groups.

**Speech:**
> From satisfaction to loyalty, 0.598 in group 1 and 0.440 in group 2.
> The difference is 0.159, with a p-value of 0.069. It is not below 0.05: no clear difference.
> Liking does the opposite: 0.206 in one and 0.418 in the other. The p-value, 0.067, is not enough either.

### Scene 7. When the tests disagree

**Screen:** open "Other tests of the difference".

**Speech:**
> There are two other tests. For that same path, they give 0.041 and 0.046, below 0.05.
> Now what? Do not choose the one you like. When they disagree, the honest thing is to say that the evidence is on the borderline.
> The tool concludes from the permutation test, which asks less of the data.

### Scene 8. So can I put them together?

**Screen:** open "Means and variances" and the "What to do" box.

**Speech:**
> If the means and variances are also equal, invariance is complete.
> That is the case here, so the tool says you can analyze the cases together. That is a good result too.

### Scene 9. When the ruler changes

**Screen:** influencers report, table 1.

**Speech:**
> Second example: two groups who saw different influencers.
> Perceived quality did not pass. The correlation is 0.999 and looks great, but the p-value is 0.048.
> It means the items weigh differently in each group. It is not exactly the same thing in both.

### Scene 10. What can still be compared

**Screen:** table 2, rows marked do not compare.

**Speech:**
> The paths linked to it come out marked: do not compare.
> The others still count. From purchase intention to how much the person would pay, 0.338 against 0.541, with a p-value of 0.053.
> Almost. And almost is written as no clear difference.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, present MICOM first, step by step.
> Then both coefficients, the difference and the p-value of each path.
> And say how many draws you made and the size of each group.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: saying that the groups differ because the path was significant in one and not in the other. That does not test the difference.
> Another: going straight to the paths without checking the measurement.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Open the table with the R² of each group in the first example. In which one is loyalty better explained?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. First the measurement, then the paths.
> Test the difference, not each group on its own.
> And, if the ruler changed, do not compare.

## How to write it in the paper

> Compositional invariance was supported for all constructs (MICOM, 1,000 permutations). No path differed between the groups (n = 125 and 219): the largest borderline difference was that of satisfaction on loyalty (0.60 and 0.44; difference = 0.16; p = 0.069 with the permutation test and 0.041 with PLS-MGA).

## Common mistakes

- Comparing the significance of each group instead of the difference.
- Skipping MICOM.
- Choosing, among the tests, the one that came out significant.
- Comparing groups too small for the model.

## Exercise for the video description

Open the table with the R² of each group in the first example. In which one is loyalty better explained?
