/* Test content for the 2BAC English Diagnostic Test.
   Built from the Moroccan "General Guidelines for Diagnostic Tests" (Level 3: 2nd year Bac)
   and the Level 2 (1st Bac) content students should already control.
   level: 1 = A2 (1st Bac core), 2 = B1 (2nd Bac core), 3 = B1+ (2nd Bac exam-level)
   The first option is the correct one; the app shuffles the options for every student. */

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

const ITEMS = [
  /* ---------- READING ---------- */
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

  /* ---------- LANGUAGE: GRAMMAR ---------- */
  Q("G1", "language", 1, "g-tenses", null, "My sister ___ to school by bus every day.",
    "goes", [["go", "Use -es with he/she/it in the present simple."],
             ["going", "“Going” needs “is” before it."],
             ["is go", "Do not use “is” with a simple verb."]]),
  Q("G2", "language", 1, "g-tenses", null, "Last summer, we ___ Chefchaouen for the first time.",
    "visited", [["visit", "“Last summer” is finished time: use the past simple."],
                ["have visited", "Do not use the present perfect with “last summer”."],
                ["visiting", "A full verb form is needed (visited)."]]),
  Q("G3", "language", 2, "g-tenses", null, "When I called him, he ___ TV.",
    "was watching", [["watched", "The action was in progress when I called: use the past continuous."],
                     ["watches", "This is the present tense. The sentence is about the past."],
                     ["has watched", "The present perfect does not fit “when I called”."]]),
  Q("G4", "language", 2, "g-perfect", null, "I ___ English for six years, and I still enjoy it.",
    "have studied", [["studied", "The action continues until now (“for six years”, “still”): use the present perfect."],
                     ["study", "Present simple cannot be used with “for six years”."],
                     ["am studying", "“For + period” needs the present perfect, not the present continuous."]]),
  Q("G5", "language", 2, "g-passive", null, "Mint tea ___ at weddings and other celebrations in Morocco.",
    "is served", [["serves", "Tea does not serve. It is served (passive)."],
                  ["is serving", "Use the passive: be + past participle."],
                  ["served", "The sentence describes a general fact, so use the present passive: is served."]]),
  Q("G6", "language", 2, "g-relative", null, "The girl ___ won the debate competition is my cousin.",
    "who", [["which", "Use “who” for people."],
            ["whose", "“Whose” shows possession (whose book)."],
            ["whom", "“Whom” is an object. Here we need a subject: who won."]]),
  Q("G7", "language", 2, "g-modals", null, "You ___ wear a seatbelt. It is the law.",
    "must", [["might", "“Might” shows possibility. A law is an obligation."],
             ["needn't", "“Needn't” means it is not necessary, the opposite of the law."],
             ["would", "“Would” does not express obligation here."]]),
  Q("G8", "language", 2, "g-quant", null, "The tea was ___ hot to drink, so I waited.",
    "too", [["enough", "“Enough” goes after the adjective and means sufficient."],
            ["very", "“Very hot” does not explain why I waited. “Too hot” means more than possible."],
            ["so", "“So hot” needs “that” after it."]]),
  Q("G9", "language", 2, "g-cond", null, "If it rains tomorrow, we ___ the trip.",
    "will cancel", [["cancel", "Type 1: if + present simple, will + verb."],
                    ["would cancel", "“Would” is for imaginary situations (type 2)."],
                    ["cancelled", "Do not use the past in the main clause here."]]),
  Q("G10", "language", 3, "g-cond", null, "If I had more free time, I ___ volunteer at the shelter.",
    "would", [["will", "“If + past” asks for “would” (imaginary situation)."],
              ["would have", "“Would have” belongs to the past (type 3)."],
              ["am", "A modal is needed here: would + verb."]]),
  Q("G11", "language", 3, "g-reported", null, "“I am tired,” said Samir. → Samir said that he ___ tired.",
    "was", [["is", "In reported speech move one tense back: am → was."],
            ["were", "“He” takes “was”, not “were”."],
            ["has been", "Present perfect is not the back-shift of “am”."]]),
  Q("G12", "language", 3, "g-perfect", null, "She ___ in Agadir since 2019.",
    "has lived", [["lived", "“Since 2019” shows she still lives there: present perfect."],
                  ["lives", "“Since” asks for the present perfect, not the present simple."],
                  ["is living", "“Since + date” needs the present perfect."]]),
  Q("G14", "language", 2, "g-misc", null, "When I was a child, I ___ play football in the street until dark.",
    "used to", [["use to", "Use the past form: used to."],
                ["was used to", "“Was used to” means “was accustomed to”."],
                ["am used to", "That means “I am accustomed to”, and the verb is not in the past."]]),
  Q("G15", "language", 3, "g-passive", null, "Projects must ___ to the teacher before Friday.",
    "be handed in", [["handed in", "After a modal use the base form: must be handed in."],
                     ["hand in", "Projects do not hand in. They are handed in (passive)."],
                     ["being handed in", "After “must” use the base form “be”."]]),
  Q("G16", "language", 1, "g-misc", null, "She is interested ___ photography.",
    "in", [["on", "The correct preposition is “interested in”."],
           ["at", "We say “good at”, but “interested in”."],
           ["for", "The correct preposition is “interested in”."]]),

  /* ---------- LANGUAGE: VOCABULARY ---------- */
  Q("V1", "language", 1, "v-meaning", null, "A word with the same meaning as “enormous” is …",
    "huge", [["tiny", "“Tiny” is the opposite of enormous."],
             ["ancient", "“Ancient” means very old."],
             ["rare", "“Rare” means not common."]]),
  Q("V2", "language", 2, "v-form", null, "Pollution is a serious ___ problem. (environment)",
    "environmental", [["environment", "A noun cannot describe another noun here: you need an adjective."],
                      ["environmentally", "“Environmentally” is an adverb, but the gap needs an adjective."],
                      ["environments", "The plural noun does not fit before “problem”."]]),
  Q("V4", "language", 2, "v-collo", null, "Teenagers should ___ attention to their health.",
    "pay", [["make", "The correct collocation is “pay attention”."],
            ["give", "We say “give a talk”, but “pay attention”."],
            ["do", "The correct collocation is “pay attention”."]]),
  Q("V5", "language", 3, "v-collo", null, "Many young people have ___ up smoking after learning about the risks.",
    "given", [["put", "“Put up” means something different. “Give up” means stop."],
              ["taken", "“Take up” means start a habit, the opposite meaning."],
              ["turned", "“Turn up” means arrive."]]),
  Q("V6", "language", 3, "v-meaning", null, "“Learning English opened many doors for her.” This means it …",
    "gave her new opportunities", [["made her leave the house", "“Opened doors” is an idiom, not real doors."],
                                   ["was easy for her", "The idiom is about chances, not about difficulty."],
                                   ["made her rich at once", "The idiom does not say she became rich."]]),
  Q("V7", "language", 3, "v-form", null, "Everyone has the right to be treated ___, without discrimination. (equal)",
    "equally", [["equal", "The gap needs an adverb (how to treat): equally."],
                ["equality", "“Equality” is a noun. The gap needs an adverb."],
                ["equals", "“Equals” is not an adverb."]]),

  /* ---------- LANGUAGE: FUNCTIONS ---------- */
  Q("F1", "language", 1, "f-func", null, "A: Would you like some tea?   B: ___",
    "Yes, please. Thank you.", [["Yes, I am.", "The offer is “Would you like…?”, so answer with “Yes, please”."],
                                ["It's my pleasure.", "That is a reply to “thank you”."],
                                ["I'm sorry to hear that.", "That expresses sympathy, not acceptance."]]),
  Q("F2", "language", 2, "f-func", null, "A: You are late again!   B: ___",
    "I'm really sorry. The bus broke down.", [["You're welcome.", "“You're welcome” answers thanks, not a complaint."],
                                               ["Good idea.", "That is for agreeing with a suggestion."],
                                               ["That's none of your business.", "This is impolite and does not apologise."]]),
  Q("F3", "language", 2, "f-func", null, "A: I have a terrible headache.   B: ___",
    "You should drink some water and rest.", [["You are welcome to drink water.", "That is an invitation, not advice."],
                                               ["I'm glad you have a headache.", "This is not appropriate sympathy."],
                                               ["Do you like water?", "It is a question, not advice."]]),
  Q("F4", "language", 2, "f-func", null, "Which sentence expresses an opinion?",
    "I believe that recycling is everyone's duty.", [["The match starts at six.", "This is a fact, not an opinion."],
                                                     ["Please close the window.", "This is a request."],
                                                     ["The Medina was built long ago.", "This is a fact, not an opinion."]]),
  Q("F5", "language", 2, "f-func", null, "A: I passed the exam without studying!   B: ___",
    "Really? That's amazing!", [["Never mind.", "That is used to comfort someone."],
                                ["You're welcome.", "That answers thanks."],
                                ["I don't think so.", "It does not express surprise here."]])
  ,
  /* ---------- SENTENCE BUILDING (put the words in order) ----------
     tokens = the correct order; ok = other accepted sentences; rule = shown in feedback */
  B("S1", 1, "sb-order", "My brother goes to school by bus.", [],
    "Basic order: Subject + verb + place + how/when. Adverbials such as “by bus” usually come at the end."),
  B("S2", 1, "sb-question", "Where did you go last summer?", [],
    "Questions: question word + did + subject + base verb. Time expressions like “last summer” go at the end."),
  B("S3", 2, "sb-passive", "Mint tea is served at every Moroccan wedding.", [],
    "Passive: subject + be + past participle + (place/agent). Here: is served."),
  B("S4", 2, "sb-perfect", "I have been learning English for six years.", [],
    "Present perfect continuous: have/has + been + verb-ing, then for/since + time."),
  B("S5", 3, "sb-relative", "The girl who won the competition is my cousin.", [],
    "Relative clause: noun + who/which + verb … Put “who won the competition” right after “the girl”, before the main verb."),
  B("S6", 3, "sb-cond", "If I had more time, I would learn another language.", ["I would learn another language if I had more time."],
    "Second conditional: If + past simple, would + base verb. The two clauses can swap places.")
];

