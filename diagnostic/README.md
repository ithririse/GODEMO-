# English Diagnostic (2BAC) · phone-first

A short adaptive diagnostic: self-assessment → 12 routing questions → a Foundation / Core / Extension set
(reading, grammar, vocabulary, writing skills, listening) → paragraph. Duolingo/Rosetta-style one-exercise-per-screen cards,
no right/wrong feedback during the test, level + 3 focus areas at the end.

## Use
- **Single file:** open `English-Diagnostic.html` (works offline). Keep the `audio/` folder beside it for listening.
- **Hosted (best for phones):** publish this folder on GitHub Pages; it installs like an app and works offline.

## Getting results from students' phones (no server)
Student presses **Send to teacher** → WhatsApp / share sheet / copy. Teacher opens **Teacher → Class**, pastes the messages
(or chooses saved files) → **Add results**. Then: class heat-table, student reports, rubric scoring of the paragraph, item analysis,
CSV export, print (1-page student report + 1-page answer record, 1-page class report). **Backup** saves/restores everything.

## Teacher password
The Teacher area asks for a password. **Default: `Tizi@2026`** (change it in Teacher → Backup → Password; it is stored as a salted hash on that device).
This is a screen lock for shared devices, not strong security: keep the teacher's phone/computer private. Five wrong tries lock the form for 60 seconds.
To set a different default for every device, replace `teacherHash` in `js/bank.js`.

## Content (all in `js/bank.js`)
- Reading passages are **original placeholders** → replace with authentic pre-2020 texts.
- Listening: Matt Cutts, *Try something new for 30 days* (TED, CC BY-NC-ND 4.0). Put your recording at `audio/ted.mp3`,
  otherwise TED's official player is used. Please watch the talk once and confirm questions L1–L4.
- Levels 1–4 = A2, A2+, B1, B1+ (author-assigned, not calibrated). The Items tab flags weak questions once ≥ 8 students answered.
- Grammar items test Common Core / 1st Bac; items marked `bridge` preview 2nd Bac grammar.
