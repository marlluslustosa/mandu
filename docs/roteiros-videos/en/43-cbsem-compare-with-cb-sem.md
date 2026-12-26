# Video 43. The same model in PLS-SEM and CB-SEM

| Field | Value |
|---|---|
| Key in `videos.json` | `cbsem` |
| Estimated length | about 4 minutes |
| Examples used | Student abilities (n = 301) and democracy in 75 countries |
| Prerequisite | Videos 3 and 4 |
| Author | Marllus Lustosa |

## Goal

Understand what changes between the two methods, read CFI, TLI, RMSEA and SRMR, compare the paths and use modification indices with care.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Predict or explain?

**Screen:** card with the question.

**Speech:**
> PLS-SEM or CB-SEM? It is the question every committee asks.
> PLS-SEM wants to predict: how much of the outcome can I explain?
> CB-SEM, the one in AMOS, wants to test: if my theory were true, would the data look like this?

### Scene 2. The recipe and the cake

**Screen:** card: three steps of fit.

**Speech:**
> CB-SEM assumes that each concept is the only cause of its questions.
> With that recipe, it calculates which correlations should appear.
> And it compares them with the ones you have. If they look alike, we say the model fits.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when a reviewer asks for CFI and RMSEA, or to see whether the conclusion depends on the method.
> And with reflective concepts, which is what it assumes.

### Scene 4. Open the example

**Screen:** abilities example; Subsamples.

**Speech:**
> I open the classic abilities example: 301 students and 9 tests. The drawing is the same, I do not have to redo anything.
> Bootstrapping here is optional. I leave it at zero.
> Start.

### Scene 5. Does the model recreate the data?

**Screen:** fit table and Criterion.

**Speech:**
> There are four measures. In the first two, CFI and TLI, larger is better, and the ideal is close to 0.95. Here, 0.930 and 0.895.
> In the others, smaller is better. RMSEA came out at 0.092, and the ideal is close to 0.06. SRMR, at 0.065, passed.
> One out of four. The model recreates only part of what the students did.

### Scene 6. What about chi-square?

**Screen:** chi-square and p-value rows.

**Speech:**
> Chi-square tests whether the model is perfect. The p-value below 0.001 says that it is not.
> Notice that here a high p-value would be good. And, with many people, it almost always drops. That is why the four measures come first.

### Scene 7. The paths side by side

**Screen:** The paths in both methods table.

**Speech:**
> Now the paths. From visual to verbal, 0.349 in PLS and 0.459 in CB-SEM.
> CB-SEM discounts measurement error, and the path tends to come out larger. It is not that one of them is wrong.
> What matters: is the conclusion the same? From verbal to speed, 0.119 and 0.085, and the p-value is 0.296. Weak in both.

### Scene 8. Where it misses

**Screen:** open "Where the model strays most from the data".

**Speech:**
> Why was the fit not good? This list shows where the model strays most from the data.
> The largest index is 36.41: the test of straight and curved letters also calls for visual ability. It makes perfect sense, it is a test of looking at shapes.
> But do not go linking everything. Only change with a theoretical reason, one link at a time, and report it in the paper.

### Scene 9. Does it depend on the calculation?

**Screen:** open "Does the result depend on the calculation?".

**Speech:**
> There is also a stress test: calculating the paths in two other ways.
> From visual to speed, 0.431 becomes 0.038 in the last one. When it changes this much, the conclusion is fragile.

### Scene 10. A better fit

**Screen:** democracy report.

**Speech:**
> Second example: democracy in 75 countries. CFI of 0.952 and SRMR of 0.055. These pass.
> RMSEA, 0.102, does not. With a small sample, it tends to come out higher. Report all four, including the one you did not like.
> And the paths tell the same story: 0.786 and 0.913. Earlier democracy predicts later democracy.

### Scene 11. Choose before, not after

**Screen:** second item in "What to do".

**Speech:**
> So, which one to use? The one that matches your goal, decided before seeing the numbers.
> Running both and publishing the prettier one is not fair. Showing both is.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say why you chose the main method.
> Give the four measures and the chi-square with its degrees of freedom.
> And say whether the conclusions agreed.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: treating 0.95 as law. They are references.
> Another: following the modification list until the model passes. Then it works only for your sample.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the second example, open the list of where the model strays from the data. Why do free opposition in 1960 and in 1965 go together?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. PLS to predict, CB-SEM to test.
> High CFI and TLI, low RMSEA and SRMR.
> And compare the conclusion, not the decimal place.

## How to write it in the paper

> The model was also estimated with CB-SEM (n = 301). Fit was partial: corrected χ²(24) = 87.13; p < 0.001; CFI = 0.930; TLI = 0.895; RMSEA = 0.092 (90% CI [0.072, 0.114]); SRMR = 0.065. The conclusions about the paths were the same in both methods.

## Common mistakes

- Choosing the method after seeing the results.
- Reporting only the favorable fit measures.
- Modifying the model without a theoretical reason.
- Using CB-SEM limits to judge a PLS-SEM model.

## Exercise for the video description

In the second example, open the list of where the model strays from the data. Why do free opposition in 1960 and in 1965 go together?
