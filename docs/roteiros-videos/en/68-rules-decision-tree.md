# Video 68. Build a decision tree

| Field | Value |
|---|---|
| Key in `videos.json` | `rules` |
| Estimated length | about 5 minutes |
| Examples used | Titanic passengers (n = 1,309) and spine surgery in children (n = 81) |
| Prerequisite | Video 21 |
| Author | Marllus Lustosa |

## Goal

Turn the data into yes or no questions that lead to a prediction, read the rules and check whether they are right in new cases.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Who survived the Titanic?

**Screen:** card with the question.

**Speech:**
> Let us play a game. I think of a Titanic passenger, and you have to guess whether they survived.
> You can only ask yes or no questions. A man? A child? Which class?
> Which question would you ask first? The one that helps most, of course.

### Scene 2. The tree plays this game

**Screen:** card: a small tree, with root, question and ends.

**Speech:**
> The decision tree does exactly that. It starts with everyone together and looks for the question that separates most.
> On each side, it looks for the next one. And so on, until it reaches the ends, which give the prediction.
> The nice thing is that anyone can understand it. Just follow the branches.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it when you want rules that are easy to explain, to a doctor, a manager or a teacher.
> And when you suspect that one thing depends on another. The tree finds these combinations on its own.
> To test hypotheses, with a p-value, the way is regression.

### Scene 4. Open the example

**Screen:** Titanic example; outcome and what may help.

**Speech:**
> I open the Titanic example. The outcome I want to predict is whether the person survived.
> What may help: sex, age and class. Only include what was known before the outcome.
> Start.

### Scene 5. Read the tree

**Screen:** The tree of Survived.

**Speech:**
> Here it is. At the top, all 1046 passengers with complete data. Most did not survive: 59%.
> The first question is whether it was a man. It is the one that separates most.
> If yes, go down the left. If not, the right. The color shows the prediction, and the percentage, how many really had that outcome.

### Scene 6. The rules, in words

**Screen:** The rules, in words table.

**Speech:**
> If you do not like drawings, you can read the rules in words. Woman in 1st or 2nd class: 93% survived.
> Male over 9 years old: 82% died.
> And the boys? In the first two classes, all 14 were saved. In the 3rd, most were not.
> Women and children first, yes. But class also mattered.

### Scene 7. Not every end is firm

**Screen:** last rule: women in third class.

**Speech:**
> Careful with this one. Woman in 3rd class: the tree predicts that she did not survive.
> But only 54% had that outcome. It is almost heads or tails.
> And an end with 7 cases is very few people. Always look at the percentage and the number of cases together.

### Scene 8. Is it right in new cases?

**Screen:** second item in What to do and Does it get cases it has not seen right? table.

**Speech:**
> A large tree memorizes the data. So the tool hides part of the cases, builds the tree without them and sees whether it is right.
> It gets 79% right. Someone always betting that the person died would get 59%. There is a real gain.
> But not evenly. Among those who died, it gets 92.7% right. Among those who survived, only 59.3%.

### Scene 9. When it hardly helps

**Screen:** spine surgery report.

**Speech:**
> Second example: 81 children who had spine surgery. Which ones still have the curvature?
> The tree ended up with a single question: which was the first vertebra operated on.
> And it gets 81% right, against 79% for betting on the most common answer. Almost no gain.
> With so few cases, the tree changes if a few of them change. Treat the rules as clues, not as a protocol.

### Scene 10. A rule is not a cause

**Screen:** Criterion section.

**Speech:**
> A rule shows who tends to have each outcome. It does not say what caused it.
> And one more thing, for those coming from SPSS. It usually uses another method, CHAID, which splits by chi-square tests. The tree may come out different, and neither of the two is wrong.

### Scene 11. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say the method, CART, and how you chose the size of the tree.
> Show the figure, with the number of cases in each end.
> And the hits in new cases, next to the hits of betting on the most common answer.

### Scene 12. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> A common mistake: reporting the hits in the same data that built the tree. They always look better than they are.
> Another: using for prediction something only known afterwards, such as the lifeboat number.

### Scene 13. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the Titanic example, remove sex from the list. Which question comes first now?

### Scene 14. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The tree asks yes or no questions, from the most useful to the least.
> Read the percentage and the number of cases together.
> And what counts is the hits in new cases.

## How to write it in the paper

> A classification tree (CART, n = 1,046) with five splits predicted survival from sex, age and class. In ten-fold cross-validation, it got 79.1% of the cases right, against 59.2% for the most common answer. The first split was sex; among women in first and second class, 93% survived.

## Common mistakes

- Reporting the hits in the same cases that built the tree.
- Trusting ends with few cases.
- Reading the rules as causes.
- Not comparing with always betting on the most common answer.

## Exercise for the video description

In the Titanic example, remove sex from the list. Which question comes first now?
