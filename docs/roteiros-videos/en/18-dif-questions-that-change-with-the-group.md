# Video 18. Seeing whether the questions work for all groups

| Field | Value |
|---|---|
| Key in `videos.json` | `dif` |
| Estimated length | about 5 minutes |
| Examples used | 12 anger reactions (n = 316) and five neuroticism questions (n = 2,694), by sex |
| Prerequisite | Video 17 |
| Author | Marllus Lustosa |

## Goal

Understand what differential item functioning is, tell a real difference from an unfair question and read the gain in R² together with the p-value.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. The unfair question

**Screen:** card with the question.

**Speech:**
> To measure sadness, someone asks: do you cry easily?
> Picture a man and a woman who are equally sad. He may say no, because he learned that he should not cry.
> The sadness is the same, the answer is not. The question treats them differently, and the final score comes out wrong.

### Scene 2. Real difference or unfair question?

**Screen:** card with two situations.

**Speech:**
> Here is the most delicate point. One group may really be sadder than the other. That is a real difference, and all the answers change together.
> An unfair question is something else: I take people with the same overall score and, even so, they answer that one question differently.
> The technical name is differential item functioning, or DIF.

### Scene 3. Why do it before comparing

**Screen:** card with the order: first the question, then the mean.

**Speech:**
> Why does this matter? Because before comparing heights, the ruler has to be the same.
> If the ruler stretches for one of the groups, the difference in means may come from the ruler alone.
> So run this analysis before comparing means between men and women, countries or languages.

### Scene 4. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it before comparing men and women, countries or ages on a scale.
> And when you translated or adapted the questions from somewhere else.

### Scene 5. Open the example

**Screen:** verbal aggression by sex example; the two fields.

**Speech:**
> In the example, 316 people said what they do when they get angry: curse, scold or shout.
> The questions on a single topic go here. There are 12.
> And here, the groups: sex. It can have more than two groups as well.
> Start.

### Scene 6. The answer in one sentence

**Screen:** "What to do" box.

**Speech:**
> The conclusion comes first: no question changes in an important way between the groups.
> That is good news. I can compare the means more safely. Let us see where it came from.

### Scene 7. Read the table

**Screen:** row "Phone: shouts": gain, p-value, reading and adjusted means.

**Speech:**
> I take the question that changed the most: shouting on the phone.
> The gain in R² tells how much sex adds once I already know the person’s score. Here, 0.026. Very little.
> The corrected p-value is 0.473. It may be just chance. And the tool writes: works the same.
> The adjusted mean compares people with the same score: 0.20 for women and 0.10 for men.

### Scene 8. Why the p-value is corrected

**Screen:** open the fold with the uncorrected values; row "Bus: shouts".

**Speech:**
> In this part, the values are uncorrected. Shouting on the bus shows 0.022. It looks like a problem.
> But there are 12 questions. When you test twelve times, the chance of a false alarm grows a lot.
> That is why the decision uses the corrected value, which for this one is 0.357.

### Scene 9. Always to the same side?

**Screen:** the two columns in the second table.

**Speech:**
> This table separates two kinds of unfairness.
> In the first column, the question always favours the same group. That is the uniform type.
> In the second, it favours one group among the calm and the other among the hot-tempered. That is the non-uniform type, more treacherous, because it vanishes in the average.

### Scene 10. Significant, yet negligible

**Screen:** five neuroticism questions report, by gender.

**Speech:**
> Now a case that fools many people. Five neuroticism questions, 2694 people.
> Four of the five questions have a p-value below 0.05. Someone would rush to delete them all.
> Look at the size. The largest gain is that of the panic question, 0.019. The criterion only calls it moderate from 0.035.
> With many people, even a tiny difference becomes significant. That is why the reading is: negligible change.

### Scene 11. What if a question does change?

**Screen:** Criterion section, second item.

**Speech:**
> And if it comes out moderate or large? First, read the text of the question and look for the reason.
> It may be a word that one group understands differently, or a poor translation.
> Then do the calculation with and without it. If the conclusion does not change, say so in the paper. If it does, take the question out of the comparison.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say which groups you compared and the method, which here is logistic regression.
> Say that you corrected the p-values, because there were several questions.
> And report the largest gain in R², even when no question was a problem.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: comparing the groups’ answers directly, without matching the score. That mixes a real difference with an unfair question.
> Another: deciding by the p-value alone when there are thousands of people.
> And another: deleting the question without reading what it says. Sometimes it shows a cultural difference worth a paragraph.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the neuroticism example, look at question N5. Do men or women have the larger adjusted mean? Is the size a concern?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. An unfair question is one that changes between people with the same score.
> Do this before comparing means.
> Look at the p-value and the size. Below 0.035, it is negligible.
> And if it changed, look for the reason in the text of the question.
> Now test your own scale before comparing men and women.

## How to write it in the paper

> Differential item functioning between men and women was tested with logistic regression, with the Holm correction. None of the 12 items had a significant result (largest gain in R² = 0.026; corrected p = 0.473). The scores were then compared between the sexes.

## Common mistakes

- Thinking that groups with different means prove an unfair question.
- Deciding by the p-value alone in large samples.
- Deleting the question without reading its text.
- Comparing countries without testing the translation.

## Exercise for the video description

In the neuroticism example, look at question N5. Do men or women have the larger adjusted mean? Is the size a concern?
