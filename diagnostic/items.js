/* Test content for the 2BAC English Diagnostic Test.
   Purpose: find out what students bring from 1st Bac (Level 2 of the Moroccan "General Guidelines for
   Diagnostic Tests") and how well they can read and write for 2nd Bac.
   Grammar and sentence building target 1st Bac / Common Core structures. Reading and writing use 2nd Bac topics.
   level: 1 = Basic (Common Core), 2 = Core (1st Bac), 3 = Challenge (upper 1st Bac / entry to 2nd Bac)
   For multiple-choice items the first option is the correct one; the app shuffles the options. */

const SCHOOL_NAME = "Tizi Ousli High School";
const TEACHER_NAME = "Mohamed Br.";

const TEXTS = {
  T1: {
    title: "Heritage · Fez",
    body: "The University of al-Qarawiyyin in Fez was founded in 859 by a woman called Fatima al-Fihri. Many people consider it one of the oldest universities in the world. Today, visitors can still admire its beautiful courtyard.",
    note: "Adapted from heritage/tourism information about Fez."
  },
  T2: {
    title: "Health · Teenagers and sleep",
    body: "Doctors say that teenagers need eight to ten hours of sleep every night. However, many of them go to bed late because they use their phones. As a result, they feel tired at school.",
    note: "Adapted from a health-advice article."
  },
  T3: {
    title: "Ecology · Plastic bags",
    body: "Plastic bags can take hundreds of years to break down. In 2016, Morocco banned their production and sale to protect the environment. Since then, many shoppers have started using cloth bags.",
    note: "Adapted from news reports on Morocco's 2016 plastic-bag law."
  },
  T4: {
    title: "Media · Social media",
    body: "Some people claim that social media brings us closer together. Yet studies suggest that heavy users often feel lonelier than others. Scrolling through other people's perfect lives can make us unhappy with our own.",
    note: "Adapted from a magazine-style opinion piece."
  },
  T5: {
    title: "Human rights · Education",
    body: "Education is a basic human right, but around 250 million children worldwide are still out of school, according to UNESCO. Poverty, conflict and discrimination are among the main reasons.",
    note: "Adapted from UNESCO education reports."
  }
};

/* Q(id, skill, level, tag, text-id or null, question, right, [[wrong, why], ...]) */
function Q(id, skill, level, tag, text, q, right, wrongs) {
  return { id, skill, level, tag, text, q, o: [[right, null]].concat(wrongs) };
}
/* VQ(id, level, word, sentence, right, [wrong, ...], definition): vocabulary-range item */
function VQ(id, level, word, sentence, right, wrongs, def) {
  const it = Q(id, "vocab", level, "v-range", null, "What does “" + word + "” mean here?", right, wrongs.map((w) => [w, def]));
  it.ctx = sentence; it.word = word; it.def = def;
  return it;
}
/* B(id, level, tag, correctSentence, otherAcceptedSentences, rule): sentence-building item */
function B(id, level, tag, sentence, alt, rule) {
  return { id, skill: "sentences", type: "build", level, tag, q: "Put the words in the correct order.",
    tokens: sentence.replace(/[.?!]$/, "").split(" "), final: sentence.slice(-1), ok: [sentence].concat(alt), rule };
}
const normSentence = (t) => String(t).toLowerCase().replace(/[.,?!;:]/g, "").replace(/\s+/g, " ").trim();

