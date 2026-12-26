# Video 39. Look for a hidden cause

| Field | Value |
|---|---|
| Key in `videos.json` | `copula` |
| Estimated length | about 4 minutes |
| Examples used | Satisfaction of mobile phone customers (n = 250) and influencers (n = 222) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Understand what endogeneity is, know when the copula test works, read the sign and write honestly when the data do not allow you to know.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Who pulled both?

**Screen:** card with the question.

**Speech:**
> People who take vitamins get ill less. Was it the vitamins?
> Maybe not. People who take vitamins also tend to sleep well and exercise. Something you did not measure pulls both.
> When that happens, the path in your model comes out wrong. The technical name is endogeneity.

### Scene 2. The cause left out

**Screen:** card: hidden cause pointing at both variables.

**Speech:**
> In the model, the company image raises the customer’s expectation.
> But what if advertising raised both? Your number is inflated, and you do not see why.
> The Gaussian copula looks for that trace within the data themselves, without having to measure the hidden cause.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it as a robustness check, when you want to defend a path as an effect.
> It only works with a large sample and with a clearly skewed cause. If it looks like the normal curve, the method sees nothing.

### Scene 4. Open the example

**Screen:** satisfaction example; Subsamples.

**Speech:**
> I open the mobile phone customers example. The tool will test every path.
> Start.

### Scene 5. First: does the test work here?

**Screen:** table 1, Skewness and Strength of the test columns.

**Speech:**
> The tool begins with the question many people skip: does this test work with my data?
> Image has a skewness of −0.40. Almost symmetric. With 250 cases, the strength of the test is weak.
> The ruler is demanding. Above 1,000 cases, it asks for a skewness of 0.77 or more. With fewer people, even larger.

### Scene 6. Then: is there a sign?

**Screen:** table 2, first row.

**Speech:**
> From image to expectation, the copula term is 0.657, with a p-value of 0.034. Below 0.05: there is a sign of a hidden cause.
> The effect was 0.505, and corrected it becomes −0.163. Even its sign changed.
> Do not swap one for the other. With a weak test, the corrected one is uncertain too. It serves as a warning.

### Scene 7. It cannot tell

**Screen:** table 2, rows with no conclusion.

**Speech:**
> In the other paths, the reading is: the test cannot tell.
> That is very different from all is well. A smoke detector without a battery does not beep either.
> In the paper, write that the data do not allow the test, and not that there is no endogeneity.

### Scene 8. A second clue

**Screen:** table 3, Hausman test.

**Speech:**
> The tool also tries another route: using image as an instrument.
> It is like finding the effect of rain on the harvest without depending on the farmer, because nobody chooses the rain.
> From expectation to quality, the effect goes from 0.557 to 1.483. A sign that something is missing, maybe a direct arrow from image to quality.

### Scene 9. When everything is flagged

**Screen:** influencers report, table 2.

**Speech:**
> Second example, with 222 people. Here four paths show a sign, all with a weak test.
> One of them goes from 0.676 to −0.508. A large effect does not turn into its opposite like that.
> With so few people, this tells more about the limits of the method than about your model.

### Scene 10. What to really do

**Screen:** card with three ways out.

**Speech:**
> The best remedy comes before collecting. Think of what may pull both the cause and the outcome: age, income, experience.
> Measure it, and include it in the model as a control.
> Or, when you can, run an experiment. Randomizing cuts the tie with any hidden cause.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, first say whether the test was possible, with the skewness and the number of cases.
> Give the copula term and the p-value of each path.
> And defend, with theory, the controls you used.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: concluding that there is no problem because the p-value was high, with a weak test.
> Another: replacing your result with the corrected one, as if it were the truth.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In your model, choose one arrow. What have you not measured that could pull both of its sides?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Endogeneity is an outside cause pulling both sides.
> First see whether the test works with your data.
> And not being able to tell is not the same as all being well.

## How to write it in the paper

> Endogeneity was examined with Gaussian copulas (1,000 subsamples; n = 250). The source variables had weak skewness (between −0.72 and −0.17), which limits the test. Only the path from image to expectation showed a significant term (0.66; p = 0.034). For the others, the data do not allow a conclusion, and the model specification rests on theory.

## Common mistakes

- Using the test with a small sample and an almost normal source.
- Reading the lack of a sign as absence of endogeneity.
- Replacing the model coefficient with the corrected one.
- Leaving the controls to be thought of after collecting.

## Exercise for the video description

In your model, choose one arrow. What have you not measured that could pull both of its sides?
