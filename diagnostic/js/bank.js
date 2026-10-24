/* ==========================================================================
   CONTENT PACK · 2BAC English Diagnostic
   Everything a teacher may want to change lives in this file: texts, items, audio, focus tips.

   Levels (author-assigned CEFR targets, NOT calibrated on student data):
     1 = A2   2 = A2+   3 = B1   4 = B1+
   Grammar items test Common Core / 1st Bac content. Items marked bridge:true look ahead to 2nd Bac.

   CONTENT STATUS
     - Reading passages and listening scripts below are ORIGINAL texts written for this test.
       Replace them with authentic pre-2020 material (national exams, VOA Learning English, etc.).
     - Listening plays real recordings only. Put files in /audio (see audio/README.txt).
   ========================================================================== */

const CONFIG = {
  school: "Tizi Ousli High School",
  teacher: "Mohamed Br.",
  title: "English Diagnostic",
  stream: "2nd Year Baccalaureate",
  year: "2026/27",
  /* Teacher password (stored as a salted SHA-256 hash). Default password: Tizi@2026  → change it in Teacher > Backup > Password. */
  teacherHash: "138af1fe2be2bdd78fc37fca33e39f924e09c6cd28c38f02f65734f72db4b4cc",
  paragraphWords: [60, 90]
};

/* ---------- reading passages ---------- */
const TEXTS = {
  T0: { title: "Hamza's Saturday", authentic: false, source: "Original text written for this test",
    body: "Hamza lives in a small village near Azrou. Every Saturday he takes the bus to the city with his father. They sell honey and olives at the market, and Hamza uses the money to buy books." },
  TF1: { title: "A morning at the souk", authentic: false, source: "Original text written for this test",
    body: "Every Sunday my mother and I go to the souk in our town. It is big and noisy, and it is always full of people. We buy vegetables, fruit and fish. My mother talks to the sellers and asks for a good price. After shopping, we drink mint tea in a small café." },
  TF2: { title: "Karim's football club", authentic: false, source: "Original text written for this test",
    body: "Karim joined the school football club in September. At first he was shy, but he soon made new friends. The team practises on Tuesdays and Thursdays, and they play a match every second Saturday. Last month Karim scored his first goal, and his coach said he was the best new player." },
  TC: { title: "A garden at school", authentic: false, source: "Original text written for this test (school name is fictional)",
    body: "At Lycée Al Wifaq, students have turned an empty corner of the yard into a vegetable garden. Every Tuesday afternoon, members of the Green Club plant tomatoes, carrots and herbs, and they water them with rainwater collected from the roof. Last spring, the garden produced more than 80 kilos of vegetables, which the school canteen used in its lunches. “At first, many students thought the idea was silly,” says Salma, the club’s president. “Now they ask us when they can join.” The headteacher hopes other schools in the region will copy the project, because it teaches students about nature and reduces the cost of food." },
  TX: { title: "Phones in the classroom", authentic: false, source: "Original text written for this test",
    body: "Many teachers complain that students can no longer concentrate. Phones, they say, are to blame: a single notification can pull attention away from a lesson, and it may take several minutes to return to the task. However, banning phones completely is not always the answer. A study in several European schools found that results improved only slightly after a ban, mainly among weaker students. Other researchers argue that the real problem is not the device but the habit: students who learn to switch off notifications, or to use their phones for research and translation, can benefit from them. Some schools have therefore chosen a middle path. Phones stay in bags during explanations, but they may be used for specific tasks when the teacher agrees. Whether this approach works depends largely on trust. When students feel that rules are fair, they are more likely to follow them, even when nobody is watching." }
};

/* ---------- item constructors ---------- */
const TF3 = ["True", "False", "Not in the text"];
const mc = (id, skill, tag, level, q, o, ex, extra) => Object.assign({ id, type: "mc", skill, tag, level, q, o, ex }, extra || {});
const tf = (id, skill, tag, level, q, answer, ex, extra) => {   // answer: "True" | "False" | "Not in the text"
  const rest = TF3.filter((x) => x !== answer);
  return mc(id, skill, tag, level, q, [answer].concat(rest), ex, extra);
};
const cloze = (id, skill, tag, level, q, ok, ex, extra) => Object.assign({ id, type: "cloze", skill, tag, level, q, ok, ex }, extra || {});
const bank = (id, skill, tag, level, sentence, alt, ex) => ({
  id, type: "wordbank", skill, tag, level, q: "Put the words in order.", tokens: sentence.replace(/[.?!]$/, "").split(" "),
  final: sentence.slice(-1), ok: [sentence].concat(alt || []), ex });
const tap = (id, skill, tag, level, q, tokens, targets, ex) => ({ id, type: "tap", skill, tag, level, q, tokens, targets, ex });
const order = (id, skill, tag, level, q, lines, ex) => ({ id, type: "order", skill, tag, level, q, lines, ex });
const pairs = (id, skill, tag, level, q, p, ex) => ({ id, type: "pairs", skill, tag, level, q, pairs: p, ex });
const typed = (id, skill, tag, level, q, cues, ex, extra) => Object.assign({ id, type: "typed", skill, tag, level, q, cues, ex }, extra || {});
const yesno = (id, level, words) => ({ id, type: "yesno", skill: "vocab", tag: "v-word", level, q: "Tap the words you know. Be honest: some words are not real English.", words, ex: "Learning words in families and in sentences helps you remember them." });

