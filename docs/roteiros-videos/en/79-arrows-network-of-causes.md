# Video 79. Let the data suggest the arrows

| Field | Value |
|---|---|
| Key in `videos.json` | `arrows` |
| Estimated length | about 4 minutes |
| Examples used | Titanic passengers (n = 1,046) and exams in five subjects (n = 88) |
| Prerequisite | Video 22 |
| Author | Marllus Lustosa |

## Goal

Look in the data for a scheme of arrows between the variables, see which links are firm and use the drawing as a hypothesis, not as proof.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. What if you do not have a model yet?

**Screen:** card with the question.

**Speech:**
> In the first videos, you drew the arrows, and the tool did the calculation.
> But what if you do not know which drawing to make yet? Take the Titanic: sex, age, class and survival.
> What leads to what? The Bayesian network tries to find out on its own.

### Scene 2. A direct link or one through another

**Screen:** card: rain, wet floor and fall.

**Speech:**
> The idea is simple. When it rains, the floor gets wet, and there are more falls.
> Rain and falls go together. But if you already know the floor is wet, knowing about the rain no longer helps.
> The network looks for that: what is linked directly, and what is linked only through something else.

### Scene 3. When to use it

**Screen:** card with when to use it.

**Speech:**
> Use it to raise hypotheses, before drawing your model.
> It works better with scale scores than with single questions.
> If you already have a theory, draw the model and test it.

### Scene 4. Open the example

**Screen:** Titanic example; what comes before and what comes after.

**Speech:**
> I open the Titanic example. Here you can help with what you already know.
> Sex comes before everything. Nothing on the ship changes someone’s sex.
> And surviving comes after everything. With that, the search wastes no time with absurd arrows. Start.

### Scene 5. The network

**Screen:** the drawing of the network.

**Speech:**
> This is the drawing the tool found. Arrows go from sex and class to survival.
> Age is linked only to class. Older people traveled more in first class.
> Careful: this does not mean that age did not matter. The tool grouped the ages into three bands, and small children were mixed with young people.

### Scene 6. Are the arrows firm?

**Screen:** Which links appeared? table.

**Speech:**
> Can we trust it? The tool repeats the search 200 times, each time with other cases, and counts how many times the arrow comes back.
> From class to survival, it came back in 100%. It is firm.
> From sex to class, in 88%. Still firm. Below 50%, do not interpret it.

### Scene 7. Open an arrow

**Screen:** Survived, by Class and Sex table.

**Speech:**
> You can open each circle and see the percentages. I open survival.
> Woman in 1st class: 96% survived.
> Man in 3rd class: 17%.
> That is why the network needs both arrows. One alone would not tell this story.

### Scene 8. When the direction stays open

**Screen:** five subjects report.

**Speech:**
> Second example: the scores of 88 students in five subjects. This time, I gave no hint.
> Algebra is in the center, linked to the other four.
> But look at the link between algebra and analysis. It is firm, but it appears in one direction 52% of the time. It is heads or tails.
> The data show that there is a link, but do not say which comes first. That, only you and the theory can say.

### Scene 9. An arrow is not proof

**Screen:** last item in What to do.

**Speech:**
> And the most important warning. The name is network of causes, but it does not prove cause.
> Something that is not in the spreadsheet may link two variables. Take the drawing to your next study, as a hypothesis.

### Scene 10. How to report it

**Screen:** card with what the text must include.

**Speech:**
> In the paper, say that the search was exploratory, and which score guided the choice, the BIC.
> Tell what you imposed, such as what comes before and what comes after.
> And the strength of each link.

### Scene 11. Common mistakes

**Screen:** card with the most frequent mistakes.

**Speech:**
> The most serious mistake is writing that the network proved the cause.
> Another is finding the model here and testing it on the same data. It will always pass.

### Scene 12. Now it is your turn

**Screen:** card with the exercise.

**Speech:**
> Now it is your turn. Pause the video and try it, with the same example.
> In the exams example, say that mechanics comes before all the others. How many arrows gain a direction?

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. The network suggests, and you decide.
> A firm link is one that comes back in almost all repetitions.
> And the direction of the arrow may stay open.

## How to write it in the paper

> In an exploratory way, we searched for the structure of a Bayesian network by hill climbing with the BIC score (n = 1,046), with sex before the other variables and survival after them. In 200 resamples, the arrows from class and sex to survival appeared 100% of the time. The network serves to generate hypotheses, and not to prove causes.

## Common mistakes

- Writing that the network proved that one thing causes the other.
- Interpreting the direction of a link that stayed open.
- Testing the model on the same data that suggested the drawing.
- Not telling what was imposed before the search.

## Exercise for the video description

In the exams example, say that mechanics comes before all the others. How many arrows gain a direction?
