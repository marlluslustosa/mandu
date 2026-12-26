# Video 50. How long until it happens

| Field | Value |
|---|---|
| Key in `videos.json` | `survival` |
| Estimated length | about 4 minutes |
| Examples used | Patients with lung cancer (n = 227) and people released from prison (n = 432) |
| Prerequisite | Video 23 |
| Author | Marllus Lustosa |

## Goal

Understand why those who have not got there yet also count, read the Kaplan-Meier curve, the log-rank test and the Cox hazard ratio.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Those who have not left yet

**Screen:** card with the question.

**Speech:**
> How long does a customer stay? Ana cancelled in month 5, and Beto, in month 9.
> But Caio is still a customer. What do we do with Caio?
> If you leave Caio out, you throw away the most loyal customers. The average comes out too low.

### Scene 2. Count as far as you saw

**Screen:** card: three timelines.

**Speech:**
> For Ana and Beto, we know the day it happened.
> For Caio, we only know that it has not happened so far. That is information, and good information. It is called censored data.
> Survival analysis uses each one as far as they were observed. The name comes from medicine, but it works for any waiting time.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when you have two columns: how long you observed and whether it happened.
> Time until cancelling, until dropping out of a course, until getting a job.

### Scene 4. Open the example

**Screen:** patients example; the fields.

**Speech:**
> The first example is from medicine: patients with lung cancer. It is a hard subject, and also where the method helps the most.
> Here the time, in days of follow-up. And here the event: whether they died.
> Let us compare men and women, and also consider age and how limited they are in daily life.
> Start.

### Scene 5. Median time

**Screen:** How long does it take table.

**Speech:**
> The median time is when half of the group has had the event. Among women, 426 days. Among men, 270.
> The ranges do not even touch. The one for women starts at 348, and the one for men ends at 320.

### Scene 6. The curve

**Screen:** Kaplan-Meier chart.

**Speech:**
> The chart starts at 100% and goes down one step at each event. A higher curve means it takes longer.
> At the end, few people are still under observation, and the curve becomes unstable. Do not read too much into the right end.

### Scene 7. Are the curves different?

**Screen:** log-rank table.

**Speech:**
> The log-rank test compares the whole curves. P-value of 0.002: they are different.

### Scene 8. What speeds it up or slows it down

**Screen:** hazard ratio table.

**Speech:**
> The last table puts everything together. The hazard ratio compares the chance of it happening at each moment. Above 1, it happens sooner.
> For men, 1.738: a risk 74% higher than for women, with the same age and the same limitation.
> Age, 1.011, has a p-value of 0.232. Once limitation is counted, it adds nothing.

### Scene 9. When few get there

**Screen:** release report.

**Speech:**
> Second example: 432 people released from prison. Half of them received financial aid. How long until a new arrest?
> The median time appears as a dash. It is not an error: fewer than half were arrested again, so the median does not exist yet.
> With the aid, 22% went back. Without it, 31%.

### Scene 10. Right on the border

**Screen:** log-rank and aid row.

**Speech:**
> And the p-value is 0.050, right on the border. Do not fight over the third decimal place.
> Look at the size and the range: the hazard ratio is 0.707, from 0.487 to 1.026. It may reduce it a lot, or change nothing.
> Write it like this: a promising and uncertain result.

### Scene 11. What the method assumes

**Screen:** last item in "What to do" and Criterion.

**Speech:**
> Cox regression assumes that the hazard ratio is the same all the time. If the curves cross in the chart, that assumption fails.
> And it assumes that those who left the study left for some other reason. If the sickest disappear, the result misleads.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, give the number of cases and the number of events.
> The median with its range, and the chart of the curves.
> And the hazard ratio, with its range and the other variables in the calculation.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: deleting those who have not had the event yet.
> Another: reading the hazard ratio as a percentage of people. It compares pace, and not counts.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the second example, read the age row. Does being older raise or lower the risk of a new arrest?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Not yet is data too.
> A higher curve means it takes longer.
> And a hazard ratio above 1 means sooner.

## How to write it in the paper

> Time to death was analyzed in 227 patients, with 164 deaths. The median was 426 days for women (95% CI [348, 550]) and 270 for men (95% CI [218, 320]), with different curves in the log-rank test, χ²(1) = 10.01; p = 0.002. In the Cox regression, adjusted for age and limitation, the risk for men was higher (hazard ratio = 1.74; 95% CI [1.25, 2.41]).

## Common mistakes

- Excluding cases without the event.
- Averaging the time as if everyone had finished.
- Not looking at whether the curves cross.
- Treating 0.050 as different from 0.049.

## Exercise for the video description

In the second example, read the age row. Does being older raise or lower the risk of a new arrest?
