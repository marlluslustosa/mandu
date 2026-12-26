# Video 22. See which columns move together

| Field | Value |
|---|---|
| Key in `videos.json` | `relate` |
| Estimated length | about 5 minutes |
| Examples used | Aptitude test scores (n = 700) and industrialization and democracy in 75 countries |
| Prerequisite | Video 14 |
| Author | Marllus Lustosa |

## Goal

Read a correlation matrix, choose between Pearson and Spearman, use the range and the size, and not confuse moving together with causing.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Ice cream and drowning

**Screen:** card with the question.

**Speech:**
> In the months when more ice cream is sold, more people drown. Shall we ban ice cream?
> Of course not. In the heat, people eat more ice cream and go into the sea more often.
> The two things move together, and that is a correlation. It is real and useful, as long as we know what it says.

### Scene 2. From minus one to one

**Screen:** card with three clouds of dots: 0.9; 0; −0.9.

**Speech:**
> A correlation is a number from minus 1 to 1. Each dot here is a person.
> Near 1, when one thing rises, the other rises too.
> Near 0, knowing one does not help you guess the other.
> And near minus 1, when one rises, the other falls.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when the columns are numbers, or ordered answers, such as 1 to 5.
> It works well as a first look, before any model.
> If you already have an outcome to explain, go straight to regression.

### Scene 4. Open the example

**Screen:** scores example; Columns field.

**Speech:**
> On to the example: 700 people who took aptitude tests. Do the scores move together?
> I tick the number columns: three scores, education and age.

### Scene 5. Pearson or Spearman?

**Screen:** More options: Type of correlation and Discount the effect of.

**Speech:**
> Under More options, I choose the type.
> Pearson measures straight-line relationships. It is the most used.
> Spearman looks only at the order: who comes first, second, third. Use it when the answers are few and ordered, or when some values are very distant.
> And in Discount the effect of, I could remove the heat from our ice cream story. That is the partial correlation.
> Start.

### Scene 6. Read the matrix

**Screen:** Correlation matrix table.

**Speech:**
> The matrix crosses each column with the others. Look for where a row meets a column.
> Quantitative score with verbal score: 0.64. It is the strongest.
> Age with verbal score: −0.04. Nothing.
> Bold marks those that are hardly chance. Only half of the table shows up, because the other half would be a repeat.

### Scene 7. Strength: small, medium, large

**Screen:** Criterion section, strength.

**Speech:**
> How much is strong? The most used ruler: 0.10 is small, 0.30 is medium and 0.50 is large. The sign does not count.
> So 0.64 is large. But always compare it with what is common in your field.

### Scene 8. Each pair, with the range

**Screen:** open "Each pair, from strongest to weakest".

**Speech:**
> The details are here, with one pair per row.
> The strongest pair goes from 0.598 to 0.686. The range is narrow, because there are many people.
> Now compare it with overall score and age: 0.111, with an adjusted p-value of 0.017.
> It is not chance, but it is small. Significant means it exists, it does not mean it matters.

### Scene 9. Evidence that there is none

**Screen:** Bayes factor column, last pair.

**Speech:**
> And the quantitative score with age? The Bayes factor is 0.13.
> Below 0.33, the data speak for there being no relationship. That is more than saying it was not significant.

### Scene 10. Few cases, wide ranges

**Screen:** 75 countries report.

**Speech:**
> Second example: 75 countries. Are the more industrialized ones more democratic?
> Income per capita with an effective legislature gives 0.469. But the range goes from 0.270 to 0.629.
> It may be almost medium, it may be quite large. With few cases, that is the doubt. Report the range, not just the number.

### Scene 11. What it does not prove

**Screen:** last items in "What to do".

**Speech:**
> Moving together does not mean that one causes the other. It may be the other way around, or a third thing pulling both.
> And Pearson only sees straight lines. If the relationship rises and then falls, it may say zero where there is a perfect arch. Draw the chart.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say whether you used Pearson or Spearman, and why.
> Give the value, the 95% range and how many cases went in.
> And say that the p-value was adjusted for the number of pairs.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: writing that one influences the other. Write that they are associated.
> Another: testing 40 pairs and reporting only the one that worked.
> And another: not noticing that a single distant case created the correlation. Check with Spearman.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Repeat the scores example with Spearman. Does any conclusion change?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. From minus 1 to 1, and 0.50 is already large.
> Significant is not the same as important.
> And moving together is not causing.
> To separate the effect of several things at the same time, move on to the regression video.

## How to write it in the paper

> Verbal and quantitative scores were strongly correlated (Pearson’s r = 0.64; 95% CI [0.60; 0.69]; n = 687; p < 0.001, with the Holm adjustment). Age was not associated with the quantitative score (r = −0.03; 95% CI [−0.11; 0.04]; Bayes factor = 0.13).

## Common mistakes

- Taking correlation for cause.
- Using Pearson with few ordered answers without checking with Spearman.
- Reporting only the significant pairs.
- Trusting a high r without looking at the chart.

## Exercise for the video description

Repeat the scores example with Spearman. Does any conclusion change?