/* B(id, level, tag, correctSentence, otherAcceptedSentences, rule) */
function B(id, level, tag, sentence, alt, rule) {
  return { id, skill: "sentences", type: "build", level, tag, q: "Put the words in the correct order.",
    tokens: sentence.replace(/[.?!]$/, "").split(" "), final: sentence.slice(-1), ok: [sentence].concat(alt), rule };
}
const normSentence = (t) => String(t).toLowerCase().replace(/[.,?!;:]/g, "").replace(/\s+/g, " ").trim();

/* Friendly names and short, actionable tips shown in the feedback */
const FOCUS = {
  "read-detail": { title: "Finding specific details", tip: "Underline the key words of the question (names, dates, numbers). Scan the text for them, then read the whole sentence around them before you choose." },
  "read-main": { title: "Finding the main idea", tip: "The main idea covers the WHOLE text, not just one sentence. Ask: What is every sentence talking about? Reject answers that are too small or too general." },
  "read-infer": { title: "Reading between the lines (inference)", tip: "The answer is not written directly. Use clues such as “still”, “yet”, “however”. Choose the answer the text supports, never one that adds new information." },
  "read-ref": { title: "Pronoun reference", tip: "Look at the noun BEFORE the pronoun (he, they, it, this). Replace the pronoun with your answer and check that the sentence still makes sense." },
  "read-vocab": { title: "Guessing meaning from context", tip: "Read the words around the new word. Decide if it is a noun, a verb or an adjective. Then test your guess in the sentence." },
  "g-tenses": { title: "Simple and continuous tenses", tip: "Look at the time words: every day → present simple; last year → past simple; when/while + action in progress → past continuous." },
  "g-perfect": { title: "Present perfect", tip: "Use have/has + past participle with for, since, already, yet, ever. Do not use it with finished times such as yesterday or last year." },
  "g-passive": { title: "Passive voice", tip: "Form: be + past participle (is served, was built, must be handed in). Use it when the action matters more than who does it." },
  "g-relative": { title: "Relative pronouns", tip: "who → people; which → things; whose → possession; where → places." },
  "g-modals": { title: "Modal verbs", tip: "must = strong obligation; should = advice; might/may = possibility; mustn't = forbidden. After a modal use the base verb." },
  "g-cond": { title: "Conditionals", tip: "Type 1 (real): if + present, will + verb. Type 2 (imaginary): if + past simple, would + verb." },
  "g-reported": { title: "Reported speech", tip: "Move the tense one step back (am → was, will → would) and change pronouns and time words if needed." },
  "sb-order": { title: "Building sentences: word order", tip: "Basic order: Subject + verb + object + place + time. Say the sentence in your head, then build it word by word." },
  "sb-question": { title: "Building questions", tip: "Question word + did/do/does + subject + base verb: Where did you go? Do not put the verb in the past after “did”." },
  "sb-passive": { title: "Building passive sentences", tip: "Subject + be + past participle: Mint tea is served. Start with the thing that receives the action." },
  "sb-perfect": { title: "Building present perfect sentences", tip: "have/has + been + verb-ing (continuous) or have/has + past participle. Add for/since at the end." },
  "sb-relative": { title: "Building sentences with who/which", tip: "Put who/which right after the noun it describes: The girl who won … is my cousin." },
  "sb-cond": { title: "Building conditional sentences", tip: "If + past simple, would + base verb. The comma separates the two parts when “if” comes first." },
  "g-quant": { title: "Too / enough", tip: "too + adjective = more than we want; adjective + enough = as much as we need." },
  "g-misc": { title: "Articles, prepositions and small words", tip: "Learn fixed phrases as chunks: interested in, good at, the Internet, used to + verb." },
  "v-form": { title: "Word formation", tip: "First decide which part of speech the gap needs (noun, adjective, adverb). Then add the right ending: -tion, -al, -ly…" },
  "v-collo": { title: "Collocations and phrasal verbs", tip: "Learn words in chunks: pay attention, give up, take part. Keep a small notebook and review it each week." },
  "v-meaning": { title: "Vocabulary meaning and idioms", tip: "Use synonyms and the context to guess meaning. Read short authentic texts every day and note new words." },
  "f-func": { title: "Language functions", tip: "Think about the situation: who is speaking and why? Choose the natural expression for accepting, apologising, advising, giving an opinion or showing surprise." },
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

const BANDS = [
  { max: 0.75, name: "Below A2", desc: "Basic structures and vocabulary are not yet secure. Needs structured revision of Common Core and 1st Bac content." },
  { max: 1.4, name: "A2", desc: "Understands short, simple texts and uses basic grammar. Needs support to reach the 2nd Bac level." },
  { max: 1.9, name: "A2+", desc: "Handles familiar topics but makes many errors with 2nd Bac structures (passive, perfect, conditionals)." },
  { max: 2.4, name: "B1", desc: "Follows the main points of familiar texts and writes simple connected texts. Close to the level expected in 2nd Bac." },
  { max: 99, name: "B1+", desc: "Comfortable with 2nd Bac content. Ready for exam-style practice and longer writing." }
];

const WRITING_PROMPT = "Some people think that students should be allowed to use their phones in class. What is your opinion? Write a paragraph of 60–90 words. Give your opinion and at least two reasons.";

/* Printed in every header */
const SCHOOL_NAME = "Tizi Ousli High School";
const TEACHER_NAME = "Mohamed Br.";
