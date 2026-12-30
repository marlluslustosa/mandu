# Video 66. Link three or more categories

| Field | Value |
|---|---|
| Key in `videos.json` | `loglinear` |
| Estimated length | about 4 minutes |
| Examples used | Alcohol, cigarettes and marijuana among students (n = 2,276) and Titanic passengers (n = 1,309) |
| Prerequisite | Video 21 |
| Author | Marllus Lustosa |

## Goal

Find which links among several columns of categories remain when the others are discounted, and recognize when the relation of a pair changes with the third.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Does one lead to the other?

**Screen:** card with the question.

**Speech:**
> Among teenagers, those who have drunk alcohol have often smoked cigarettes and marijuana too.
> But is alcohol directly linked to marijuana? Or do the two only go together because of cigarettes?
> With three columns at once, the ordinary crosstab cannot answer.

### Scene 2. Discount the third

**Screen:** card: foot size and reading, linked through age.

**Speech:**
> Think of the children in a school. Those with bigger feet read better. Strange, right?
> It is age. The older ones have bigger feet and read better. Among children of the same age, the link vanishes.
> The log-linear model does this with categories. It tests each pair, discounting the other columns.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it with three or more columns of categories, with few answers each.
> And when none of them is the outcome. You want to understand how they all link.
> With two columns, the crosstab is enough. To predict one of them, use regression.

### Scene 4. Open the example

**Screen:** alcohol, cigarettes and marijuana example; More options.

**Speech:**
> The example has 2,276 students at the end of high school, from a table published by Agresti.
> There are three columns, all yes or no.
> Under More options, I let the data say. The tool starts with all the links and removes the ones that are not needed.
> Start.

### Scene 5. Which links remained?

**Screen:** Which links are needed? table.

**Speech:**
> The three links in pairs remained. So the answer is yes: alcohol is linked to marijuana, even when cigarettes are discounted.
> This column says how much the model gets worse without each link. Without the alcohol and marijuana one, it gets worse by 91.64.
> Without the cigarettes and marijuana one, 497.00. It is the one most needed.
> And the p-values are all below 0.001.

### Scene 6. How large?

**Screen:** How large is each link? table.

**Speech:**
> The size comes as the odds ratio. Between alcohol and marijuana, 19.81.
> Read it like this. Compare two students with the same answer about cigarettes. The odds of marijuana are almost 20 times higher in the one who has drunk.
> Odds, here, means how many used it for each one who did not. It is not the percentage.
> Between alcohol and cigarettes, the link is smaller: 7.80.

### Scene 7. Here, a high p-value is good

**Screen:** Does the model reproduce the counts? table and the warning.

**Speech:**
> Now, a trap. In this table, a high p-value is good: 0.541.
> It asks whether the model gets the counts wrong. High means there is no sign of error.
> And read the warning: 25% of the combinations expect fewer than 5 cases. Hardly anyone smoked marijuana without drinking or smoking cigarettes. The p-values become less precise.

### Scene 8. When the three mix

**Screen:** Titanic report; link of three columns.

**Speech:**
> Second example, the Titanic: class, sex and who survived.
> Here a link of the three columns together showed up. It means that being a woman helped, but not in the same way in every class.
> Removing it makes the model worse by 47.17, and the p-value is below 0.001.

### Scene 9. See it in the counts

**Screen:** open Each combination.

**Speech:**
> This fold has the counts. In 1st class, 139 women were saved, and only 5 died.
> In 3rd class, 106 were saved and 110 died. Half and half.
> So you cannot give a single number for the link between sex and survival. You have to tell it class by class.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say which links remained in the final model, and how you got there.
> Give the fit: the G², the degrees of freedom and the p-value.
> And the odds ratios of each pair, which give the size.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: saying that drinking leads to marijuana. The model shows that they go together, not which came first.
> Another: using too many columns. The combinations multiply, and many end up empty.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the students example, ask for the model with no links. Is the fit still good?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The log-linear model shows each pair, discounting the other columns.
> In the fit, a high p-value is good.
> And, with a link of three columns, do not read the pairs on their own.

## How to write it in the paper

> A hierarchical log-linear model, by elimination from the saturated model (n = 2,276), kept the three pairwise associations and reproduced the counts well (G²(1) = 0.37, p = 0.541). With the third substance discounted, the odds ratio was 7.80 between alcohol and cigarettes, 19.81 between alcohol and marijuana and 17.25 between cigarettes and marijuana.

## Common mistakes

- Reading the high p-value of the fit as a lack of result.
- Interpreting the pairs on their own when there is a link of three columns.
- Mistaking the odds ratio for a percentage.
- Using many columns and leaving combinations almost empty.

## Exercise for the video description

In the students example, ask for the model with no links. Is the fit still good?
