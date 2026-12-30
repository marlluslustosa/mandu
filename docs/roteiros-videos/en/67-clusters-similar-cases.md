# Video 67. Group similar cases

| Field | Value |
|---|---|
| Key in `videos.json` | `clusters` |
| Estimated length | about 5 minutes |
| Examples used | Crime in the 50 American states and penguin measurements (n = 342) |
| Prerequisite | Video 14 |
| Author | Marllus Lustosa |

## Goal

Put cases with similar numbers together in groups, by k-means or by the hierarchical method, choose how many groups to keep and know how far to trust them.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Tidy the drawer

**Screen:** card with the question.

**Speech:**
> Imagine a table with 50 American states and four numbers for each one, almost all about crime.
> You want to put the similar ones together, like tidying a drawer. Only nobody said what the groups are.
> Cluster analysis does this tidying by the numbers.

### Scene 2. Close means similar

**Screen:** card: gray dots; then colored in three groups.

**Speech:**
> Each dot is a case. Similar numbers put the dots close to each other.
> The calculation joins those who are close and separates those who are far.
> There are two ways. In k-means, you say how many groups you want, and each case goes to the nearest center.
> In the hierarchical way, each case starts alone, and the most similar ones keep joining, until there is only one group.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it to describe people, companies, cities or countries, when the groups do not exist beforehand.
> The columns must be numbers. Leave out those that say almost the same thing, or the subject counts twice.
> If you want the chance of each person being of each type, use types of people, in video 28.

### Scene 4. Open the example

**Screen:** crime example; method and More options.

**Speech:**
> I open the states example. The data are from 1973.
> The method is Ward’s, a hierarchical one that looks for compact groups.
> I let the data say how many groups.
> And, under More options, equal weight for all columns. Without that, the one with the largest numbers rules alone.
> Start.

### Scene 5. Who are the groups?

**Screen:** Who are the groups? and What is each group like? tables.

**Speech:**
> Two groups came out: one with 31 states and another with 19.
> Who are they? In the first, murder arrests are 5.00 per 100 thousand people. In the second, 12.33.
> For assault, 116.48 against 259.32. More than double.
> The urban population hardly changes: 63.84% and 68.32%. What separates the groups is crime, not the size of the cities.

### Scene 6. The drawing of the joins

**Screen:** dendrogram.

**Speech:**
> This drawing is called a dendrogram. It tells the story of the joins, from left to right.
> Those that happen early join very similar cases. The last ones, far to the right, join different groups.
> A large jump before a join is a sign that there were two separate groups there.

### Scene 7. Are the groups clear?

**Screen:** How many groups? table and first item in What to do.

**Speech:**
> And why two? Because of the silhouette. It compares the distance of each case to its own group with the distance to the neighboring group.
> With 2 groups, 0.405, the highest of all. With 3, it falls to 0.310.
> But 0.40 is still a weak separation. The groups blend at the edges. They are good for describing, not for stamping labels.

### Scene 8. The number or the theory?

**Screen:** penguins report, k-means with three groups.

**Speech:**
> Second example: 342 penguins and four body measurements. I used k-means and asked for 3 groups, because I know there are three species.
> The tool did it, but warned: with 2 groups, the separation would be greater, 0.53.
> Look at group 2. They weigh 5076.02 grams on average. The others, less than 4 thousand. These are the big ones, and the other two are more alike.
> Who decides? You, with the number and the theory in hand. And you explain in the text why you chose.

### Scene 9. The test trap

**Screen:** fourth item in What to do.

**Speech:**
> Now, the trap. Many people build the groups and then test whether they differ on the same columns.
> Of course they do. They were built for that. It is like splitting people by height and celebrating that one group is taller.
> Compare the groups on another column, one that did not enter the calculation.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say the method, the columns used and whether they had the same weight.
> Say how you chose how many groups, with the silhouette.
> And show the size and profile of each one.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: thinking the groups exist because the calculation gave them. It always gives some group.
> Another: using codes, such as 1 for north and 2 for south. The distance between codes means nothing.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the states example, change Ward’s method to k-means. Do the groups still have 31 and 19 states?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Clustering joins cases with similar numbers.
> The silhouette tells whether the groups are clear.
> And, to compare the groups, use another column.

## How to write it in the paper

> The 50 states were grouped by Ward’s method, with the four columns standardized. The mean silhouette was highest with two groups (0.405, against 0.310 with three), a weak separation. The first group (n = 31) has arrest rates below the mean; the second (n = 19), above it, with 12.33 murder arrests per 100,000 inhabitants, against 5.00 in the first.

## Common mistakes

- Testing the groups on the same columns that formed them.
- Not standardizing columns with very different scales.
- Treating weakly separated groups as real categories.
- Not saying how the number of groups was chosen.

## Exercise for the video description

In the states example, change Ward’s method to k-means. Do the groups still have 31 and 19 states?
