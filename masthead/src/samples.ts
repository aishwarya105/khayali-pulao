// Sample replies covering the kinds of things people actually ask an assistant.
// Each one exercises a different layout.

export interface Sample {
  id: string;
  label: string;
  prompt: string;
  text: string;
}

export const SAMPLES: Sample[] = [
  {
    id: "kyoto",
    label: "Travel itinerary",
    prompt: "Plan me 4 days in Kyoto in autumn, I like food, quiet temples and walking",
    text: `Great choice. Autumn is Kyoto's best season, when the maples turn and the light goes gold by four o'clock. Here's a four-day plan built around food, quiet temples and long walks, with the crowded icons scheduled early so you can have them almost to yourself.

## Day 1: Higashiyama on foot
Start at **Kiyomizu-dera** at 6am, when the gates open and the tour buses are still asleep. Walk downhill through Sannenzaka and Ninenzaka before the shops open, then wind north to **Kodai-ji** and its bamboo grove. Lunch on yuba (tofu skin) at a small shop near Yasaka Shrine. In the evening, cross into Gion and eat at a counter in Pontocho.

## Day 2: The northern temples
Take the bus to **Ohara**, an hour out of the city, where Sanzen-in's moss garden goes red and green in November. It's the quiet Kyoto most visitors never see. Back in town, spend the afternoon at **Daitoku-ji**, a complex of 20+ sub-temples; Koto-in's maple-lined approach is the one to find.

## Day 3: Arashiyama, done right
Be at the bamboo grove by 7:30am. Then skip the main street and walk north to **Gio-ji**, a tiny moss temple, and Adashino Nenbutsu-ji with its 8,000 stone statues. Lunch on shojin ryori, Buddhist temple cuisine, at Shigetsu inside Tenryu-ji.

## Day 4: Markets and the Philosopher's Path
Spend the morning grazing through **Nishiki Market**: tamagoyaki, pickles, sesame mochi. In the afternoon, walk the Philosopher's Path from Ginkaku-ji to Nanzen-ji, about 2 km, and finish at Eikan-do for the evening illumination.

## Practical notes
- **Getting around:** Buses are slow and packed in autumn. A bicycle is often faster.
- **Peak foliage:** usually mid-to-late November. Book rooms 3 months ahead.
- **Budget:** around ¥15,000 a day for food and entry fees, before lodging.

The single best tip: the famous places are only crowded between 10am and 4pm. Go early, go late, and Kyoto gives itself to you.

Let me know if you'd like restaurant reservations or a rainy-day backup plan!`,
  },
  {
    id: "shakshuka",
    label: "Recipe",
    prompt: "How do I make shakshuka?",
    text: `# Weeknight Shakshuka

Eggs gently poached in a spiced tomato and pepper sauce. It's one pan, ready in 30 minutes, and better with too much bread than too little.

**Serves 4 · Prep 10 min · Cook 20 min**

## Ingredients
- 3 tbsp olive oil
- 1 large onion, thinly sliced
- 2 red bell peppers, sliced
- 4 cloves garlic, minced
- 2 tsp ground cumin
- 1 tsp sweet paprika
- ½ tsp chili flakes, or to taste
- 2 × 400g cans whole tomatoes
- 1 tsp sugar
- 6 large eggs
- Salt and black pepper, to taste
- A handful of cilantro and crumbled feta, to finish

## Method
1. **Soften the base.** Heat the oil in a wide skillet over medium heat. Add onion and peppers and cook until very soft and sweet, about 10 minutes.
2. **Bloom the spices.** Stir in garlic, cumin, paprika and chili flakes. Cook for 1 minute until fragrant, but don't let the garlic brown.
3. **Build the sauce.** Add the tomatoes, crushing them with your spoon, plus the sugar and a big pinch of salt. Simmer for 8–10 minutes until it thickens enough to hold a trench.
4. **Make wells.** Use the back of a spoon to make 6 hollows in the sauce. Crack an egg into each one.
5. **Poach.** Cover and cook on low for 5–8 minutes, until the whites are set but the yolks still wobble.
6. **Finish.** Scatter with feta, cilantro and black pepper. Serve straight from the pan.

## Tips
The sauce should be thick before the eggs go in. If it's watery, the whites spread and turn rubbery. Crack each egg into a small cup first so you can slide it in neatly. And taste the sauce before adding eggs; it's your last chance to fix the seasoning.

Hope this helps, enjoy!`,
  },
  {
    id: "react-vs-svelte",
    label: "Comparison",
    prompt: "React vs Svelte for a new side project?",
    text: `Both are excellent, and you won't regret either for a side project. The real question is what you want out of it: momentum or employability.

## The short version
Svelte is more pleasant to write and ships less JavaScript. React has the bigger ecosystem and the job market. For a solo side project where joy keeps you going, I'd lean Svelte.

## How they compare

| | React | Svelte |
|---|---|---|
| Learning curve | Moderate: hooks have sharp edges | Gentle: feels like HTML |
| Bundle size | ~45 KB runtime | Compiles away, ~2 KB |
| Ecosystem | Enormous | Smaller but growing |
| State management | useState + libraries | Built-in runes and stores |
| Jobs | Everywhere | Rare |
| Full-stack framework | Next.js | SvelteKit |

## Where React wins
The ecosystem is the trump card. Whatever you need, whether a date picker, a drag-and-drop library or an auth component, someone has built it for React, documented it, and answered the Stack Overflow question. If the project might turn into a startup or you're polishing your résumé, React is the pragmatic pick.

## Where Svelte wins
Svelte gets out of your way. There's no virtual DOM, no dependency arrays, no memoization ceremony; you write less code and it runs faster. Developers consistently rank it among the most admired frameworks for a reason: it's simply fun.

## Verdict
- **Pick Svelte** if this is about learning, shipping fast and enjoying it.
- **Pick React** if you need a specific library, or want the hours to count professionally.
- Either way, the framework matters far less than finishing the project.`,
  },
  {
    id: "books",
    label: "Recommendations",
    prompt: "Recommend some books like Station Eleven",
    text: `If you loved Station Eleven's mix of quiet beauty and civilizational collapse, here are eight books that hit the same notes:

1. **The Road** by Cormac McCarthy — Bleaker and more spare, but the father–son bond at its center is devastating. A father and son walk south through a burned America, with nothing but each other.
2. **Parable of the Sower** by Octavia E. Butler — Written in 1993 and frighteningly prescient. A teenage girl invents a new faith as California falls apart.
3. **The Dog Stars** by Peter Heller — A pilot, his dog and a 1956 Cessna after a flu pandemic. Lyrical, funny, and surprisingly hopeful.
4. **Sea of Tranquility** by Emily St. John Mandel — Mandel's own follow-up, playing with time across centuries. Shares characters with The Glass Hotel.
5. **Severance** by Ling Ma — A satire of office life and nostalgia, set during a fever that traps people in their routines. Sharp and darkly funny.
6. **The Ministry for the Future** by Kim Stanley Robinson — Less about collapse than about the long, messy work of avoiding it. Dense, but rewarding.
7. **Earth Abides** by George R. Stewart — The 1949 classic that started the genre. A man watches civilization fade across a lifetime.
8. **Light from Uncommon Stars** by Ryka Aoki — Not post-apocalyptic, but it shares Station Eleven's belief that art and music are worth saving.

If you only read one, make it **The Dog Stars**. It's the closest in spirit: grief, tenderness, and small beautiful things surviving the end of the world.`,
  },
  {
    id: "sourdough-faq",
    label: "FAQ / Q&A",
    prompt: "I'm new to sourdough, what questions should I know the answers to?",
    text: `Here are the questions every new sourdough baker ends up asking, with straight answers.

### What is a starter, really?
It's a living culture of wild yeast and lactic acid bacteria that you keep in a jar of flour and water. The yeast makes your bread rise; the bacteria give it that tang. Think of it less like an ingredient and more like a low-maintenance pet.

### How do I know my starter is ready?
It should reliably double in size within 4–8 hours of feeding, with a domed top and lots of bubbles. A spoonful dropped into water should float. That usually takes 7–14 days from scratch.

### Why is my bread dense and flat?
Nine times out of ten it's underproofing. The dough needed more time to ferment. Look for a 50–75% rise during bulk fermentation, a jiggly, airy dough, and bubbles at the edges of the container. Time is a guide; the dough is the boss.

### What does "hydration" mean?
It's the weight of water relative to flour. 500g flour and 375g water is 75% hydration. Higher hydration gives a more open crumb but a stickier dough. Start around 65–70% while you learn.

### Do I need a Dutch oven?
Not strictly, but it's the easiest way to trap steam, which is what gives you a blistered, crackling crust and a tall rise. A tray of boiling water in a hot oven also works.

### How do I store my starter if I bake once a week?
Keep it in the fridge and feed it once a week. Take it out the night before you bake and give it one or two feedings at room temperature to wake it up.

The most important thing: bake often and keep notes. Every loaf teaches you something, even the flat ones.`,
  },
  {
    id: "internet-history",
    label: "History / timeline",
    prompt: "Give me a brief history of the internet",
    text: `The internet wasn't invented in a single moment. It was built in layers, over decades, by people who mostly didn't know where it would lead.

- **1958** — ARPA is founded: the US creates the Advanced Research Projects Agency in response to Sputnik. It will fund the research that becomes the internet.
- **1969** — The first message: on October 29, UCLA sends "LO" to Stanford over ARPANET. The system crashed after two letters; it was supposed to say "LOGIN."
- **1974** — TCP/IP is described: Vint Cerf and Bob Kahn publish the protocol that lets different networks talk to each other. It is still the internet's backbone today.
- **1983** — The internet's birthday: ARPANET switches to TCP/IP on January 1. The Domain Name System follows the next year, giving us names like .com.
- **1991** — The World Wide Web goes public: Tim Berners-Lee at CERN releases the web — pages, links, and browsers layered on top of the internet. It's free for anyone to use.
- **1998** — Google is founded: search becomes the front door to the web, and advertising becomes its business model.
- **2007** — The iPhone launches: the internet moves into pockets. Within a decade, most traffic is mobile.
- **2022** — The chatbot era: conversational AI reaches 100 million users in two months, changing how many people find information.

What's striking is how much of the internet's character, open and decentralized and built on shared standards, comes from choices made in the 1970s by a small group of researchers who just wanted their computers to talk.`,
  },
  {
    id: "git-rebase",
    label: "Code tutorial",
    prompt: "How do I squash my last 3 commits in git?",
    text: `You can squash your last 3 commits with an interactive rebase. Here's how.

## 1. Start an interactive rebase

\`\`\`bash
git rebase -i HEAD~3
\`\`\`

This opens your editor with the last three commits, oldest first:

\`\`\`text
pick a1b2c3d Add login form
pick e4f5g6h Fix typo in login form
pick i7j8k9l Style login button
\`\`\`

## 2. Mark commits to squash

Change \`pick\` to \`squash\` (or just \`s\`) on every line except the first:

\`\`\`text
pick a1b2c3d Add login form
s e4f5g6h Fix typo in login form
s i7j8k9l Style login button
\`\`\`

Save and close. Git will open a second editor so you can write the combined commit message.

## 3. Push the rewritten history

If you'd already pushed these commits, you'll need to force-push, safely:

\`\`\`bash
git push --force-with-lease
\`\`\`

\`--force-with-lease\` refuses to overwrite the remote if someone else pushed in the meantime. **Never squash commits on a shared branch** that others have built on; rewrite only your own history.

## The shortcut

If you just want to collapse everything into one commit without the editor:

\`\`\`bash
git reset --soft HEAD~3
git commit -m "Add login form"
\`\`\`

This moves the branch back three commits while keeping all your changes staged, ready to commit as one.`,
  },
  {
    id: "remote-work",
    label: "Research summary",
    prompt: "Summarize the research on remote work and productivity",
    text: `## The short answer
The research doesn't say remote work is simply better or worse. It says the answer depends on the kind of work, the kind of remote, and what you measure.

## What the studies find
The most cited evidence comes from randomized trials. A landmark study at a Chinese travel company found that call-center employees working from home were **13% more productive**, largely from fewer breaks and sick days, and quit at half the rate. A 2024 follow-up at the same firm found hybrid work, with two days at home, had no effect on performance reviews or promotions, while cutting attrition by a third.

Fully remote work looks different. Studies of data-entry workers and software engineers find that people working entirely from home receive less mentoring and feedback, and that junior staff suffer most. One analysis found engineers seated near teammates got 22% more feedback on their code.

## Why the debate stays heated
Productivity is hard to measure for knowledge work. Surveys consistently show that workers *feel* more productive at home, while managers *believe* they are less productive. Both can be true: remote work cuts commuting, which averages around 70 minutes a day saved, but makes collaboration and learning harder.

## Key takeaways
- Hybrid arrangements show the most consistent benefits: similar output, much better retention.
- Fully remote work suits focused, independent tasks better than mentoring and innovation.
- Junior employees bear the biggest costs of losing in-person time.
- How work is organized matters more than where it happens.`,
  },
  {
    id: "burnout",
    label: "Personal advice",
    prompt: "I feel like I'm falling behind everyone my age and it's making me anxious",
    text: `That feeling is so common, and so heavy. It's worth saying first: feeling behind is not the same as being behind.

## Where the feeling comes from
Most of us compare our insides to other people's outsides. You see a friend's promotion, a wedding, a new house, the highlight reel, while living through every doubt and slow week of your own life. It's not a fair comparison, and your brain knows that, but it still stings.

There's also no single timeline. The idea that certain things should happen by 25 or 30 is mostly a story we absorb, not a rule anyone wrote. People start careers at 40, fall in love at 60, find their thing late and do it beautifully.

## A few things that might help
- **Notice the comparison as it happens.** Just naming it, "I'm comparing again," takes away some of its power.
- **Write down where you actually are.** Not where you think you should be, but what you've learned, survived and built. It's usually more than you credit yourself for.
- **Pick one small thing that matters to you,** not to the imagined audience, and move it forward this week.
- **Limit the feeds that reliably make you feel worse.** You're allowed to mute people you love.

## Be gentle with yourself
Anxiety about the future often means you care about your life, and that's a good thing to have. You're not late. You're on your own road, and it's allowed to look different.

If the anxiety starts affecting your sleep, appetite or ability to get through the day, talking to a therapist can really help. That's not a sign anything is wrong with you; it's just good support.`,
  },
  {
    id: "5k-plan",
    label: "Training plan",
    prompt: "Make me a beginner plan to run a 5k in 6 weeks",
    text: `Here's a six-week run/walk plan that takes you from the couch to a continuous 5K. Three runs a week, with rest days in between.

## Week 1: Find your feet
Alternate 1 minute of running with 2 minutes of walking, 8 times. Keep the running slow enough that you could hold a conversation.

## Week 2: Stretch the intervals
Run 2 minutes, walk 2 minutes, 6 times. If week 1 felt hard, repeat it; there's no prize for rushing.

## Week 3: Run more than you walk
Run 4 minutes, walk 1 minute, 5 times. This is the week it starts to feel like running.

## Week 4: Longer blocks
Run 8 minutes, walk 2 minutes, 3 times. On the third run of the week, try 12 minutes nonstop.

## Week 5: The big step
Run 15 minutes, walk 3, run 10. Finish the week with 25 minutes of continuous running.

## Week 6: Race week
Two easy 20-minute runs early in the week, then rest two days and run your 5K, about 30–40 minutes for most beginners.

## Every session
- **Warm-up:** 5 minutes of brisk walking.
- **Cool-down:** 5 minutes of walking, then gentle stretches for calves, hamstrings and quads.
- **Rest days** are when you get stronger. Don't skip them.

The most common beginner mistake is running too fast. Slow down until it feels almost too easy. Consistency beats intensity every single time.`,
  },
  {
    id: "octopus",
    label: "Explainer",
    prompt: "Why are octopuses considered so intelligent?",
    text: `Octopuses are one of the strangest cases of intelligence on Earth, because their minds evolved almost completely separately from ours.

## A brain spread across the body
An octopus has around 500 million neurons, comparable to a dog. But two-thirds of them aren't in its head; they're in its arms. Each arm can taste, touch and make simple decisions on its own. Researchers describe it as a central brain that sets goals while the arms work out the details.

## What they can do
Octopuses solve puzzles, unscrew jars from the inside, and navigate mazes. In aquariums, they've been documented escaping their tanks at night to raid neighboring ones, then returning before morning. Veined octopuses collect coconut shells and carry them around to assemble as portable shelters, one of the few known cases of tool use in invertebrates.

They also seem to recognize individual humans, squirting water at keepers they dislike while ignoring others.

## Why it's so surprising
Our last common ancestor with the octopus lived over 500 million years ago and was probably a simple worm-like creature. That means intelligence evolved at least twice, along completely different paths. Studying octopuses is the closest we get to meeting an alien mind.

## The catch
For all that brainpower, most octopuses live only 1–2 years and never meet their parents. Everything they know, they learn alone, in a single short life.`,
  },
  {
    id: "poem",
    label: "Poem",
    prompt: "Write a short poem about the last ferry of the night",
    text: `The last ferry leaves at eleven,
half-lit, humming, nearly empty,
a few of us facing the dark water
like we are waiting to be told something.

The city folds itself behind us,
window by window, going out.
Someone's child sleeps across two seats.
Someone's coffee has gone cold.

No one speaks. The engine speaks for us:
a low, patient sentence
it has been saying every night for years,
and none of us has learned the language.

Then the far pier, the rope, the slow bump,
the gangway lowered like a hand,
and we step off into our separate lives,
carrying a little of the river home.`,
  },
  {
    id: "ada",
    label: "Profile",
    prompt: "Who was Ada Lovelace?",
    text: `Ada Lovelace was a 19th-century English mathematician who is often called the first computer programmer, more than a century before computers existed.

## Early life
She was born in 1815, the only legitimate child of the poet Lord Byron, who left the family weeks after her birth. Her mother, determined that Ada not inherit her father's "poetic madness," had her tutored intensively in mathematics and science. It didn't entirely work: Ada called her own approach "poetical science."

## Meeting Babbage
At 17, she met Charles Babbage, the inventor designing mechanical calculating machines. She became fascinated by his Analytical Engine, a general-purpose machine that was never fully built, and the two corresponded for years.

## The famous notes
In 1843, Lovelace translated an Italian article about the Engine and added her own notes, which ran three times longer than the original. Note G contained a step-by-step method for calculating Bernoulli numbers on the machine, widely regarded as the first published algorithm intended for a computer.

More remarkable was her vision. While Babbage saw a number-cruncher, she imagined the Engine could manipulate any symbols, even composing "elaborate and scientific pieces of music." It was a leap toward general-purpose computing that took another hundred years to realize.

## Legacy
She died in 1852, aged just 36. Her contribution was largely forgotten until the 1950s, when her notes were republished. Today, Ada Lovelace Day celebrates women in science each October, and the programming language Ada bears her name.`,
  },
  {
    id: "short",
    label: "Short answer",
    prompt: "Is it worth learning to touch type as an adult?",
    text: `Yes, almost certainly. If you spend even an hour a day at a keyboard, going from hunt-and-peck at 30 words per minute to touch typing at 60+ saves real time every single week. More importantly, it frees your attention: when your fingers know where the keys are, you think about what you're writing, not where the letters live. Expect two or three awkward weeks of practicing 15 minutes a day. After that, you'll wonder how you ever worked any other way.`,
  },
];
