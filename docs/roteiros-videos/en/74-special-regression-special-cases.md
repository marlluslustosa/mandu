# Video 74. When ordinary regression does not fit

| Field | Value |
|---|---|
| Key in `videos.json` | `special` |
| Estimated length | about 4 minutes |
| Examples used | Articles published during the PhD (n = 915), US Senate elections (n = 1,297) and bacteria in children’s ears (n = 220) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Recognize what is particular about the data and let the tool choose the right regression for each case.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. The ordinary ruler does not fit

**Screen:** card with three situations.

**Speech:**
> Ordinary regression assumes well-behaved data. Often, they are not.
> There are too many zeros, as with published articles.
> There is a rule that decides who receives, such as a cutoff score.
> Or the same person appears several times.

### Scene 2. When to use it

**Screen:** card with when to use it.

**Speech:**
> This window brings these situations together. It works for counts with too many zeros and for answers stuck at the minimum or the maximum.
> For people who repeat, classes, or cases that come in pairs.
> And for when a cutoff decides who receives, or when the person chooses among options, such as bus and car.

### Scene 3. First example: too many zeros

**Screen:** articles example; what is special about the data.

**Speech:**
> First example: how many articles each person published during the PhD. Many published none.
> The window starts with a simple question: what is special about your data? You do not need to know the name of the method.
> Depending on the answer, it asks only for the columns it needs. Start.

### Scene 4. Two kinds of zero

**Screen:** How much and Always zero tables.

**Speech:**
> The model separates two kinds of zero. Those who would never publish, and those who simply have not yet.
> That is why there are two tables. The first explains the amount. Each young child multiplies the count by 0.859, that is, it goes down.
> The second explains who never publishes. An advisor who publishes more reduces those odds: a ratio of 0.414.

### Scene 5. Was it worth it?

**Screen:** Which model explains the zeros best? table.

**Speech:**
> There were 275 people with no article. The simplest model, Poisson, expected only 191.
> The tool compares four models by the AIC, and the lowest wins. Here, 3126.0.

### Scene 6. The idea of the cutoff

**Screen:** card: points on both sides of a cutoff, with a jump.

**Speech:**
> Now, another situation. A rule with a cutoff: those who pass receive, and those who do not, do not.
> Those who just made it and those who almost did are very much alike. It was almost luck.
> So, if the outcome jumps right at the cutoff, that jump is the effect of having passed.

### Scene 7. Winning by a little

**Screen:** Senate elections report.

**Speech:**
> In the US Senate, does winning today help to win later? The cutoff is a lead of zero: above it, the party won.
> The jump is 7.415 points in the next election, with a range from 4.095 to 10.919.
> The tool also checks what should not jump, and whether anyone chose the side. Both checks passed.
> But be careful. The effect holds for those near the cutoff, and not for everyone.

### Scene 8. The same child several times

**Screen:** ear bacteria report.

**Speech:**
> Third example: 50 children, examined in several weeks. Does the medicine reduce the bacteria?
> If each exam counted as a new child, the p-value of the medicine would be 0.019. It looks like a finding.
> Taking into account that it is the same child, it becomes 0.063. The evidence goes away.

### Scene 9. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, first say what is special about the data. That is what justifies the method.
> Then, the name of the model, which is in the report.
> And the checks, such as what should not jump at the cutoff.

### Scene 10. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most dangerous mistake is trying several models and keeping the one with the lowest p-value. Choose by the shape of the data.
> Another is counting each measure as if it were another person.

### Scene 11. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the articles example, remove young children from the list. Does the model with excess zeros still win?

### Scene 12. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Start with the shape of the data, and not with the name of the method.
> When there is a cutoff, compare those on both sides of it.
> And who repeats is not someone new.

## How to write it in the paper

> As 275 of the 915 people had not published, we used a zero-inflated negative binomial model, which had the lowest AIC (3126.0 against 3135.9 for the ordinary negative binomial). Each young child reduced the expected count of articles (ratio = 0.859; 95% CI: 0.773 to 0.956), and more articles by the advisor reduced the odds of never publishing (odds ratio = 0.414; 95% CI: 0.223 to 0.769).

## Common mistakes

- Trying several models and reporting only the one with the lowest p-value.
- Treating repeated measures of the same person as different people.
- Extending the effect at the cutoff to those far from it.
- Not checking whether anyone could choose which side of the cutoff to be on.

## Exercise for the video description

In the articles example, remove young children from the list. Does the model with excess zeros still win?
