# Video 46. Find which trait changes the model

| Field | Value |
|---|---|
| Key in `videos.json` | `tree` |
| Estimated length | about 4 minutes |
| Examples used | Corporate reputation (n = 344) and influencers (n = 222) |
| Prerequisite | Video 31 |
| Author | Marllus Lustosa |

## Goal

Let the tool test every column and point to the one that most changes the paths, understand the correction for many attempts and confirm with Compare groups.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Which question splits best?

**Screen:** card with the question.

**Speech:**
> Remember the game of guessing who the person is? A good question is the one that splits the group best.
> Do they wear glasses? It splits off many people. Does the name start with X? It hardly helps.
> The group tree plays this game with your model: which trait of the people changes the paths the most?

### Scene 2. How it decides

**Screen:** card: one group splitting in two.

**Speech:**
> It takes each column that describes the people and tries every split into two sides.
> It keeps the split where the paths differ the most.
> Then it repeats inside each side, until nothing else splits. Hence the name, tree.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when you have several traits and do not know which one matters.
> If your hypothesis is already, say, the provider, go straight to Compare groups.

### Scene 4. Open the example

**Screen:** reputation example; two fields.

**Speech:**
> I open the reputation example. I leave up to 2 levels of splitting. Nobody understands a tree that is too deep.
> And the smallest group accepted is 50 people, so as not to calculate a model with half a dozen people.
> Start.

### Scene 5. The split found

**Screen:** Splits table.

**Speech:**
> The column that changes the model the most is serviceprovider, the customer’s provider.
> On one side, provider 1, with 130 customers. On the other, the rest, with 214.
> And the corrected p-value is 0.001. The difference does not look like luck.

### Scene 6. Why corrected?

**Screen:** Criterion section, correction.

**Speech:**
> Why corrected? Because the tool tried many splits. Whoever tosses a coin a hundred times ends up seeing a strange streak.
> The correction charges for that, and raises the bar.

### Scene 7. What changes between the sides

**Screen:** The paths in each group table.

**Speech:**
> The arrow that changes the most goes from liking to satisfaction: 0.576 for provider 1 and 0.312 for the others.
> For provider 1, liking the company weighs almost twice as much. And the model explains 0.503 of satisfaction, against 0.214.

### Scene 8. The other candidates

**Screen:** open "All the columns".

**Speech:**
> Here are all the columns tested. The second, qual_3, also splits, with a p-value of 0.021.
> From the third on, nothing passes. That is a result too: these traits do not change the model.

### Scene 9. A very clear split

**Screen:** influencers report.

**Speech:**
> Second example: followers of influencers. F is 14.62, much larger. The influencer group changes the model a lot.
> From purchase intention to the price they accept to pay, 0.338 in one group and 0.541 in the other.

### Scene 10. A clue, not proof

**Screen:** "What to do" box and Compare groups button.

**Speech:**
> The tree chose the split by looking at the data. So it is a clue.
> The next step is this button, Compare groups. There you test invariance and the difference in each path.

### Scene 11. Which of the three tools?

**Screen:** card comparing the group tools.

**Speech:**
> So as not to get lost: if you already know the column, Compare groups.
> If you have the columns and do not know which one matters, the tree.
> And, if the cause may be something you did not even measure, Hidden groups.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, list every column tested, and not just the one that worked.
> Give the F and the corrected p-value of the split.
> And the confirmation in Compare groups.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: seeing the tree and writing the hypothesis as if it came before.
> Another: splitting so much that each end has few people.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the first example, ask for 1 level instead of 2. Does the first split stay the same?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The tree tests every column for you.
> The p-value is already corrected.
> And, if you found something, confirm it in Compare groups.

## How to write it in the paper

> Observed heterogeneity was explored with PATHMOX (up to 2 levels; minimum of 50 cases per group; Bonferroni correction; n = 344). The provider was the column that most differentiated the paths (F = 5.07; corrected p = 0.001), mainly the path from liking to satisfaction (0.58 for provider 1; 0.31 for the others). The split was then tested with multigroup analysis.

## Common mistakes

- Presenting the split found as a prior hypothesis.
- Stopping at the tree, without testing invariance and difference.
- Accepting groups that are too small.
- Using questions from the model itself as traits of the people.

## Exercise for the video description

In the first example, ask for 1 level instead of 2. Does the first split stay the same?
