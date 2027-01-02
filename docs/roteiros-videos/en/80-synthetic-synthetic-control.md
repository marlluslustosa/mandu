# Video 80. The change was in a single place

| Field | Value |
|---|---|
| Key in `videos.json` | `synthetic` |
| Estimated length | about 5 minutes |
| Examples used | Cigarette sales in California after the 1989 campaign and the economy of the Basque Country after 1970 |
| Prerequisite | Video 59 |
| Author | Marllus Lustosa |

## Goal

Measure the effect of something that happened in a single place, comparing it with a mixture of other places.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. One change, one place

**Screen:** card with the question.

**Speech:**
> A state passes a law. A city goes through a crisis. A company changes a rule.
> The change was in a single place.
> To know if it made a difference, who do we compare it with? No other place is just like it.

### Scene 2. A twin made of others

**Screen:** card: two lines that move together and then part.

**Speech:**
> The way out is to build a twin. We mix a little of each of the other places, until the mixture moves just like the real place before the change.
> After the change, the twin shows what would have happened without it. The distance between the two is the effect.
> This is called synthetic control.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when the change happened in a single place.
> You need several years before the change, and other places measured in the same years.
> If the change reached many places, see videos 59 and 75.

### Scene 4. Open the example

**Screen:** California cigarette example; outcome, place and year.

**Speech:**
> In 1989, California raised the cigarette tax and ran a large campaign against smoking. Did it work?
> The outcome is the number of packs sold per person.
> Then, the column with the name of the place, and the column with the year.

### Scene 5. Where and when

**Screen:** choice of the place and of the first year with the change; places that do not serve.

**Speech:**
> Now I say where the change was, and the first year with it: 1989.
> In More options, you can take out the places that do not serve as a comparison. For example, a state that ran a similar campaign.
> These data already come without them. Start.

### Scene 6. The two lines

**Screen:** chart of what happened and what was expected.

**Speech:**
> Start with the chart. The solid line is the real California. The dashed one is the mixture.
> Up to the vertical line, the two move side by side. The twin came out well.
> After that, California falls much faster. This gap that opens up is the effect.

### Scene 7. How much it changed

**Screen:** Did the change make a difference? table.

**Speech:**
> On average, the difference is -19.514. That is almost twenty packs fewer per person, per year.
> That is 24.4% below what was expected.
> And the error before the change is small: 1.656. If it were large, we could not trust the rest.

### Scene 8. What the twin is made of

**Screen:** What places is the mixture made of? table.

**Speech:**
> Who went into the mixture? Utah, with 39.4%. Montana, with 23.2%. Nevada, with 20.5%.
> Nothing is hidden. You can discuss whether these places make sense, and this is a great advantage of the method.

### Scene 9. Could it be chance?

**Screen:** chart with the other places in gray; position and p-value.

**Speech:**
> With a single place, how do we know if it is chance? We pretend that the campaign was in each of the other 38 states, and repeat the calculation.
> Each gray line is one of these states. California is among those that move furthest from zero.
> Taking into account the error before, it ranks number 3, among 39.
> The p-value is 0.077. It is unusual, but it just misses the cutoff. Treat it as a hint, not as proof.

### Scene 10. Does the result hold?

**Screen:** tables without each place and with the date moved earlier.

**Speech:**
> Two more checks. The first takes out one state at a time. Without Montana, the effect is -17.968. Without Connecticut, -20.514. It hardly changes.
> The second pretends that the campaign came earlier, in 1982. The difference until the true date is only -3.352. Good: nothing had changed yet.

### Scene 11. When it may be chance

**Screen:** Basque Country report.

**Speech:**
> Second example: how much did terrorism cost the economy of the Basque Country, in Spain?
> Income per person was 10.2% below what was expected. It seems a lot.
> But the p-value is 0.353. Another 5 regions show something as large, without having gone through it.
> And the report warns: with only 17 places, the p-value would never fall below 0.05.

### Scene 12. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say where and when the change was, and how many places there were to compare.
> Give the weights of the mixture and the error before the change.
> Then, the mean difference and the p-value. And show the two charts.

### Scene 13. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most common mistake is reading the effect when the two lines were already apart before.
> Another is mixing places that went through the same change, or that felt its effect.

### Scene 14. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the cigarette example, take Utah out of the comparison. Does the effect change much?

### Scene 15. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The twin is a mixture of other places.
> Before the change, the lines must move together.
> And the effect must stand out from what appears in the other places.

## How to write it in the paper

> We estimated the effect of the 1989 campaign in California with the synthetic control method, with 38 states for comparison. The synthetic control was composed of Utah (39.4%), Montana (23.2%), Nevada (20.5%), Connecticut (10.9%), New Hampshire (4.5%) and Colorado (1.5%), with a root mean squared prediction error of 1.656 before the change. From 1989 to 2000, sales were on average 19.5 packs per person below what was expected (24.4%). In the permutation across states, California ranked 3rd among 39 (p = 0.077).

## Common mistakes

- Interpreting the effect when the mixture does not follow the real place before the change.
- Keeping in the comparison places that went through the same change or felt its effect.
- Using few places and expecting a small p-value: with fewer than 20 in total, it never falls below 0.05.
- Showing only the number of the effect, without the charts.

## Exercise for the video description

In the cigarette example, take Utah out of the comparison. Does the effect change much?
