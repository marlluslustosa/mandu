# Video 12. Prepare the data before calculating

| Field | Value |
|---|---|
| Key in `videos.json` | `prepare` |
| Estimated length | about 5 minutes |
| Examples used | Personality in 25 questions (n = 2,800) |
| Prerequisite | none |
| Author | Marllus Lustosa |

## Goal

Choose the cases, fill blank answers, reverse questions worded the other way and create ranges and means, in the right order and without touching the original file.

## Before recording

Home page open, with no project.

## Scenes

### Scene 1. Wash before cooking

**Screen:** card with the question.

**Speech:**
> Nobody puts lettuce in the salad with dirt on it. You wash it first.
> Data are the same. A wrong age, a blank answer, a question worded the other way. If that enters the calculation, the result comes out bad, and nobody notices.

### Scene 2. The reversed question

**Screen:** card with two questions in opposite directions.

**Speech:**
> Think of a kind person. On the sentence I ask how others are doing, they choose 6.
> On the sentence I do not care about others’ feelings, the same person chooses 1.
> If you add the two, one erases the other. To reverse is to flip the ruler: 1 becomes 6, 2 becomes 5, and so on. Now both point the same way.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Always do this, before the first calculation. Not after seeing a result you did not like.
> And do not worry: your original file does not change, and everything can be undone.

### Scene 4. Find the dirt

**Screen:** Data screen, age row.

**Speech:**
> I opened a personality questionnaire, with 25 questions and 2,800 people.
> Look at the age column. The lowest is 3 years. Did a 3-year-old answer a personality questionnaire? Unlikely.
> And the missing column shows blank answers in almost every question.

### Scene 5. First: who stays

**Screen:** Prepare the data, Choose the cases, age column, from 18.

**Speech:**
> I click Prepare the data. Each card is a question. I want to use only some of the people.
> My study is about adults. I choose the age column, and write 18 as the lowest value.
> The window already tells me: 2552 of the 2800 cases remain.
> Apply. The 248 that left were not deleted. This button brings them all back.

### Scene 6. Second: blank answers

**Screen:** Fill blank answers, with the 25 questions checked.

**Speech:**
> Now, the blank answers. The 25 questions come already checked.
> The tool does not just guess the mean. It looks at the other answers of the same person and predicts the missing one.
> Apply. It filled 424 answers, out of more than sixty thousand. That is little, and so it is safe. With a lot of blanks, I would not do this without thinking.

### Scene 7. How to spot the reversed question

**Screen:** reliability report for the five agreeableness questions.

**Speech:**
> Third: the reversed question. I ran the reliability of the five questions about kindness to others.
> Alpha came out at 0.425. Terrible. Anyone seeing only this would throw the scale away.
> But look at the first question. It goes against the others: minus 0.30.
> And the report already says what to do.

### Scene 8. Third: reverse

**Screen:** Reverse the scale, with A1, C4 and C5.

**Speech:**
> I go back to the data and choose the first option, reverse the scale.
> I check A1, and two more that I read in the questionnaire and that are also reversed.
> Check the scale: it goes from 1 to 6. What counts is the ruler of the questionnaire, not what people chose.
> Apply. Three new columns were born, with names ending in inv. The old ones are still there.

### Scene 9. Was it worth it?

**Screen:** reliability report with A1_inv.

**Speech:**
> I run it again, now with the reversed question instead of the original.
> Alpha went from 0.425 to 0.697. The same people, the same answers. Only the ruler was flipped.
> Omega, which is the preferred one, reached 0.706. It passed.

### Scene 10. Ranges and means

**Screen:** Change values, age in ranges; then Mean of columns.

**Speech:**
> Another common task: splitting age into ranges, to compare groups.
> I choose age and write the limits, 30 and 50. Three ranges come out.
> You can also combine several questions into a mean. But read the notice: in PLS-SEM you do not need it.
> The construct already combines the questions, with the weight of each one. The mean is for the analyses that use only the data.

### Scene 11. Order matters

**Screen:** card with the order.

**Speech:**
> Notice the order. First, who stays. People outside the study should not help predict the answers of others.
> Then, fill. That way the reversed column is born complete.
> Then, reverse.
> And ranges and means last, with everything clean.

### Scene 12. The preparation diary

**Screen:** Data screen, Preparation done open.

**Speech:**
> And how do you remember all this when writing? Open Preparation done.
> It is all here, in order, with the numbers. Just carry it into your method section.

### Scene 13. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say how many cases left and why.
> Say how many answers were filled, and how.
> And list the reversed questions.

### Scene 14. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A serious mistake: removing people because the result improves without them. The rule comes before looking at the result.
> Another: using the original and the reversed question in the model at the same time. Use only the reversed one.

### Scene 15. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the same example, run the reliability of the five questions that start with E. Which two are reversed?

### Scene 16. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Cases, fill, reverse, in that order.
> Very low alpha? Before giving up, look for the reversed question.
> And tell everything in the method. Preparation done has already written it for you.

## How to write it in the paper

> Of the 2,800 respondents, 248 were under 18 and were excluded, since they did not belong to the study population (n = 2,552). The 424 blank answers in the 25 questions were filled with the value predicted from the other answers of the same case, using the EM algorithm. Questions A1, C4 and C5, worded in reverse, had their 1-to-6 scale reversed.

## Common mistakes

- Excluding cases after seeing the result.
- Reversing the scale with the wrong ends, because nobody chose the lowest value.
- Using the original and the reversed question in the same construct.
- Filling blank answers and not telling it in the method.

## Exercise for the video description

In the same example, run the reliability of the five questions that start with E. Which two are reversed?