/* ---------- THE ITEM BANK ---------- */
const ITEMS = [
  /* ===== STAGE 1 · routing core (everyone) ===== */
  yesno("YN1", 1, [
    { w: "holiday", level: 1 }, { w: "neighbour", level: 1 }, { w: "flonder", fake: true }, { w: "improve", level: 2 },
    { w: "pollution", level: 2 }, { w: "mestrial", fake: true }, { w: "campaign", level: 3 }]),
  yesno("YN2", 2, [
    { w: "volunteer", level: 2 }, { w: "prestiment", fake: true }, { w: "reliable", level: 3 }, { w: "encourage", level: 3 },
    { w: "obtrisk", fake: true }, { w: "tolerance", level: 4 }, { w: "sustainable", level: 4 }]),

  mc("S1-U1", "language", "u-present", 1, "My sister ___ to school by bus every day.", ["goes", "go", "is going"],
    "With he/she/it we add -s or -es in the present simple: she goes."),
  mc("S1-U2", "language", "u-pcont", 1, "Look! The children ___ football in the yard.", ["are playing", "play", "is playing"],
    "“Look!” shows the action is happening now: use the present continuous. “The children” is plural, so we use are."),
  mc("S1-U3", "language", "u-past", 2, "I ___ my homework yesterday because I was ill.", ["didn't do", "don't do", "didn't did"],
    "Yesterday = past. The past negative is didn't + base verb."),
  mc("S1-U4", "language", "u-past", 3, "When I called him, he ___ TV.", ["was watching", "watched", "has watched"],
    "The action was in progress when another action happened: use the past continuous."),
  mc("S1-U5", "language", "u-quant", 3, "I have very ___ free time this month, so I can't join the club.", ["little", "few", "many"],
    "“Time” is uncountable, so we use little (not many) or few (countable)."),

  mc("S1-R1", "reading", "r-detail", 1, "How does Hamza go to the city?", ["By bus", "By car", "On foot"],
    "The text says: “he takes the bus”.", { text: "T0" }),
  mc("S1-R2", "reading", "r-infer", 2, "Why does Hamza go to the market?", ["To help his father sell things", "To study with a teacher", "To visit his friends"],
    "The text says they sell honey and olives, and Hamza uses the money to buy books.", { text: "T0" }),

  tap("S1-W1", "writing", "w-cap", 1, "Tap the 3 words that need a capital letter.",
    ["my", "friend", "ali", "lives", "in", "rabat."], [0, 2, 5], "Start a sentence with a capital letter, and write names of people and places with a capital letter."),
  mc("S1-W2", "writing", "w-frag", 2, "Which one is a complete sentence?", ["We stayed at home.", "Because it was raining.", "The students in the library."],
    "A complete sentence has a subject and a verb and gives a full idea. “Because it was raining” is only half an idea."),

  mc("S1-V1", "vocab", "v-context", 2, "What does “concentrate” mean here?", ["give all your attention", "talk quietly", "feel nervous"],
    "To concentrate is to give all your attention to something.", { ctx: "Students must concentrate during the exam.", word: "concentrate" }),

  /* ===== STAGE 2 · FOUNDATION route (levels 1–2) ===== */
  mc("F-R1", "reading", "r-detail", 1, "What do they buy at the souk?", ["Vegetables, fruit and fish", "Clothes and shoes", "Books and pens"],
    "Scan for the verb “buy”: “We buy vegetables, fruit and fish.”", { text: "TF1" }),
  tf("F-R2", "reading", "r-tf", 1, "They go to the souk on Saturdays.", "False", "The text says “Every Sunday”.", { text: "TF1" }),
  mc("F-R3", "reading", "r-infer", 2, "Why does the mother talk to the sellers?", ["She wants a good price.", "She wants to learn English.", "She is angry with them."],
    "The text says she “asks for a good price”.", { text: "TF1" }),
  mc("F-R4", "reading", "r-detail", 1, "When does the team practise?", ["On Tuesdays and Thursdays", "Every Saturday", "On Sundays"],
    "“The team practises on Tuesdays and Thursdays.” The Saturday match is every second week.", { text: "TF2" }),
  mc("F-R5", "reading", "r-main", 2, "What is the text mainly about?", ["Karim's first months in a football club", "How to score a goal", "A new school in September"],
    "The main idea covers the whole text: Karim joins a club, makes friends and scores a goal.", { text: "TF2" }),
  mc("F-R6", "reading", "r-ref", 2, "In “his coach said he was the best new player”, who is “he”?", ["Karim", "The coach", "The team"],
    "Look at the sentence before: Karim scored his first goal, so “he” is Karim.", { text: "TF2" }),

  mc("F-U1", "language", "u-be", 1, "There ___ two books on the table.", ["are", "is", "be"],
    "With a plural noun (two books) we use there are."),
  mc("F-U2", "language", "u-present", 1, "She ___ like coffee. She prefers tea.", ["doesn't", "don't", "isn't"],
    "Negative of the present simple with he/she/it: doesn't + base verb."),
  cloze("F-U3", "language", "u-pcont", 1, "We are ___ a film at the moment. (watch)", ["watching"],
    "Present continuous: am/is/are + verb-ing.", { hint: "watch" }),
  mc("F-U4", "language", "u-compare", 1, "My bag is ___ than yours.", ["heavier", "more heavy", "heaviest"],
    "Short adjectives take -er before than: heavier than (y → ier)."),
  mc("F-U5", "language", "u-prep", 2, "We went to the market ___ Saturday morning.", ["on", "in", "at"],
    "on + days of the week: on Saturday morning."),
  mc("F-U6", "language", "u-quant", 2, "There isn't ___ sugar in my tea.", ["any", "some", "many"],
    "In negative sentences we use any. “Sugar” is uncountable, so not many."),
  mc("F-U7", "language", "u-past", 2, "Yesterday I ___ my friends in town.", ["met", "meeted", "meet"],
    "Meet is an irregular verb: meet – met – met."),

  mc("F-V1", "vocab", "v-context", 1, "What does “crowded” mean here?", ["full of people", "empty", "very clean"],
    "“Crowded” means full of people.", { ctx: "The streets were crowded on Friday.", word: "crowded" }),
  pairs("F-V2", "vocab", "v-pairs", 1, "Match each word with its meaning.",
    [["borrow", "use for a short time, then give back"], ["generous", "happy to give a lot to others"], ["popular", "liked by many people"], ["trip", "a short journey"]],
    "Learn each new word with a short meaning and one example sentence."),
  mc("F-V3", "vocab", "v-context", 2, "What does “embarrassed” mean here?", ["ashamed and uncomfortable", "proud and happy", "very angry"],
    "“Embarrassed” means ashamed and uncomfortable in front of other people.", { ctx: "She felt embarrassed when she forgot her lines.", word: "embarrassed" }),
  cloze("F-V4", "vocab", "v-form", 2, "Ali is very kind. He is always ___ to his neighbours. (help)", ["helpful"],
    "Help (verb) → helpful (adjective).", { hint: "help" }),

  tap("F-W1", "writing", "w-cap", 1, "Tap the 4 words that need a capital letter.",
    ["last", "sunday", "i", "visited", "my", "aunt", "in", "fes."], [0, 1, 2, 7], "Capitals: the first word, the pronoun I, days of the week and names of places."),
  tap("F-W2", "writing", "w-spell", 1, "Tap the word that is spelled wrong.",
    ["My", "freind", "lives", "near", "the", "school."], [1], "Remember: i before e, except after c … but friend is spelled f-r-i-e-n-d."),
  mc("F-W3", "writing", "w-frag", 2, "Which one is NOT a complete sentence?", ["Waiting for the bus at the corner.", "The bus was late.", "We waited for ten minutes."],
    "“Waiting for the bus at the corner” has no subject and no main verb."),
  mc("F-W4", "writing", "w-punct", 2, "Which sentence is written correctly?", ["Where do you live?", "Where do you live.", "where do you live?"],
    "A question starts with a capital letter and ends with a question mark."),
  bank("F-W5", "writing", "w-sentence", 1, "I like to read books in the evening.", [],
    "Basic order: subject + verb + object + place/time."),
  typed("F-W6", "writing", "w-typed", 2, "Write one sentence about yesterday. Use the three words.", ["yesterday", "play", "friends"],
    "Start with a capital letter, use a past verb (played) and end with a full stop.", { emoji: "⚽", min: 6 }),

  bank("F-S1", "writing", "w-sentence", 1, "Where did you go last summer?", [],
    "Questions: question word + did + subject + base verb. Time expressions go at the end."),
  bank("F-S2", "writing", "w-sentence", 2, "Chefchaouen is smaller than Casablanca.", [],
    "Comparison: be + adjective-er + than + the second thing."),

  /* ===== STAGE 2 · CORE route (levels 2–3) ===== */
  mc("C-R1", "reading", "r-main", 2, "What is the best title for the text?", ["A school garden that helps students and the canteen", "A new canteen for the region", "How to collect rainwater"],
    "A good title covers the whole text: the garden, the students and the canteen.", { text: "TC" }),
  mc("C-R2", "reading", "r-detail", 2, "How much food did the garden produce last spring?", ["More than 80 kilos", "About 8 kilos", "Exactly 80 kilos"],
    "The text says “more than 80 kilos of vegetables”.", { text: "TC" }),
  tf("C-R3", "reading", "r-tf", 2, "The garden is watered with tap water.", "False", "The text says they use “rainwater collected from the roof”.", { text: "TC" }),
  mc("C-R4", "reading", "r-ref", 3, "In “Now they ask us when they can join”, “they” refers to …", ["students", "tomatoes", "the Green Club members"],
    "“Many students thought the idea was silly … Now they ask us”: they = the students.", { text: "TC" }),
  mc("C-R5", "reading", "r-vocab", 3, "In the text, “silly” means …", ["not sensible", "very expensive", "dangerous"],
    "Students first doubted the idea, then wanted to join. Silly = not sensible.", { text: "TC" }),
  mc("C-R6", "reading", "r-infer", 3, "What can we understand about the students’ attitude?", ["It changed from doubt to interest.", "They never liked the project.", "They prefer canteen food."],
    "“At first … silly” and “Now they ask us when they can join” show a change.", { text: "TC" }),

  mc("C-U1", "language", "u-prep", 2, "My school is ___ the post office and the bank.", ["between", "among", "behind of"],
    "Between is used for two things; among for a group of more than two."),
  mc("C-U2", "language", "u-quant", 2, "How ___ students are there in your class?", ["many", "much", "little"],
    "“Students” is countable: how many."),
  cloze("C-U3", "language", "u-past", 2, "Last night I ___ a long email to my cousin. (write)", ["wrote"],
    "Write – wrote – written (irregular).", { hint: "write" }),
  cloze("C-U4", "language", "u-past", 3, "While I ___ home, it started to rain. (walk)", ["was walking"],
    "Use the past continuous for the longer action in progress: was walking.", { hint: "walk" }),
  mc("C-U5", "language", "u-past", 3, "When I was a child, I ___ play football in the street until dark.", ["used to", "use to", "was used to"],
    "Used to + base verb talks about past habits.", {}),
  mc("C-U6", "language", "u-compare", 3, "This book is as interesting ___ the one I read last month.", ["as", "than", "like"],
    "as + adjective + as is used to say two things are equal."),
  mc("C-U7", "language", "u-cond", 3, "If it rains tomorrow, we ___ the trip.", ["will cancel", "would cancel", "cancelled"],
    "First conditional: if + present simple, will + base verb."),

  mc("C-V1", "vocab", "v-context", 2, "What does “tradition” mean here?", ["a custom passed down over many years", "a new idea", "a kind of shop"],
    "A tradition is a custom passed down over many years.", { ctx: "Eating couscous on Friday is a family tradition.", word: "tradition" }),
  pairs("C-V2", "vocab", "v-pairs", 2, "Match each word with its meaning.",
    [["reduce", "make something smaller or less"], ["increase", "make something bigger or more"], ["prevent", "stop something from happening"], ["protect", "keep safe from harm"]],
    "Opposites and word families help you remember words together."),
  mc("C-V3", "vocab", "v-collo", 3, "Teenagers should ___ attention to their health.", ["pay", "make", "do"],
    "Learn words in chunks: pay attention, make a decision, do homework."),
  cloze("C-V4", "vocab", "v-form", 3, "We must find a ___ to this problem. (solve)", ["solution"],
    "Solve (verb) → solution (noun). After “a” we need a noun.", { hint: "solve" }),

  mc("C-W1", "writing", "w-runon", 3, "Which sentence is correct?", ["I was tired, so I went to bed early.", "I was tired, I went to bed early.", "I was tired so, I went to bed early."],
    "Two full sentences cannot be joined by a comma alone. Use a linking word (so, and, but) or a full stop."),
  mc("C-W2", "writing", "w-punct", 2, "Which sentence is written correctly?", ["I can't find my friend's book.", "I cant find my friends book.", "I can't find my friends' book's."],
    "Use an apostrophe in contractions (can't) and for possession (friend's book)."),
  mc("C-W3", "writing", "w-topic", 3, "Choose the best first sentence (topic sentence) for this paragraph.",
    ["Exercise is very good for teenagers.", "I went to the gym yesterday.", "Some people like football."],
    "A topic sentence states the main idea of the whole paragraph.",
    { ctx: "… It keeps the heart healthy. It gives you more energy at school. It also helps you sleep better." }),
  order("C-W4", "writing", "w-order", 3, "Tap the sentences in the best order to make a paragraph.",
    ["Making a Moroccan salad is easy.", "First, wash the vegetables.", "Next, cut them into small pieces.", "Finally, add olive oil and serve."],
    "A paragraph starts with the main idea, then steps in order (first, next, finally)."),
  mc("C-W5", "writing", "w-link", 3, "I was very tired. ___, I finished my homework.", ["However", "Because", "For example"],
    "However shows contrast: tired, but I finished anyway."),
  typed("C-W6", "writing", "w-typed", 3, "Write one sentence that gives a reason. Use the three words.", ["because", "phone", "useful"],
    "A reason sentence needs because + a full idea: “A phone is useful because …”.", { emoji: "📱", min: 7 }),

  bank("C-S1", "writing", "w-sentence", 2, "There isn't any milk in the fridge.", [], "Negative with any: There isn't (aren't) + any + noun, then the place."),
  bank("C-S2", "writing", "w-sentence", 3, "While I was walking home, it started to rain.", ["It started to rain while I was walking home."],
    "Past continuous for the longer action, past simple for the short action."),

  /* ===== STAGE 2 · EXTENSION route (levels 3–4) ===== */
  mc("X-R1", "reading", "r-main", 3, "The writer’s main point is that …", ["the effect of phones depends on how they are managed", "phones should always be banned", "phones help every student learn"],
    "The writer rejects a complete ban, praises a middle path and says it depends on trust and habits.", { text: "TX" }),
  tf("X-R2", "reading", "r-tf", 3, "A study found that banning phones greatly improved the results of all students.", "False", "The text says results improved only slightly, mainly among weaker students.", { text: "TX" }),
  tf("X-R3", "reading", "r-tf", 3, "Some schools let students use phones for particular tasks.", "True", "“They may be used for specific tasks when the teacher agrees.”", { text: "TX" }),
  mc("X-R4", "reading", "r-ref", 4, "In “Whether this approach works …”, “this approach” refers to …", ["keeping phones in bags except for agreed tasks", "banning phones completely", "teaching students to translate"],
    "The sentence before describes the middle path: phones in bags, used for tasks when the teacher agrees.", { text: "TX" }),
  mc("X-R5", "reading", "r-vocab", 4, "A “middle path” is …", ["a compromise between two extremes", "a shorter way to school", "a rule for weaker students"],
    "The schools choose something between a total ban and total freedom.", { text: "TX" }),
  mc("X-R6", "reading", "r-infer", 4, "The writer would probably agree that …", ["rules work best when students think they are fair", "teachers should check phones every minute", "nobody follows rules at school"],
    "The last sentence says students follow fair rules even when nobody is watching.", { text: "TX" }),

  mc("X-U1", "language", "u-rel", 3, "The girl ___ won the competition is my cousin.", ["who", "which", "whose"],
    "Who is used for people, which for things, whose for possession."),
  mc("X-U2", "language", "u-compare", 3, "Of all my friends, Yassine is ___ student.", ["the most hard-working", "more hard-working", "most hard-working"],
    "Long adjectives: the most + adjective for the top of a group."),
  mc("X-U3", "language", "u-quant", 3, "There are ___ people at the café today; it's almost empty.", ["few", "a few", "much"],
    "Few = almost none (negative). A few = some (positive)."),
  cloze("X-U4", "language", "u-perfect", 4, "I ___ English for six years, and I still enjoy it. (study)", ["have studied", "have been studying"],
    "For + a period up to now → present perfect. (Bridge to 2nd Bac.)", { hint: "study", bridge: true }),
  mc("X-U5", "language", "u-passive", 4, "Mint tea ___ at weddings and other celebrations in Morocco.", ["is served", "serves", "is serving"],
    "The tea receives the action: passive = be + past participle. (Bridge to 2nd Bac.)", { bridge: true }),
  mc("X-U6", "language", "u-cond2", 4, "If I had more free time, I ___ volunteer at the shelter.", ["would", "will", "would have"],
    "Imaginary present: if + past simple, would + base verb. (Bridge to 2nd Bac.)", { bridge: true }),
  mc("X-U7", "language", "u-reported", 4, "“I am tired,” said Samir. → Samir said that he ___ tired.", ["was", "is", "has been"],
    "Reported speech moves the tense one step back: am → was. (Bridge to 2nd Bac.)", { bridge: true }),

  mc("X-V1", "vocab", "v-context", 3, "What does “obstacle” mean here?", ["something that makes progress difficult", "a kind of help", "a final result"],
    "An obstacle blocks or slows your progress.", { ctx: "Poverty is a major obstacle to education.", word: "obstacle" }),
  pairs("X-V2", "vocab", "v-pairs", 4, "Match each word with its meaning.",
    [["preserve", "protect and keep in good condition"], ["fundamental", "basic and very important"], ["highlight", "draw attention to"], ["addicted", "unable to stop doing something"]],
    "Academic words appear again and again in reading texts: learn them with an example."),
  mc("X-V3", "vocab", "v-collo", 4, "Many young people have ___ up smoking after learning about the risks.", ["given", "put", "taken"],
    "Phrasal verb: give up = stop doing something. (take up = start; put up = fix to a wall.)"),
  cloze("X-V4", "vocab", "v-form", 4, "Everyone has the right to be treated ___, without discrimination. (equal)", ["equally"],
    "To describe how someone is treated we need an adverb: equal → equally.", { hint: "equal" }),

  tap("X-W1", "writing", "w-edit", 4, "Tap the 3 mistakes in this text.",
    ["my", "brother", "dont", "like", "vegetables,", "but", "he", "eats", "alot", "of", "fruit."], [0, 2, 8],
    "Check capital letters (My), apostrophes (don't) and spelling (a lot is two words)."),
  mc("X-W2", "writing", "w-combine", 4, "Which sentence combines these ideas best? “The film was long. We enjoyed it.”",
    ["Although the film was long, we enjoyed it.", "The film was long, we enjoyed it.", "Although the film was long we enjoyed it, but."],
    "Although + clause, + main clause joins a contrast correctly."),
  order("X-W3", "writing", "w-order", 4, "Tap the sentences in the best order to make a paragraph.",
    ["Social media has changed the way teenagers communicate.", "On the one hand, it helps them stay in touch with friends.", "On the other hand, it can waste time and reduce sleep.", "In conclusion, teenagers should use it carefully."],
    "Main idea → two sides (on the one hand / on the other hand) → conclusion."),
  mc("X-W4", "writing", "w-topic", 4, "Choose the best concluding sentence.", ["In conclusion, recycling is simple and everyone can help.", "Plastic bottles are in the bin.", "My teacher likes recycling."],
    "A concluding sentence repeats the main idea in a new way.",
    { ctx: "Recycling saves energy. It reduces waste in our streets. It also creates jobs in our cities. …" }),
  typed("X-W5", "writing", "w-typed", 4, "Write one sentence with “although”.", ["although"],
    "Although + clause, + main clause. Remember the comma after the first part.", { emoji: "✍️", min: 8, comma: true }),
  bank("X-S1", "writing", "w-sentence", 4, "The girl who won the competition is my cousin.", [],
    "Put who right after the noun it describes. (Bridge to 2nd Bac.)"),
  bank("X-S2", "writing", "w-sentence", 3, "We are going to visit our grandparents in Fez next week.", ["Next week we are going to visit our grandparents in Fez."],
    "Plans: am/is/are + going to + base verb; the time expression goes at the end or the start."),
  /* ===== LISTENING · one short TED talk (see LISTEN_MEDIA) ===== */
  mc("L1", "listening", "l-detail", 1, "In one of his challenges, what did Matt Cutts do every day for a month?", ["He took a picture.", "He learned a song.", "He cooked a new meal."],
    "Listen for what he did every day in one of the 30-day challenges.", { listen: true }),
  mc("L2", "listening", "l-gist", 2, "What is the talk mainly about?", ["Trying something new for 30 days", "How to build a computer", "How to climb mountains"],
    "Gist = the main topic of the whole talk.", { listen: true }),
  mc("L3", "listening", "l-detail", 3, "What kind of book did he write in one month?", ["A novel", "A cookbook", "A guide for computer scientists"],
    "Listen for the specific information about the book.", { listen: true }),
  mc("L4", "listening", "l-infer", 4, "What does the speaker suggest about doing something new every day?", ["It makes time feel more memorable.", "It makes time pass faster.", "It is too difficult for most people."],
    "Inference: the speaker explains how the days felt when he did something new.", { listen: true })
];

