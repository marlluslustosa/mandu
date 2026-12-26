# Video 30. Choose a cutoff

| Field | Value |
|---|---|
| Key in `videos.json` | `roc` |
| Estimated length | about 5 minutes |
| Examples used | Mother’s weight and low birth weight (n = 189) and return to prison (n = 432) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Assess whether a score separates two groups, read area, sensitivity and specificity, understand that every cutoff trades one error for another and know when not to use a cutoff at all.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. From what point is it a fever?

**Screen:** card with the question.

**Speech:**
> From what temperature do you call it a fever? If the cutoff is too low, many healthy people take medicine for nothing.
> If it is too high, sick people go home without care.
> Every cutoff has this dilemma. The ROC curve shows all the cutoffs at once.

### Scene 2. Two hits, two errors

**Screen:** card: two overlapping curves with a cutoff line.

**Speech:**
> The two groups almost always overlap in the middle. Wherever you cut, someone ends up on the wrong side.
> Sensitivity is, of those with the problem, how many the cutoff finds.
> Specificity is, of those without it, how many it leaves in peace.
> Move the cutoff to one side, and one goes up while the other goes down.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when there is a known yes or no answer: had the disease, came back, bought it.
> And a number that may give it away: a score, an age, a lab test.

### Scene 4. Open the example

**Screen:** births example; three fields.

**Speech:**
> The example has 189 births. What we want to find out: which babies were born with low weight.
> The numbers that may point to it: the mother’s age and weight, in pounds.
> Here, which of the answers we are looking for. In this case, yes.
> Start.

### Scene 5. First: does it really separate?

**Screen:** Does it separate the groups well table and Criterion section.

**Speech:**
> Before choosing a cutoff, see whether the number is any use. The area under the curve for the mother’s weight is 0.613.
> Imagine drawing one mother from each group. The area is the chance that weight points to the right one.
> At 0.50 it is the same as a coin toss. From 0.70 it is acceptable, and from 0.80, excellent.
> So 0.613 is little. The p-value of 0.012 says it is not pure chance, but it does not say it is good.

### Scene 6. Read the curve

**Screen:** ROC curve chart.

**Speech:**
> Each point on the curve is a possible cutoff. Going up is finding more cases. Going right is giving more false alarms.
> The perfect curve touches the upper left corner. The diagonal is the coin toss. Both curves here run close to the diagonal.

### Scene 7. The suggested cutoff

**Screen:** Where to cut table.

**Speech:**
> The suggested cutoff for the mother’s weight is up to 111.00 pounds. These are light mothers, about 50 kilos.
> It finds 42.4% of the babies with low weight and leaves 78.5% of the others in peace. More than half of the cases slip through.
> Age does the opposite: at 27.50 years, it finds 88.1%, but leaves only 27.7% in peace. Almost everyone becomes an alarm.

### Scene 8. When it raises the alarm, is it right?

**Screen:** Right if it passes column.

**Speech:**
> Another question, the one asked by whoever gets the result: if it flagged me, do I really have the problem? Here, 47.2%.
> That number depends on how many cases there are in the sample. Where the problem is rare, it drops a lot.

### Scene 9. Which error costs more?

**Screen:** third item in "What to do" and the Youden cutoff.

**Speech:**
> The suggested cutoff treats both errors as equal. In life, they rarely are.
> For a serious disease with a simple treatment, prefer to err on the side of alarm. For risky surgery, prefer to be sure.
> And it was chosen in these same data, so it looks better than it is. Check it in another sample.

### Scene 10. A cutoff that touches people

**Screen:** return to prison report.

**Speech:**
> Second example: 432 men who left prison. Do age or previous convictions point to who goes back?
> Age reaches an area of 0.640, and convictions, 0.596. Little, in both cases.
> Significant, and even so the tool says not to use the cutoff. Deciding someone’s life with it would be almost a coin toss.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the area under the curve with the 95% range.
> State the cutoff and how it was chosen.
> And give sensitivity and specificity, always both together.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: showing only the high sensitivity and hiding the false alarms.
> Another: copying the cutoff from another country or age group without checking.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> If your goal were not to miss any baby with low weight, which of the two measurements would you use? At what cost?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. First look at the area, then think about the cutoff.
> Every cutoff trades one error for another.
> And what chooses the cutoff is the cost of each error.

## How to write it in the paper

> Mother’s weight discriminated poorly between births with low weight (area under the ROC curve = 0.61; 95% CI [0.52; 0.70]; n = 189). At the Youden cutoff (≤ 111 pounds), sensitivity was 42.4% and specificity 78.5%, values insufficient for individual use.

## Common mistakes

- Choosing the cutoff without looking at the area.
- Reporting only the sensitivity.
- Not testing the cutoff in another sample.
- Confusing sensitivity with the chance of having the problem.

## Exercise for the video description

If your goal were not to miss any baby with low weight, which of the two measurements would you use? At what cost?
