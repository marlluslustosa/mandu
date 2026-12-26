# Video 40. Find hidden groups in the model

| Field | Value |
|---|---|
| Key in `videos.json` | `fimix` |
| Estimated length | about 4 minutes |
| Examples used | Corporate reputation (n = 344) and satisfaction of mobile phone customers (n = 250) |
| Prerequisite | Video 31 |
| Author | Marllus Lustosa |

## Goal

Check whether a single model serves everyone, choose the number of segments by the criteria, read the entropy and look for who these people are.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. The average that does not exist

**Screen:** card with the question.

**Speech:**
> Half of the customers want hot coffee. The other half, iced. You take the average and serve it lukewarm.
> Nobody liked it.
> A model calculated with everyone together may do the same: describe a customer who does not exist.

### Scene 2. Two lines in one

**Screen:** card: a single cloud and then two colors with different slopes.

**Speech:**
> Everyone together, a line with an average climb.
> But inside there are two groups. For one, satisfaction raises loyalty a lot. For the other, it changes nothing.
> FIMIX looks for these groups through the paths of the model, without you saying who is who.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it as a robustness check, to see whether a single model serves everyone.
> If you already have the column that splits, go straight to Compare groups.
> And, if you want types from the answers, with no model, use Types of people.

### Scene 4. Open the example

**Screen:** reputation example; Starts.

**Speech:**
> I open the reputation example. The tool will try 1 to 5 groups.
> The starts are how many times it begins again from a different point. That way it does not get stuck in a poor solution.
> Start.

### Scene 5. How many groups are there?

**Screen:** How many groups are there table.

**Speech:**
> In each column, the lowest value is in bold. For BIC, it is 1570.1, with 2 segments.
> CAIC agrees. But AIC3 votes for 5, with 1489.1. It likes to split too much.
> The safest rule is when AIC3 and CAIC point to the same number. Here they do not, so we go on with caution.

### Scene 6. Well separated?

**Screen:** Entropy column and second item in "What to do".

**Speech:**
> Entropy, from 0 to 1, says whether we can tell which group each person is in. Here it is 0.48.
> The recommendation is to pass 0.50. It fell below: many people could be in either one.

### Scene 7. What changes between them

**Screen:** What changes between the segments table.

**Speech:**
> Now the paths of each segment. From liking to loyalty: 0.251 in the first and 0.729 in the second.
> The second group is led by the heart: they stay because they like it. There are 67 customers. The first has 277.

### Scene 8. But who are they?

**Screen:** Which data column looks like the segments table.

**Speech:**
> A faceless group is no use. The tool looks, among the other columns, for one that goes along with the segments.
> The question qual_5 helps to explain, with a link of 0.32. It is a clue, not an identity.
> The next step is to use that column in Compare groups.

### Scene 9. Separated, but faceless

**Screen:** customer satisfaction report.

**Speech:**
> Second example: mobile phone customers. The entropy with two groups is 0.69. Much better.
> From image to expectation, 0.823 in one group and 0.212 in the other.
> But no column explains who they are. Without that, treat it as exploratory.

### Scene 10. Beware of the circle

**Screen:** warning on optimistic p-values.

**Speech:**
> The groups were formed to be different. If you test the difference between them in these same data, it will come out significant.
> It is like shooting at a wall and then drawing the target around the hole. Confirm it with new data.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, show the criteria for each number of groups.
> Give the entropy and the size of each segment.
> And, if a single group is best, write that. It is a great robustness result.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: accepting a segment too small to calculate the model.
> Another: naming the groups with no column that explains them.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the first example, compare the R² of each segment with that of the whole model. Does everyone gain from the split?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The average may describe nobody.
> Trust it more when AIC3 and CAIC agree and entropy passes 0.50.
> And, without knowing who they are, it is only a clue.

## How to write it in the paper

> Unobserved heterogeneity was examined with FIMIX-PLS (1 to 5 segments; 10 starts; n = 344). BIC (1,570.1) and CAIC (1,589.1) indicated two segments, and AIC3, five. The two-segment solution (277 and 67 cases) had an entropy of 0.48, below 0.50, and is treated as exploratory.

## Common mistakes

- Choosing the number of groups by a single criterion.
- Ignoring low entropy.
- Testing the difference between segments in the same data.
- Reporting segments without saying who they are.

## Exercise for the video description

In the first example, compare the R² of each segment with that of the whole model. Does everyone gain from the split?