const ITEMS = [
  /* ---------- READING (2nd Bac topics, short texts) ---------- */
  Q("R1", "reading", 1, "read-detail", "T1", "Who founded the university?",
    "A woman called Fatima al-Fihri",
    [["A king of Morocco", "The text names the founder: Fatima al-Fihri."],
     ["A group of students", "The text says one woman founded it."],
     ["UNESCO", "UNESCO is not mentioned in this text."]]),
  Q("R2", "reading", 1, "read-vocab", "T1", "In the text, “founded” means …",
    "started", [["closed", "Look at the context: a university “founded in 859” was begun, not closed."],
                ["visited", "People visit it today, but “founded” describes its beginning."],
                ["repaired", "Nothing in the text says it was repaired."]]),
  Q("R3", "reading", 1, "read-main", "T2", "What is the text mainly about?",
    "Why many teenagers do not get enough sleep",
    [["How to choose a good phone", "Phones are only one cause. The whole text is about sleep."],
     ["The jobs of doctors", "Doctors only give the information. They are not the topic."],
     ["Schools that start late", "Start times of schools are not mentioned."]]),
  Q("R4", "reading", 2, "read-ref", "T2", "In “because they use their phones”, the word “they” refers to …",
    "teenagers", [["doctors", "Look before “they”: it is teenagers who go to bed late."],
                  ["phones", "Phones are what they use, not who uses them."],
                  ["hours", "“Hours” cannot use a phone."]]),
  Q("R5", "reading", 1, "read-detail", "T3", "When did Morocco ban plastic bags?",
    "In 2016", [["In 1916", "Check the number in the text: 2016."],
                ["In 2006", "Check the number in the text: 2016."],
                ["Hundreds of years ago", "“Hundreds of years” is how long bags take to break down."]]),
  Q("R6", "reading", 2, "read-infer", "T3", "What can we understand from the text?",
    "Plastic bags harm nature, so the government took action.",
    [["Cloth bags are more expensive than plastic bags.", "The text never talks about prices. Do not add new information."],
     ["Shoppers protested against the ban.", "The text says shoppers started using cloth bags, not that they protested."],
     ["Plastic bags break down very quickly.", "The opposite is true: they take hundreds of years."]]),
  Q("R7", "reading", 3, "read-infer", "T4", "The writer suggests that social media …",
    "may harm the well-being of some users",
    [["always improves friendships", "The text says it “brings us closer” is only what some people claim."],
     ["is used only by lonely people", "The text says heavy users become lonelier, not that only lonely people use it."],
     ["has no effect on our feelings", "The last sentence says it can make us unhappy."]]),
  Q("R8", "reading", 3, "read-vocab", "T4", "“Heavy users” means people who use social media …",
    "very often", [["with very heavy phones", "“Heavy” here does not describe weight. It means a lot."],
                   ["only for work", "The text says nothing about work."],
                   ["for the first time", "“Heavy” suggests a lot of use, not a first time."]]),
  Q("R9", "reading", 3, "read-infer", "T4", "The word “Yet” introduces …",
    "a contrast with the previous idea", [["an example", "An example would start with “For example”."],
                                          ["a result", "A result would start with “So” or “As a result”."],
                                          ["a time", "“Yet” here does not talk about time."]]),
  Q("R10", "reading", 2, "read-detail", "T5", "Which of these is NOT given as a reason why children are out of school?",
    "Long holidays", [["Poverty", "Poverty is one of the reasons in the text."],
                      ["Conflict", "Conflict is one of the reasons in the text."],
                      ["Discrimination", "Discrimination is one of the reasons in the text."]]),
  Q("R11", "reading", 3, "read-infer", "T5", "The word “still” suggests that …",
    "the problem has not been solved yet",
    [["the situation is improving quickly", "“Still” shows the problem continues. It does not show quick progress."],
     ["children dislike school", "The reasons given are poverty, conflict and discrimination."],
     ["UNESCO ignores the problem", "UNESCO is the source of the information."]]),

  /* ---------- GRAMMAR (Common Core and 1st Bac) ---------- */
  Q("G1", "language", 1, "g-present", null, "My sister ___ to school by bus every day.",
    "goes", [["go", "With he/she/it add -s or -es in the present simple."],
             ["going", "“Going” needs “is” before it (she is going)."],
             ["is go", "Do not use “is” with a simple verb."]]),
  Q("G2", "language", 1, "g-pcont", null, "Look! The children ___ football in the yard.",
    "are playing", [["play", "“Look!” shows the action is happening now: use the present continuous."],
                    ["plays", "“The children” is plural, and the action is happening now."],
                    ["is playing", "“The children” is plural, so use “are”."]]),
  Q("G3", "language", 1, "g-pronouns", null, "Sara and ___ brother are in the same class.",
    "her", [["she", "Before a noun we need a possessive adjective: her brother."],
            ["hers", "“Hers” stands alone (It is hers). Before a noun use “her”."],
            ["their", "“Their” is for more than one owner. Sara is one person."]]),
  Q("G4", "language", 1, "g-future", null, "Look at those dark clouds. It ___ rain.",
    "is going to", [["goes to", "For the future we use am/is/are + going to."],
                    ["is go to", "After “going to” we need the base verb, and “going” must be complete."],
                    ["going to", "Do not forget “is”: it is going to rain."]]),
  Q("G5", "language", 2, "g-past", null, "Last summer, we ___ Chefchaouen for the first time.",
    "visited", [["visit", "“Last summer” is finished time: use the past simple."],
                ["have visited", "Do not use the present perfect with “last summer”."],
                ["visiting", "A full verb form is needed (visited)."]]),
  Q("G6", "language", 2, "g-past", null, "I ___ my homework yesterday because I was ill.",
    "didn't do", [["don't do", "“Yesterday” needs the past: didn't."],
                  ["didn't did", "After didn't use the base verb: didn't do."],
                  ["not did", "Make the past negative with didn't + base verb."]]),
  Q("G7", "language", 2, "g-comp", null, "Travelling by plane is ___ than going by train.",
    "faster", [["more fast", "Short adjectives take -er: faster."],
               ["fastest", "“Than” needs the comparative, not the superlative."],
               ["fast", "Use the comparative form before “than”."]]),
  Q("G8", "language", 2, "g-comp", null, "Mount Toubkal is ___ mountain in North Africa.",
    "the highest", [["higher", "For the top of a group use the superlative with “the”: the highest."],
                    ["the most high", "Short adjectives take -est: the highest."],
                    ["highest", "Add “the” before a superlative."]]),
  Q("G9", "language", 2, "g-prep", null, "We have English lessons ___ Monday morning.",
    "on", [["in", "Use “on” with days of the week."],
           ["at", "Use “at” with clock times (at nine o'clock)."],
           ["by", "“By” does not show the day here."]]),
  Q("G10", "language", 2, "g-quant", null, "There isn't ___ milk left. Can you buy some?",
    "any", [["some", "In negative sentences we use “any”."],
            ["many", "“Milk” is uncountable: use much or any, not many."],
            ["a few", "“A few” is for countable nouns."]]),
  Q("G11", "language", 2, "g-quant", null, "How ___ students are there in your class?",
    "many", [["much", "“Students” is countable: use many."],
             ["any", "“How any” is not used to ask about quantity."],
             ["little", "“Little” is for uncountable nouns."]]),
  Q("G12", "language", 3, "g-past", null, "When I called him, he ___ TV.",
    "was watching", [["watched", "The action was in progress when I called: use the past continuous."],
                     ["watches", "This is the present tense. The sentence is about the past."],
                     ["has watched", "The present perfect does not fit “when I called”."]]),
  Q("G13", "language", 3, "g-past", null, "When I was a child, I ___ play football in the street until dark.",
    "used to", [["use to", "Use the past form: used to."],
                ["was used to", "“Was used to” means “was accustomed to”."],
                ["am used to", "That means “I am accustomed to”, and it is not in the past."]]),
  Q("G14", "language", 3, "g-quant", null, "I have very ___ free time this month, so I can't join the club.",
    "little", [["few", "“Time” is uncountable: use little, not few."],
               ["many", "“Many” is for countable nouns."],
               ["a few", "“A few” means some. Here the meaning is “not much”."]]),
  Q("G15", "language", 3, "g-comp", null, "This book is as interesting ___ the one I read last month.",
    "as", [["than", "With “as … as” the second word is “as”, not “than”."],
           ["that", "The structure is as + adjective + as."],
           ["like", "The structure is as + adjective + as."]]),

  /* ---------- FUNCTIONS (1st Bac) ---------- */
  Q("F1", "language", 1, "f-func", null, "A: Would you like some tea?   B: ___",
    "Yes, please. Thank you.", [["Yes, I am.", "The offer is “Would you like…?”, so answer with “Yes, please”."],
                                ["It's my pleasure.", "That is a reply to “thank you”."],
                                ["I'm sorry to hear that.", "That expresses sympathy, not acceptance."]]),
  Q("F2", "language", 2, "f-func", null, "You think the same as your friend. What do you say?",
    "I totally agree with you.", [["I'm afraid I disagree.", "That expresses disagreement."],
                                  ["That's not true at all.", "That expresses strong disagreement."],
                                  ["I don't think so.", "That expresses disagreement."]]),
  Q("F3", "language", 2, "f-func", null, "A: Do you like horror films?   B: ___",
    "Not really. I prefer comedies.", [["Yes, I am.", "The question is “Do you like…?”, so answer with “Yes, I do”."],
                                       ["I'm fine, thank you.", "That answers “How are you?”."],
                                       ["It starts at eight.", "That gives a time, not an opinion."]]),
  Q("F4", "language", 2, "f-func", null, "A: Would you like some more cake?   B: ___",
    "No, thank you. I'm full.", [["No, I'm not.", "“Would you like…?” is an offer: refuse with “No, thank you”."],
                                 ["You're welcome.", "That is a reply to thanks."],
                                 ["Yes, I would not.", "This is not a natural answer."]]),

  /* ---------- VOCABULARY RANGE (Gateway themes: heritage, education, media, health, ecology, society, human rights, travel) ---------- */
  VQ("V1", 1, "crowded", "The streets were crowded on Friday.", "full of people", ["empty", "very clean", "quiet"], "“Crowded” means full of people."),
  VQ("V2", 1, "borrow", "Can I borrow your pen, please?", "use it for a short time and give it back", ["buy it", "lose it", "sell it"], "“Borrow” means to use something for a short time and give it back."),
  VQ("V3", 1, "generous", "My grandmother is very generous.", "happy to give a lot to others", ["very old", "very strict", "very funny"], "“Generous” means happy to give a lot to others."),
  VQ("V4", 1, "trip", "We went on a school trip to Marrakech.", "a short journey to a place", ["a long lesson", "a big meal", "an old building"], "A “trip” is a short journey to a place."),
  VQ("V5", 1, "popular", "Football is a very popular sport in Morocco.", "liked by many people", ["very dangerous", "very new", "very expensive"], "“Popular” means liked by many people."),
  VQ("V6", 2, "concentrate", "You need to concentrate during the exam.", "give all your attention", ["talk to your friends", "feel nervous", "copy from others"], "“Concentrate” means to give all your attention to something."),
  VQ("V7", 2, "reduce", "The government wants to reduce pollution.", "make it smaller or less", ["make it bigger", "make it cleaner", "measure it"], "“Reduce” means to make something smaller or less."),
  VQ("V8", 2, "embarrassed", "She felt embarrassed when she forgot her lines.", "ashamed and uncomfortable", ["proud and happy", "very angry", "bored"], "“Embarrassed” means ashamed and uncomfortable in front of other people."),
  VQ("V9", 2, "tradition", "Eating couscous on Friday is a family tradition.", "a custom passed down over many years", ["a new idea", "a kind of shop", "a type of recipe book"], "A “tradition” is a custom passed down over many years."),
  VQ("V10", 2, "beneficial", "Regular exercise is beneficial for your health.", "good and useful", ["bad", "boring", "impossible"], "“Beneficial” means good and useful."),
  VQ("V11", 3, "obstacle", "Poverty is a major obstacle to education.", "something that makes progress difficult", ["a type of school", "a kind of help", "a final result"], "An “obstacle” is something that makes progress difficult."),
  VQ("V12", 3, "addicted", "Many young people are addicted to their phones.", "unable to stop using them", ["proud of them", "afraid of them", "angry about them"], "“Addicted” means unable to stop doing or using something."),
  VQ("V13", 3, "preserve", "Volunteers work to preserve the old city walls.", "protect and keep in good condition", ["destroy", "paint", "sell"], "“Preserve” means to protect something and keep it in good condition."),
  VQ("V14", 3, "fundamental", "Freedom of speech is a fundamental right.", "basic and very important", ["temporary", "complicated", "unknown"], "“Fundamental” means basic and very important."),
  VQ("V15", 3, "highlight", "The report highlights the gap between rich and poor.", "draws attention to", ["hides", "reduces", "forgets"], "To “highlight” something is to draw attention to it."),

  /* ---------- SENTENCE BUILDING (put the words in order; 1st Bac structures) ---------- */
  B("S1", 1, "sb-order", "My brother goes to school by bus.", [],
    "Basic order: Subject + verb + place + how/when. Adverbials such as “by bus” usually come at the end."),
  B("S2", 1, "sb-question", "Where did you go last summer?", [],
    "Questions: question word + did + subject + base verb. Time expressions like “last summer” go at the end."),
  B("S3", 2, "sb-comp", "Chefchaouen is smaller than Casablanca.", [],
    "Comparison: be + adjective-er + than + the second thing."),
  B("S4", 2, "sb-quant", "There isn't any milk in the fridge.", [],
    "Negative with any: There isn't (or aren't) + any + noun, then the place."),
  B("S5", 3, "sb-past", "While I was walking home, it started to rain.", ["It started to rain while I was walking home."],
    "Use the past continuous (was walking) for the longer action and the past simple (started) for the short action."),
  B("S6", 3, "sb-future", "We are going to visit our grandparents in Fez next week.", ["Next week we are going to visit our grandparents in Fez."],
    "Plans: subject + am/is/are + going to + base verb. The time expression goes at the end or at the start.")
];

