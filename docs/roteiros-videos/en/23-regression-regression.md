# Video 23. Run a regression, without a model

| Field | Value |
|---|---|
| Key in `videos.json` | `regression` |
| Estimated length | about 5 minutes |
| Examples used | Aptitude test scores (n = 687) and Titanic passengers (n = 1,046) |
| Prerequisite | Video 22 |
| Author | Marllus Lustosa |

## Goal

Separate the effect of several variables, read the coefficient, the standardized value and R², use controls, check the assumptions and read the odds ratio when the outcome is yes or no.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. What explains the score?

**Screen:** card with the question.

**Speech:**
> What explains a good score? Reading well, knowing maths, age, years of schooling?
> The trouble is that everything is mixed. People who read well tend to do well in maths.
> Regression separates them: it shows the effect of each thing with the others standing still.

### Scene 2. With the others standing still

**Screen:** card: two people equal in everything except one thing.

**Speech:**
> Picture two people with the same maths score and the same age.
> Only reading differs. Whatever changes in the final score comes from it.
> That is the comparison regression makes, with everyone at the same time.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when there is one outcome and several possible explanations.
> Have at least ten to twenty people for each explanation you add.

### Scene 4. Open the example

**Screen:** scores example; outcome and explanations.

**Speech:**
> In the example, I want to explain the overall score. It goes in the first field.
> Here, what may explain it: the verbal and quantitative scores.
> When should you use this instead of PLS-SEM? When each idea fits in a single column. If it has several questions, draw the model.

### Scene 5. Controls and type

**Screen:** More options: How to read the outcome and Controls.

**Speech:**
> Under More options, I put age and education as controls.
> A control is something that is not your hypothesis but may get in the way. You discount it first.
> As for the type of regression, the tool decides from the data: linear for numbers, logistic for yes or no.
> Start.

### Scene 6. The effect of each variable

**Screen:** Effect of each variable table.

**Speech:**
> The coefficient of the quantitative score is 0.016. One more point in maths gives 0.016 more in the overall score.
> It looks like nothing, but that test goes up to 800 points. The number depends on the unit.
> To compare strengths, use the standardized one: 0.387 for quantitative and 0.311 for verbal.
> And the range of the coefficient, from 0.013 to 0.020, does not go through zero.

### Scene 7. How much the model explains

**Screen:** R² and the table of what the variables add.

**Speech:**
> R² is 0.425: together they explain 42.5% of the differences in the overall score.
> With the controls alone it would be 0.027. The two scores add 0.398. That is the contribution of your hypothesis.
> And this table shares the R² among the variables: 50.7% from the quantitative score and 43.5% from the verbal one.

### Scene 8. Check the assumptions

**Screen:** open "Checking the assumptions" and "Collinearity".

**Speech:**
> Every regression assumes a few things, and the tool checks them.
> The spread of the errors is not equal, so it has already switched to robust standard errors. You do not have to do anything, just say so in the paper.
> No single case rules the result: the largest Cook’s distance is 0.136, far from 1.
> And VIF, which shows whether two explanations are almost the same, is low: the largest is 1.72.

### Scene 9. When the answer is yes or no

**Screen:** Titanic report, effects table.

**Speech:**
> Second example: who survived the Titanic? The answer is yes or no, and the tool switches to logistic regression.
> Here you read the odds ratio. One is no effect, above one increases, below one decreases.
> Being a man: 0.082. A man’s odds were about twelve times lower than those of a woman of the same age and class.
> And third class, compared with first, 0.101. Even after discounting sex and age, the ticket mattered.

### Scene 10. Does it separate well?

**Screen:** area under the ROC curve and hits table.

**Speech:**
> In logistic regression, R² is not the share explained. Prefer the area under the ROC curve: 0.840.
> One half would be tossing a coin, and from 0.70 the model separates well.
> In the hits, it guesses 84.0% of those who died and 70.5% of those who were saved.

### Scene 11. What it does not prove

**Screen:** last item in "What to do".

**Speech:**
> Regression discounts what you put into it. Whatever was left out is still mixed in.
> That is why it speaks of association. To speak of cause, you need theory and the design of the study.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the coefficient, the 95% range and the p-value of each variable.
> Show the R² with and without the controls.
> And say that you used robust standard errors, when that is the case.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: comparing coefficients in different units. That is what the standardized one is for.
> Another: throwing in twenty variables and keeping the ones that worked. Choose by theory.
> And another: using as a control something that is a consequence of the cause. You erase the very effect you are looking for.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the Titanic example, remove sex and run it again. What happens to the effect of class?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Each effect is measured with the other variables standing still.
> The standardized one is for comparing strengths.
> When the answer is yes or no, read the odds ratio.
> And what if the effect travels along a path? That is mediation, the next video.

## How to write it in the paper

> In a linear regression with robust standard errors (HC3; n = 687), the quantitative (b = 0.016; 95% CI [0.013; 0.020]; β = 0.39) and verbal scores (b = 0.013; 95% CI [0.009; 0.017]; β = 0.31) were associated with the overall score, after discounting age and education. R² went from 0.03, with the controls alone, to 0.43.

## Common mistakes

- Comparing coefficients in different units.
- Reading the odds ratio as a percentage of people.
- Choosing the variables by their p-value.
- Using regression on sums of several questions without checking reliability.

## Exercise for the video description

In the Titanic example, remove sex and run it again. What happens to the effect of class?
