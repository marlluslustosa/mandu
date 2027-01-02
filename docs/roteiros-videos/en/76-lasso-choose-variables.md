# Video 76. Keep only what matters

| Field | Value |
|---|---|
| Key in `videos.json` | `lasso` |
| Estimated length | about 4 minutes |
| Examples used | Fuel consumption of cars (n = 32) and diabetes (n = 532) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Start from many possible explanations and keep a few, chosen by how well they do in new cases.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Too many explanations

**Screen:** card with the question.

**Speech:**
> You measured a lot and do not know what matters. It happens in almost every study.
> A car has weight, engine, cylinders, horsepower, gears.
> Which of these are enough to predict the fuel consumption?

### Scene 2. Each variable pays to enter

**Screen:** card: four bars; two shrink and two vanish.

**Speech:**
> The lasso works like a small suitcase. Each variable pays a price to get in.
> Those that help a lot pay and stay, only a little smaller. Those that help little cannot pay, and leave.
> And what is the fair price? The tool tries several, on cases that were hidden, and sees which one errs least.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when there are many possible explanations, sometimes more than cases.
> And when the goal is to predict, with a lean model.
> If you already have a hypothesis from theory, stay with regression. There, you are the one who chooses the variables.

### Scene 4. Open the example

**Screen:** cars example; possible explanations and how many to keep.

**Speech:**
> I open the cars example. I want to explain how many kilometers they run per liter.
> I check nine possible explanations, without fear of overdoing it.
> And I leave the recommended option: the fewest variables that err almost as little. Start.

### Scene 5. What stayed

**Screen:** What stayed? table.

**Speech:**
> Out of nine, three stayed: weight, cylinders and horsepower.
> The weight of the car counts the most: -0.864 in the standardized weight. The negative sign says that a heavy car runs less per liter.
> Horsepower barely got in: -0.098.

### Scene 6. Is it right in new cases?

**Screen:** second item in What to do and table of errors.

**Speech:**
> With only three, the model explains 66% of the variation in cars it has not seen.
> The error falls from 6.875, with no variable, to 2.164.
> In this chart, the error plunges at first and then stops falling. From there on, more variables do not help.

### Scene 7. Leaving does not mean not mattering

**Screen:** warnings in What to do.

**Speech:**
> Engine size was left out. Does it not matter? It does.
> The thing is that engine, cylinders and weight go together. When two variables say almost the same, the lasso usually keeps only one.
> With another sample, similar to this one, it could keep the engine and drop the cylinders. So do not get attached to the list.
> And notice: there is no p-value. It is on purpose, because the choice already used these data.

### Scene 8. A second example: diabetes

**Screen:** diabetes report.

**Speech:**
> Second example: which exams point out who has diabetes? Now the outcome is yes or no.
> Six out of seven stayed. Glucose leads, with 1.019 in the standardized weight.
> As it is yes or no, the report also brings the odds ratio of each exam.
> The lasso does not always cut a lot. Here almost all help a little, and only blood pressure left.

### Scene 9. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, list all the variables you tried, and not only those that stayed.
> Say how the price was chosen, in how many parts, and which seed was used.
> And how well it does in new cases.

### Scene 10. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is taking those that stayed, running a regression on the same data and reporting the p-value. It comes out too good.
> Another is saying that the variable that left has no effect.

### Scene 11. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the cars example, replace the lasso with the elastic net, which keeps variables that are alike. How many stay now?

### Scene 12. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Many go in, few stay.
> New cases decide how many stay.
> And the lasso is for predicting, and not for testing hypotheses.

## How to write it in the paper

> We started from nine car features and used the lasso, with the penalty chosen by ten-fold cross-validation (one-standard-error rule, seed 123). Three remained: weight, cylinders and horsepower. In new cases, the model explained 66% of the variation in fuel consumption.

## Common mistakes

- Running a regression only with those that stayed, on the same data, and reporting the p-value.
- Saying that a variable that left has no effect.
- Not telling how many variables were tried.
- Including something only known after the outcome.

## Exercise for the video description

In the cars example, replace the lasso with the elastic net, which keeps variables that are alike. How many stay now?
