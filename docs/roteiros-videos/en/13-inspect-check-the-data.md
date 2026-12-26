# Video 13. Check the data for problems

| Field | Value |
|---|---|
| Key in `videos.json` | `inspect` |
| Estimated length | about 5 minutes |
| Examples used | 25 personality questions (n = 2,800) and the corporate reputation survey (n = 344) |
| Prerequisite | none |
| Author | Marllus Lustosa |

## Goal

Find blank answers, skewed distributions, distant cases and those who marked everything the same, and decide what to do with each without throwing people away for no reason.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Before cooking, look at the ingredients

**Screen:** card with the question.

**Speech:**
> Nobody starts cooking without looking at the ingredients. Data is the same.
> The best method in the world does not fix a spoiled answer.
> There are four things to look for before any calculation, and the tool checks all four at once.

### Scene 2. The four things

**Screen:** card with the four problems, one per row.

**Speech:**
> First: blank answers. The person skipped the question.
> Second: a skewed distribution. Almost everyone marked the same side.
> Third: distant cases. A combination of answers that nobody else gave.
> Fourth: people who marked everything the same, top to bottom, perhaps without reading.

### Scene 3. Open the example

**Screen:** home page, 25 personality questions example.

**Speech:**
> I open the example with 25 personality questions.
> There are 2800 people, with answers from 1 to 6. Data this large always has something odd.
> In the window, I tick the columns I will use in the analysis. Only those, because the rest does not matter now.
> Start.

### Scene 4. Blank answers

**Screen:** first item in "What to do" and the Blank column.

**Speech:**
> I start with the blank answers. 364 people left at least one, which is 13.0%.
> It looks like a lot. But spread over 25 questions, each column has few. The worst one, N4, has 36.
> The limit that calls for attention is 5% per column, and none gets there.

### Scene 5. Blank by chance?

**Screen:** open "Tests of the whole set", row of Little’s test.

**Speech:**
> But the amount is not everything. The reason matters too. Was it distraction, or did the person avoid the question?
> Little’s test checks whether the blanks seem to fall at random. Below 0.05, there is some pattern. That is the case here.
> With thousands of people, small patterns already show up. So the advice is not to panic, but to see who did not answer.

### Scene 6. Skewed distributions

**Screen:** card with three curves: skewed left, balanced, skewed right.

**Speech:**
> Now, the shape of the answers. Skewness tells which side the distribution leans to.
> If almost everyone agrees strongly, it leans and becomes negative. If almost everyone disagrees, positive.
> Kurtosis tells whether there are too many answers at the ends. For both, between minus 2 and 2 is acceptable.

### Scene 7. Read the column table

**Screen:** Each column table: skewness, kurtosis and Shapiro-Wilk.

**Speech:**
> In the table, the most skewed is O4, with −1.218. Still within the limit.
> The last column is the Shapiro-Wilk test, and here everyone gets scared: all below 0.001.
> Relax. Answers from 1 to 6 never form a perfect curve, and with this many people the test always complains. Read skewness and kurtosis first.

### Scene 8. Those who marked everything the same

**Screen:** third item in "What to do".

**Speech:**
> 4 people marked the same answer in all 25 questions, and the tool gives the row of each one.
> Here the signal is strong, because some questions are reversed. Whoever agrees with everything contradicts themselves.
> Go back to the questionnaire and check the response time, if you have it.

### Scene 9. Distant cases

**Screen:** Cases far from the others table.

**Speech:**
> And the distant cases. Each answer may be normal on its own, but the combination is rare.
> Like someone aged 12, widowed and retired. Each word exists. The three together do not.
> The most distant is row 867, with a Mahalanobis distance of 106.28.
> There are 84 cases. And the golden rule: different is not wrong. Only exclude if there is a typing error or if the person is not part of your audience.

### Scene 10. A second example

**Screen:** corporate reputation survey report.

**Speech:**
> Compare it with a smaller survey, the one on company reputation, with ten questions.
> Only 8 cases have a blank, 2.3%.
> And here Little’s test gives 0.751. The blanks really do look like chance.
> 8 people marked everything the same. But there are only ten questions, all worded the same way: it may be someone who really likes the company.
> The same signal, two readings. That is why the tool points, and you decide.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say how many answers were blank and what you did with them.
> Report the range of skewness and kurtosis. One sentence is enough.
> And if anyone was removed, say by which rule, set before seeing the result.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is deleting every distant case, without looking at each one.
> Another is forgetting that 99 was the code for a blank answer. The mean shoots up, and the method seems to be to blame.
> And the worst is checking the data only after running the model, when you already know who gets in the way.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the reputation example, look at the flagged rows in the Data tab. Would you remove any? Write down the reason.

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Blanks, up to 5% per column, and check the reason.
> Skewness and kurtosis, between minus 2 and 2.
> Different is not wrong. Check before excluding.
> And if you remove anyone, say in the paper how many and why.
> Now check your own data before running the next model.

## How to write it in the paper

> Before the analysis, missing data, distribution and outliers were examined. No variable had more than 5% missing answers (Little’s MCAR test: χ² = 35.48; df = 42; p = 0.751). Skewness and kurtosis were between −2 and +2. Eleven cases had a Mahalanobis distance with p < 0.001 and were kept, since there was no sign of error.

## Common mistakes

- Excluding every distant case automatically.
- Treating 99 or −99 as an answer instead of a blank. Set the code when importing.
- Changing methods just because Shapiro-Wilk came out below 0.05.
- Removing people without saying so in the paper.

## Exercise for the video description

In the reputation example, look at the flagged rows in the Data tab. Would you remove any? Write down the reason.
