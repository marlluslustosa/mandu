# Video 70. See whether another model would explain better

| Field | Value |
|---|---|
| Key in `videos.json` | `plausibility` |
| Estimated length | about 5 minutes |
| Examples used | Chain of effects (100 simulated cases) and thirteen intelligence tests (n = 145) |
| Prerequisite | Video 43 |
| Author | Marllus Lustosa |

## Goal

Make the model compete with its neighbors, with one link more or less, read the probability of each one and know what to do when a neighbor wins.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. The suspect and the brother

**Screen:** card with the question.

**Speech:**
> A detective finds a suspect. All the clues match. Case closed?
> Hold on. What if the same clues also match the brother?
> It is the same with models. Yours fits well, and you celebrate. But nobody asked whether another one, almost the same, fits better.

### Scene 2. The neighbors of the model

**Screen:** card: the model, a neighbor without one arrow and another with one more.

**Speech:**
> The tool takes your drawing and creates the neighbors. One without this arrow.
> Another with one more arrow. And so on, always one change at a time.
> Then it calculates all of them with the same data and splits 100% of probability among them.
> The one that fits well with few arrows gets more. A spare arrow costs points.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it after the fit of your model is good. It is the next question.
> And when theory leaves some arrow in doubt, or what a question measures.
> Note: the calculation uses the covariance model, the one in video 43, not PLS.

### Scene 4. Open the example

**Screen:** chain of effects example; desired probability.

**Speech:**
> This example repeats the guide of the package that calculates this in R. A cause acts on the outcome through two steps in between, and also directly.
> I will compare the whole drawing, with the arrows.
> And I say the probability that would satisfy me: 80%.
> Start.

### Scene 5. First place, by a hair

**Screen:** The most plausible models table.

**Speech:**
> There were 7 models in the race. Mine came first, with 32.3%.
> But look at the second, without the direct arrow: 32.0%. It is a tie.
> In other words, these data cannot tell whether the direct effect exists. If I showed only my model, nobody would know that.

### Scene 6. Where the probability comes from

**Screen:** BIC column and Criterion section.

**Speech:**
> The probability comes from BIC, a score that rewards fit and charges per arrow. My model is the zero, and here is how far above each neighbor is.
> The last one, without the arrow from the second step to the outcome, is 9.0 above. That arrow is needed: it only has 0.4%.
> To read the difference: up to 2, the evidence is weak. From 6 to 10, strong. Above 10, very strong.

### Scene 7. How much confidence would I need?

**Screen:** How much to trust your model table.

**Speech:**
> This calculation assumes that, before the data, all the models had the same chance. But you have a theory.
> So the tool asks the question the other way around. To reach 80%, I would already need 58.3% confidence in the model, before the data.
> Do earlier studies justify that? If so, argue for it. If not, say that there is still doubt.

### Scene 8. Good fit, fifth place

**Screen:** thirteen intelligence tests report.

**Speech:**
> Second example, from the article that presented the method: 145 pupils, thirteen tests and three abilities. Now I compare only what each test measures.
> The CFI of the model is 0.936. Many people would accept it and move on.
> Only it came 5th out of 30, with less than 0.1% of probability.
> The first one has 65.5%. In it, the spatial ability also measures the straight and curved letters test.

### Scene 9. So do I change the model?

**Screen:** third item in What to do and Criterion section.

**Speech:**
> So do I swap my model for the winner? Hold on. First, theory. Telling straight letters from curved ones takes looking at the shape. It makes sense that it is spatial.
> Even so, this idea was born from these data. It becomes a new hypothesis, to test in another sample.
> Changing the drawing only because the list says so fits the model to this sample, not to the world.

### Scene 10. What it does not prove

**Screen:** Criterion section, first item.

**Speech:**
> A high probability does not mean a true model. It only compares the models on the list.
> If the world works in a very different way, no neighbor will show it. The neighbors live on the same street.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say how many models were compared and where yours ranked.
> Give the probability of yours and that of the main competitor.
> And explain, by theory, why you kept it or why you changed it.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: stopping at a good fit, as if it proved the model.
> Another, a serious one: swapping for the winner and writing as if it had been the hypothesis from the start.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the chain example, change the desired probability to 60. How much prior confidence does it ask for now?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. A good fit is not enough: compare with the neighbors.
> A tie is also information. Tell it in the text.
> And what decides whether the model changes is theory, not the list.

## How to write it in the paper

> The proposed model was compared with its neighbors, with one parameter more or less, by the BIC-based posterior probability (Pesigan et al., 2026). Among seven models, it was the most plausible (32.3%), practically tied with the model without the direct effect (32.0%; BIC difference of 0.0). The data cannot separate the two.

## Common mistakes

- Treating a good fit as proof that the model is the right one.
- Swapping the model for the winner without support from theory.
- Presenting as an original hypothesis a link suggested by the data.
- Reading the probability as the chance that the model is true.

## Exercise for the video description

In the chain example, change the desired probability to 60. How much prior confidence does it ask for now?
