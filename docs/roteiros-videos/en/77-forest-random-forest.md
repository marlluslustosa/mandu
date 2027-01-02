# Video 77. Many trees do better than one

| Field | Value |
|---|---|
| Key in `videos.json` | `forest` |
| Estimated length | about 4 minutes |
| Examples used | Penguins of three species (n = 333) and California schools (n = 420) |
| Prerequisite | Video 68 |
| Author | Marllus Lustosa |

## Goal

Predict with hundreds of decision trees and understand, case by case, what led to each prediction.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. One guess or three hundred?

**Screen:** card with the question.

**Speech:**
> Imagine a jar of candies and a whole class trying to guess how many are inside.
> Almost everyone is wrong. But the average of the guesses usually gets very close.
> The random forest uses this idea with decision trees.

### Scene 2. Each tree sees a part

**Screen:** card: five trees and their votes.

**Speech:**
> In video 68, we built one tree. It is easy to read, but it changes a lot if the data change a little.
> The forest builds hundreds. Each one sees only part of the cases and variables, and so it errs in a different way.
> In the end, they vote. The errors cancel out, and the right answer remains.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when the goal is to predict well, a number or a category.
> And when relationships may be curved, or one thing may depend on another. You do not need to tell it that.
> If you need to show simple rules, prefer a single tree.

### Scene 4. Open the example

**Screen:** penguins example; outcome and what may help.

**Speech:**
> I open the penguins example. From the body measures, can we tell the species?
> What may help: bill, flipper, weight and sex.
> There are 300 trees. Start.

### Scene 5. Is it right in new cases?

**Screen:** Is it right in new cases? table.

**Speech:**
> It gets 97.3% of the penguins right. Always saying the most common species would get 43.8%.
> And this result is honest. Each tree is tested only on penguins it has not seen.

### Scene 6. What weighs the most

**Screen:** How much each variable weighs chart.

**Speech:**
> But what did it look at to decide? That is what SHAP is for, which shares each prediction among the variables.
> Bill length weighs the most. On average, it changes the prediction by 28.3%.
> Flipper length comes second, and bill depth, third. The report also shows how the prediction changes with each measure.
> Sex hardly counts: 0.8%.

### Scene 7. One prediction explained

**Screen:** Two predictions explained table.

**Speech:**
> And here is the best part. The tool opens up the calculation of one case, piece by piece.
> Before looking at the penguin, the chance of it being an Adelie is 44.0%.
> The short bill, on its own, adds 32.0%. The short flipper adds another 14.6%.
> Adding everything up, the prediction reaches 100.0%. You can explain it to anyone.

### Scene 8. When regression ties

**Screen:** schools report.

**Speech:**
> Second example: what weighs on the reading score of schools?
> The forest explains 82.5% of the variation. Ordinary regression, 83.2%.
> A tie. In that case, stay with regression, which is simpler to explain.

### Scene 9. Weight is not cause

**Screen:** last item in What to do.

**Speech:**
> What weighed the most was the share of students with free lunch. Would cutting lunch improve the score? Of course not.
> Lunch only points to where there is more poverty. SHAP explains the prediction, and not the cause of things.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say the number of trees and the seed.
> How well it does in new cases, next to a simple model.
> And the chart of what weighs the most.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is reading what weighs as a cause.
> Another is not comparing with a simple model. Sometimes, it is enough.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the penguins example, remove bill length from the list. How much does the accuracy drop?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. There are many trees, with one vote each.
> SHAP opens up the calculation of each prediction.
> And, if it ties with regression, keep the simplest.

## How to write it in the paper

> A random forest with 300 trees (seed 123) predicted the penguin species with 97.3% accuracy in out-of-bag cases, against 43.8% for the most common answer. By SHAP values, bill length weighed the most in the prediction (28.3% on average), followed by flipper length (12.8%).

## Common mistakes

- Reading the variable that weighs the most as if it were the cause.
- Not comparing with a simpler model.
- Using for prediction something only known after the outcome.
- Explaining one prediction and generalizing to all cases.

## Exercise for the video description

In the penguins example, remove bill length from the list. How much does the accuracy drop?
