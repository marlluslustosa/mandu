# Video 42. Choose the estimation type

| Field | Value |
|---|---|
| Key in `videos.json` | `estimation` |
| Estimated length | about 5 minutes |
| Examples used | Corporate reputation, simple model (n = 344) |
| Prerequisite | Videos 4 and 5 |
| Author | Marllus Lustosa |

## Goal

Know what changes between standard PLS-SEM, PLSc and the other types, choose by theory and use the switch as a test of how firm the result is.

## Before recording

Home page open, with no project.

## Scenes

### Scene 1. Same landscape, another lens

**Screen:** card with the question.

**Speech:**
> You photograph a mountain. Then you change the lens and photograph it again.
> The color changes a little, the size too. But, if the mountain is still there, it was not a flaw of the lens.
> PLS has lenses too. In this video I change the lens and see what is left standing.

### Scene 2. The noise in the measure

**Screen:** card: signal and noise inside each question.

**Speech:**
> Every answer has a part that counts and a part that is noise: distraction, hurry, a misread question. That is the orange strip.
> Standard PLS combines the questions into a score, with some of the noise. The noise hides part of the relationship.
> PLSc, or consistent PLS, tries to take that noise out. That is why strong paths tend to grow.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> When in doubt, keep standard PLS.
> Use PLSc when theory says a single cause generates all the answers, such as a personality trait.
> The other types are for special cases, or for checking whether the result holds.

### Scene 4. The first photo

**Screen:** simple model calculated.

**Speech:**
> I open the simple reputation model. Likeability and competence explain satisfaction and loyalty.
> This path, from likeability to loyalty, is 0.342.
> I calculate. That way, this first version is kept for comparison.

### Scene 5. Where to change it

**Screen:** Calculate, Algorithm options, Estimation type.

**Speech:**
> In Calculate, Algorithm options, the first field is the estimation type.
> I choose consistent PLS. This line explains when it fits.
> Done. The report redoes itself.

### Scene 6. What grew

**Screen:** Compare versions: paths and R².

**Speech:**
> To see them side by side, Edit, Compare versions.
> Likeability to loyalty went from 0.342 to 0.532. Without the noise, the relationship looks stronger.
> The R² of loyalty went from 0.562 to 0.705.
> Nice. But that does not mean PLSc is better. It answers another question.

### Scene 7. What switched sides

**Screen:** COMP to CUSL row in the comparison.

**Speech:**
> Now this row. Competence to loyalty was 0.009, almost zero. It became a negative 0.111.
> Does a competent company lose customers? Hold on. When two concepts are alike, taking the noise out shakes the small paths a lot.
> A path that changes sign with the lens does not support a conclusion. Run bootstrapping before saying anything about it.

### Scene 8. The questions change too

**Screen:** Compare versions, Loadings table.

**Speech:**
> I open the loadings. The second competence question fell from 0.798 to 0.608.
> In PLSc, the loadings become more demanding. If you use it, check reliability and validity again. You cannot copy those of standard PLS.

### Scene 9. The lens that resists extremes

**Screen:** Compare versions with robust PLS.

**Speech:**
> Now the robust one. It looks at the order of the answers, not their size. One absurd value no longer pulls the result.
> Likeability to satisfaction: 0.424 became 0.451. Almost nothing. Nobody was pulling the numbers alone.

### Scene 10. The simplest sum

**Screen:** Compare versions with the sum of the items.

**Speech:**
> And the sum of the items, where all questions count the same, as in a school test.
> The R² of loyalty went from 0.562 to 0.560. The mountain is still there.
> That is a good sign. Your result does not depend on some magic weight.

### Scene 11. The map of the lenses

**Screen:** card with the types and when to use them.

**Speech:**
> The ordinal one is missing. It is for short scales, 2 to 5 points, when almost everyone chooses the same options. Here the scale goes up to 7, and it is not needed.
> The robust one, when there are very unusual answers.
> And the others, for checking.

### Scene 12. Sampling weights

**Screen:** Algorithm options, weights field.

**Speech:**
> The same window has the sampling weights. Use them only if your survey already came with a column of weights.
> That is common in large surveys, where one group was interviewed more than it should. I go back to the standard and finish.

### Scene 13. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say which type you used, and the theoretical reason.
> If you switched only to check, say what changed and what stayed the same.

### Scene 14. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: choosing the lens with the highest R². That is choosing the answer, not the method.
> Another: using PLSc on concepts made of ingredients. The correction is only for the reflective ones.

### Scene 15. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In your model, switch to the sum of the items. Did any important path change by more than 0.05?

### Scene 16. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. When in doubt, the standard.
> Theory chooses the type, before seeing the numbers.
> And what survives the change of lens deserves more trust.

## How to write it in the paper

> The model was estimated with PLS-SEM, using the path weighting scheme. As a robustness check, it was re-estimated with PLS based on Spearman correlations and with sum scores: the R² of loyalty ranged from 0.560 to 0.562, and no path changed direction.

## Common mistakes

- Switching types until the result pleases.
- Using PLSc and reporting the reliability and loadings of standard PLS.
- Comparing the R² of different types to say which one is better.
- Interpreting a small path that changes sign.

## Exercise for the video description

In your model, switch to the sum of the items. Did any important path change by more than 0.05?
