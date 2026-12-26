# Video 26. Relate two sets of variables

| Field | Value |
|---|---|
| Key in `videos.json` | `canonical` |
| Estimated length | about 4 minutes |
| Examples used | Ability, family and pupils’ scores (n = 3,762) and ability tests (n = 301) |
| Prerequisite | Videos 16 and 22 |
| Author | Marllus Lustosa |

## Goal

Use canonical correlation when there are several numbers on each side, know how many pairs to read, name each pair and prefer redundancy to the size of the correlation.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Many on each side

**Screen:** card with the question.

**Speech:**
> On one side, you have the pupil’s ability and the family situation. On the other, the language and arithmetic scores.
> You could run six correlations, one of each with each. But your question is not six questions.
> It is just one: do these two sets talk to each other? Canonical correlation answers that in one go.

### Scene 2. One summary on each side

**Screen:** card: three variables into one summary, two into another, with a line between them.

**Speech:**
> The idea: join each side into a single summary, like a weighted average.
> And the weights are chosen so that the two summaries move together as closely as possible. That link is the canonical correlation.
> Then it looks for a second pair, with what the first one left over. And so on.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when there are two sets of numbers, with two or more on each side.
> And when you do not yet want to say who causes whom: you just want to see whether they talk.
> If one set is the cause of the other, PLS-SEM answers more directly.

### Scene 4. Open the example

**Screen:** schools example; the two sets.

**Speech:**
> The example has pupils from many schools. In the first set, the two IQ tests and the family level.
> In the second, the language and arithmetic scores at the end of the year. It does not matter which set comes first.
> Start.

### Scene 5. How many pairs matter?

**Screen:** How many pairs matter table.

**Speech:**
> First, how many pairs to read. The maximum is the size of the smaller set: here, two.
> In pair 1, the canonical correlation is 0.701. It is a strong link.
> In pair 2, 0.249. Weaker, but it still matters, according to the p-value.
> Read only the pairs marked as mattering. The others are leftovers of chance.

### Scene 6. Name the first pair

**Screen:** First set and Second set tables, Pair 1 column.

**Speech:**
> Now, what each summary is made of. In the first set, verbal IQ weighs most: 0.88. Family also counts, with 0.55.
> In the second, language and arithmetic tie at 0.92.
> So pair 1 is overall performance: pupils with more ability and more support do better at everything.

### Scene 7. The second pair tells another story

**Screen:** the same tables, Pair 2 column.

**Speech:**
> Pair 2 is more curious. Verbal IQ has −0.41, and performance IQ, 0.64. Opposite signs.
> On the other side, language has −0.38, and arithmetic, 0.39.
> In plain words: those who are relatively better at performance tasks than with words do relatively better in arithmetic than in language. Six separate correlations would not show that.

### Scene 8. How much one explains of the other

**Screen:** How much one set explains of the other table.

**Speech:**
> Careful with the enthusiasm. The 0.701 correlation is between summaries, chosen to match.
> How much of the actual scores does the first set explain? 42.7%. It is the redundancy index, the more careful reading.
> In the opposite direction, 28.2%. Report these two along with the correlation.

### Scene 9. When only one pair counts

**Screen:** abilities report, pairs table.

**Speech:**
> Second example: three tests with figures and three reading tests, with 301 pupils.
> Three pairs are possible, but only the first matters: 0.403.
> What drives this pair is visual perception, with 0.98, and paragraph comprehension, with 0.93.
> The second has a p-value of 0.167. Do not try to name it, even if it looks nice.
> And redundancy is small: figures explain 12.4% of reading.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say what was in each set and how many cases.
> Give the canonical correlation and the p-value of each pair that matters.
> And show what weighs in each summary, with the redundancy.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: reporting only the canonical correlation, which always looks larger than the real link.
> Another: using many variables with few cases. The weights change from one sample to the next.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> Remove the family situation from the first set. How much does the redundancy of the scores drop?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. It is one summary on each side, chosen to move together.
> Read only the pairs that matter.
> And, to say how much, use redundancy.

## How to write it in the paper

> Ability and family situation were associated with school achievement through two canonical pairs (n = 3,762): the first (Rc = 0.70; p < 0.001) brought all variables together in the same direction, and the second (Rc = 0.25; p < 0.001) set the verbal against the performance component. The first set explained 42.7% of the variation in scores (redundancy index).

## Common mistakes

- Reporting only the canonical correlation, without redundancy.
- Interpreting pairs that did not pass the test.
- Using many variables with few cases.
- Speaking of cause between the sets.

## Exercise for the video description

Remove the family situation from the first set. How much does the redundancy of the scores drop?