/* Friendly names and short, actionable tips shown in the feedback */
const FOCUS = {
  "read-detail": { title: "Finding specific details", tip: "Underline the key words of the question (names, dates, numbers). Scan the text for them, then read the whole sentence around them before you choose." },
  "read-main": { title: "Finding the main idea", tip: "The main idea covers the WHOLE text, not just one sentence. Ask: What is every sentence talking about? Reject answers that are too small or too general." },
  "read-infer": { title: "Reading between the lines (inference)", tip: "The answer is not written directly. Use clues such as “still”, “yet”, “however”. Choose the answer the text supports, never one that adds new information." },
  "read-ref": { title: "Pronoun reference", tip: "Look at the noun BEFORE the pronoun (he, they, it, this). Replace the pronoun with your answer and check that the sentence still makes sense." },
  "read-vocab": { title: "Guessing meaning from context", tip: "Read the words around the new word. Decide if it is a noun, a verb or an adjective. Then test your guess in the sentence." },
  "g-present": { title: "Present simple", tip: "Add -s/-es with he/she/it. Use do/does for questions and don't/doesn't for negatives, followed by the base verb." },
  "g-pcont": { title: "Present continuous", tip: "am/is/are + verb-ing for actions happening now (look!, now, at the moment) or temporary actions." },
  "g-pronouns": { title: "Pronouns and possessive adjectives", tip: "Before a noun use my, your, his, her, its, our, their. Use mine, yours, hers … alone, without a noun." },
  "g-future": { title: "Future with going to", tip: "am/is/are + going to + base verb for plans and for predictions based on what you see now." },
  "g-past": { title: "Past tenses", tip: "Finished time (yesterday, last year) → past simple (did/didn't + base verb). Action in progress when something happened → past continuous. Past habits → used to + base verb." },
  "g-comp": { title: "Comparatives and superlatives", tip: "Short adjectives: faster than, the fastest. Long adjectives: more interesting than, the most interesting. Equality: as … as." },
  "g-prep": { title: "Prepositions of time and place", tip: "on + days/dates, in + months/years/seasons, at + clock times. Learn fixed phrases: interested in, good at." },
  "g-quant": { title: "Quantifiers", tip: "Countable: many, a few, few. Uncountable: much, a little, little. Questions and negatives: any. Positive: some, a lot of." },
  "f-func": { title: "Language functions", tip: "Think about the situation: who is speaking and why? Choose the natural expression for offering, accepting, refusing, agreeing or giving your likes and dislikes." },
  "v-range": { title: "Vocabulary range", tip: "Learn 5 new words a week by theme (education, health, media, ecology, society). Write each word in your own sentence and read short texts to meet the words again." },
  "sb-order": { title: "Building sentences: word order", tip: "Basic order: Subject + verb + object + place + time. Say the sentence in your head, then build it word by word." },
  "sb-question": { title: "Building questions", tip: "Question word + did/do/does + subject + base verb: Where did you go? Do not put the verb in the past after “did”." },
  "sb-comp": { title: "Building comparisons", tip: "Subject + be + adjective-er + than + second thing. Check that “than” comes right after the adjective." },
  "sb-quant": { title: "Building sentences with quantifiers", tip: "There isn't any + noun … / There are some + noun … Say the whole sentence quietly before you build it." },
  "sb-past": { title: "Building past sentences", tip: "Put the long action in the past continuous (was walking) and the short action in the past simple (started). Add a comma after “While …”." },
  "sb-future": { title: "Building sentences with going to", tip: "Subject + am/is/are + going to + base verb, then the place and the time." },
  "w-task": { title: "Writing: answering the task", tip: "State your opinion clearly in the first sentence, then give at least two reasons with examples. Write 60–90 words." },
  "w-org": { title: "Writing: organising ideas", tip: "Use linking words: First, Second, Moreover, For example, However, In conclusion. Finish with a concluding sentence." },
  "w-mech": { title: "Writing: capitals and punctuation", tip: "Start every sentence with a capital letter, end it with a full stop, write “I” with a capital, and add apostrophes (don't, can't)." },
  "w-gram": { title: "Writing: grammar accuracy", tip: "Re-read your text: he/she/it + -s, plural nouns (people, children), modal + base verb. Correct one type of mistake at a time." },
  "w-vocab": { title: "Writing: vocabulary range", tip: "Replace repeated words like good/bad/thing with precise words (useful, harmful, distract, improve)." }
};

