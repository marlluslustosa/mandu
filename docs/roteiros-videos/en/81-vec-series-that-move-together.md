# Video 81. Series that move together

| Field | Value |
|---|---|
| Key in `videos.json` | `vec` |
| Estimated length | about 5 minutes |
| Examples used | 1-year and 10-year interest rates in the United States (186 quarters) and the German and French stock markets (900 days) |
| Prerequisite | Video 51 |
| Author | Marllus Lustosa |

## Goal

Find out whether two series share a path in the long run and which one returns when they part.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. They rose together. So what?

**Screen:** card with the question.

**Speech:**
> You put two lines in the same chart, and they rise together.
> Could one be linked to the other?
> Or is it a coincidence? Almost everything that grows over time seems to move together.

### Scene 2. The person and the dog

**Screen:** card: two lines that part and return, with the leash between them.

**Speech:**
> Think of a person walking a dog. Both wander with no fixed direction.
> Sometimes they part. But the leash does not let them separate for good, and one of them is pulled back.
> In statistics, this leash is called cointegration. And the model that measures the return is the error correction model.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it with series that change level over time, such as prices, interest rates or income.
> They need to be measured at the same moments: one row per day, month or quarter, in order.
> And have at least 50 moments. In short series, the test sees links where there are none.

### Scene 4. Open the example

**Screen:** interest rates example; question and series.

**Speech:**
> The example is interest rates in the United States, over 186 quarters. The short ones, for 1 year, and the long ones, for 10 years.
> In the first question, the choice is already made: whether the series move together in the long run.
> Then, the first series, and the other one that goes with it.

### Scene 5. Two simple questions

**Screen:** whether the series grow and whether they use the logarithm.

**Speech:**
> Do the series grow over time? Prices and income, yes. Interest rates, no: they go up and down.
> And do the ups and downs get larger when the value is larger? With money, they usually do. Here, we use the values as they are. Start.

### Scene 6. Is there a leash?

**Screen:** Do they share a path? table.

**Speech:**
> Start with the first table, from top to bottom. The first row supposes that there is no link.
> The p-value is less than 0.001. So this idea falls: there is at least one link.
> In the row below, the p-value is 0.461. We stop here. There is one link, and only one: the leash exists.

### Scene 7. How they follow each other

**Screen:** How do they follow each other? table and path chart.

**Speech:**
> When the long rates rise 1 point, the short ones rise 0.980 on the common path. Almost one to one.
> In the chart, one line is the short rates. The other shows where the long ones say they should be.
> They part for a while, and then meet again.

### Scene 8. The distance between them

**Screen:** chart of the distance to the common path.

**Speech:**
> The second chart shows only the distance. It goes up, goes down, and always returns close to zero.
> If there were no link, this line could wander off and not return.

### Scene 9. Who returns?

**Screen:** Who returns when they part? table.

**Speech:**
> Now the most interesting part: when they part, who is pulled back?
> The short rates show no sign of return. The p-value is 0.838.
> The long ones return, with a p-value of 0.021. Each quarter, they undo 13.0% of the distance.

### Scene 10. What to expect ahead

**Screen:** forecast table and check table.

**Speech:**
> The model also forecasts. In the next quarter, the 1-year rate would be 5.60, with a range from 4.18 to 7.03.
> Two years ahead, the range goes from 0.42 to 9.49. Too wide to bet on.
> And check whether a pattern was left. Here, 0.487 and 0.351. It passed: nothing was left.

### Scene 11. When there is no leash

**Screen:** report of the German and French stock markets.

**Speech:**
> Second example: the German and French stock markets, over 900 days.
> Look at the chart. Both go up and down on almost the same days. It seems obvious that they are tied.
> But the p-value of the first row is 0.168. The test saw nothing that brings them back when they part.
> The report then suggests another analysis, which looks only at the changes from one day to the next.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, state the period, and how many moments the model looked back.
> Give the Johansen test, and how many links it found.
> Then, the common path, who returns to it, and how fast.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is seeing two lines rise together and saying they are linked, without the test.
> Another is reading the link as a cause. Something else may move both.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the interest rates example, replace the 10-year rate with the 3-year rate. Is there still a link? And is it clear which one returns?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Rising together is not enough.
> Two series are linked when the distance between them always returns.
> And the model shows who is pulled back, and how strongly.

## How to write it in the paper

> We analyzed 186 quarters of the 1-year and 10-year interest rates of the United States with a vector error correction model (VEC) with 8 lags, chosen by the AIC, and the constant restricted to the long-run relationship. The Johansen trace test indicated one cointegrating relationship (trace = 31.66; p < 0.001; for at most one relationship, trace = 3.76; p = 0.461). In the long run, a 1-point increase in the 10-year rate goes with an increase of 0.980 in the 1-year rate (SE = 0.044). Only the 10-year rate adjusted to the deviation (0.133; SE = 0.057; p = 0.021), which corresponds to closing 13.0% of the distance per quarter; the adjustment of the 1-year rate was not significant (p = 0.838).

## Common mistakes

- Saying that two series are linked only because they rise together in the chart.
- Using it with series that already have a stable level, or with few moments.
- Interpreting the common path when the test found no link.
- Calling a cause what is only moving together.

## Exercise for the video description

In the interest rates example, replace the 10-year rate with the 3-year rate. Is there still a link? And is it clear which one returns?