/* Routing tables: which items each route receives, in order */
const STAGE1 = ["YN1", "S1-U1", "S1-U2", "S1-R1", "S1-R2", "S1-W1", "YN2", "S1-U3", "S1-U4", "S1-W2", "S1-V1", "S1-U5"];
const ROUTES = {
  F: { name: "Foundation", items: ["F-R1", "F-R2", "F-R3", "F-R4", "F-R5", "F-R6", "F-U1", "F-U2", "F-U3", "F-U4", "F-U5", "F-U6", "F-U7", "F-V1", "F-V2", "F-V3", "F-V4", "F-W1", "F-W2", "F-W3", "F-W4", "F-W5", "F-W6", "F-S1", "F-S2"] },
  C: { name: "Core", items: ["C-R1", "C-R2", "C-R3", "C-R4", "C-R5", "C-R6", "C-U1", "C-U2", "C-U3", "C-U4", "C-U5", "C-U6", "C-U7", "C-V1", "C-V2", "C-V3", "C-V4", "C-W1", "C-W2", "C-W3", "C-W4", "C-W5", "C-W6", "C-S1", "C-S2"] },
  X: { name: "Extension", items: ["X-R1", "X-R2", "X-R3", "X-R4", "X-R5", "X-R6", "X-U1", "X-U2", "X-U3", "X-U4", "X-U5", "X-U6", "X-U7", "X-V1", "X-V2", "X-V3", "X-V4", "C-W1", "X-W1", "C-W3", "X-W2", "X-W3", "X-W4", "X-W5", "X-S1", "X-S2"] }
};
const LISTENING = ["L1", "L2", "L3", "L4"];