const FALLBACK_FOCUS = [
  "Read one short English article every day (BBC Learning English, news websites) and write the main idea in one sentence.",
  "Write one paragraph a week on a social topic, then check it with the writing checklist.",
  "Learn five new words with their word families each week (noun, verb, adjective, adverb)."
];

/* CEFR-style bands (used for Reading, Vocabulary, Writing and the overall level) */
const BANDS = [
  { max: 0.75, name: "Below A2", desc: "Basic structures and vocabulary are not yet secure. Needs structured revision of Common Core and 1st Bac content." },
  { max: 1.4, name: "A2", desc: "Understands short, simple texts and uses basic grammar. Needs support to reach the 2nd Bac level." },
  { max: 1.9, name: "A2+", desc: "Handles familiar topics but makes many errors with the structures needed in 2nd Bac. Needs regular practice." },
  { max: 2.4, name: "B1", desc: "Follows the main points of familiar texts and writes simple connected texts. Close to the level expected in 2nd Bac." },
  { max: 99, name: "B1+", desc: "Comfortable with 1st Bac content and ready for 2nd Bac. Ready for exam-style practice and longer writing." }
];

/* Grammar and sentence building test 1st Bac content, so they get a mastery label instead of a CEFR band */
const MASTERY = [
  { max: 0.8, name: "Common Core gaps" },
  { max: 1.6, name: "Developing 1st Bac" },
  { max: 2.4, name: "Secure 1st Bac" },
  { max: 99, name: "Ready for 2nd Bac" }
];

const WRITING_PROMPT = "Some people think that students should be allowed to use their phones in class. What is your opinion? Write a paragraph of 60–90 words. Give your opinion and at least two reasons.";
