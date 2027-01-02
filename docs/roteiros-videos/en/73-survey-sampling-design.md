# Video 73. Analyze a national survey

| Field | Value |
|---|---|
| Key in `videos.json` | `survey` |
| Estimated length | about 4 minutes |
| Examples used | National health survey of the United States (n = 7,846) and California schools (n = 200) |
| Prerequisite | Video 14 |
| Author | Marllus Lustosa |

## Goal

Use weight, stratum and cluster to speak about the population, and not only about who answered, with the right certainty.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. A few answer for many

**Screen:** card with the question.

**Speech:**
> Large surveys, such as the official ones, do not interview everyone. They draw some people.
> In this example, 7846 people answer for a country.
> How can we speak about the whole country based on so few?

### Scene 2. The draw has a design

**Screen:** card: neighborhoods, two of them drawn.

**Speech:**
> The draw usually has stages. First, the country is divided into parts, and each part has its own draw.
> Each part is a stratum. Within it, neighborhoods are drawn, and only then people. The neighborhood is the cluster.
> And the weight says how many people in the population each respondent represents.
> Neighbors are alike. So a hundred neighbors tell less than a hundred people spread around.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it with official surveys, which bring a weight column. The survey dictionary tells which one.
> And also if you drew schools yourself and interviewed the students.
> But in a questionnaire shared online, there was no draw. This window does not fix that.

### Scene 4. Open the example

**Screen:** health survey example; weight, stratum and cluster.

**Speech:**
> I open the health survey example. I want to know how many have high cholesterol in each age group.
> Here go the weight, the stratum and the cluster. Each one is a column of the spreadsheet.
> Start.

### Scene 5. The answer for the population

**Screen:** first table and chart.

**Speech:**
> From 40 to 59 years, 17.8% of the population has high cholesterol.
> Up to 19 years, only 0.9%.
> The 95% range shows the margin of error. Here, from 15.6% to 20.3%.
> And the test confirms that the ages are different.

### Scene 6. What the design changed

**Screen:** What did the design change? table.

**Speech:**
> This table compares the right calculation with the ordinary one, which treats everyone as drawn one by one.
> And what if I ignored the design of the draw? See from 20 to 39 years.
> The ordinary calculation would give a standard error of 0.63%. The true one is 0.91%.
> You would seem more certain than you are. And you could see a difference where there is none.

### Scene 7. The design effect

**Screen:** Design effect column.

**Speech:**
> This column sums it up. In this age group, the design effect is 2.16.
> It means that the people interviewed there are worth less than half, compared with a simple draw.
> Close to 1, the design hardly matters. Above 2, ignoring the design is a serious mistake.

### Scene 8. When the design hardly matters

**Screen:** schools report.

**Speech:**
> Second example: 200 schools, drawn separately by school level. Here there is no cluster, because the school itself was drawn.
> In elementary schools, the mean score is 674.43. At the other two levels, it is lower.
> And the design effect is 0.98. Practically the same as a simple draw.
> You only find that out by doing the right calculation. So always do it.

### Scene 9. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say which weight, stratum and cluster columns you used.
> Tell how many people answered and which population they represent.
> And give each estimate with its 95% range.

### Scene 10. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is using only the weight. It corrects the value, but not the certainty.
> Another is deleting rows to keep only one group. Use the compare field, and keep the whole spreadsheet.

### Scene 11. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the health example, replace the age group with sex. Are men and women different?

### Scene 12. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The weight corrects the value.
> The stratum and the cluster correct the certainty.
> And all three are in the survey dictionary.

## How to write it in the paper

> Estimates took into account the weight, the 15 strata and the 31 sampled units of the survey (n = 7,846), with standard errors by Taylor linearization. The proportion with high cholesterol was 17.8% (95% CI: 15.6% to 20.3%) between 40 and 59 years and 0.9% up to 19 years (Rao-Scott, p < 0.001).

## Common mistakes

- Using the weight and forgetting the stratum and the cluster.
- Deleting rows before the calculation, instead of comparing groups in the window.
- Treating an open online questionnaire as if it were a draw.
- Writing only the number of respondents, without saying which population they represent.

## Exercise for the video description

In the health example, replace the age group with sex. Are men and women different?
