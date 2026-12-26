# Video 21. Cross two columns of categories

| Field | Value |
|---|---|
| Key in `videos.json` | `crosstab` |
| Estimated length | about 5 minutes |
| Examples used | Titanic passengers (n = 1,309) and one year after prison (n = 432) |
| Prerequisite | none |
| Author | Marllus Lustosa |

## Goal

Cross two categories, read percentages in the right direction, use chi-square, Cramér’s V and the residuals, and decide when the tests disagree.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Did the ticket buy a life?

**Screen:** card with the question.

**Speech:**
> Titanic, 1912. Did the ticket class change the chance of surviving?
> There is no mean to compare here. Class is a category: first, second or third. So is surviving: yes or no.
> When both columns are categories, the right tool is the cross table.

### Scene 2. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when both questions have answers in words: sex, course, region, yes or no.
> If one of them is a number, use Compare means.
> And if both are numbers, use Correlation.

### Scene 3. Open the example

**Screen:** Titanic example; Groups and Answers fields.

**Speech:**
> I open the example with the 1309 passengers.
> In the rows, the groups I want to compare: class.
> In the columns, the answer: whether they survived. This order matters, because the percentage is calculated within each row.
> Start.

### Scene 4. Read the percentage in the right direction

**Screen:** Percentage in each row table.

**Speech:**
> Each row adds up to 100%. In first class, 61.9% survived.
> In second, 43.0%. In third, 25.5%.
> Careful with the numbers in parentheses. In third class 528 died, but it also had many more people. Compare percentages, not counts.

### Scene 5. What chance would expect

**Screen:** card with the chi-square idea: expected against observed.

**Speech:**
> How does the test work? It imagines a world where class does not matter.
> On the whole ship, 38% were saved. So of the 323 in first class, chance would expect about 123.
> It was 200. Many more.
> Chi-square brings these distances together, for the whole table, in a single number.

### Scene 6. Are the two linked?

**Screen:** Are the two linked table.

**Speech:**
> Chi-square came to 127.86, with a p-value below 0.001. The two columns are linked.
> But it does not tell the strength, because it grows with the number of people. For that there is Cramér’s V: 0.31.
> In this table, 0.30 is a medium link and 0.50 is a large one.

### Scene 7. Where the difference is

**Screen:** open Adjusted residuals.

**Speech:**
> And which cell drove the result? I open the adjusted residuals.
> Above 2, the combination shows up more than chance would make. Below minus 2, it shows up less.
> First class and yes: 10.11. Third class and no: 10.25. Those are the two extremes.
> Second class was at 1.84, close to what was expected.

### Scene 8. When the tests disagree

**Screen:** financial aid and new arrest report.

**Speech:**
> Second example: 432 men left prison. Half of them, at random, received financial aid. Does the aid prevent a return?
> Without aid, 30.6% went back. With aid, 22.2%. It looks good.
> But look at the tests. Chi-square gives 0.049, by a hair. Fisher’s exact test gives 0.063, on the other side of the line.

### Scene 9. Which of the two counts?

**Screen:** table note and "What to do" box.

**Speech:**
> Chi-square is an approximation. Fisher’s is exact and works for any sample size. The tool follows the exact one.
> Hence the conclusion: there is no evidence of a link.
> And what you cannot do is look at both and pick the one you like. Choose the test before seeing the result.

### Scene 10. Odds ratio

**Screen:** Odds ratio row.

**Speech:**
> Two by two tables show one more measure: the odds ratio. Here, 0.65.
> One means no difference. Below one, those who received aid had lower odds of going back.
> The range goes from 0.42 to 1.00. It touches one, and so the doubt remains.

### Scene 11. A link is not a cause

**Screen:** card: class, sex and deck of the ship.

**Speech:**
> Back to the ship: was it the ticket that saved people?
> First class was close to the lifeboats.
> And it had, in proportion, more women, who boarded first.
> The cross table shows that there is a link. To separate the reasons, use regression, which is one of the next videos.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, show the percentages and the total number of people in each row.
> Then chi-square with the degrees of freedom and the p-value.
> And the strength of the link: Cramér’s V or, in two by two tables, the odds ratio.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: cutting a number into bands just to fit the table. Turning age into young and old throws information away.
> Another: many categories with few people in each. Merge the ones that make sense together, and say that you did.
> And another: reading the odds ratio as if it were a percentage. 0.65 does not mean 65% of the people.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Cross sex and survived in the Titanic example. Is the link stronger than that of class?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Groups in the rows, and compare percentages.
> Chi-square says whether there is a link. Cramér’s V says how much.
> The residuals show where it is.
> In a two by two table, follow the exact test.
> Now cross two questions from your questionnaire.

## How to write it in the paper

> Survival was associated with ticket class (χ²(2) = 127.86; p < 0.001; Cramér’s V = 0.31). Of the passengers, 61.9% survived in first class, 43.0% in second and 25.5% in third.

## Common mistakes

- Comparing counts from groups of different sizes.
- Reading the row percentage as if it were the column one.
- Reporting chi-square without the strength of the link.
- Choosing the test after seeing which came out below 0.05.

## Exercise for the video description

Cross sex and survived in the Titanic example. Is the link stronger than that of class?
