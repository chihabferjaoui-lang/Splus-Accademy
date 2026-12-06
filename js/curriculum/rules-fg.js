// Structured 4-rule pedagogy for A1 · American English Grammar Foundations (116 units)
// Every entry maps unit ID -> array of [Rule Title, Clear Plain-English Explanation].

export const RULES_FG = {
  "fg-u001": [
    ["Subject Agreement", "Use 'am' with I, 'is' with singular third-person subjects (he, she, it, Omar), and 'are' with plural subjects and 'you' (we, you, they)."],
    ["Everyday Meanings", "Use 'to be' to state identity, jobs, ages, feelings, nationalities, and current locations ('She is 24', 'We are at the studio')."],
    ["Short Forms & Negatives", "Use natural contractions in conversation (I'm, she's, we're) and add 'not' to form negatives ('I'm not', 'isn't', 'aren't')."],
    ["Avoid This Mistake", "Never drop the 'be' verb before a noun or adjective (say 'They are tired', not 'They tired')."]
  ],
  "fg-u002": [
    ["Word Order Inversion", "Place 'am', 'is', or 'are' BEFORE the subject to form yes/no questions ('Is she ready?', 'Are they at home?')."],
    ["Question Words First", "Put Wh-words (where, who, what, why, how) at the very start before 'am/is/are' ('Where is your office?')."],
    ["Short Answers", "Never contract an affirmative short reply—say 'Yes, I am' or 'Yes, he is', never 'Yes, I'm' or 'Yes, he's'."],
    ["Avoid This Mistake", "Keep question word order inverted only in direct questions—do not say 'Where your brother is?'."]
  ],
  "fg-u003": [
    ["Happening Right Now", "Use Present Continuous (am/is/are + verb-ing) for actions happening at the exact moment of speaking ('Listen! Someone is practicing')."],
    ["Temporary Ongoing Projects", "Use it for temporary activities around this week or month, even if not literally happening this second ('We are reading a useful chapter this week')."],
    ["-ing Spelling Changes", "Drop silent final -e before -ing (make -> making), and double a final single consonant after one short stressed vowel (sit -> sitting, run -> running)."],
    ["Avoid This Mistake", "Never leave out the 'am/is/are' helper (say 'It is raining', never 'It raining'), and avoid -ing on state verbs like 'know' or 'want'."]
  ],
  "fg-u004": [
    ["Yes/No Continuous Questions", "Put 'am', 'is', or 'are' before the subject while keeping the -ing verb after the subject ('Is the teacher sharing slides?')."],
    ["Wh- Continuous Questions", "Follow the order: Question word + am/is/are + subject + verb-ing ('What are you working on today?')."],
    ["Short Replies", "Reply cleanly using only the subject and am/is/are ('Yes, I am' / 'No, they aren't') without repeating the -ing verb."],
    ["Avoid This Mistake", "Never mix 'do/does' into continuous questions (say 'Why is she smiling?', never 'Why does she smiling?')."]
  ],
  "fg-u005": [
    ["Habits, Schedules & Facts", "Use Simple Present for repeated routines, fixed timetables, and permanent truths ('Water boils at 100°C')."],
    ["Third-Person -s / -es", "Add -s to regular verbs after he/she/it ('works'), add -es after -s/-sh/-ch/-x/-o ('watches', 'goes'), and change consonant + y to -ies ('studies')."],
    ["Base Form Subjects", "Keep the plain base verb without -s after I, you, we, and they ('My friends arrive at eight')."],
    ["Avoid This Mistake", "Remember that 'have' becomes irregular 'has' for he/she/it, and never drop the -s on singular third-person facts."]
  ],
  "fg-u006": [
    ["Negative Helpers", "Use 'don't' (do not) with I/you/we/they and 'doesn't' (does not) with he/she/it before the main verb."],
    ["Keep the Main Verb Base", "After 'don't' or 'doesn't', the main verb ALWAYS stays in base form with zero -s ending ('He doesn't drink soda')."],
    ["Negative Time Signals", "Pair comfortably with frequency adverbs and routine phrases ('I don't usually work on Sundays')."],
    ["Avoid This Mistake", "Never add -s after 'doesn't' (say 'She doesn't like it', never 'She doesn't likes it') and never use 'no' alone before a verb."]
  ],
  "fg-u007": [
    ["Start With Do or Does", "Use 'Do' for I/you/we/they and 'Does' for he/she/it right before the subject in Simple Present questions."],
    ["Wh- Question Order", "Follow: Wh-word + do/does + subject + base verb ('What time does the lesson start?')."],
    ["Base Verb After Does", "Keep the main verb clean with no -s inside 'Does he/she/it...?' questions ('Does she speak French?')."],
    ["Avoid This Mistake", "Do not use 'is/are' to ask about normal action verbs (say 'Do you live here?', not 'Are you live here?')."]
  ],
  "fg-u008": [
    ["Temporary vs. Permanent", "Use Present Continuous for right-now or temporary situations ('He is traveling this week') and Simple Present for permanent jobs and routines ('He works as an architect')."],
    ["Signal Word Clues", "Continuous pairs with 'now', 'right now', 'today', and 'Look!'; Simple pairs with 'always', 'usually', 'every day', and 'often'."],
    ["State Verbs Stay Simple", "Mental, emotional, and ownership verbs (know, want, like, love, need, believe, understand) stay in Simple Present even when talking about right now."],
    ["Avoid This Mistake", "Never say 'I am knowing' or 'We are wanting coffee'—use 'I know' and 'We want'."]
  ],
  "fg-u009": [
    ["Two Present Forms", "Both 'have/has' and 'have got / has got' express possession, family relationships, physical features, and common illnesses."],
    ["Questions With Have", "With plain 'have', ask with 'Do/Does + subject + have?' ('Does Karim have a laptop?'). With 'have got', invert directly ('Has Karim got a laptop?')."],
    ["Negatives Matched Cleanly", "Negate plain 'have' with 'don't/doesn't have', and negate 'have got' with 'haven't/hasn't got'."],
    ["Avoid This Mistake", "Never mix the two forms in one question (say 'Do you have time?', never 'Do you have got time?')."]
  ],
  "fg-u010": [
    ["Subject Agreement in Past", "Use 'was' (wasn't) with I, he, she, and it; use 'were' (weren't) with we, you, and they."],
    ["Past States & Locations", "Use was/were for past feelings, weather, ages, jobs, and places ('The café was crowded yesterday')."],
    ["Direct Questions", "Invert 'was' or 'were' directly before the subject ('Were the students happy?', 'Where were you at 5 PM?')."],
    ["Avoid This Mistake", "Never combine 'did' or 'didn't' with 'was/were' (say 'They weren't late', not 'They didn't was late')."]
  ],
  "fg-u011": [
    ["Finished Past Time", "Use Simple Past for completed actions attached to a finished past time ('yesterday', 'last week', 'two days ago', 'in 2022')."],
    ["Regular -ed Rules", "Add -ed to regular verbs (visit -> visited), -d after silent -e (live -> lived), and -ied after consonant + y (study -> studied)."],
    ["Irregular Past Forms", "Use irregular V2 past forms in affirmative sentences (go -> went, buy -> bought, speak -> spoke, write -> wrote)."],
    ["Avoid This Mistake", "Keep the same past form for every subject (no -s on past verbs), and never add -ed to irregular verbs like 'buyed' or 'goed'."]
  ],
  "fg-u012": [
    ["Past Negatives With didn't", "Use 'didn't' + base verb for all subjects ('I didn't watch TV', 'She didn't go')."],
    ["Past Questions With Did", "Place 'Did' before the subject and keep the main verb in base form ('Did you understand?', 'Where did they stay?')."],
    ["Same Rule for All Subjects", "Unlike Simple Present (do/does), 'did' and 'didn't' never change for he/she/it."],
    ["Avoid This Mistake", "Never keep a past-tense verb after 'did' or 'didn't' (say 'Did you go?', never 'Did you went?'; say 'She didn't call', never 'didn't called')."]
  ],
  "fg-u013": [
    ["Action in Progress Earlier", "Use was/were + verb-ing for an activity already in progress at a specific clock time or moment in the past ('At 8 PM yesterday, we were eating dinner')."],
    ["Scene-Setting Background", "Use Past Continuous to set the atmosphere at the beginning of a story before main events unfold."],
    ["Questions & Negatives", "Invert 'was/were' before the subject for questions ('What were you doing?') and use 'wasn't/weren't' for negatives."],
    ["Avoid This Mistake", "Do not use 'was/were + -ing' for short completed events—use it only for ongoing actions, and keep state verbs like 'know' in Simple Past."]
  ],
  "fg-u014": [
    ["Background + Interruption", "Use Past Continuous for the longer ongoing background activity ('I was walking home') and Simple Past for the sudden shorter action ('when my friend called')."],
    ["When vs. While Cues", "Use 'while' (or 'as') before the longer Past Continuous action; use 'when' before the sudden Simple Past interruption."],
    ["Two Sequence Actions", "If two past actions happened one AFTER another (first A finished, then B happened), put BOTH in Simple Past ('I arrived and sat down')."],
    ["Avoid This Mistake", "Check which action took longer so you do not reverse the tenses ('I was cooking when the phone rang', not 'I cooked when the phone was ringing')."]
  ],
  "fg-u015": [
    ["Past Habits & Old States", "Use 'used to + base verb' for repeated past habits or long-term situations that were true before and are NOT true anymore."],
    ["Negatives Without -d", "Form negatives with 'didn't use to + base verb' ('We didn't use to live near the sea')."],
    ["Questions Without -d", "Form questions with 'Did + subject + use to + base verb?' ('Did you use to walk to school?')."],
    ["Avoid This Mistake", "Never use 'used to' for present routines (say 'I usually drink tea', not 'I use to drink tea'), and drop the final -d after 'did/didn't'."]
  ],
  "fg-u016": [
    ["Life Experience Up to Now", "Use 'have/has + past participle (V3)' to ask or talk about general experiences across your life without naming when they happened."],
    ["Questions With Ever", "Place 'ever' right before the past participle in questions ('Have you ever visited Lisbon?')."],
    ["Negatives With Never", "Place 'never' between 'have/has' and V3 with a positive auxiliary ('I've never tried skiing')."],
    ["Avoid This Mistake", "Never combine 'haven't/hasn't' with 'never' in one clause, and do not switch to 'Did you ever...' if asking about open life experience."]
  ],
  "fg-u017": [
    ["Started Past, Still True", "Use Present Perfect ('How long have/has + subject + V3 / been -ing?') for situations that started in the past and continue right up to now."],
    ["State Verbs vs. Actions", "Use Present Perfect Simple for state verbs (know, have, be, own: 'I've known him for six years') and Continuous or Simple for actions ('have lived / have been living')."],
    ["Direct Question Order", "Put 'How long' first, followed immediately by 'have' or 'has' before the subject ('How long has she worked here?')."],
    ["Avoid This Mistake", "Never use Simple Present ('How long do you live here?') or Present Continuous ('I am learning English since two years') for duration up to now."]
  ],
  "fg-u018": [
    ["For + Length of Time", "Use 'for' with a duration count (for 20 minutes, for three weeks, for six years, for a long time)."],
    ["Since + Starting Point", "Use 'since' with a specific starting anchor (since Monday, since 9:00 AM, since 2020, since we met)."],
    ["Ago + Simple Past", "Place 'ago' at the END of a Simple Past sentence to say how far back a finished event happened ('The workshop started two hours ago')."],
    ["Avoid This Mistake", "Never pair 'ago' with Present Perfect (say 'They moved here two years ago', never 'They have moved here two years ago'), and never confuse 'for' with 'since'."]
  ],
  "fg-u019": [
    ["Finished Time = Simple Past", "Always use Simple Past when you mention or mean a finished past time (yesterday, last Friday, in 2019, five minutes ago, when I was young)."],
    ["Present Result = Present Perfect", "Use Present Perfect when an earlier action explains a current result ('I've lost my keys' = I still don't have them now)."],
    ["Unfinished Time Periods", "Use Present Perfect with periods that have not ended yet ('today', 'this week', 'this year', 'so far')."],
    ["Avoid This Mistake", "Never write 'I have finished it yesterday'—the word 'yesterday' closes the timeframe and requires Simple Past."]
  ],
  "fg-u020": [
    ["Just = Moments Ago", "Place 'just' between have/has and V3 to mean a very short time ago ('She has just arrived')."],
    ["Already = Sooner Than Expected", "Place 'already' before V3 (or at the end for emphasis) to show something happened earlier than someone thought ('I've already sent it')."],
    ["Yet = Until Now", "Place 'yet' at the very END of questions ('Have you eaten yet?') and negative statements ('We haven't started yet')."],
    ["Avoid This Mistake", "Do not put 'yet' in positive statements or 'just' at the end of a clause."]
  ],
  "fg-u021": [
    ["Open News With Present Perfect", "Introduce fresh news or a recent change in Present Perfect ('Guess what—I've bought a car!' / 'Someone has painted the wall')."],
    ["Switch to Simple Past for Details", "Once listeners ask 'When?', 'Where?', 'Who?', or 'Why?', switch immediately to Simple Past ('Where did you buy it?')."],
    ["Notice Time Anchors", "Follow-up answers locate the event in the past ('I bought it last Friday'), which triggers Simple Past."],
    ["Avoid This Mistake", "Do not stay stuck in Present Perfect once the conversation shifts to specific past time or location details."]
  ],
  "fg-u022": [
    ["Focus on the Receiver", "Use passive voice (be + past participle V3) when the action or object receiving the action matters more than who did it ('The room is cleaned daily')."],
    ["Present vs. Past Passive", "Form Present Simple Passive with 'am/is/are + V3' and Past Simple Passive with 'was/were + V3'."],
    ["When to Add 'by'", "Omit the doer if obvious or unknown ('My bike was stolen'); add 'by + agent' only when naming the doer adds important detail ('written by a local chef')."],
    ["Avoid This Mistake", "Always use the V3 past participle after 'be', never V2 or base form (say 'It was built', never 'It was build/builded')."]
  ],
  "fg-u023": [
    ["Continuous Passive (Right Now)", "Use 'am/is/are + being + V3' when something is actively being worked on or repaired at this moment ('The road is being paved today')."],
    ["Perfect Passive (Completed Result)", "Use 'have/has + been + V3' to report passive actions completed up to now with present impact ('The documents have been signed')."],
    ["Check Singular vs. Plural", "Match 'is/has' to singular subjects and 'are/have' to plural subjects ('Three emails have been sent')."],
    ["Avoid This Mistake", "Never drop 'being' in continuous passives or confuse 'been' (/bɪn/) with 'being' (/ˈbiːɪŋ/)."]
  ],
  "fg-u024": [
    ["The Be Auxiliary Family", "Pair 'am/is/are/was/were' with verb-ing (active continuous tenses) OR past participle V3 (passive sentences)."],
    ["The Have Auxiliary Family", "Pair 'have/has/had' strictly with past participle V3 to form perfect tenses ('Have you seen her?')."],
    ["The Do Auxiliary Family", "Pair 'do/does/did' strictly with the base verb (V1) in Simple Present and Simple Past questions and negatives."],
    ["Avoid This Mistake", "Never attach a base verb directly after 'is/are' ('They are work') or an -ing verb after 'do/did' ('Did you working?')."]
  ],
  "fg-u025": [
    ["Regular Verbs Match V2 and V3", "For regular verbs, Simple Past (V2) and Past Participle (V3) look identical with -ed ('I walked' / 'I have walked')."],
    ["Simple Past Stands Alone", "Use V2 directly after the subject in affirmative Simple Past with NO helper verb ('She wrote a letter')."],
    ["V3 Needs a Helper", "Use V3 after 'have/has/had' (perfect active) or 'be' (passive): 'She has written' / 'It was written'."],
    ["Avoid This Mistake", "Never use V2 after have/has ('She has wrote') and never use V3 alone as a main past verb ('I seen him yesterday')."]
  ],
  "fg-u026": [
    ["Confirmed Calendar Arrangements", "Use Present Continuous ('am/is/are + verb-ing') when you have already booked, agreed, or scheduled a future plan with time/place fixed."],
    ["Include a Future Time Marker", "Add a future word ('tomorrow', 'tonight', 'next Saturday', 'at 4 PM') so listeners know you mean the future, not right now."],
    ["Natural Everyday Speech", "With movement verbs like 'go' and 'come', Present Continuous sounds far more natural for arrangements than repeating 'going to go'."],
    ["Avoid This Mistake", "Do not use Present Continuous for fixed timetables of buses/trains/classes without human planning—or for weather predictions ('It's going to rain', not 'It's raining tomorrow')."]
  ],
  "fg-u027": [
    ["Personal Intentions", "Use 'am/is/are + going to + base verb' when you have already decided to do something before the conversation ('I'm going to study engineering')."],
    ["Evidence-Based Predictions", "Use 'going to' when current visible clues show something is about to happen ('Look at those dark clouds—it's going to rain')."],
    ["Negatives & Questions", "Place 'not' or invert 'am/is/are' directly on 'be' ('Are you going to call him?', 'She isn't going to stay late')."],
    ["Avoid This Mistake", "Never drop 'am/is/are' before 'going to', and never add -s or -ed to the base verb after 'going to'."]
  ],
  "fg-u028": [
    ["Neutral Future Facts & Opinions", "Use 'will ('ll) / won't + base verb' for general future facts, promises, and expectations without present physical proof ('I think traffic will clear soon')."],
    ["Common Opinion Triggers", "Pair naturally with phrases like 'I think', 'I'm sure', 'probably', 'I expect', and 'I don't think... will'."],
    ["Uniform Modal Form", "'Will' stays identical for every subject (I/he/she/they will) and always takes the bare base verb."],
    ["Avoid This Mistake", "Do not say 'I think it will rains' or 'It wills be late', and use 'won't' (never 'willn't') for negatives."]
  ],
  "fg-u029": [
    ["Instant Decisions at Speaking Time", "Use 'I'll...' when you decide something RIGHT NOW during the conversation ('The phone's ringing—I'll get it!')."],
    ["Offers, Promises & Requests", "Use 'I'll + verb' to offer help or promise ('I'll carry that bag', 'I won't tell anyone') and 'Will you...?' for polite requests."],
    ["Contrast With 'Going To'", "Use 'going to' for a decision made BEFORE speaking; use 'will' for a decision made AS you speak."],
    ["Avoid This Mistake", "Never use Simple Present ('I get the phone now!') for spontaneous offers—English uses 'I'll' almost every time."]
  ],
  "fg-u030": [
    ["50/50 Possibility", "Use 'might + base verb' (or 'may + base verb') to say something is possible in the present or future ('We might visit Fes next month')."],
    ["Negative Uncertainty", "Add 'not' right after 'might' to express possible non-occurrence ('She might not come today')."],
    ["Same Form Across All Subjects", "Never add -s for he/she/it ('He might arrive late') and never place 'to' after 'might'."],
    ["Avoid This Mistake", "Do not use 'mightn't' awkwardly in American speech—prefer 'might not', and remember 'might' replaces 'maybe + will'."]
  ],
  "fg-u031": [
    ["Present Ability & Permission", "Use 'can / can't + base verb' to talk about what you know how to do or are allowed to do now ('She can speak three languages')."],
    ["Past General Ability", "Use 'could / couldn't + base verb' for general past skills or abilities ('I could swim when I was five')."],
    ["Polite Requests", "Start requests with 'Can you...?' (friendly) or 'Could you...?' (extra polite) + base verb ('Could you open the window?')."],
    ["Avoid This Mistake", "Never put 'to' after can/could ('She can to drive' is wrong), and never add -s ('He cans drive' is wrong)."]
  ],
  "fg-u032": [
    ["Strong Duty or Rule", "Use 'must + base verb' to state strong rules, urgent obligations, or strong personal recommendation ('You must wear a seatbelt')."],
    ["Strict Prohibition With Mustn't", "'Mustn't' means it is forbidden—DO NOT do it ('You mustn't park in front of the ambulance gate')."],
    ["Zero 'To' or -s", "Like all modals, 'must' keeps one unchanged form for every subject and takes a bare base verb."],
    ["Avoid This Mistake", "Do not use 'mustn't' to mean 'not necessary'—use 'don't have to' or 'don't need to' when something is optional!"]
  ],
  "fg-u033": [
    ["Friendly Advice & Opinions", "Use 'should / shouldn't + base verb' to give practical advice, suggest improvements, or state what is a good idea ('You should back up your notes')."],
    ["Asking for Guidance", "Invert 'should' before the subject to ask for advice ('Should I email her now or wait?')."],
    ["Pair With 'I Think'", "Soften advice politely with 'I think you should...' or 'I don't think you should...'."],
    ["Avoid This Mistake", "'Should' expresses advice (softer than 'must' or 'have to'), and never takes 'to' after it ('should to go' is wrong)."]
  ],
  "fg-u034": [
    ["External Obligation", "Use 'have to / has to + base verb' when laws, schedules, or outside rules require an action ('I have to wear a uniform')."],
    ["Past & Questions With Do/Did", "Use 'had to' for past necessity and 'Do/Does/Did + subject + have to...?' for questions ('Did you have to wait long?')."],
    ["Not Necessary = Don't Have To", "Use 'don't/doesn't/didn't have to' to say an action is OPTIONAL (not required at all)."],
    ["Avoid This Mistake", "Match 'has to' with he/she/it in affirmative statements, then drop back to 'have to' inside 'Does he have to...?' and 'He doesn't have to...'."]
  ],
  "fg-u035": [
    ["Polite Offers (Would You Like?)", "Use 'Would you like + noun' ('Would you like some water?') or 'Would you like to + verb?' ('Would you like to sit down?') to offer kindly."],
    ["Polite Requests (I'd Like)", "Use 'I'd like' (= I would like) as a softer, more polite version of 'I want' in shops, cafés, and emails."],
    ["Offer Now vs. General Habit", "'Would you like...?' refers to right now; 'Do you like...?' asks what you enjoy in general ('Do you like mint tea?')."],
    ["Avoid This Mistake", "Always put 'to + base verb' after 'would like'—never verb-ing ('I'd like to ask a question', not 'I'd like asking')."]
  ],
  "fg-u036": [
    ["Specific Preference Now", "Use 'I'd rather + base verb' (= I would rather) to express what you prefer to do instead of another choice ('I'd rather stay home tonight')."],
    ["Comparing Two Options", "Add 'than' when naming the rejected alternative ('I'd rather walk than take a taxi')."],
    ["Negatives & Questions", "Put 'not' directly before the base verb ('I'd rather not go out'), and ask 'Would you rather + base verb...?'."],
    ["Avoid This Mistake", "Never put 'to' after 'would rather' (say 'I'd rather wait', not 'I'd rather to wait'—contrast with 'I'd prefer to wait')."]
  ],
  "fg-u037": [
    ["Direct Commands & Instructions", "Start affirmative imperatives with the plain base verb with no subject ('Open page 12', 'Have a nice trip!')."],
    ["Negative Warnings", "Place 'Don't' directly before the base verb to warn or tell someone not to do something ('Don't forget your passport')."],
    ["Group Suggestions With Let's", "Use 'Let's + base verb' ('Let's take a break') and 'Let's not + base verb' ('Let's not rush') to invite everyone together."],
    ["Avoid This Mistake", "Add 'please' to soften imperatives politely, and never say 'Doesn't worry!'—always 'Don't worry!'."]
  ],
  "fg-u038": [
    ["Introducing What Exists", "Use 'There is' / 'There are' to state that someone or something exists in a location—never start with bare 'Is a book on the desk'."],
    ["Match Number to the Noun After", "Use 'There is ('s)' for singular and uncountable nouns ('There is some milk'), and 'There are' for plural nouns ('There are three chairs')."],
    ["Questions & Negatives", "Invert 'Is there...?' / 'Are there...?' (with 'any' in plurals/uncountables) and negate with 'There isn't / There aren't'."],
    ["Avoid This Mistake", "Do not confuse 'there is/are' (existence) with 'it is' (identifying or describing a specific thing already mentioned)."]
  ],
  "fg-u039": [
    ["Past Existence", "Use 'There was' (singular/uncountable) and 'There were' (plural) for past events and scenes ('There were 40 guests at the hall')."],
    ["Recent Changes Up to Now", "Use 'There has been' (singular) and 'There have been' (plural) for existence/events over time up to now ('There has been a huge improvement')."],
    ["Future Existence", "Use 'There will be' (or 'There's going to be') to state planned or expected future events ('There will be a short quiz Friday')."],
    ["Avoid This Mistake", "Always look AFTER the verb at the main noun to choose singular vs. plural ('has been a problem' vs. 'have been three delays')."]
  ],
  "fg-u040": [
    ["Dummy Subject Required", "English sentences cannot skip a subject—use empty 'It' to introduce clock time, days, dates, weather, and distances ('It is Tuesday', 'It's two miles away')."],
    ["Talking About Weather", "Use 'It is + adjective' ('It's sunny') or 'It' + weather verb ('It rains a lot here'), not 'There is rain today' awkwardly."],
    ["Opinion Pattern (It Is + Adj + To)", "Evaluate an action smoothly with 'It is + adjective + to + base verb' ('It's easy to learn when you practice daily')."],
    ["Avoid This Mistake", "Distinguish 'It's raining' (weather action right now) from 'There is rain in the forecast' (existence of something)."]
  ],
  "fg-u041": [
    ["Avoid Repeating Full Verbs", "Answer yes/no questions or contrast clauses cleanly by stopping right after the auxiliary ('Yes, I do', 'She can, but I can't')."],
    ["Match the Exact Auxiliary Family", "Reply with am/is/are/was/were, do/does/did, have/has, or the same modal (can/will/should) used in the prompt."],
    ["Full Affirmative Forms", "Never contract positive short replies—say 'Yes, she is' or 'Yes, we have', never 'Yes, she's' or 'Yes, we've'."],
    ["Avoid This Mistake", "Do not use 'Yes, I do' to reply to a 'be' question ('Are you ready?' -> 'Yes, I am', not 'Yes, I do')."]
  ],
  "fg-u042": [
    ["Reply Questions Show Interest", "Echo an affirmative remark with a positive question ('I saw Leila.' -> 'Oh, did you?') or negative with negative ('I didn't see it.' -> 'Didn't you?')."],
    ["Tag Questions Reverse Polarity", "Attach a negative tag after a positive sentence ('It's warm, isn't it?') and a positive tag after a negative sentence ('You aren't tired, are you?')."],
    ["Keep Subject Pronouns in Tags", "Always finish tags with a pronoun (he, she, it, they, there), never repeat the full noun ('Your brother called, didn't he?')."],
    ["Avoid This Mistake", "Never answer 'Oh, you saw?' as a reply question—use the matching auxiliary ('Oh, did you?')."]
  ],
  "fg-u043": [
    ["Positive Agreement (Too / So)", "Agree with an affirmative statement using '... , too' at the end ('I'm tired.' -> 'I am, too') OR 'So + aux + subject' ('So am I')."],
    ["Negative Agreement (Either / Neither)", "Agree with a negative statement using '... either' with a negative aux ('I don't either') OR 'Neither + positive aux + subject' ('Neither do I')."],
    ["Inversion Order After So/Neither", "Always place the auxiliary BEFORE the subject after 'so' and 'neither' ('So can we', 'Neither did Karim')."],
    ["Avoid This Mistake", "Never combine 'neither' with a negative auxiliary (say 'Neither have I', NEVER 'Neither haven't I'), and never use 'too' in negative agreements."]
  ],
  "fg-u044": [
    ["Attach 'Not' to Auxiliaries", "Form negatives directly on 'be', 'have' (perfect), and modals (can, will, should, must) by adding 'not' or -n't."],
    ["Insert Do/Does/Did in Simple Tenses", "When Simple Present or Simple Past has no auxiliary (no 'be' or modal), insert 'don't', 'doesn't', or 'didn't' + base verb."],
    ["One Negative Per Clause", "Keep the main verb positive once you add don't/doesn't/didn't ('She didn't buy anything')."],
    ["Avoid This Mistake", "Never put 'no' or 'not' directly in front of a main verb ('I not like it' is wrong; say 'I don't like it')."]
  ],
  "fg-u045": [
    ["Put First Auxiliary Before Subject", "In English questions, invert ONLY the first auxiliary/modal verb before the subject ('Have you been waiting?', 'Why didn't she call?')."],
    ["Be Needs No Do/Did", "Invert 'am/is/are/was/were' directly before the subject when 'be' is the main verb ('Was the exam hard?')."],
    ["Insert Do/Does/Did When Missing", "If the statement has only a plain action verb in Simple Present or Simple Past, insert do/does/did before the subject + base verb."],
    ["Avoid This Mistake", "Never invert two verbs together or leave statement order after a Wh-word ('Where she works?' is wrong; say 'Where does she work?')."]
  ],
  "fg-u046": [
    ["Subject Questions (Who/What Does It)", "When 'Who' or 'What' IS the doer/subject, go straight to the conjugated verb with NO do/does/did ('Who called you?', 'What happened?')."],
    ["Object Questions (Do/Does/Did)", "When 'Who' or 'What' asks about the receiver/object and another subject follows, keep do/does/did ('Who did you call?')."],
    ["Check What Follows Who/What", "If another person/noun comes right after Who/What ('Who ___ YOU see?'), it's an object question and needs do/did."],
    ["Avoid This Mistake", "Do not insert 'did' into subject questions (say 'Who broke the cup?', never 'Who did break the cup?' in neutral questions)."]
  ],
  "fg-u047": [
    ["Keep Verb + Preposition Connected", "In natural spoken Wh-questions, keep prepositions at the END right after their verb ('Where are you from?', 'Who are you waiting for?')."],
    ["Common Preposition Pairs", "Match everyday pairings cleanly: talk TO, listen TO, look AT, wait FOR, look FOR, work WITH, come FROM."],
    ["Asking for Descriptions (What... Like?)", "Use 'What + is/are/was/were + subject + like?' to ask about personality, appearance, weather, or quality ('What's your new boss like?')."],
    ["Avoid This Mistake", "Do not drop the end preposition ('Who are you looking?' is wrong; say 'Who are you looking for?'), and never put 'like' inside the answer ('She is very kind', not 'She is like kind')."]
  ],
  "fg-u048": [
    ["What = Wide Open Choice", "Use 'What (+ noun)?' when there are many or unlimited possible answers ('What color do you prefer?', 'What time is it?')."],
    ["Which = Limited Known Set", "Use 'Which (+ noun / of)?' when choosing from a small visible or known group ('Which bus goes downtown—#4 or #7?')."],
    ["How + Adjective / Adverb", "Combine 'How' with adjectives or adverbs to ask about measurements, frequency, distance, cost, or age ('How far?', 'How often?', 'How long?')."],
    ["Avoid This Mistake", "Remember that 'What' and 'Which' work for both people and things before nouns ('Which student won?'), while 'Who' stands alone for people."]
  ],
  "fg-u049": [
    ["Dummy 'It Takes' Pattern", "Ask and answer about required duration with 'It takes / took / will take (+ person) + time + to + base verb'."],
    ["Question Form Across Tenses", "Ask 'How long does it take...?' (routine), 'How long did it take...?' (past), and 'How long will it take...?' (future)."],
    ["Personal Version (It Takes Me...)", "Place the person pronoun right after 'take' ('It took me twenty minutes to find parking')."],
    ["Avoid This Mistake", "Never omit dummy 'It' or replace it with 'There takes 15 minutes'—always start with 'It takes...'."]
  ],
  "fg-u050": [
    ["Switch to Statement Order", "After polite or uncertain openings ('Do you know...', 'Could you tell me...', 'I don't know...'), place SUBJECT BEFORE VERB ('Do you know where the station is?')."],
    ["Drop Do / Does / Did", "Remove auxiliary do/does/did inside the second part and conjugate the main verb normally ('Do you know when she arrived?')."],
    ["Use If / Whether for Yes/No", "When there is no Wh-word, join the embedded clause using 'if' or 'whether' ('I don't know if the café is open')."],
    ["Avoid This Mistake", "Never keep double question inversion ('Could you tell me where is the exit?' is wrong; say 'where the exit is')."]
  ],
  "fg-u051": [
    ["Say vs. Tell Object Rule", "'Say' never takes a person directly ('She said that she was ready' or 'said to me'); 'Tell' MUST take a person directly ('He told me that...')."],
    ["Backshift One Step in Past Reports", "When the reporting verb is past ('said/told'), present verbs usually shift back: am/is -> was, are -> were, do/does -> did, can -> could, will -> would."],
    ["Optional 'That'", "In everyday conversation, 'that' after 'said' or 'told me' can be included or omitted cleanly."],
    ["Avoid This Mistake", "Never write 'He said me he was tired' or 'She told that she arrived'—always match 'say (to me)' vs. 'tell me'."]
  ],
  "fg-u052": [
    ["Bare Infinitive (No 'To')", "Use plain base verbs (go, work, do) after modals and helpers (can, will, should, must, didn't, doesn't)."],
    ["To-Infinitive (to + Verb)", "Use 'to + base verb' after future-facing intention/plan verbs (want, need, hope, plan, decide, would like, going to, have to)."],
    ["Gerund / -ing Form", "Use 'verb-ing' after continuous 'be', prepositions (good at cooking), and activity verbs (enjoy, finish, mind, suggest, stop)."],
    ["Avoid This Mistake", "Never write 'I must to go' or 'She enjoys to cook'—learn which verbs lock into bare V1, to-V1, or V-ing."]
  ],
  "fg-u053": [
    ["Verbs Taking 'to + V1'", "Follow want, need, hope, decide, plan, forget, learn, offer, and promise with 'to + base verb' ('They decided to stay')."],
    ["Verbs Taking '-ing'", "Follow enjoy, mind, finish, stop, suggest, keep, and avoid with 'verb-ing' ('Do you mind opening the window?')."],
    ["Verbs Taking Both", "Verbs like begin, start, continue, like, love, and hate work cleanly with either form, though 'would like/love/prefer' always requires 'to + V1'."],
    ["Avoid This Mistake", "Watch out for 'would like' vs. 'like': say 'I like swimming / to swim', but ONLY 'I would like to swim'."]
  ],
  "fg-u054": [
    ["Verb + Object + to + V1", "Use 'verb + person + to + base verb' with want, ask, tell, advise, remind, and expect ('I told you to lock the door')."],
    ["Negative Commands Reported", "Put 'not' directly BEFORE 'to' ('She asked us not to make noise')."],
    ["No 'To' With Make and Let", "Use 'make/let + person + bare base verb' with NO 'to' ('The coach let us leave early', 'That film made me cry')."],
    ["Avoid This Mistake", "Never use a 'that' clause after 'want' ('I want that you come' is wrong; always say 'I want you to come')."]
  ],
  "fg-u055": [
    ["To + Verb Expresses Purpose", "Explain WHY someone performs an action using 'to + base verb' ('I went to the library to study')."],
    ["For + Noun Expresses Purpose", "Use 'for' ONLY before a noun or noun phrase ('We stopped at the café for coffee', 'She wears glasses for reading')."],
    ["Short Answers to 'Why?'", "Reply cleanly with 'To + base verb' ('Why did you call?' -> 'To check your schedule')."],
    ["Avoid This Mistake", "Never say 'for to study' or 'for study' when stating a person's purpose—always use 'to + base verb'."]
  ],
  "fg-u056": [
    ["Go To + Destinations", "Use 'go to + place' for cities, stores, school, work, and events ('go to the station', 'go to bed')—except 'go home' (no 'to')."],
    ["Go On + Trips & Organized Events", "Pair 'go on' with vacation, a trip, a tour, a cruise, or strike ('They're going on vacation next week')."],
    ["Go For + Short Breaks", "Pair 'go for' with a walk, a run, a swim, a coffee, or lunch ('Let's go for a walk after lunch')."],
    ["Go + -ing for Activities", "Use 'go + verb-ing' for shopping and outdoor sports ('go shopping, go swimming, go cycling, go hiking')."]
  ],
  "fg-u057": [
    ["Get + Noun = Receive or Buy", "Use 'get + noun' to mean receive, obtain, buy, or fetch ('I got an email', 'Let's get some fruit')."],
    ["Get + Adjective = Become", "Pair 'get' with adjectives to describe changing states ('get hungry, get dark, get better, get tired, get married')."],
    ["Get To + Place = Arrive", "Use 'get to + destination' to mean arrive ('What time did you get to the airport?')."],
    ["Avoid This Mistake", "Drop 'to' before 'home', 'here', and 'there'—always say 'get home', never 'get to home'."]
  ],
  "fg-u058": [
    ["Do = Tasks, Duties & Effort", "Use 'do' for general actions, chores, study tasks, and exercise ('do homework, do the dishes, do research, do your best')."],
    ["Make = Create, Build or Cause", "Use 'make' when producing an object, food, sound, or decision ('make coffee, make a plan, make a noise, make progress')."],
    ["High-Frequency Exceptions", "Memorize fixed favorites: DO a favor, DO business, DO well vs. MAKE a mistake, MAKE friends, MAKE money, MAKE a phone call."],
    ["Avoid This Mistake", "Watch out for direct translations—never say 'do a mistake' or 'make your homework'; keep 'make a mistake' and 'do homework' paired correctly."]
  ],
  "fg-u059": [
    ["Possession & Relationships", "Use 'have' (often matching 'have got' in present) for family, things you own, and health states ('I have two cousins', 'He has a cold')."],
    ["Meals, Drinks & Breaks", "Use 'have' (NOT 'take' or 'make') for daily meals and drinks ('have breakfast, have lunch, have tea, have a snack')."],
    ["Activities & Experiences", "Use 'have' with a shower/bath, a look, a chat, a party, a rest, a good time, and difficulty ('Have a great weekend!')."],
    ["Continuous Allowed for Actions", "While static possession stays Simple ('I have a bike'), action uses of 'have' CAN use Continuous ('We're having dinner right now')."]
  ],
  "fg-u060": [
    ["Subject Pronouns Before Verbs", "Use I, you, he, she, it, we, they as the subject doing or experiencing the verb ('She called early')."],
    ["Object Pronouns After Verbs", "Use me, you, him, her, it, us, them right after action verbs ('Please help us', 'I saw him yesterday')."],
    ["Object Pronouns After Prepositions", "Always use object forms after prepositions like to, for, with, from, between, and at ('Come with me', 'Between you and me')."],
    ["Avoid This Mistake", "In paired phrases, test each pronoun alone—say 'She invited Omar and me' (never 'Omar and I'), because 'She invited me' is correct."]
  ],
  "fg-u061": [
    ["Always Followed by a Noun", "Use possessive determiners (my, your, his, her, its, our, their) directly before a noun—they never stand alone."],
    ["Match the Owner, Not the Item", "Use 'his' whenever the owner is male and 'her' whenever the owner is female, even if the owned item changes ('Sara and her brother')."],
    ["Never Add Plural -s", "Possessive determiners stay singular even with plural nouns ('my keys', 'their books', never 'theirs books')."],
    ["Avoid This Mistake", "Never confuse possessive 'its' (no apostrophe: 'the café and its menu') with 'it's' (= 'it is' / 'it has')."]
  ],
  "fg-u062": [
    ["Stand-Alone Pronouns", "Use mine, yours, his, hers, ours, and theirs WITHOUT a noun right after them ('This bag is mine', 'Hers is on the desk')."],
    ["'A Friend of Mine'", "Follow 'of' with possessive pronouns—not object pronouns ('a friend of mine', 'a colleague of hers')."],
    ["Asking About Ownership", "Ask 'Whose + (noun) + be...?' to find the owner ('Whose phone is this?')."],
    ["Avoid This Mistake", "Never confuse 'Whose' (ownership) with 'Who's' (Who is / Who has), and never add a noun directly after 'mine/yours/hers/theirs'."]
  ],
  "fg-u063": [
    ["Choose by Sentence Position", "Match the role cleanly: Subject (I/we/she/they) -> Object (me/us/her/them) -> Before Noun (my/our/her/their) -> Standalone (mine/ours/hers/theirs)."],
    ["Check Before vs. After the Verb", "Before the verb takes Subject ('They arrived'); after the verb or preposition takes Object ('Send it to them')."],
    ["Avoid Repeating Nouns", "Replace 'my coat' with 'mine' once both speakers already know the noun being discussed ('My coat is warm; yours is lighter')."],
    ["Avoid This Mistake", "Never put 'the' before possessive words (say 'my sister', never 'the my sister')."]
  ],
  "fg-u064": [
    ["Same Doer and Receiver", "Use myself, yourself, himself, herself, itself, ourselves, yourselves, or themselves when the subject acts on itself ('He cut himself', 'I taught myself')."],
    ["By Myself = Alone", "Use 'by + reflexive pronoun' to mean alone or without help ('She traveled by herself')."],
    ["Each Other = Mutual Two-Way", "Use 'each other' when two people perform an action mutually on one another ('We looked at each other and smiled')."],
    ["Avoid This Mistake", "Never confuse 'themselves' (acting on themselves) with 'each other' (mutual), and note everyday verbs like 'feel', 'relax', and 'concentrate' rarely take reflexives."]
  ],
  "fg-u065": [
    ["Singular Owner + 's", "Add apostrophe + s ('s) to singular nouns and irregular plurals to show ownership ('Kate's camera', 'the children's books')."],
    ["Plural -s + Apostrophe Only", "When a plural noun already ends in -s, add ONLY an apostrophe at the end ('my parents' house', 'students' scores')."],
    ["Time Expressions Too", "Use 's for natural time phrases ('today's lesson', 'a two weeks' break', 'tomorrow's meeting')."],
    ["Things Usually Use 'of'", "For inanimate objects and buildings, prefer 'the ... of the ...' ('the name of the street', 'the roof of the car') rather than 'the car's roof'."]
  ],
  "fg-u066": [
    ["Count by Sound, Not Spelling", "Use 'a' before a consonant SOUND ('a book', 'a university' starts with /j/) and 'an' before a vowel SOUND ('an email', 'an hour' starts with silent h)."],
    ["One Non-Specific Item", "Use 'a/an' before singular countable nouns when naming one example or mentioning something for the first time ('I bought a notebook')."],
    ["Jobs & Per-Unit Rates", "Always include 'a/an' when stating someone's profession ('She's an architect') or rate ('three times a week', '$5 a kilo')."],
    ["Avoid This Mistake", "Never leave singular countable nouns bare without a determiner, and never put 'a/an' before plural or uncountable nouns."]
  ],
  "fg-u067": [
    ["Regular Plural Spellings", "Most nouns add -s (trains); nouns ending in -s/-sh/-ch/-x add -es (buses, boxes); consonant + y turns to -ies (city -> cities)."],
    ["Common Irregular Plurals", "Memorize high-frequency irregular plurals: man->men, woman->women, child->children, foot->feet, tooth->teeth, mouse->mice, person->people."],
    ["Always-Plural Pair Nouns", "Treat two-part items as plural with plural verbs ('My glasses are new', 'These scissors are sharp', 'a pair of jeans')."],
    ["Avoid This Mistake", "Never add -s to irregular plurals (never 'childrens', 'peoples' in normal counts, or 'womens') and never leave a singular countable noun without a/the/my."]
  ],
  "fg-u068": [
    ["Countable vs. Uncountable Basics", "Countable nouns have singular and plural forms (one bottle, two bottles). Uncountable nouns represent substances or ideas treated as one mass (water, music, work)."],
    ["Key Uncountable Nouns", "Treat advice, information, news, luggage, furniture, bread, rice, traffic, and weather as UNCOUNTABLE singulars taking singular verbs ('The news is good!')."],
    ["How to Measure Uncountables", "Use container or unit phrases to count them ('a bottle of water', 'two pieces of advice', 'a loaf of bread')."],
    ["Avoid This Mistake", "Never use 'a/an' or add plural -s to uncountable nouns (never 'an advice', 'many informations', or 'luggages')."]
  ],
  "fg-u069": [
    ["Dual-Behavior Nouns", "Many everyday words switch between countable and uncountable with a clear shift in meaning ('a cake' = one whole cake vs. 'some cake' = a portion)."],
    ["Material vs. Individual Object", "Use 'a/an' for a specific single item ('a paper' = newspaper/essay, 'a glass' = drinking glass) and zero article for the material ('paper', 'glass')."],
    ["Drinks in Cafés", "Drinks like coffee, tea, and juice are normally uncountable ('I drink coffee'), but work countably when ordering servings ('Two coffees, please')."],
    ["Avoid This Mistake", "Keep general experiences uncountable ('great work', 'interesting hair', 'good weather') even when the same noun could be plural in another sense ('a work of art', 'two gray hairs')."]
  ],
  "fg-u070": [
    ["First Mention vs. Known Item", "Introduce something new with 'a/an' ('I saw a dog'), then switch to 'the' once both speaker and listener know which one ('The dog looked friendly')."],
    ["Only One in Context", "Use 'the' when the situation points clearly to one specific item ('Close the door', 'Look at the floor', 'Where's the bathroom?')."],
    ["Shared General Institutions", "Use 'the' when both people understand which local spot or service is meant ('I'm going to the bank / the post office / the dentist')."],
    ["Avoid This Mistake", "Do not use 'the' when any one example works ('Can you lend me a pen?'), and never leave singular countables bare."]
  ],
  "fg-u071": [
    ["Unique Natural Worlds", "Always use 'the' before unique one-of-a-kind things ('the sun', 'the moon', 'the sky', 'the earth', 'the internet', 'the world')."],
    ["Fixed Expressions With 'The'", "Keep 'the' in expressions like 'the same', 'the top / bottom / middle / end', and directions ('on the left / right', 'in the north')."],
    ["Media & Musical Instruments", "Say 'listen to the radio' and 'play the piano/guitar' (with 'the'), whereas 'watch TV' normally drops 'the'."],
    ["Superlatives & Ordinals", "Include 'the' before superlatives ('the best score') and ranking ordinals ('the first floor')."]
  ],
  "fg-u072": [
    ["No 'The' for Daily Purpose", "Drop 'the' when talking about the core everyday purpose of home, work, school, university, bed, church, or hospital ('go to work', 'in bed', 'at university')."],
    ["Zero Preposition Before Home", "With movement verbs (go, come, get, arrive), say 'go home' and 'get home' with NO 'to' and NO 'the'."],
    ["Use 'The' for City Venues", "Keep 'the' for entertainment, transit, and service places ('at the movies', 'at the theater', 'at the station', 'at the bank')."],
    ["Avoid This Mistake", "Never say 'go to the home' or 'at the work' in normal conversation—keep 'at home', 'at work', and 'at school' clean."]
  ],
  "fg-u073": [
    ["General Ideas Take Zero 'The'", "When speaking about an entire category in general, use plural or uncountable nouns with NO 'the' ('I love music', 'Dogs are friendly', 'Exams can be stressful')."],
    ["Specific Subset Takes 'The'", "Add 'the' ONLY when narrowing down to a particular identified group ('The music at that café was soothing', 'Pass me the books on the desk')."],
    ["Applies to Abstract Nouns Too", "Concepts like life, love, happiness, history, and science stay article-free when general ('Life is full of surprises')."],
    ["Avoid This Mistake", "Do not translate article habits literally into English—say 'I hate traffic' and 'Children learn fast', never 'the traffic' or 'the children' for all children everywhere."]
  ],
  "fg-u074": [
    ["No 'The' With Most Places", "Drop 'the' before continents (Africa), most single countries (Morocco, Japan), cities (Rabat), streets (Main Street), parks, and single mountains."],
    ["Use 'The' for Plural & Compound Countries", "Keep 'the' before country names that are plural or contain Republic, Kingdom, or States ('the United States', 'the UK', 'the Netherlands', 'the Philippines')."],
    ["Use 'The' for Water & Mountain Ranges", "Always include 'the' before oceans, seas, rivers, canals, deserts, and mountain chains ('the Atlantic', 'the Sahara', 'the Atlas Mountains')."],
    ["Named Buildings & Hotels", "Include 'the' before most hotels, theaters, museums, and monuments ('the Louvre', 'the Ritz Hotel'), unless named after a person + St./Square."]
  ],
  "fg-u075": [
    ["Near vs. Far", "Point to items or moments close to you in space or time with 'this' (singular) and 'these' (plural); point to farther items or past moments with 'that' and 'those'."],
    ["Singular vs. Plural Check", "Pair 'this/that' strictly with singular or uncountable nouns ('this water', 'that hotel') and 'these/those' strictly with plural nouns ('these emails')."],
    ["Before Nouns or Alone", "Use all four either before a noun ('these notes') or by themselves as pronouns ('Who did that?', 'Look at these!')."],
    ["Phone & Time Conventions", "On phone calls say 'This is Nadia speaking'; for things that just happened say 'That was great!'."]
  ],
  "fg-u076": [
    ["Replace Repeated Countables", "Use 'one' (singular) and 'ones' (plural) to avoid repeating a countable noun already clear from context ('a green one', 'the large ones')."],
    ["Determiners Before One/Ones", "Use 'a/an + adjective + one' ('an easier one'), or 'the/this/that + one', and 'these/those/the + adjective + ones'."],
    ["'Which One?' Questions", "Ask 'Which one would you prefer?' when choosing a single item from visible options."],
    ["Avoid This Mistake", "Never drop 'one' after 'a/an + adjective' (never 'a blue', always 'a blue one'), and NEVER use 'one' to replace an uncountable noun ('fresh milk', not 'fresh one')."]
  ],
  "fg-u077": [
    ["Positive Sentences Use 'Some'", "Use 'some' before plural and uncountable nouns in affirmative statements ('I bought some apples', 'There's some coffee left')."],
    ["Negatives & Questions Use 'Any'", "Use 'any' in negative statements ('We don't have any sugar') and general open questions ('Do you have any questions?')."],
    ["Polite Offers & Requests Exception", "Switch back to 'some' inside questions when offering or asking politely for something ('Would you like some tea?', 'Could I have some water?')."],
    ["Standalone Pronouns Too", "Both 'some' and 'any' can stand alone when the noun is already understood ('Need paper? Yes, take some')."]
  ],
  "fg-u078": [
    ["Two Ways to Say Zero", "Express zero quantity with EITHER negative verb + any + noun ('I don't have any cash') OR positive verb + no + noun ('I have no cash')."],
    ["Standalone 'None'", "When NO noun follows, use 'none' alone ('How many tickets are left?' -> 'None.' or 'None of them')."],
    ["'No' Can Open a Subject", "Begin sentences cleanly with 'No + noun' ('No buses run after midnight', 'No problem!')."],
    ["Avoid This Mistake", "Never write double negatives ('I don't have no time' is incorrect—say 'I don't have any time' or 'I have no time'), and never end a reply with bare 'No' instead of 'None'."]
  ],
  "fg-u079": [
    ["Any- vs. No- Compounds", "Pair anybody/anyone/anything/anywhere with a NEGATIVE verb ('I didn't see anyone'); pair nobody/no one/nothing/nowhere with a POSITIVE verb ('Nobody called')."],
    ["Person, Thing & Place", "Use -body or -one for people (identical meaning), -thing for objects/ideas, and -where for places."],
    ["Always Singular Verb", "Even when meaning feels plural, use a singular verb after all these words ('Nobody is outside', 'Nothing was broken')."],
    ["Avoid This Mistake", "Never mix 'didn't' with 'nobody/nothing' ('We didn't say nothing' -> 'We didn't say anything' or 'We said nothing')."]
  ],
  "fg-u080": [
    ["Positive vs. Negative/Question Stems", "Follow the some/any/no rule: someone/something/somewhere (positive & offers), anyone/anything/anywhere (negatives/questions), everyone/everything/everywhere (all)."],
    ["Singular Verb Agreement", "All -body, -one, -thing, and -where pronouns take singular verbs ('Everybody is ready', 'Everything looks clean')."],
    ["Adjectives Go AFTER", "Place describing adjectives AFTER these pronouns ('something interesting', 'somewhere quiet', 'nothing special')."],
    ["Infinitives Follow Smoothly", "Add 'to + verb' right after them to express purpose ('I need something to write with', 'Nowhere to sit')."]
  ],
  "fg-u081": [
    ["Every + Singular Countable", "Use 'every' ONLY before a singular countable noun with a singular verb ('Every student has a workbook', 'Every morning')."],
    ["All + Plural or Uncountable", "Use 'all' with plural countables ('All students are invited') or uncountables ('All the water'), or alone ('Everything' = all things)."],
    ["Every Day vs. All Day", "'Every day' means daily (Mon, Tue, Wed...); 'all day' (no 'the') means continuously from morning until night ('She studied all day')."],
    ["Avoid This Mistake", "Never put 'the' or a plural noun after 'every' (never 'every the students' or 'every peoples')."]
  ],
  "fg-u082": [
    ["No 'Of' for General Nouns", "Use 'all / most / some / any / no + noun' directly without 'of' when speaking generally ('Most people enjoy music', 'Some coffee is decaf')."],
    ["Add 'Of' Before Specific Determiners", "Insert 'of' before 'the', 'my/your/their', 'this/that/these/those', or pronouns ('Most of the students in our class', 'Some of my friends')."],
    ["Pronoun Objects Required", "Before object pronouns (us, you, them), 'of' is mandatory and 'none' replaces 'no' ('All of us', 'None of them')."],
    ["All (of) Exception", "'All' is flexible before determiners—you can say both 'All the rooms' and 'All of the rooms' (though 'all of them' still requires 'of')."]
  ],
  "fg-u083": [
    ["Strictly for TWO Choices", "Use 'both' (A + B), 'either' (A or B), and 'neither' (not A and not B) ONLY when comparing two options."],
    ["Noun & Verb Agreement", "Follow 'both' with plural nouns/verbs ('Both options work'); follow 'either/neither + singular noun' with singular verbs ('Neither answer is wrong')."],
    ["Paired Connectors", "Match correlative pairs cleanly: 'both X and Y', 'either X or Y', and 'neither X nor Y' (with positive verbs!)."],
    ["'Of + Plural Determiner'", "With 'the/my/these + plural noun' or 'us/them', add 'of': 'both (of) my parents', 'either of the routes', 'neither of them'."]
  ],
  "fg-u084": [
    ["A Lot Of Fits Everywhere", "Use 'a lot of' (or casual 'lots of') comfortably with both plural and uncountable nouns across positives, negatives, and questions."],
    ["Many + Plural Countables", "Pair 'many' strictly with plural countable nouns, especially in questions, negatives, and formal prose ('How many cousins do you have?')."],
    ["Much + Uncountables", "Pair 'much' strictly with uncountable nouns in negatives and questions ('We don't have much time left', 'How much sugar?')."],
    ["Avoid This Mistake", "In ordinary positive statements, avoid bare 'much' ('I have much homework' sounds unnatural—say 'a lot of homework')."]
  ],
  "fg-u085": [
    ["Uncountable vs. Countable Split", "Pair '(a) little' strictly with uncountable nouns (water, time, money) and '(a) few' strictly with plural countable nouns (friends, minutes, books)."],
    ["With 'a' = Optimistic Enough", "'A little' and 'a few' mean 'some—enough to be helpful' ('I have a little time, so let's review!')."],
    ["Without 'a' = Scarcity Alert", "'Little' and 'few' highlight shortage ('almost none—not enough': 'Few visitors arrived because of the storm')."],
    ["Avoid This Mistake", "Soften bare 'little/few' in everyday conversation with 'very' ('very little time', 'very few chairs'), and never write 'a few water' or 'a little chairs'."]
  ],
  "fg-u086": [
    ["Before Nouns & After Linking Verbs", "Place adjectives directly BEFORE nouns ('a quiet street') or AFTER linking verbs like be, look, feel, smell, taste, and sound ('The soup tastes delicious')."],
    ["Never Pluralize Adjectives", "English adjectives keep the exact same form for singular and plural nouns ('green apples', never 'greens apples')."],
    ["Adjective Order (Opinion Before Fact)", "When stacking adjectives before a noun, place opinion adjectives first and fact adjectives (size, age, color, material) closer to the noun ('a lovely wooden table')."],
    ["-ing Cause vs. -ed Feeling", "Use -ing adjectives to describe what causes a feeling ('an interesting class') and -ed adjectives for how a person feels ('I am interested')."]
  ],
  "fg-u087": [
    ["Adverbs Modify Actions & Qualities", "While adjectives describe nouns ('a careful driver'), adverbs tell HOW, WHEN, or HOW MUCH ('drives carefully', 'spoke clearly')."],
    ["Regular -ly Formation", "Form most manner adverbs by adding -ly to the adjective (quick->quickly, careful->carefully, easy->easily, terrible->terribly)."],
    ["Key Irregular & Unchanged Forms", "The adverb for 'good' is 'well' ('He speaks English well'). Keep fast, hard, late, and early identical for both adjective and adverb ('runs fast', NOT 'fastly')."],
    ["Avoid This Mistake", "Notice 'hardly' means 'almost not at all', NOT 'with effort'—always say 'She works hard', never 'She works hardly'."]
  ],
  "fg-u088": [
    ["Short Words Take -er", "Add -er to 1-syllable adjectives (tall->taller, nice->nicer) and 2-syllable adjectives ending in -y (easy->easier, happy->happier)."],
    ["Short-Vowel Doubling", "Double a single final consonant after one short vowel (big->bigger, hot->hotter, thin->thinner)."],
    ["Longer Words Take More", "Use 'more + adjective/adverb' for adjectives of 2+ syllables not ending in -y ('more expensive', 'more comfortable') and -ly adverbs ('more carefully')."],
    ["Key Irregulars", "Memorize good->better, bad->worse, and far->farther/further (never write 'more better' or 'gooder')."]
  ],
  "fg-u089": [
    ["Connect With Than", "Always use 'than'—never 'that', 'as', or 'from'—to introduce the second item in a comparison ('Madrid is warmer than London')."],
    ["Natural Pronouns After Than", "In everyday speech use object pronouns ('older than me'); in formal clarity use subject + auxiliary ('older than I am', 'works faster than he does')."],
    ["Modify the Size of the Gap", "Place 'much / a lot / far' before a comparative for big gaps ('far easier') and 'a bit / a little / slightly' for small gaps ('a little cheaper')."],
    ["Avoid This Mistake", "Do not stack 'more' onto an -er word (never 'more faster'), and make sure you compare matching items ('my city's weather' vs. 'your city's weather')."]
  ],
  "fg-u090": [
    ["Expressing Equality & Inequality", "Say two things are equal with 'as + adjective/adverb + as' and unequal with 'not as + adjective/adverb + as' ('Today isn't as cold as yesterday')."],
    ["Keep the Base Form Inside", "ALWAYS keep the plain unmodified adjective or adverb between 'as ... as'—never insert -er or 'more' ('as tall as', NOT 'as taller as')."],
    ["Quantifying Noun Comparisons", "Compare quantities cleanly with 'as many + plural + as' and 'as much + uncountable + as' ('twice as much time as last week')."],
    ["Pronoun Choice After As", "Just like 'than', say 'as fast as me' in casual conversation or 'as fast as I am' in formal style."]
  ],
  "fg-u091": [
    ["Always Use 'The' (or Possessive)", "Place 'the' (or 'my/our/best') before superlatives when naming the #1 across three or more items ('the oldest tree', 'my best score')."],
    ["Short -est vs. Long 'The Most'", "Add -est to 1-syllable and -y adjectives (the easiest, the biggest) and use 'the most + adjective' for longer words (the most interesting)."],
    ["Common Irregular Superlatives", "Use 'the best' (good), 'the worst' (bad), and 'the farthest/furthest' (far) without -est or 'most'."],
    ["Pair With 'In' for Places", "Follow superlatives with 'in' for places/groups ('the tallest building in the city') and 'of' for periods ('the happiest day of my life'), often with Present Perfect + ever."]
  ],
  "fg-u092": [
    ["After Adjectives & Adverbs", "Place 'enough' AFTER adjectives and adverbs ('warm enough', 'clear enough', 'quickly enough')."],
    ["Before Nouns", "Place 'enough' BEFORE singular uncountable or plural countable nouns ('enough time', 'enough chairs')."],
    ["Add Result With 'To + Verb'", "Connect what the quantity allows using '(for someone) + to + base verb' ('Is the coffee cool enough to drink?')."],
    ["Avoid This Mistake", "Never put 'enough' before an adjective (never 'enough big'—always 'big enough') or after a noun ('time enough' sounds archaic in daily speech)."]
  ],
  "fg-u093": [
    ["Problem, Not Just 'Very'", "'Too' means MORE than is good, safe, or possible—so only use it for a negative excess, never as a positive synonym for 'very' ('You're very kind', NOT 'too kind' positively)."],
    ["Position With Adjectives vs. Nouns", "Say 'too + adjective/adverb' ('too expensive'), 'too much + uncountable' ('too much noise'), and 'too many + plural' ('too many emails')."],
    ["Too... To + Verb Result", "Explain what you CANNOT do because of the excess using '(for someone) to + base verb' ('The box is too heavy for me to lift')."],
    ["Avoid This Mistake", "Do not say 'too heavy to lift it'—drop the repeated 'it' at the end of 'too ... to' structures."]
  ],
  "fg-u094": [
    ["Keep Verb + Object Together", "Do NOT insert adverbs between a verb and its direct object ('He speaks English very well', NEVER 'He speaks very well English')."],
    ["Place Before Time at the End", "When both appear at the end of a sentence, put PLACE first and TIME second ('We arrived at the airport at 6 AM')."],
    ["Manner Before Place", "In full sequences, order end phrases cleanly: Verb + Object -> Manner -> Place -> Time ('She worked quietly in her office all morning')."],
    ["Optional Time at the Front", "To emphasize when something happened, move time to the very front ('Tomorrow morning, we meet at 9:00')."]
  ],
  "fg-u095": [
    ["Before Single Main Verbs", "Place frequency and mid-position adverbs (always, usually, often, sometimes, rarely, never, also, already) BEFORE a single main verb ('I always review my notes')."],
    ["After 'Am/Is/Are/Was/Were'", "When the main verb is a form of 'be', put these adverbs AFTER 'be' ('She is always punctual')."],
    ["Between Auxiliary & Main Verb", "When there are two or more verbs (have + V3, modal + V1, is + -ing), tuck the adverb right after the FIRST auxiliary ('I have never visited Rome')."],
    ["Avoid This Mistake", "Never put 'always/never' between Subject and Auxiliary ('She never has been' is awkward) or between Verb and Object ('I drink always coffee' is wrong)."]
  ],
  "fg-u096": [
    ["Still = Continuing Unchanged", "Use 'still' before a main verb or after 'be' to say a situation continues longer than expected ('Is it still raining?', 'She still lives there')."],
    ["Already = Earlier Than Expected", "Use 'already' in mid-position (after aux/be, before main verb) to show something happened sooner than thought ('We've already finished')."],
    ["Yet = Until Now (End Position)", "Use 'yet' at the END of questions and negative statements ('Has the bus arrived yet?', 'They haven't replied yet')."],
    ["Avoid This Mistake", "Watch negative placement: 'still' goes BEFORE a negative ('She still hasn't called'), whereas 'yet' goes at the END ('She hasn't called yet')."]
  ],
  "fg-u097": [
    ["Option A: Verb + Person + Thing", "With give, send, show, lend, offer, pass, buy, and make, you can put the person first with no preposition ('Give Sara the book')."],
    ["Option B: Verb + Thing + To/For + Person", "Or put the thing first and add 'to' (transfer: give/send/show) or 'for' (benefit: buy/make/cook) before the person ('Give the book to Sara')."],
    ["Two-Pronoun Rule (Only One Order!)", "When the thing is a pronoun ('it' or 'them'), put it FIRST right after the verb and use to/for ('Give it to me!', 'Send them to us')."],
    ["Avoid This Mistake", "Never put 'it/them' after a person pronoun ('Give me it' sounds non-standard in careful writing; prefer 'Give it to me')."]
  ],
  "fg-u098": [
    ["Match Logic to Connector", "Use 'and' to add, 'but' to contrast, 'or' for alternatives, 'so' to introduce a RESULT, and 'because' to introduce a REASON."],
    ["Check Cause vs. Result Direction", "Put the reason after 'because' ('I stayed home because it rained') and the result after 'so' ('It rained, so I stayed home')."],
    ["Comma Before Fanboys Connectors", "Place a comma before 'but' and 'so' when joining two complete Subject + Verb clauses."],
    ["Avoid This Mistake", "NEVER use both 'Because' and 'so' in the same sentence ('Because it rained, so I stayed' is wrong—pick one connector only!)."]
  ],
  "fg-u099": [
    ["Future Time Words", "Conjunctions like when, while, before, after, until, and as soon as link two actions cleanly across present, past, or future."],
    ["Present Simple Rule for Future", "When referring to the future, put SIMPLE PRESENT (not 'will'!) directly inside the 'when/before/after/until/as soon as' clause ('When I get home, I'll call you')."],
    ["Main Clause Keeps Will", "Keep 'will' (or 'going to' / imperative) in the MAIN result clause ('We'll start as soon as everyone arrives')."],
    ["Avoid This Mistake", "Never write 'When he will arrive, we will eat'—drop 'will' immediately after 'when/before/after/until/as soon as'."]
  ],
  "fg-u100": [
    ["Real Future Possibilities", "Use 1st Conditional ('If + Present Simple, ... will / can / might / imperative') for realistic situations likely or possible in the future."],
    ["If Clause Uses Present Simple", "Just like future time clauses, put Present Simple in the 'If' part—NEVER 'will' right after 'if' ('If you practice daily, your fluency will grow')."],
    ["Flexible Clause Order", "Put a comma after the 'If' clause when it comes first ('If it rains, we'll stay in'); omit the comma when the main clause leads ('We'll stay in if it rains')."],
    ["Avoid This Mistake", "Never write 'If I will see Nadia tomorrow'—always 'If I see Nadia tomorrow, I'll tell her'."]
  ],
  "fg-u101": [
    ["Imaginary Present or Future", "Use 2nd Conditional ('If + Past Simple, ... would ('d) / could + base verb') for unreal, hypothetical, or unlikely situations right now."],
    ["Past Verb Does NOT Mean Past Time", "Past Simple after 'if' shows distance from reality ('If I had more free time right now...'), not something that happened yesterday."],
    ["Formal 'If I Were'", "Use 'were' instead of 'was' in advice and formal style with I/he/she/it ('If I were you, I would accept the offer')."],
    ["Avoid This Mistake", "Never put 'would' inside the 'If' part ('If I would know' is wrong; say 'If I knew, I would help')."]
  ],
  "fg-u102": [
    ["Choose Who, Which, or That", "Identify people using 'who' or 'that' ('a teacher who explains clearly') and things using 'which' or 'that' ('a tool that saves time')."],
    ["Defining Clauses Need No Commas", "Keep essential identifying clauses directly attached to their noun without commas."],
    ["Subject Match Inside Clause", "When 'who/that/which' acts as the subject, match the verb right after it to the noun before it ('the apps that help me')."],
    ["Avoid This Mistake", "Never keep an extra 'he/she/they/it' inside the relative clause ('a friend who she lives nearby' is wrong; say 'a friend who lives nearby')."]
  ],
  "fg-u103": [
    ["When You Can Drop Who/That/Which", "Omit 'who/that/which' cleanly ONLY when a new Subject + Verb follows right after ('the people [that] we met', 'the bag [that] you bought')."],
    ["When You Must Keep It", "Never drop 'who/that/which' when a verb immediately follows it ('the train that leaves at nine')."],
    ["End-Placed Prepositions", "When a verb takes a preposition, place it smoothly at the END of the relative clause ('the hotel we stayed at', 'the chair I'm sitting on')."],
    ["Avoid This Mistake", "Never repeat 'it/them' at the end after a dropped object pronoun ('the hotel we stayed at it' is wrong; stop at 'stayed at')."]
  ],
  "fg-u104": [
    ["AT = Exact Clock Times & Points", "Use 'at' for clock times (at 8:00, at noon, at midnight), mealtimes (at lunchtime), and fixed phrases ('at night', 'at the weekend')."],
    ["ON = Specific Days & Dates", "Use 'on' for days of the week (on Monday), full dates (on May 4th), and specific parts of a named day (on Friday evening)."],
    ["IN = Longer Spans & Day Parts", "Use 'in' for months (in April), seasons (in summer), years (in 2026), and 'in the morning / afternoon / evening' (plus 'in 10 minutes' = future delay)."],
    ["Drop Before This/Last/Next/Every", "Never put at/on/in before 'this', 'last', 'next', or 'every' (say 'next Monday', NEVER 'on next Monday')."]
  ],
  "fg-u105": [
    ["From ... To (Or Until)", "Give a complete start-to-finish range using 'from [start] to / until [end]' ('We study from 9:00 to 11:30')."],
    ["Until = Stop Point of Ongoing Action", "Use 'until' (till) to show when an ongoing state or action finishes ('Wait here until the rain stops')."],
    ["Since vs. For Duration", "Use 'since' + past start point ('since 2020') and 'for' + total length of time ('for six years')."],
    ["Avoid This Mistake", "Use 'until' for how long an action lasts, NOT 'by'—use 'by' for a single deadline ('Finish by Friday' vs. 'Stay until Friday')."]
  ],
  "fg-u106": [
    ["During + Noun Only", "Pair 'during' strictly with a NOUN phrase to say when something happened inside an event ('during the concert', 'during our trip')."],
    ["While + Subject + Verb", "Pair 'while' with a clause (Subject + Verb) or -ing phrase ('while we were watching', 'while cooking')."],
    ["For vs. During", "Use 'for' to answer 'How long?' ('watched for two hours') and 'during' to say 'When?' ('fell asleep during the movie')."],
    ["Before / After Flexibility", "'Before' and 'after' cleanly accept a noun ('after lunch'), a clause ('before she left'), or -ing ('before leaving')."]
  ],
  "fg-u107": [
    ["IN = Enclosed Space or Area", "Visualize 3D containers, rooms, cities, and countries with 'in' ('in the bag', 'in the kitchen', 'in Rabat', 'in the pool')."],
    ["AT = Specific Point or Station", "Use 'at' for an exact map point, entrance, desk, stop, or event ('at the door', 'at the traffic light', 'at the bus stop', 'at the top of the page')."],
    ["ON = Surface, Line or Floor", "Use 'on' for flat surfaces, walls, floors, streets, and islands ('on the table', 'on the wall', 'on the second floor')."],
    ["Contrast Point vs. Interior", "Compare 'at the café' (meeting point / address) with 'in the café' (inside the building out of the rain)."]
  ],
  "fg-u0108": [], // unused safety
  "fg-u108": [
    ["No 'The' Idiomatic Locations", "Memorize fixed English location chunks: 'at home', 'at work', 'at school', 'at university', and 'in bed' / 'in hospital' (or 'in the hospital' US)."],
    ["Public Transport Takes ON", "Use 'on' for shared or straddled transport ('on a bus', 'on a train', 'on a plane', 'on a bike'), even when you sit inside."],
    ["Cars & Taxis Take IN", "Use 'in' for small enclosed private vehicles ('in a car', 'in a taxi')."],
    ["Print vs. Screen Media", "Say 'in a book / in the newspaper / in a photo' vs. 'on TV / on the radio / on the internet / on screen'."]
  ],
  "fg-u109": [
    ["To = Movement Toward", "Pair movement verbs (go, come, walk, fly, travel, drive, return) with 'to' ('We flew to Lisbon', 'Come to my office')."],
    ["In / At = Static Location", "Pair state/position verbs (be, stay, live, work, wait) with 'in' (cities/countries/rooms) or 'at' (spots/addresses/events)."],
    ["Arrive IN vs. Arrive AT", "NEVER say 'arrive to'! Always use 'arrive in' for cities/countries ('arrived in Tangier') and 'arrive at' for smaller places/events ('arrived at the gate')."],
    ["Home Drops 'To'", "Use zero preposition for movement toward home ('go home', 'walk home', 'arrive home'), and keep 'at home' for staying inside."]
  ],
  "fg-u110": [
    ["Next To vs. Between", "'Next to' (beside) means right at someone's side; 'between' means strictly in the middle of two separate items ('between the bank and the bakery')."],
    ["In Front Of vs. Opposite", "'In front of' means directly ahead of you (same direction); 'opposite' (across from) means facing each other across a street, room, or table."],
    ["Above / Over vs. Below / Under", "Use 'above/below' for relative height levels and 'under/over' when directly covered or vertically aligned ('under the bed')."],
    ["Behind & On the Corner", "Describe backs and edges cleanly ('behind the building', 'on the corner of Main Street')."]
  ],
  "fg-u111": [
    ["Into / Out Of vs. Onto / Off", "Use 'into / out of' for moving inside/outside 3D spaces ('get out of the car'); use 'onto / off' for surfaces and bikes/buses ('get off the train')."],
    ["Up / Down / Over / Under", "Describe vertical paths clearly ('walk up the stairs', 'jump over the puddle', 'crawl under the fence')."],
    ["Across vs. Through", "Use 'across' for crossing open flat surfaces ('walk across the street / bridge') and 'through' for moving inside an enclosed path ('drive through the tunnel / forest')."],
    ["Past & Around", "'Past' means going alongside and beyond a landmark ('walk past the museum'); 'around' means circling or touring an area."]
  ],
  "fg-u112": [
    ["Fixed 'On' Phrases", "Say 'on vacation', 'on business', 'on a trip', 'on fire', 'on time', and 'on purpose' (NEVER 'in vacation' or 'by purpose')."],
    ["By + Transport (No Article) vs. On Foot", "Say 'by car / by bus / by train / by plane' with NO 'a' or 'the'—unless specifying ('in my car', 'on the 8:00 train'). Walking is ALWAYS 'on foot'."],
    ["By + Creator & With + Tool", "Name creators with 'by' ('a poem by...') and physical tools/ingredients with 'with' ('cut with scissors', 'a room with a balcony')."],
    ["About + Topic", "Follow speak, talk, think, read, learn, and excited with 'about + topic' ('a film about space')."]
  ],
  "fg-u113": [
    ["Lock In the Fixed Preposition", "Memorize common pairs together: afraid OF, proud OF, tired OF, fond OF, good/bad AT, interested IN, excited ABOUT, sorry FOR/ABOUT."],
    ["Always Verb-ing After Prepositions", "Whenever any preposition (of, at, in, about, for, without) is followed by a verb, that verb MUST end in -ing ('good at explaining', 'interested in learning')."],
    ["Nouns Work Too", "Follow the exact same prepositions directly with nouns or object pronouns ('proud of your progress', 'afraid of heights')."],
    ["Avoid This Mistake", "Never say 'interested on' or 'good in English'—keep 'interested IN' and 'good AT'."]
  ],
  "fg-u114": [
    ["Verbs Requiring Specific Prepositions", "Keep required prepositions attached: listen TO, look AT, wait FOR, ask FOR (a thing), belong TO, depend ON, agree WITH, talk ABOUT."],
    ["Look At vs. Look For vs. Look After", "Notice the particle flips the meaning: 'look at' (observe), 'look for' (search), 'look after' (take care of)."],
    ["Direct-Object Verbs (NO Preposition)", "Never add a preposition after call, phone, answer, ask (a person), explain (the rule), or discuss ('Let's discuss the plan', NOT 'discuss about')."],
    ["At the End of Questions Too", "Keep the preposition attached even when the object moves to the front ('Who are you waiting for?', 'What does it depend on?')."]
  ],
  "fg-u115": [
    ["Verb + Spatial Particle", "Combine everyday verbs (go, come, get, look, turn, sit, stand) with particles (in, out, on, off, up, down, away, back) to show clear direction."],
    ["Inseparable Intransitive Use", "These directional phrasal verbs need NO direct object ('Come in!', 'Watch out!', 'He turned around', 'They ran away')."],
    ["Literal vs. Figurative Extensions", "Many pairs also carry common everyday meanings ('hurry up', 'calm down', 'go back', 'wake up')."],
    ["Contrast 'Out' vs. 'Off'", "Use 'get out' for cars/rooms and 'get off' for buses/trains/planes/bikes."]
  ],
  "fg-u116": [
    ["Separable Phrasal Verbs", "Everyday action pairs like turn on, turn off, put on, take off, pick up, give back, throw away, and fill out take a direct object."],
    ["Two Valid Positions for Nouns", "With a regular NOUN object, place it either AFTER the particle ('Put on your coat') or BETWEEN verb and particle ('Put your coat on')."],
    ["Pronoun Must Go in the Middle", "When the object is a PRONOUN ('it' or 'them'), place it strictly BETWEEN verb and particle ('Turn it off', 'Pick them up')."],
    ["Avoid This Mistake", "NEVER put a pronoun after the particle in separable phrasal verbs—'Put on it' and 'Take off them' are always incorrect."]
  ]
};
delete RULES_FG["fg-u0108"];
