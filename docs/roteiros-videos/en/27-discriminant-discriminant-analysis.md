# Video 27. Find what separates the groups

| Field | Value |
|---|---|
| Key in `videos.json` | `discriminant` |
| Estimated length | about 4 minutes |
| Examples used | Measurements of penguins of three species (n = 342) and tests in two schools (n = 301) |
| Prerequisite | Video 19 |
| Author | Marllus Lustosa |

## Goal

See which variables, together, separate known groups, measure the hits against betting on the largest group and not confuse separating with explaining.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. What animal is this?

**Screen:** card with the question.

**Speech:**
> You find a penguin and must name its species. All you have is a ruler and a scale.
> An expert takes one look and knows. They have learned which measurements give the species away, and how to combine them.
> Discriminant analysis learns the same thing, from cases where the species is already known.

### Scene 2. Two measurements together

**Screen:** card: two groups that overlap on each axis and come apart on the diagonal.

**Speech:**
> Look at two groups. By bill length alone, they overlap. By depth alone, they do too.
> But, by combining the two, a slanted line separates almost everyone.
> That combination is called a discriminant function. It is a sum of the measurements, each with a weight.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when the groups are already known: species, school, who stayed and who left.
> And when you have several numeric measurements to tell them apart.
> If you do not know the groups and want to find them, it is another analysis: Types of people.

### Scene 4. Open the example

**Screen:** penguins example; two fields.

**Speech:**
> I open the example with 342 penguins of three species. In Groups, the species.
> And here the four measurements that may separate them: the bill, the flipper and the weight.
> Start.

### Scene 5. Does it get the group right?

**Screen:** Does it get the group right table.

**Speech:**
> This table crosses the true species with the one the calculation guessed. The hits are on the diagonal.
> Of the Gentoo, it got all 123 right. Of the Chinstrap, 65, and it took 3 for Adelie.
> Overall, 98.5% right. That is great, but compared with what?

### Scene 6. Compare with the blind bet

**Screen:** second item in "What to do".

**Speech:**
> If you always guessed the most common species, you would be right 44% of the time. The gain is the distance between the two.
> This avoids an illusion. When 90 out of every 100 customers stay, always saying they stay is right 90% of the time, and is useless.
> And each case is guessed without taking part in the sums, so that the hits do not look better than they are.

### Scene 7. What separates most

**Screen:** What separates most table, Function 1.

**Speech:**
> Now, which measurements give the species away. In function 1, the flipper has 0.48, and bill depth, −0.37.
> Opposite signs: on one side are those with a long flipper and a shallow bill.
> In function 2, bill length rules: 0.74.

### Scene 8. How many functions, and the map

**Screen:** How many functions matter table; then the chart.

**Speech:**
> With three groups, two functions fit. The first does 86.6% of the separation.
> Wilks’ lambda is 0.019. Near zero, the groups are well separated.
> You can see it on the map: the first function moves one species away from the other two, and the second separates the ones left.

### Scene 9. A less easy case

**Screen:** two schools report.

**Speech:**
> With people, it is almost never that clean. Here, nine tests try to guess the school of 301 pupils.
> It is right 70% of the time, against 52% for the blind bet. It helps, but it misses three in every ten.
> What separates most is sentence completion, 0.52, and speeded addition goes the other way, with −0.43. Each school has its strength.

### Scene 10. What it does not prove

**Screen:** back to the top of the report.

**Speech:**
> Separating is not explaining. The scores tell the schools apart, but they do not say that the school caused the scores.
> And be careful when using this to decide about people. Seventy percent right is a lot of error in someone’s life.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the hits together with those of betting on the largest group.
> Give Wilks’ lambda and the p-value of each function.
> And show the variables that weigh most, with 0.30 or more.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: celebrating a high hit rate when the largest group is already almost everyone.
> Another: having a group with fewer people than variables. The calculation memorizes instead of learning.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the penguins example, keep only the weight. How far do the hits drop?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. It is for known groups and several measurements.
> The hits only count against the blind bet.
> And separating is not explaining.
> If you do not yet know which the groups are, move on to the video on types of people.

## How to write it in the paper

> Linear discriminant analysis classified 98.5% of the cases correctly, with leave-one-out validation, against 44.2% when assigning everyone to the largest group (n = 342). The first function (Wilks’ lambda = 0.02; p < 0.001) accounted for 86.6% of the separation, driven by the flipper (0.48) and bill depth (−0.37).

## Common mistakes

- Reporting the hits without comparing with the largest group.
- Using it to discover unknown groups.
- Having a group smaller than the number of variables.
- Reading separation as cause.

## Exercise for the video description

In the penguins example, keep only the weight. How far do the hits drop?
