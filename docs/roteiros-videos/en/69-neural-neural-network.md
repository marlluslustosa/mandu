# Video 69. Predict with a neural network

| Field | Value |
|---|---|
| Key in `videos.json` | `neural` |
| Estimated length | about 4 minutes |
| Examples used | Diabetes (n = 532) and penguin measurements (n = 342) |
| Prerequisite | Videos 23 and 30 |
| Author | Marllus Lustosa |

## Goal

Train a small neural network in the browser itself, compare it with regression in new cases and decide, with the number in hand, whether it is worth it.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Does artificial intelligence always win?

**Screen:** card with the question.

**Speech:**
> Neural networks are the basis of today’s artificial intelligence. So they must predict better than good old regression, right?
> Not always. With the data of an ordinary study, it often ties. Sometimes, it loses.
> The honest way is to make the two compete. That is what we are going to do.

### Scene 2. What the network is

**Screen:** card: inputs, middle layer and output.

**Speech:**
> On the left, what you know about each person: age, weight, an exam.
> In the middle, the neurons. Each one mixes the inputs in its own way, and learns curves and combinations.
> On the right, the prediction. The network trains by adjusting the weights of each wire, until it makes few errors.

### Scene 3. Learning or memorizing

**Screen:** card: two students before the exam.

**Speech:**
> But there is a danger. Think of the student who memorized the answers of the exercise list.
> On the list, they get full marks. In the exam, with new questions, they do badly. The network does the same.
> That is why, here, it is always assessed on cases it did not see in training.

### Scene 4. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when what matters is predicting, not explaining.
> And with many cases. The network has many weights to adjust.
> To test hypotheses, use regression or PLS-SEM.

### Scene 5. Open the example

**Screen:** diabetes example; More options.

**Speech:**
> The example has 532 women. We want to predict who has diabetes from seven simple pieces of information.
> Under More options, the network has 5 neurons in the middle. It is small, on purpose.
> The weight penalty is the brake. It keeps the network from memorizing.
> Start. The training happens right here, on your computer, in a few seconds. The data do not leave it.

### Scene 6. Who won?

**Screen:** Does the network predict better than regression? table.

**Speech:**
> And the score? The network got 75.0% of the cases it had not seen right. Regression, 78.2%.
> Regression won. In the area under the curve, too: 0.853 against 0.816.
> And the message from the tool is direct: stay with regression, which also explains.

### Scene 7. See it memorizing

**Screen:** open How the network was built.

**Speech:**
> Want to see the network memorizing? In the training cases themselves, it gets 82.0% right.
> In new cases, 75.0%. That difference is the memorized part. If someone shows you only the first number, be suspicious.

### Scene 8. Where it is wrong

**Screen:** Where is the network right and where is it wrong? table.

**Speech:**
> And see where it is wrong. Of those without diabetes, it gets 84.8% right.
> Of those with it, only 55.4%. It missed 79 women with the disease.
> In health, this error is costly. The overall hits, on their own, hide it.

### Scene 9. What weighed in the prediction

**Screen:** How much the hits fall without each column chart.

**Speech:**
> The network does not show coefficients. So the tool runs a test: it shuffles one column and sees how much the hits fall.
> Without glucose, they fall 9.3 points. It is by far the most important. Age comes next, with 3.2.
> But that says how much the column helps, not whether it raises or lowers the risk. And, of course, it does not prove cause.

### Scene 10. A tie

**Screen:** penguins report.

**Speech:**
> Second example: recognizing the species of a penguin from four body measurements.
> The network gets 99.1% right. Impressive! But regression gets 98.8%.
> It is a tie. The credit goes to the measurements, which already separate the species well, not to the network.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say how many neurons the network has, the penalty and the seed.
> Give the hits in new cases, not those in training.
> And put those of regression next to it. Without a comparison, 99% means nothing.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: choosing the network because it is modern, without comparing it with anything.
> Another: adding neurons until it gets everything right in training. It only memorized better.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the diabetes example, change the penalty from medium to very strong. Does the network catch up with regression?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The network is for predicting, not for testing hypotheses.
> Only the hits in new cases count.
> And, if it did not beat regression, stay with regression.

## How to write it in the paper

> A neural network with one layer of five neurons (penalty = 0.1) was compared with logistic regression by five-fold cross-validation (n = 532). The network got 75.0% of the cases right (area under the curve = 0.816), and regression, 78.2% (0.853). Since the network did not predict better, the regression results were kept.

## Common mistakes

- Reporting the hits in training as if they were the hits of the prediction.
- Not comparing with a simpler method.
- Reading the importance of the columns as an effect or a cause.
- Looking only at the overall hits, without seeing in which group the network fails.

## Exercise for the video description

In the diabetes example, change the penalty from medium to very strong. Does the network catch up with regression?
