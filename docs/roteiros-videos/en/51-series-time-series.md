# Video 51. Read a series over time and forecast

| Field | Value |
|---|---|
| Key in `videos.json` | `series` |
| Estimated length | about 4 minutes |
| Examples used | Airline passengers per month (144 months) and CO₂ in the air (468 months) |
| Prerequisite | none |
| Author | Marllus Lustosa |

## Goal

Separate trend, season and noise, read the forecast with its range and judge whether it is better than the simplest guess.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Ice cream in summer

**Screen:** card with the question.

**Speech:**
> The ice cream shop ran an advert, and sales went up. Was it the advert?
> Or is it summer, as every year?
> Or was the shop already growing, month by month?
> When data come in time order, you need to separate these three things.

### Scene 2. Trend, season and noise

**Screen:** card with the three parts.

**Speech:**
> The trend is the long-term direction.
> The season is what repeats in each cycle: every year, every week.
> And noise is what is left, unexplained. The forecast joins the first two and warns you about the size of the third.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when each row of the spreadsheet is a moment, in order and with no gaps: a day, a month, a year.
> And have at least two full cycles. You cannot learn what repeats by seeing it only once.

### Scene 4. Open the example

**Screen:** passengers example; three fields.

**Speech:**
> A classic example: airline passengers, in thousands, month by month.
> A cycle has 12 moments, because these are months and the pattern is yearly. If they were days with a weekly pattern, it would be 7.
> And I ask for 12 months of forecast. Start.

### Scene 5. Up or down?

**Screen:** Up or down table.

**Speech:**
> First the trend. Kendall’s tau is 0.81. Close to 1, almost always going up.
> And by how much? About 2.451 thousand more passengers per month.

### Scene 6. The forecast

**Screen:** chart and What to expect ahead table.

**Speech:**
> In the chart, the forecast line continues the dance of the data: up in the middle of the year and down at the end.
> For moment 151, a July, 652.61 thousand passengers. The range goes from 622.25 to 682.96.
> A forecast without a range is just a guess with decimals. And it widens with distance: the further away, the less certain.

### Scene 7. Is it any good?

**Screen:** Is the forecast good table.

**Speech:**
> How do you judge? Compare it with the simplest guess in the world: repeating the same month of last year.
> That guess misses by 32.03. The forecast misses by 9.77. It won easily.
> As a percentage, the average error is 3.4%.

### Scene 8. Is any pattern left?

**Screen:** Ljung-Box row and "What to do".

**Speech:**
> The last test asks whether there is still a pattern in the errors. The p-value was below 0.001: there is.
> In practice, the 95% range is too narrow. The real uncertainty is larger than it looks.

### Scene 9. A cleaner case

**Screen:** CO₂ report.

**Speech:**
> Second example: carbon dioxide in the air, 468 months measured at the top of a mountain in Hawaii.
> The trend is 0.90, and the average error, 0.25, against 1.27 for the simple guess.
> And the Ljung-Box, 0.228, passed. No pattern is left. Here the range deserves more trust.

### Scene 10. The future may change

**Screen:** last item in "What to do".

**Speech:**
> And the limit of every forecast: it assumes that the future repeats the recent past.
> A pandemic, a new law, a competitor, none of that is in the data. Forecasting 12 months is reasonable. Forecasting ten years is not.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, state the period and the length of the cycle.
> The method, the average error and the error of the simple guess.
> And never show the forecast without its range.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: treating consecutive months as independent people. January looks like February.
> Another: seeing two series rise together and thinking that one causes the other.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the second example, change the cycle to 1, as if there were no season. Does the average error increase?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Separate trend, season and noise.
> Compare the forecast with the simplest guess.
> And a forecast without a range is no use.

## How to write it in the paper

> The monthly passenger series (144 months) had an upward trend (Kendall’s tau = 0.81; p < 0.001; Sen’s slope = 2.45 thousand per month). The Holt-Winters forecast with a 12-month cycle had an average error of 9.77 thousand (3.4%), against 32.03 when repeating the same month of the previous year. The Ljung-Box test (p < 0.001) indicated remaining pattern, and the 95% ranges should be read as too narrow.

## Common mistakes

- Giving the wrong length of the cycle.
- Leaving moments missing or out of order.
- Showing the forecast without the range.
- Forecasting far beyond what the data cover.

## Exercise for the video description

In the second example, change the cycle to 1, as if there were no season. Does the average error increase?
