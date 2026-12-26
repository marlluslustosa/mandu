# Video 10. Find out which questions pull the others

| Field | Value |
|---|---|
| Key in `videos.json` | `network` |
| Estimated length | about 6 minutes |
| Examples used | Eleven depression symptoms, 515 people (Fried et al., 2015) |
| Prerequisite | none |
| Author | Marllus Lustosa |

## Goal

Understand what a psychological network is, build one in the tool, read the drawing, the centrality, the stability and the communities, and know what it does not prove.

## Before recording

Home page open, with no project. The options in the window stay as they come, with the seed shown there: that way the numbers match the script.

## Scenes

### Scene 1. Does one symptom pull another?

**Screen:** card with the question and the chain sleep, tiredness, no drive, sadness.

**Speech:**
> Think of someone who sleeps badly.
> The next day this person wakes up tired, loses drive and starts to feel sad.
> And sadness, once again, takes sleep away. One symptom pulls the next.
> A psychological network draws that map: which questions are linked, how strongly, and which ones sit at the centre.

### Scene 2. Two ways of thinking

**Screen:** two drawings side by side: a concept with arrows to the questions; the questions linked to each other.

**Speech:**
> This differs from what we do in PLS-SEM.
> There, a hidden concept exists, depression, and the questions are signs of it.
> In the network, nothing is hidden. The questions themselves are linked, and together they make up the problem.
> Neither view is wrong. They answer different questions.

### Scene 3. What a direct link is

**Screen:** card: sleep and sadness connected through tiredness; once tiredness is discounted, the line vanishes.

**Speech:**
> Each line in the network is a direct link. What does that mean?
> Imagine that people who sleep badly are also sadder.
> But when I compare people who are equally tired, that relationship disappears. Tiredness was the bridge, and the network does not draw the line.
> The technical name is partial correlation: what is left between two questions after discounting all the others.

### Scene 4. Open the example

**Screen:** home page, psychological networks group, depression symptoms example.

**Speech:**
> Let us build one. On the home page, every analysis has ready examples.
> There are eleven depression symptoms, answered by 515 people. It is a well-known example in network studies.
> With your own data, go through the Calculate menu. It opens this very same window.

### Scene 5. Choose the questions

**Screen:** analysis window: list of questions, More options open.

**Speech:**
> Here I tick the questions that go in.
> From 5 to 30 works well. Avoid two nearly identical questions: they stick to each other and steal strength from the rest.
> Under More options, the first choice is which links to draw.
> The usual ones is the default: links that are too weak are erased, because they are probably noise.
> The resamples will tell us whether the drawing can be trusted. And the seed makes the result come out the same every time I repeat it.
> Start.

### Scene 6. Read the drawing

**Screen:** report, network figure.

**Speech:**
> This is the map. Each circle is a symptom, and each line is a direct link.
> A thick line is a strong link. A solid line means both rise together. A dashed line means one rises and the other falls.
> Lonely and Sad have the strongest link in the network.
> Happy and Lonely, in turn, are joined by a dashed line. It makes sense: people who feel lonelier say they are less happy.
> I can drag the circles to tidy the drawing. Their position does not change the result.

### Scene 7. The numbers behind the links

**Screen:** open "Links, from strongest to weakest".

**Speech:**
> The value of each line is here, in Links, from strongest to weakest.
> Lonely with Sad: 0.402. The range goes from 0.309 to 0.464.
> And it appeared in 100% of the resamples. In other words, it does not depend on luck.
> At the end of the list are the least certain links.
> This one appeared in 49%. I would not write a conclusion based on it.

### Scene 8. Which ones are more central

**Screen:** table "Which questions are more central?".

**Speech:**
> Now, the question in the title: which symptom is more connected to the others?
> Strength adds up the links of each symptom, ignoring the sign. Sad has 1.239, the largest.
> Expected influence makes the same sum, but with the sign. It helps when some questions run the other way, such as Happy, which lands near zero: −0.035.
> And predictability shows how much of the question its neighbours explain. For Sad, 59%.

### Scene 9. Careful with first place

**Screen:** the first three rows in bold and the "What to do" box.

**Speech:**
> But notice: three rows are in bold.
> Across the resamples, Sad cannot be told apart from Depressed mood or Lonely. In another sample, their order could change.
> So do not write that sadness is the most important symptom. Write that it is among the most central.

### Scene 10. Can this order be trusted?

**Screen:** CS coefficient table and case removal chart.

**Speech:**
> And is the whole order firm? The tool runs a simple test: it removes some of the people and rebuilds the network.
> I can remove up to 75% of the cases, and the order of strength still resembles the original.
> For expected influence, 59%. The criterion asks for more than 25% and, preferably, more than 50%. Both pass.
> The chart tells the same story: the more people leave, the more the line drops. Here, it drops slowly.

### Scene 11. The communities

**Screen:** Communities table and then the drawing with its colours.

**Speech:**
> The colours in the drawing are the communities: symptoms more linked to each other than to the rest.
> Here there are 3. The first brings together mood, loneliness and sadness.
> The second, the symptoms of the body: effort, sleep, appetite and drive.
> And the third is about other people: unfriendly people and feeling disliked.
> Stability tells whether these groups repeat. All of them are above 70%, which is the reference.

### Scene 12. What the network does not prove

**Screen:** last items of the "What to do" box.

**Speech:**
> I go back to the top of the report, because the last warning is the most important one.
> A link is not a cause. The lines have no arrows: I do not know whether loneliness brings sadness or the reverse. People answered only once.
> And this network came out dense, with 45 of 55 possible links. The weakest ones may be false.
> If you only want the safe ones, click Change the choices and switch to Only the safest ones.

### Scene 13. Summary

**Screen:** card with the main points.

**Speech:**
> To remember. Each line is a direct link, with the other questions already discounted.
> Strength shows the most linked symptoms, and bold shows the ties.
> Before concluding, look at stability. Ideally it is above 50%.
> And the network suggests where to investigate, but it does not prove cause.
> Now repeat it with the other example, the one with 25 personality questions, and see whether the communities match the five traits.

## How to write it in the paper

> A regularized partial correlation network (EBICglasso) was estimated with 11 symptoms and 515 participants. The network had 45 of 55 possible links; the strongest was between lonely and sad (weight = 0.402; 95% of the resamples between 0.309 and 0.464). Sad had the greatest strength (1.239), without being told apart from depressed mood and lonely. The order of strength was stable (CS = 0.75), as was that of expected influence (CS = 0.59).

## Common mistakes

- Saying that the most central symptom causes the others.
- Highlighting first place without checking whether it ties with second.
- Publishing centrality without the CS coefficient.
- Putting two nearly identical questions in the network.
- Reading meaning into the position of the circle: only the lines count.

## Exercise for the video description

Open the example with 25 personality questions. How many communities show up? Which one joins two traits?
