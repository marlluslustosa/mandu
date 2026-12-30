# Video 65. See whether people changed their answer

| Field | Value |
|---|---|
| Key in `videos.json` | `change` |
| Estimated length | about 4 minutes |
| Examples used | Government approval in two surveys (n = 1,600) and verbal aggression (n = 316) |
| Prerequisite | Video 21 |
| Author | Marllus Lustosa |

## Goal

Compare two categorical answers from the same person with McNemar’s test, understand why only the switches count and measure the size of the change.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Did the government lose support?

**Screen:** card with the question.

**Speech:**
> A survey asks whether people approve of the government. 59% say yes.
> Six months later, the same people answer again. Now it is 55%.
> Did support really fall, or is this just the usual swing?

### Scene 2. Only those who switched count

**Screen:** card: those who stayed appear faded; those who switched, highlighted.

**Speech:**
> Those who approved and still approve say nothing about change. Nor do those who disapproved and still do.
> The story is in those who switched. Some went from yes to no, others from no to yes.
> If nothing really changed, the switches in the two directions would be similar, like heads and tails. That is what McNemar’s test checks.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when the same people answered twice, such as before and after a course.
> And when the answer is a category: yes or no, approve or disapprove.
> If they are different people in each survey, use the crosstab. If the answer is a score, repeated measures.

### Scene 4. Open the example

**Screen:** approval example; first and second answer.

**Speech:**
> I open the government approval example. There are 1,600 people, one per row.
> There are only two choices. The first answer.
> And the second, with the same options as the first.
> Start.

### Scene 5. Read the table

**Screen:** Who changed and who stayed the same? table.

**Speech:**
> In the table, the rows are the first survey, and the columns, the second.
> 794 people approved and still approve. And 570 people disapproved and still disapprove. These stay out of the test.
> Now, those who switched. 150 stopped approving, and only 86 started to approve.

### Scene 6. Is it more than chance?

**Screen:** Is the change larger than chance? table.

**Speech:**
> There are 236 switches in total. If it were luck, there would be about 118 each way. It was 150 against 86.
> McNemar’s chi-square measures that distance: 17.36.
> The p-value is below 0.001. The fall is larger than chance would explain.
> When there are fewer than 25 switches, look at the exact test row. It does not depend on a large sample.

### Scene 7. How large?

**Screen:** How large was the change? table.

**Speech:**
> Being larger than chance does not mean being large. Approval went from 59.0% to 55.0%.
> That is 4.0 points less. With 95% confidence, the fall is between 2.1 and 5.9 points.
> And the ratio between the switches is 0.57. For every 100 people who stopped approving, about 57 started to approve.

### Scene 8. The total hides the switches

**Screen:** verbal aggression report: wanting to curse and cursing.

**Speech:**
> Second example. The bus left without you. Do you feel like cursing? And do you actually curse?
> 71.2% feel like it, and 71.2% curse. Exactly the same. So those who want to, do it?
> No. Look at the switches. 49 people feel like it and hold back. And 49 curse without having said they wanted to.
> The switches cancel out. The total stayed still, but many people changed. That is why you should always show the table.

### Scene 9. What it does not prove

**Screen:** approval report, second item in What to do.

**Speech:**
> Back to the government. The test shows that support fell. It does not say why.
> A lot happens in six months. Without a comparison group, there is no way to point to the cause.
> The same goes for your course or your training. Those who improved might have improved anyway.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, show the table with the four counts.
> Give McNemar’s chi-square and the p-value. With few switches, the exact one.
> And the difference in points, with the confidence interval.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: using the ordinary chi-square, as if they were two different groups. They are the same people.
> Another: comparing only the two percentages and missing those who switched.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the aggression example, compare wanting to shout with actually shouting, at the bus. Do the switches cancel out?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. McNemar is for the same people, with two answers.
> Only the switches count.
> And showing that it changed is not showing why it changed.

## How to write it in the paper

> Approval fell from 59.0% to 55.0% between the two surveys (n = 1,600; difference = −4.0 percentage points, 95% CI [−5.9, −2.1]). The change was larger than expected by chance (McNemar, χ²(1) = 17.36, p < 0.001): 150 people stopped approving and 86 started to approve.

## Common mistakes

- Using the chi-square of independence with answers from the same people.
- Reporting only the before and after percentages.
- Trusting the chi-square with fewer than 25 switches, instead of the exact test.
- Saying that the course caused the change, without a comparison group.

## Exercise for the video description

In the aggression example, compare wanting to shout with actually shouting, at the bus. Do the switches cancel out?