/* Listening source. Priority: your own audio file (audio/ted.mp3 or .m4a/.ogg/.wav) > TED's official player (needs internet).
   Talk: Matt Cutts, "Try something new for 30 days" (TED2011, 3 min 10 s). TED talks are shared under CC BY-NC-ND 4.0:
   we embed the unchanged talk and credit it. Questions were written from published summaries: please watch the talk once and confirm them. */
const LISTEN_MEDIA = {
  audio: "ted",
  embed: "https://embed.ted.com/talks/matt_cutts_try_something_new_for_30_days",
  page: "https://www.ted.com/talks/matt_cutts_try_something_new_for_30_days",
  title: "Matt Cutts: Try something new for 30 days",
  credit: "TED2011 · CC BY-NC-ND 4.0 · ted.com",
  length: "3 min 10 s"
};

/* ---------- self-assessment ---------- */
const SELF = [
  { skill: "reading", icon: "📖", q: "I can read a short article and understand the main idea." },
  { skill: "listening", icon: "🎧", q: "I can follow a short talk or conversation in English." },
  { skill: "language", icon: "🔤", q: "I can use English grammar correctly when I write." },
  { skill: "vocab", icon: "💬", q: "I know enough words to talk about school, health, media and the environment." },
  { skill: "writing", icon: "✍️", q: "I can write a clear paragraph with an opinion and reasons." }
];
const SELF_LEVELS = ["Not yet", "With help", "Mostly", "Easily"];

