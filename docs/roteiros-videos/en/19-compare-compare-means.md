# Video 19. Compare the mean of groups

| Field | Value |
|---|---|
| Key in `videos.json` | `compare` |
| Estimated length | about 5 minutes |
| Examples used | Weight of penguins of three species (n = 342) and liking of those who protest (n = 129) |
| Prerequisite | Video 14 |
| Author | Marllus Lustosa |

## Goal

Test whether two or more groups have different means, read the p-value with the effect size, see which pairs differ and report a result with no difference.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Are the groups really different?

**Screen:** card with the question.

**Speech:**
> Class A averaged 7.2, and class B averaged 7.5. Is class B better?
> Maybe. Or maybe one pupil slept badly before the exam.
> Means almost never come out equal. The question is whether the distance between them is larger than luck would make.

### Scene 2. Distance and overlap

**Screen:** card with two pairs of curves: apart and overlapping.

**Speech:**
> To answer, we look at two things: the distance between the means and how much people vary within each group.
> If each group is very much alike inside, a small distance already stands out.
> If everyone varies a lot, the same distance gets lost in the overlap.

### Scene 3. Open the example

**Screen:** penguins example; What to compare and Groups fields.

**Speech:**
> Example: do three species of penguin have the same weight?
> In What to compare goes the number. In Groups, the column that splits.
> With two groups, the tool uses the t test. With three or more, analysis of variance. You do not have to choose.
> Start.

### Scene 4. First, the chart

**Screen:** means chart with 95% range.

**Speech:**
> Start with the chart. Each point is a mean, and the line is the range where it may be.
> Two species sit side by side, with ranges that cross. The Gentoo is far from both.
> You can already guess the result. Now the numbers confirm it.

### Scene 5. The overall test

**Screen:** Are the groups different table.

**Speech:**
> The test is called Welch’s ANOVA. The p-value is below 0.001: the difference is hardly just chance.
> Why Welch? Because it does not require the groups to vary equally, and they hardly ever do.
> And the effect size is 0.67. Species explains 67% of the variation in weight. Above 0.14 it would already be large.

### Scene 6. Which pairs differ

**Screen:** Which groups differ from each other table.

**Speech:**
> The overall test says someone is different, but not who. For that, this table compares the pairs.
> Chinstrap and Adelie: 32.426 grams apart, with a p-value of 0.588. No evidence that they differ.
> Gentoo and Adelie: 1375.354 grams. The range goes from 1259.525 to 1491.183, far from zero.
> Cohen’s d, 2.87, measures that distance in standard deviations. It is huge.

### Scene 7. Why the p-value is adjusted

**Screen:** Adjusted p-value column and table note.

**Speech:**
> Notice the name of the column: adjusted p-value.
> People who buy many tickets are more likely to win by luck. So are people who compare many pairs. The Holm adjustment charges for that.

### Scene 8. When there is no difference

**Screen:** report on liking of the lawyer, by type of protest.

**Speech:**
> Now a result that scares researchers: no difference.
> Women read about a lawyer who was treated unfairly. In one group she protests for her colleagues, in another for herself, and in another she stays silent. Does the liking of her change?
> The p-value is 0.098. No evidence of a difference.

### Scene 9. What the Bayes factor adds

**Screen:** Bayes factor row and second item in "What to do".

**Speech:**
> Does this prove that protesting makes no difference? No. To find out, look at the Bayes factor: 0.93.
> Above 3, the data speak for a difference. Below 0.33, for there being none. In between, they do not decide.
> Here it fell in between. The honest sentence is: with these 129 people, we cannot tell.

### Scene 10. Two helpful options

**Screen:** click Change the choices; second grouping and Discount the effect of.

**Speech:**
> Back in the window, there are two useful options.
> A second grouping crosses two factors, such as protest and age, and shows whether one changes the effect of the other.
> And Discount the effect of compares the groups as if everyone had the same value in another column, such as the same age.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the mean, the standard deviation and the number of cases in each group.
> Then the test, with the degrees of freedom and the p-value.
> And what matters most to the reader: the effect size and the range of the difference.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: with three groups, running three separate t tests. The chance of a false alarm grows.
> Another: thinking that a small p-value means a large effect. With many people, even an unimportant difference passes the test.
> And another: deciding just by looking at whether the ranges in the chart cross. They may cross a little and the difference still exist. Read the test for the pair.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Compare the flipper of the three species. This time, do all the pairs differ?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Chart first, test later.
> Always report the p-value and the effect size.
> With three groups or more, see which pairs differ.
> And finding no difference does not prove equality.
> If the measures come from the same people at two moments, this is not the right test. See the next video.

## How to write it in the paper

> Weight differed between species (Welch’s ANOVA: F(2, 189.5) = 317.57; p < 0.001; ω² = 0.67). In the comparisons with the Holm adjustment, Gentoo weighed more than Adelie (difference of 1,375 g; 95% CI [1,260; 1,491]; d = 2.87) and Chinstrap (1,343 g; d = 2.89). There was no evidence of a difference between Chinstrap and Adelie (p = 0.588).

## Common mistakes

- Reporting only the p-value, without the effect size.
- Running several t tests instead of one overall test.
- Using this screen for before and after in the same people.
- Writing that the groups are equal because the p-value was above 0.05.

## Exercise for the video description

Compare the flipper of the three species. This time, do all the pairs differ?
