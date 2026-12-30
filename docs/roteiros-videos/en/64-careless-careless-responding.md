# Video 64. Find careless responding

| Field | Value |
|---|---|
| Key in `videos.json` | `careless` |
| Estimated length | about 4 minutes |
| Examples used | Simulated survey with careless people (n = 300) and 25 personality questions (n = 2,800) |
| Prerequisite | Video 13 |
| Author | Marllus Lustosa |

## Goal

Find who ticked anything just to finish the questionnaire, understand what each sign measures and decide what to do without blindly deleting anyone.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Who never did it?

**Screen:** card with the question.

**Speech:**
> Have you ever answered a questionnaire without reading? Ticked anything, just to be done with it?
> Right. Now think of your data. Someone did that to you too.
> Those answers enter the calculation as if they were real. They blur the relations and may change your conclusion.

### Scene 2. Those who read agree with themselves

**Screen:** card: table with the halves of each subject, for two people.

**Speech:**
> The idea is simple. A good questionnaire asks several questions about the same subject. I split the questions of each subject into two halves.
> Those who read agree with themselves: high in both, or low in both.
> Those who did not read contradict themselves all the time.
> That is the personal consistency index. Since the split is random, the tool repeats the draw several times and takes the average.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it with scale questionnaires that have several subjects. The more subjects, the better.
> Do it before calculating the model, not after seeing whether you liked the result.
> And leave out age, income and codes. Only the scale questions go in.

### Scene 4. Open the example

**Screen:** survey with careless people example; More options.

**Speech:**
> In this example, the data were simulated. There are 300 people, and we know that 90 of them ticked anything at all.
> There are 60 questions, on 15 subjects.
> Under More options, the cutoff: below 0.30, the person deserves a look. It is a starting point, not a law.
> Start.

### Scene 5. How many people?

**Screen:** What to do and How many people show each sign table.

**Speech:**
> The answer comes first: 89 people have some sign, and 56 have a strong sign.
> 82 people gave incoherent answers, which contradict each other.
> And 63 gave a combination of answers very far from everyone else’s. It is another way of looking: the Mahalanobis distance.
> A strong sign is when both signs show up in the same person, or when they ticked the same answer everywhere.

### Scene 6. Person by person

**Screen:** Who deserves a look table.

**Speech:**
> Here is the list, from the most suspicious to the least. The person in row 41 comes first.
> Their consistency is minus 1. It cannot get worse: the halves say the opposite of each other.
> And notice the longest identical run: only 4 repeated answers. Someone looking only for people who ticked the same thing would not find this person.

### Scene 7. Were the indices right?

**Screen:** Were the indices right? table and third item in What to do.

**Speech:**
> Since the example brings the answer key, we can check. The signs found 84 of the 90 careless people, and wrongly accused 5 attentive ones.
> The area for consistency is 0.991. One would separate everyone, and 0.5 would be luck.
> The longest run, on the other hand, found nobody. On its own, it misleads.

### Scene 8. A sign is not proof

**Screen:** second item in What to do; Save as a data column button.

**Speech:**
> A sign is not proof. The tool deletes no one, and you should not delete in a hurry either.
> The way is to save the result as a data column.
> Then calculate the model with these people and without them. If the conclusion does not change, great. If it does, the reader needs to know.

### Scene 9. With few subjects, be careful

**Screen:** report of the 25 personality questions.

**Speech:**
> Second example, with real people: 2,800 people and 25 questions, but only 5 subjects.
> Here 514 people have some sign, but only 31 have a strong sign.
> With 5 subjects, consistency swings a lot, and also accuses those who read. So ask for a second sign.
> Look at this person: all 25 answers the same. This case is clear.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say which indices you used and with what cutoff.
> Say how many people had a sign, and how many were removed.
> And report the result with and without them.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: looking only at who ticked all the same. Those who tick at random slip through.
> Another, much more serious: removing people until the result looks good. The rule comes before the result.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Open More options and change the cutoff from 30 to 55. How many more people have a sign?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Those who read agree with themselves.
> Two signs are worth more than one.
> And compare with and without these people, reporting both results.

## How to write it in the paper

> Attention to the answers was assessed by resampled personal reliability (25 splits, cutoff of 0.30) and by the Mahalanobis distance (p < 0.001). Of 300 participants, 89 had at least one sign and 56 had both. The analyses were repeated without these participants, and both results are presented.

## Common mistakes

- Looking only for people who gave the same answer to everything.
- Using consistency with few subjects, without a second sign.
- Choosing the cutoff after seeing the result of the model.
- Excluding people without saying how many and why.

## Exercise for the video description

Open More options and change the cutoff from 30 to 55. How many more people have a sign?