/* ---------- skills ---------- */
const SKILLS = {
  reading: { name: "Reading", icon: "📖", weight: 0.375 },
  language: { name: "Grammar and use of English", icon: "🔤", weight: 0.22 },
  vocab: { name: "Vocabulary", icon: "💬", weight: 0.155 },
  writing: { name: "Writing skills (sentences)", icon: "✏️", weight: 0.10 },
  paragraph: { name: "Paragraph writing", icon: "✍️", weight: 0.15 },
  listening: { name: "Listening", icon: "🎧", weight: 0.10 }
};

/* ---------- focus areas: what to work on, and one concrete thing to try ---------- */
const FOCUS = {
  "r-detail": { title: "Finding specific details", tip: "Underline the key words in the question (names, dates, numbers), scan the text for them, then read the whole sentence around them.", try: "Take any short article. Write three questions about details and answer them with the exact line number." },
  "r-main": { title: "Finding the main idea", tip: "The main idea covers the WHOLE text. Ask: what are all the sentences about? Reject answers that are too small or too big.", try: "After you read a text, write a title of 4–6 words. Compare with a friend." },
  "r-infer": { title: "Reading between the lines", tip: "The answer is not written directly. Use clues like “still”, “yet”, “however”, and choose what the text supports, never new information.", try: "For each paragraph, finish this sentence: “The writer thinks … because the text says …”." },
  "r-ref": { title: "Pronoun reference", tip: "Look at the noun BEFORE the pronoun (he, they, it, this). Put your answer in place of the pronoun and check that the sentence still makes sense.", try: "Circle ten pronouns in a text and draw an arrow to the noun each one replaces." },
  "r-vocab": { title: "Guessing meaning from context", tip: "Read the words around the new word. Decide if it is a noun, a verb or an adjective. Then test your guess in the sentence.", try: "Choose three new words from a text. Guess the meaning first, then check in a dictionary." },
  "r-tf": { title: "True / False / Not in the text", tip: "False means the text says the opposite. Not in the text means the text does not say it at all. Find the exact line before you answer.", try: "Write two True, two False and two Not-in-text statements about a text, and swap with a friend." },
  "u-present": { title: "Present simple", tip: "Add -s/-es with he/she/it. Use do/does for questions and don't/doesn't for negatives, followed by the base verb.", try: "Write 6 sentences about your family’s daily routine (3 positive, 3 negative)." },
  "u-pcont": { title: "Present continuous", tip: "am/is/are + verb-ing for actions happening now (look!, now, at the moment).", try: "Look around you and write 5 sentences: “My friend is … , the teacher is …”." },
  "u-be": { title: "There is / there are", tip: "There is + singular or uncountable. There are + plural.", try: "Describe your classroom with 6 sentences using there is/there are." },
  "u-past": { title: "Past tenses", tip: "Finished time (yesterday, last year) → past simple (did/didn’t + base verb). An action in progress when something happened → past continuous. Past habits → used to.", try: "Write a short story of 6 sentences: “Last weekend, I … While I was …, it …”." },
  "u-compare": { title: "Comparatives and superlatives", tip: "Short adjectives: faster than, the fastest. Long adjectives: more interesting than, the most interesting. Equality: as … as.", try: "Compare three cities or three phones in 6 sentences." },
  "u-prep": { title: "Prepositions of time and place", tip: "on + days/dates, in + months/years, at + clock times. Learn fixed phrases as chunks.", try: "Make a mini-table: on / in / at with 4 examples each from your timetable." },
  "u-rel": { title: "Relative pronouns", tip: "who = people, which = things, whose = possession, where = places.", try: "Join 5 pairs of sentences with who or which." },
  "u-quant": { title: "Quantifiers", tip: "Countable: many, a few, few. Uncountable: much, a little, little. Questions and negatives: any. Positive: some, a lot of.", try: "Write what is in your fridge using some, any, a lot of, a few, a little." },
  "u-cond": { title: "First conditional", tip: "If + present simple, will + base verb, for real future situations.", try: "Write 5 sentences starting “If it rains tomorrow, I will …”." },
  "u-perfect": { title: "Present perfect (bridge to 2BAC)", tip: "have/has + past participle with for, since, already, yet, ever.", try: "Write 5 sentences about things you have done this year." },
  "u-passive": { title: "Passive voice (bridge to 2BAC)", tip: "be + past participle: tea is served; the museum was built.", try: "Rewrite 5 active sentences in the passive." },
  "u-cond2": { title: "Second conditional (bridge to 2BAC)", tip: "If + past simple, would + base verb for imaginary situations.", try: "Finish: “If I were the headteacher, I would …” five times." },
  "u-reported": { title: "Reported speech (bridge to 2BAC)", tip: "Move the tense one step back: am → was, will → would.", try: "Report five things a friend told you today." },
  "v-word": { title: "Word knowledge (range)", tip: "Learn words in families and by topic. Test yourself with word lists you copy from texts.", try: "Keep a vocabulary notebook: 5 new words a week, each with an example sentence." },
  "v-context": { title: "Vocabulary meaning in context", tip: "Use the sentence around the word to decide the meaning before you choose.", try: "Read a text and underline 5 words you don’t know; guess, then check." },
  "v-pairs": { title: "Matching words and meanings", tip: "Learn a word together with a short definition and an example.", try: "Make 8 flashcards with the word on one side and a meaning on the other." },
  "v-form": { title: "Word formation", tip: "Decide the part of speech needed (noun, adjective, adverb), then add the right ending: -tion, -al, -ful, -ly.", try: "Choose 6 verbs and write the noun, adjective and adverb for each." },
  "v-collo": { title: "Collocations and phrasal verbs", tip: "Learn words in chunks: pay attention, give up, take part.", try: "Collect 6 collocations from a text and write a sentence with each." },
  "w-cap": { title: "Capital letters", tip: "Capital letter for: the first word, I, names of people and places, days and months.", try: "Copy a paragraph in lower case and ask a friend to add the capitals." },
  "w-spell": { title: "Spelling", tip: "Keep a list of your own spelling mistakes. Say the word in syllables: fri-end.", try: "Write the 10 words you spell wrong most, and test yourself every day." },
  "w-frag": { title: "Complete sentences (fragments)", tip: "A sentence needs a subject and a verb and a full idea. “Because it was late.” is a fragment.", try: "Find 5 fragments in a text and turn them into complete sentences." },
  "w-runon": { title: "Run-on sentences and commas", tip: "Do not join two sentences with only a comma. Use a full stop or a linking word (and, but, so).", try: "Write 6 long sentences using and / but / so, with correct commas." },
  "w-punct": { title: "Punctuation and apostrophes", tip: "Questions end with ?, contractions use an apostrophe (can't), possession too (Sara's book).", try: "Rewrite 5 sentences adding apostrophes and question marks." },
  "w-sentence": { title: "Sentence structure (word order)", tip: "Subject + verb + object + place + time. Say the sentence quietly before you build it.", try: "Write 6 sentences following the order: who + what + where + when." },
  "w-typed": { title: "Writing your own sentences", tip: "Check: capital letter, a verb, a full idea, a full stop. Then re-read once.", try: "Write one sentence each day using three new words." },
  "w-topic": { title: "Topic sentences", tip: "The first sentence of a paragraph states the main idea of the whole paragraph; the last one can conclude.", try: "Write a topic sentence and three supporting sentences about your school." },
  "w-order": { title: "Organising a paragraph", tip: "Main idea first, then details in a logical order (first, next, finally), then a conclusion.", try: "Cut a paragraph into sentences, mix them, and put them back in order." },
  "w-link": { title: "Linking words", tip: "However / but = contrast. Because = reason. So / therefore = result. For example = example.", try: "Write 3 pairs of sentences joined with however, because and so." },
  "w-edit": { title: "Editing your own writing", tip: "Check capitals, apostrophes, spelling and verbs, one type of mistake at a time.", try: "Reread an old paragraph and correct one type of mistake each time." },
  "w-combine": { title: "Combining sentences", tip: "Use although, because, while, who, which to join ideas into one clear sentence.", try: "Join 5 pairs of short sentences using although, because or who." },
  "p-task": { title: "Paragraph: answering the task", tip: "State your opinion in the first sentence, then give two reasons with examples. Write 60–90 words.", try: "Plan with: Opinion – Reason 1 + example – Reason 2 + example – Conclusion." },
  "p-org": { title: "Paragraph: organising ideas", tip: "Use linking words (First, Second, For example, However, In conclusion) and end with a concluding sentence.", try: "Highlight the linking words in a model paragraph, then use five of them yourself." },
  "p-mech": { title: "Paragraph: capitals and punctuation", tip: "Start each sentence with a capital letter, end with a full stop, write I with a capital and add apostrophes.", try: "Proofread your paragraph once only for capitals and full stops." },
  "p-gram": { title: "Paragraph: grammar accuracy", tip: "Re-read: he/she/it + -s, plural nouns (people, children), modal + base verb.", try: "Correct one type of mistake at a time in your last paragraph." },
  "p-vocab": { title: "Paragraph: vocabulary range", tip: "Replace repeated words like good, bad and thing with precise words (useful, harmful, distract, improve).", try: "Rewrite your paragraph replacing 5 simple words with more precise ones." },
  "l-detail": { title: "Listening for details", tip: "Before you listen, read the question and predict what kind of information you need (number, time, place).", try: "Listen to a one-minute clip and write down every number and name you hear." },
  "l-gist": { title: "Listening for the main topic", tip: "Do not try to understand every word. Listen for the topic and the speakers’ purpose.", try: "Listen once and write one sentence: “They are talking about …”." },
  "l-infer": { title: "Listening for opinions", tip: "Listen to the speaker’s tone and examples; the opinion is often not said directly.", try: "After a short talk, write what the speaker thinks and one reason." }
};

/* ---------- CEFR-style bands (assumed boundaries, see Engine) ---------- */
const BANDS = [
  { name: "Below A2", desc: "Basic structures and words are not yet secure. Needs structured revision of Common Core and 1st Bac content." },
  { name: "A2", desc: "Understands short, simple texts and uses basic grammar. Needs regular support to reach the 2nd Bac level." },
  { name: "A2+", desc: "Handles familiar topics but makes many errors with the structures needed in 2nd Bac. Needs steady practice." },
  { name: "B1", desc: "Follows the main points of familiar texts and writes simple connected texts. Close to the level expected in 2nd Bac." },
  { name: "B1+", desc: "Comfortable with 1st Bac content and starting to cope with 2nd Bac texts. Ready for exam-style practice." }
];
const WRITING_PROMPT = "Some people think that students should be allowed to use their phones in class. What is your opinion? Write a paragraph of 60–90 words. Give your opinion and at least two reasons.";

/* The teacher rubric for the paragraph (each criterion 0–4) */
const RUBRIC = [
  ["task", "Task and ideas", "p-task"],
  ["org", "Organisation and linking words", "p-org"],
  ["mech", "Capitals and punctuation", "p-mech"],
  ["gram", "Grammar accuracy", "p-gram"],
  ["vocab", "Vocabulary range", "p-vocab"]
];
