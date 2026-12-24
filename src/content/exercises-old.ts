// EXERCISES 1 TO 19: old insults. Word for word from 04_CONTENT part 1. The numbers in the comments are the numbers in the files;
// they are never shown in the app. Ids never change.
import type { Exercise, Say, Step } from './types';

/** Spreads sentences evenly over a timer: the first at 0 seconds. */
export const spread = (seconds: number, texts: (string | string[] | { text: string | string[]; empty?: string | string[] })[]): Say[] =>
  texts.map((t, i) => {
    const at = Math.round((i * seconds) / texts.length);
    return typeof t === 'object' && !Array.isArray(t) ? { at, text: t.text, empty: t.empty } : { at, text: t };
  });

// 4: the same steps in both forms; the whole scene has no time limits.
const seeItAgain = (whole: boolean): Step[] => {
  const m = (n: number) => (whole ? 0 : n);
  return [
    { do: 'read', id: 'prepare', aloud: 'The app reads each round aloud.', text: [whole
      ? 'Take the whole scene this time, from beginning to end. Sit comfortably, and close your eyes if you like.'
      : 'Take only the worst minute of the scene, not the whole story. Sit comfortably, and close your eyes if you like.'] },
    { do: 'timer', id: 'beginning', minutes: m(1), aloud: true, say: spread(60, [
      'Say how old you were then, and where you are: "I am … years old. I am standing in …"',
      'Speak as if it were happening now: "I see", not "I saw".',
    ]) },
    { do: 'timer', id: 'round-1', minutes: m(2), aloud: true, title: 'First round: as it was.', jump: { label: 'Go straight to the third round', to: 'round-3' }, say: spread(120, [
      'What do you see?',
      'What do you hear?',
      'What do the others do?',
      'What do you feel? What do you think about yourself right now?',
    ]) },
    { do: 'timer', id: 'round-2', minutes: m(2), aloud: true, title: 'Second round: from the side of the room.', say: spread(120, [
      'You stand at the wall. Nobody sees you.',
      'Talk about the younger you by your name, or as "he" or "she".',
      'What is in the other person\'s face?',
      'What is the younger you trying to do right?',
    ]) },
    { do: 'timer', id: 'round-3', minutes: m(4), aloud: true, title: 'Third round: you come in.', say: spread(240, [
      'Go back into the scene. Just before the worst moment, the door opens, and you come in as you are today.',
      'What do you do? What do you say to the one who insulted you? Say it aloud.',
      'Now turn to the younger you. What did you need back then? Give it.',
      'Ask: "Is there anything else you need?" Go on until the answer is no.',
      'Stop only when the younger you is calm. Take the time you need, then tap "Next".',
    ]) },
    { do: 'closing', id: 'closing', after: 'Open your eyes.' },
    { do: 'write', id: 'takes-along', ask: 'Write one sentence for the younger you to keep.', keep: 'What the younger me can keep' },
  ];
};

export const OLD: Exercise[] = [
  // ---------------------------------------------------------------- 1
  {
    id: 'my-old-insults', kind: 'sorting', time: 'about 8 minutes', minutes: 8,
    numbers: 'none', about: 'none', oldScene: 'no',
    title: 'Old insults, lightest first',
    line: 'Write down old insults in a few words, and choose a light one to begin with.',
    aim: 'To have your old insults in one place, and to begin with a light one.',
    why: ['Starting with something light is easier, and it shows you how the work goes before the heavy ones come. Several insults often say the same thing about you, so work on one may help with others too.'],
    good: [
      'A few words are enough: who, and about when. The story can wait.',
      'Please do not take the heaviest one first, just to have it behind you. You decide when you are ready for it.',
      'Writing the list can sting. That is expected, and it is not a failure.',
    ],
    end: 'Your list is in Old insults. You can add to it whenever something comes to mind.',
    steps: [
      { do: 'read', id: 'start', text: ['You will write down a few old insults, each in a few words. You do not have to write the word itself. Stop whenever you have had enough.'] },
      { do: 'oldlist', id: 'insults', ask: 'Write down one old insult in a few words: who, and about when.' },
      { do: 'choose', id: 'next', ask: 'Which one would you like to start with?', hint: 'Take one that hurts about 2 to 5 out of 10. The light ones show you how it works.', insults: true, options: [{ label: 'Not tonight' }] },
      { do: 'pick', id: 'later', optional: true, ask: 'Are there heavy ones you want to leave for later? Tap them.', hint: 'The app will not suggest them. Only you can change this.', insults: true, options: [] },
      { do: 'write', id: 'same', optional: true, ask: 'Look at your list. Do some of them seem to say the same thing about you? Write which ones.', hint: 'Perhaps several insults say only one thing.' },
    ],
  },

  // ---------------------------------------------------------------- 2
  {
    id: 'find-the-sentence', kind: 'deeper', time: 'about 6 minutes', minutes: 6,
    numbers: 'both', about: 'old', oldScene: 'yes',
    title: 'Find the sentence it left behind',
    line: 'Ask what the insult says about you, until you find the one sentence it left behind.',
    aim: 'To find the sentence about yourself that an old insult left behind.',
    why: ['An old insult often leaves a sentence about yourself, like "I am …" or "People will …". It goes on working long after the scene is over. Once you have found it, you can compare it with what you know today, in "A truer sentence about me".'],
    good: [
      'The sentence is often not the word that was said. It can feel embarrassingly simple.',
      'If it suddenly feels completely true, you have found it. Feeling true does not make it true.',
      'If your answer is about the other person ("That was rude"), ask once more: what would it say about you?',
    ],
    steps: [
      { do: 'read', id: 'scene', text: ['Let the scene come back for a moment. You do not have to go into it. A few seconds are enough.'] },
      { do: 'write', id: 'worst', ask: ['What is the worst thing about it for you?', 'Which part of it hurt most?', 'What stays with you most when you think of it?'] },
      { do: 'write', id: 'means', ask: 'And if that were so, what would it say about you as a person?' },
      { do: 'write', id: 'means-again', optional: true, ask: 'Ask the same about your answer: if that were true, what would it say about you?' },
      { do: 'write', id: 'sentence', ask: 'Put it into one or two short sentences, the way they sound inside you.', hint: 'They often begin with "I am …" or "People will …".', saveTo: 'sentence' },
      { do: 'rate', id: 'sentence-true', ask: 'How true does this sentence feel right now? Not what you know, but how it feels.', low: 'not true at all', high: 'completely true' },
      { do: 'write', id: 'first-time', optional: true, ask: 'When did you feel this for the first time?', hint: 'If it is older than this insult, you can put the older scene on your list.', toList: true },
      { do: 'write', id: 'where-from', ask: 'Where does this sentence come from?', fields: [
        { id: 'from', label: 'It comes from …', example: 'my first year at school' },
        { id: 'years', label: 'How old is this sentence, in years?', short: true, type: 'number' },
      ] },
      { do: 'closing', id: 'closing' },
    ],
  },

  // ---------------------------------------------------------------- 3
  {
    id: 'truer-sentence', kind: 'thinking', time: '5 to 10 minutes', minutes: 10,
    numbers: 'both', about: 'sentence', oldScene: 'no',
    title: 'A truer sentence about me',
    line: 'Compare the old sentence with what you know today, and write a truer one.',
    aim: 'To make the sentence an old insult left behind fit what you know today.',
    why: ['A sentence from long ago can feel true even when your head knows better. When people compared what made such a sentence seem true then with what they know now, it felt less true, and a week later it still did. The new sentence does not have to be nice, only true.'],
    good: [
      'Write only what you really believe. A weak sentence that is true is better than a strong one that sounds false.',
      'If the page turns into a quarrel with yourself, stop, and write one single line next time.',
      'After the last part, read the new sentence again over the next few days. If you kept it, you find it in My own words.',
    ],
    forms: [
      {
        id: 'parts', title: 'In three parts', time: 'about 7 minutes each', minutes: 7,
        parts: [
          [
            { do: 'read', id: 'part-1', text: ['Tonight you write one thing that made this sentence seem true then, and what you know today that answers it. Both on the same evening, so that you do not go to bed with only the accusation.'] },
            { do: 'write', id: 'pair-1', ask: 'Then, and today.', fields: [
              { id: 'then-1', label: 'What made it seem true then? One thing.', hint: 'How old were you? What did you know? Who did you depend on?' },
              { id: 'today-1', label: 'What do you know today that answers it?', hint: 'Would you judge another person of that age for this?' },
            ] },
          ],
          [
            { do: 'read', id: 'part-2', text: ['One more thing that made the sentence seem true then, and its answer from today.'] },
            { do: 'write', id: 'pair-2', ask: 'Then, and today.', fields: [
              { id: 'then-2', label: 'What else made it seem true then?' },
              { id: 'today-2', label: 'What do you know today that answers it?', hint: 'Who has seen you differently, before or since?' },
            ] },
            { do: 'write', id: 'pair-3', optional: true, ask: 'One more, if there is one.', fields: [
              { id: 'then-3', label: 'What else made it seem true then?' },
              { id: 'today-3', label: 'What do you know today that answers it?' },
            ] },
          ],
          [
            { do: 'write', id: 'pair-4', optional: true, ask: 'Is there one more thing that made it seem true then? Only if there is.', fields: [
              { id: 'then-4', label: 'What made it seem true then?' },
              { id: 'today-4', label: 'What do you know today that answers it?' },
            ] },
            { do: 'write', id: 'other-reason', ask: 'How else can that day be explained?', hint: 'What does it say about the one who said it? What was going on around you?' },
            { do: 'write', id: 'new-sentence', ask: 'Now write a new sentence that fits everything above. It does not have to be nice, only true.', example: 'I was fourteen and alone, and there were three of them.', keep: 'Your truer sentence', saveTo: 'truer',
              show: ['then-1', 'today-1', 'then-2', 'today-2', 'then-3', 'today-3', 'then-4', 'today-4', 'other-reason'] },
            { do: 'rate', id: 'new-true', ask: 'How true does your new sentence feel right now?', low: 'not true at all', high: 'completely true' },
          ],
        ],
      },
      {
        id: 'all', title: 'All at once', time: '20 to 30 minutes', minutes: 25, long: true,
        steps: [
          { do: 'read', id: 'all-at-once', text: ['Take your time. Write only what you really believe.'] },
          { do: 'write', id: 'pair-1', ask: 'Then, and today.', fields: [
            { id: 'then-1', label: 'What made it seem true then? One thing.', hint: 'How old were you? What did you know? Who did you depend on?' },
            { id: 'today-1', label: 'What do you know today that answers it?', hint: 'Would you judge another person of that age for this?' },
          ] },
          { do: 'write', id: 'pair-2', ask: 'Then, and today.', fields: [
            { id: 'then-2', label: 'What else made it seem true then?' },
            { id: 'today-2', label: 'What do you know today that answers it?', hint: 'Who has seen you differently, before or since?' },
          ] },
          { do: 'write', id: 'pair-3', optional: true, ask: 'One more, if there is one.', fields: [
            { id: 'then-3', label: 'What else made it seem true then?' },
            { id: 'today-3', label: 'What do you know today that answers it?' },
          ] },
          { do: 'write', id: 'other-reason', ask: 'How else can that day be explained?', hint: 'What does it say about the one who said it? What was going on around you?' },
          { do: 'write', id: 'new-sentence', ask: 'Now write a new sentence that fits everything above. It does not have to be nice, only true.', example: 'I was fourteen and alone, and there were three of them.', keep: 'Your truer sentence', saveTo: 'truer',
            show: ['then-1', 'today-1', 'then-2', 'today-2', 'then-3', 'today-3', 'other-reason'] },
          { do: 'rate', id: 'new-true', ask: 'How true does your new sentence feel right now?', low: 'not true at all', high: 'completely true' },
        ],
      },
      {
        id: 'short', title: 'Short', time: '5 to 10 minutes', minutes: 7, about: 'old-or-today',
        steps: [
          { do: 'write', id: 'cost', ask: ['What does it cost you to go on believing this?', 'Which part of this is a fact, and which part is a fear?', 'What would a fair person who saw it say?', 'How will you see this in a year?'] },
          { do: 'write', id: 'kinder', ask: 'What supports a kinder way of seeing it?' },
          { do: 'write', id: 'better', ask: 'Write one sentence that fits better.', keep: 'A sentence that fits better' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 4
  {
    id: 'see-it-again', kind: 'pictures', time: 'about 10 minutes', minutes: 10,
    numbers: 'both', about: 'old', oldScene: 'yes', readAloud: true,
    title: 'See it again, then help the younger me',
    line: 'Go through one bad minute as it was, then from the side of the room, then with you in it as you are today.',
    aim: 'To change how an old scene feels, by bringing who you are today into it.',
    why: ['Going back into a memory and changing it helped people more than only going back into it. The third round, when you come in as you are today, is the one that can change the feeling. So the three rounds always stay together.'],
    good: [
      'Do "A truer sentence about me" first. If the old sentence no longer feels true a week later, you may not need this one.',
      'If the first round gets too strong, open your eyes and go straight to the third round.',
      'Strong or violent pictures may come. They are only pictures. Say only what you believe, and leave out an apology from the other person if it sounds false.',
    ],
    forms: [
      { id: 'minute', title: 'One bad minute', time: 'about 10 minutes', minutes: 10, steps: seeItAgain(false) },
      { id: 'scene', title: 'The whole scene', time: '30 to 45 minutes', minutes: 40, long: true, steps: seeItAgain(true) },
    ],
  },

  // ---------------------------------------------------------------- 5
  {
    id: 'why-did-they-say-it', kind: 'deeper', time: 'about 6 minutes', minutes: 6, clock: 6,
    numbers: 'both', about: 'old', oldScene: 'no', passage: 'P05',
    title: 'Why did they say it?',
    line: 'For six minutes, look only at the one who said it, and at what it gave them.',
    aim: 'To see the insult as something that happened between two people on one day.',
    why: ['An insult also says something about the person who says it. Some people put others down to get rid of their own shame, or to hide that they are embarrassed. You will not find out the truth. One other possible story is enough.'],
    good: [
      'Put "perhaps" into every sentence. This is not a diagnosis, and it is not contempt.',
      'Understanding it does not mean that it was all right.',
      'Stop after six minutes, so that this person does not get your whole evening.',
    ],
    steps: [
      { do: 'write', id: 'moment', ask: 'What do you know about that moment?', fields: [
        { id: 'listening', label: 'Who was there, listening?' },
        { id: 'before', label: 'What had happened to the other person just before, as far as you know?' },
      ] },
      { do: 'pick', id: 'gave', ask: 'What did saying it perhaps give them? Tap all that might fit.', own: 'Something else', options: [
        'A moment of standing above someone', 'Laughter from the others', 'An end to something embarrassing for them', 'A place to put their anger', 'Pulling you away from what you were doing',
      ] },
      { do: 'write', id: 'not-want', ask: 'Perhaps this word says something about them. What did they not want to be, or not want others to see in them?', hint: 'Begin with "Perhaps …".' },
      { do: 'choose', id: 'anyone', ask: 'Would they have said it to someone else who happened to stand there?', options: [
        { label: 'Yes, probably' }, { label: 'Perhaps' }, { label: 'No, I think it was meant for me' }, { label: 'I do not know' },
      ] },
      { do: 'write', id: 'finish', ask: 'Finish the sentence: "On that day it was perhaps about … And I was the one who stood there."', keep: 'On that day' },
    ],
  },

  // ---------------------------------------------------------------- 6
  {
    id: 'help-the-younger-me', kind: 'pictures', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'old', oldScene: 'yes', readAloud: true,
    title: 'Help the younger me',
    line: 'Stop the scene just before the worst moment, come in as you are today, and give the younger you what was missing.',
    aim: 'To bring help into an old scene, without going through it again.',
    why: ['In exercises with the younger me, the moment that can change the feeling is when you come in as you are today. Here you begin with that moment, so it is gentler and shorter than "See it again, then help the younger me".'],
    good: [
      'Once can be enough for one memory. After seven days the app asks the two questions again.',
      'If you do not know what to say, take the younger you by the hand and leave. Or borrow your sentence from "A friend defends me".',
      'Do not plan how the other person reacts. Let it come by itself.',
    ],
    steps: [
      { do: 'read', id: 'prepare', aloud: 'The app reads the steps aloud.', text: ['Sit comfortably, and close your eyes if you like.'] },
      { do: 'timer', id: 'help', minutes: 6, aloud: true, say: spread(360, [
        'Let the scene stand still, like a photo, one moment before the worst.',
        'The door opens, and you come in, as you are today, with everything you know.',
        'What do you want to do? Say something to the one who insulted you? Stand between them? Take the younger you out of there? Do it. Say the words aloud.',
        'How does the other person react? Let it come by itself.',
        'Now turn to the younger you. What did you need back then: a sentence, a hand, to leave, to laugh? Give it.',
        'Ask: "Is there anything else you need?" Go on until the answer is no.',
        'When you are ready, tap "Next".',
      ]) },
      { do: 'closing', id: 'closing', after: 'Come back to the room.' },
      { do: 'write', id: 'takes-along', ask: 'Write one sentence for the younger you to keep.', keep: 'What the younger me can keep' },
    ],
  },

  // ---------------------------------------------------------------- 7
  {
    id: 'just-a-sound', kind: 'word', time: 'about 3 minutes', minutes: 3,
    numbers: 'both', about: 'word', aboutHint: 'Your word, or the main word of the sentence it left behind.', oldScene: 'no',
    title: 'Say the word until it is just a sound',
    line: 'After a warm-up with a harmless word, say your word aloud once a second for half a minute.',
    aim: 'To loosen the grip of a word, so that it becomes more of a sound.',
    why: ['A word is also just a sound that we learned to connect with a meaning. When people said their hurtful word aloud for half a minute, it hurt less and felt less true right afterwards. With one word per second, some of that still held a month later.'],
    good: [
      'Usually the hurt goes down first, and the belief more slowly.',
      'Say it like a word in a foreign language, not like an accusation.',
      'If you cannot speak aloud, whisper, or move only your lips. Nobody has tested this.',
      'This is not the place to prove the word wrong. Here it only becomes a sound.',
    ],
    steps: [
      { do: 'read', id: 'warm-up-start', text: ['First a warm-up with a harmless word. Say "milk" once, slowly, and notice what comes with it: white, cold, the taste.'], hint: 'When you have done this exercise three times, you can skip the warm-up.', skip: { label: 'Skip the warm-up', to: 'my-word', after: 3 } },
      { do: 'beat', id: 'warm-up', seconds: 20, word: 'milk', ask: 'Say "milk" aloud once a second. Is it still white and cold at the end?' },
      { do: 'beat', id: 'my-word', seconds: 30, word: '{word}', ask: 'Now your word. Say it aloud once a second, clearly, and a little louder than usual.' },
      { do: 'choose', id: 'again', ask: 'Do you want one more round?', hint: 'If the word still feels true, one more round can help.', options: [
        { label: 'One more round', leads: 'my-word' }, { label: 'That is enough for now' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 8
  {
    id: 'change-how-the-word-looks', kind: 'word', time: 'about 5 minutes', minutes: 5,
    numbers: 'both', about: 'word', oldScene: 'no',
    title: 'Change how the word looks',
    line: 'Type the real word, see it large, and change how it looks until it loses force.',
    aim: 'To look at the word that hurt you until it has less power.',
    why: ['This exercise was your own idea. A word can lose some of its grip when its form changes. Nobody has tested this exact exercise, so your two numbers are the test.'],
    good: [
      'With some words it works, with others it does nothing. Both are fine.',
      'If it turns into a game without any feeling, look at it again for ten seconds.',
      'If the word gets stronger, let it slide to the edge and stop. "When an old insult comes to mind" can help then.',
    ],
    end: 'If you tapped "Keep it like this", the app shows the word in this form next time.',
    steps: [
      { do: 'word', id: 'look', mode: 'look', seconds: 10, ask: 'Here is your word, in large letters. Look at it for ten seconds, without doing anything.' },
      { do: 'word', id: 'change', mode: 'change', ask: 'How does the word feel now?', hint: 'Try one change at a time. Stay with the one that takes away the most force.' },
    ],
  },

  // ---------------------------------------------------------------- 9
  {
    id: 'whose-voice', kind: 'deeper', time: 'about 10 minutes', minutes: 10,
    numbers: 'both', about: 'old', oldScene: 'yes',
    title: 'Whose voice is it?',
    line: 'Listen to how the sentence sounds, and follow the voice to where it comes from.',
    aim: 'To hear whose voice speaks in the old sentence, and which part of it is not yours.',
    why: ['The voice that agrees with an insult can sound like someone from long ago, like several people mixed together, or like your own anger. When you hear whose it is, it becomes easier to give back what was never yours. There is no right answer, and the answer may change over the years.'],
    good: [
      'The voice is often not that of the person who insulted you.',
      'Do not force an answer. "Nobody" is also an answer, and one answer is never the only one.',
      'The aim is to hear. Nobody has to be found guilty.',
    ],
    steps: [
      { do: 'pick', id: 'sound', sentence: true, own: 'Something else', ask: [
        'Think of the sentence the insult left behind. How does it sound? Tap what fits.',
        'Say the old sentence silently, the way you usually hear it. What is its tone? Tap what fits.',
        'If the old sentence had a voice, what would it be like? Tap what fits.',
      ], options: ['High', 'Low', 'Fast', 'Slow', 'Tired', 'Sharp', 'Amused', 'Cold', 'Worried'],
      fields: [{ id: 'language', label: 'In which language does it speak?', short: true, exact: true }] },
      { do: 'list', id: 'who', lines: 3, ask: 'Who speaks like that? Write the first two or three people who come to mind. Do not check whether it fits.', hint: '"Nobody" is also an answer, and so is "I myself, when I am angry".', quick: ['Nobody', 'I myself, when I am angry'] },
      { do: 'choose', id: 'one', ask: 'Choose one of them.', from: 'who', options: [] },
      { do: 'write', id: 'when', ask: 'When did this person sound like this? What was going on in them at that time?', hint: 'Worry, shame, envy, tiredness?' },
      { do: 'write', id: 'wanted', ask: 'What did this voice want from you? What were you supposed to be, so that things were all right between you?' },
      { do: 'write', id: 'divide', ask: 'Divide the sentence into parts.', fields: [
        { id: 'theirs', label: 'This part belongs to that person' },
        { id: 'mine', label: 'This part I added myself' },
        { id: 'keep-part', label: 'This part I want to keep' },
      ] },
      { do: 'write', id: 'finish', ask: 'Finish the sentence: "When I hear …, I also hear …"', keep: 'Whose voice it is' },
      { do: 'closing', id: 'closing' },
    ],
  },

  // ---------------------------------------------------------------- 10
  {
    id: 'what-i-noticed', kind: 'deeper', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'old-or-today', oldScene: 'if-old', passage: 'P08',
    title: 'What I noticed but did not trust',
    line: 'Look for what you saw in that moment and did not dare to believe, and finish the thought.',
    aim: 'To let your own view of what happened count again.',
    why: ['Under pressure from someone stronger, people often give up their own view for a moment and see themselves with the other person\'s eyes. This happens by itself, and it once protected you. What you noticed is often still there, quiet, and it is worth believing.'],
    good: [
      'These things are quiet and often come late, sometimes only while you tell the story.',
      'If you blame yourself for having gone along: it happened by itself, and it was protection.',
      'If you find nothing, ask what a person who likes you would have noticed.',
    ],
    steps: [
      { do: 'pick', id: 'became', ask: 'What did you become in that moment? Tap what fits.', own: 'Something else', options: ['Small', 'Quiet', 'Polite', 'Guilty', 'Invisible', 'Frozen', 'Eager to please'] },
      { do: 'write', id: 'needed', ask: 'What did the other person need you to be?' },
      { do: 'write', id: 'noticed', hint: 'For example: they were embarrassed. They did not know the facts. Someone else was ashamed for them. It was unfair.', ask: [
        'What did you notice, perhaps only for a second, that did not fit their picture of you?',
        'What did you see in their face or hear in their voice that you did not let count?',
        'What did you know at that moment that nobody said?',
      ] },
      { do: 'write', id: 'saw', ask: 'Write it as a plain sentence, and finish the thought.', fields: [
        { id: 'saw-that', label: 'I saw that …', keep: 'What I noticed' },
        { id: 'follows', label: 'This means that …' },
      ] },
      { do: 'rate', id: 'believe-now', show: ['saw-that', 'follows'], ask: 'Say both sentences aloud, twice. How much do you believe them today?', low: 'not at all', high: 'completely' },
      { do: 'write', id: 'would-have-said', optional: true, ask: 'Finish the sentence: "If nothing bad could have followed, I would have said: …"' },
      { do: 'closing', id: 'closing', if: 'old' },
    ],
  },

  // ---------------------------------------------------------------- 11
  {
    id: 'question-my-critic', kind: 'deeper', time: 'about 10 minutes', minutes: 10,
    numbers: 'both', about: 'old', oldScene: 'no', passage: 'P09',
    title: 'Question my inner critic',
    line: 'Let your inner critic speak, and then ask it questions instead of defending yourself.',
    aim: 'To stop being only the one who is judged, and to take a look at the critic instead.',
    why: ['Arguing with an inner critic can go on for years. Here you do something else: you do not answer its charge, you ask about its right to judge. The critic may not go silent, but it can lose its place as the court and become one opinion among others.'],
    good: [
      'After two lines you may be defending yourself again. That happens to everybody: go back to the questions.',
      'If you now look down on yourself for having such a critic, that is the critic again. Ask it too.',
      'Once a week is enough, or when the critic has been loud.',
    ],
    steps: [
      { do: 'write', id: 'speaks', ask: 'Let the voice in you that agrees with the insult speak. One to three sentences, beginning with "You".' },
      { do: 'read', id: 'turn', text: ['Do not answer it. Now you are the one who asks the questions.'] },
      { do: 'talk', id: 'questions', ask: 'Ask your inner critic. Write down its answers.', voices: ['Me', 'My inner critic'],
        questions: ['What do you base this on?', 'Who gave you this job?', 'What are you afraid of?', 'Do you come mostly when something goes well for me?'],
        then: 'What would have to happen for you to be satisfied? Has that ever happened?' },
      { do: 'pick', id: 'opinion', ask: 'What is your opinion of this critic? Tap all that fit.', own: 'Something else', options: ['Fair', 'Unfair', 'Knows the facts', 'Does not know the facts', 'Envious', 'Frightened'],
        fields: [{ id: 'opinion-words', label: 'My opinion of this critic, in two or three sentences' }] },
      { do: 'write', id: 'regret', optional: true, ask: 'Is there something in it that you really regret? Then say it in your own words: "I regret that …"', hint: 'This regret is yours now. You do not need the critic for it.' },
      { do: 'write', id: 'fair-one', optional: true, ask: 'Who would you rather have in its place? Someone fair you know or knew, or someone from a book. What would this person say about it, in one sentence?', keep: 'What a fair person would say' },
    ],
  },

  // ---------------------------------------------------------------- 12
  {
    id: 'critic-at-dinner', kind: 'light', time: 'about 5 minutes', minutes: 5,
    numbers: 'both', about: 'old', oldScene: 'no',
    title: 'My inner critic as a dinner guest',
    line: 'Imagine your inner critic at a dinner, count how many different sentences it knows, and give it a name.',
    aim: 'To see how few sentences your inner critic really has.',
    why: ['An inner critic can feel like a judge. But when you listen closely, it often has only two or three sentences, and nothing new to say about you. Seeing it as a dull guest can bring a small smile, and that is a different place to stand.'],
    good: [
      'Laugh about the guest and the evening, never about your hurt.',
      'Some things are not funny. Then leave this one for another time.',
      'Later, the name alone is enough.',
    ],
    steps: [
      { do: 'write', id: 'arrives', ask: 'Imagine your inner critic is invited to a dinner.', fields: [
        { id: 'comes-in', label: 'How does the guest come in?' },
        { id: 'wearing', label: 'What is the guest wearing?' },
        { id: 'reminds', label: 'Who does the guest remind you of?' },
        { id: 'sits', label: 'Where does the guest sit?' },
      ] },
      { do: 'list', id: 'sentences', lines: 4, ask: 'Let the guest talk. Write down everything the guest says.' },
      { do: 'choose', id: 'how-many', ask: 'How many really different sentences are there?', options: [
        { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }, { label: '5' }, { label: 'More than 5' },
      ] },
      { do: 'write', id: 'others', ask: 'What do the other guests do when they hear it for the third time?' },
      { do: 'write', id: 'never', ask: 'What does the guest never talk about?' },
      { do: 'write', id: 'change-subject', ask: 'How do you change the subject politely?' },
      { do: 'write', id: 'name', ask: 'Give the guest a name that only you know. Next time the critic speaks, you can say: "Ah, it\'s …"', keep: 'My inner critic\'s name' },
    ],
  },

  // ---------------------------------------------------------------- 13
  {
    id: 'five-people', kind: 'thinking', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'sentence', oldScene: 'no', passage: 'P07',
    title: 'Ask five people in my mind',
    line: 'Imagine five people. Each one says something they have seen of you that has to do with the old sentence.',
    aim: 'To let more people than your inner critic have a say about the old sentence.',
    why: ['Inside, there is often a critic and an accused, but nobody else. When other people speak about what they have really seen, the result is seldom "not true at all". It is usually more exact: what is true, when, and how much.'],
    good: [
      'Only what they have seen counts, not praise.',
      'If all five only comfort you, or all five agree with the critic, change one of them.',
      'Next time, choose other people.',
    ],
    steps: [
      { do: 'read', id: 'the-sentence', text: ['This is the sentence you look at today: {sentence}'], empty: ['Think of the sentence you look at today.'] },
      { do: 'list', id: 'people', lines: 5, ask: 'Choose five people. They can be real or imagined.', examples: [
        ['Someone who loves you', 'Someone who has worked with you', 'A child who knows you', 'A fair person who does not know you', 'You yourself, at another age'],
        ['An old friend', 'A neighbour who likes you', 'A teacher you had', 'Someone who saw you on a good day', 'You yourself, ten years from now'],
        ['Someone you helped', 'Someone who disagrees with you but is fair', 'Someone from your family', 'A stranger who once was kind to you', 'You yourself, as a child'],
      ] },
      { do: 'views', id: 'seen', from: 'people', ask: 'What has each of them seen of you that has to do with this sentence? Only what they saw, no praise.' },
      { do: 'write', id: 'disagree', optional: true, ask: 'Let two of them disagree for a moment. What do they say?' },
      { do: 'write', id: 'result', ask: 'What comes out of it? It does not have to be a final answer. "It is more like this: …"', keep: 'What five people saw' },
    ],
  },

  // ---------------------------------------------------------------- 14
  {
    id: 'felt-before-small', kind: 'deeper', time: 'about 10 minutes', minutes: 10,
    numbers: 'both', about: 'old-or-today', oldScene: 'if-old',
    title: 'What I felt before I felt small',
    line: 'Look for the feeling that came before you felt small, ask where it went, and let it write for three minutes.',
    aim: 'To find the feeling you put aside, so that the doubt does not have to carry it.',
    why: ['Under the doubt there is often another feeling that was put aside: anger, fear, grief, or the wish to be liked. Anger that was meant for someone else can also turn round and become a reproach against yourself. When the feeling gets a place, the doubt may get smaller.'],
    good: [
      'Sometimes one feeling hides another. Anger can cover fear.',
      'If you only think about the feeling, write faster, without full stops.',
      'Nobody reads what you write in the three minutes. You can delete it right afterwards.',
    ],
    steps: [
      { do: 'write', id: 'before', short: true, hint: 'Anger? Fear? Grief? The wish to be liked?', ask: [
        'Before I felt small, for a moment I felt …',
        'In that second, before I stopped myself, I wanted to …',
        'What did I not show?',
        'If my body could have spoken, it would have said …',
      ] },
      { do: 'pick', id: 'feeling', ask: 'Which feeling was it? Choose one or two.', own: 'Something else', options: ['Anger', 'Fear', 'Grief', 'The wish to be liked', 'Shame'] },
      { do: 'pick', id: 'went', ask: 'Where did the feeling go? Tap all that fit.', own: 'Something else', options: [
        'I smiled', 'I explained', 'I went quiet', 'My body got tense', 'I imagined what they all think', 'It turned against me, and I was angry with myself instead',
      ] },
      { do: 'choose', id: 'body', ask: 'Check your body. How tense is it right now?', options: [
        { label: 'It is all right. Go on.' },
        { label: 'Very tense. A few long breaths out first.', leads: 'breaths' },
        { label: 'Too much. Stop for today.', action: 'stop' },
      ] },
      { do: 'breathe', id: 'breaths', if: { step: 'body', is: 'Very tense. A few long breaths out first.' }, ask: 'Long breaths out.', in: 3, out: 6, minutes: 1 },
      { do: 'write', id: 'let-it-write', clock: 3, deleteOffer: true, ask: 'Let the feeling write, without stopping. {feeling} says: "I …"', empty: 'Let the feeling write, without stopping: "I am this feeling, and I …"', hint: 'Nobody reads this. Write fast; full stops are not needed.' },
      { do: 'write', id: 'under', short: true, ask: 'One line: "Under the doubt there was …"', keep: 'Under the doubt' },
      { do: 'write', id: 'others', optional: true, ask: 'With which other people do you put this feeling aside?' },
      { do: 'write', id: 'older', optional: true, ask: 'Does this remind you of an older insult? Then you can put it on your list.', toList: true },
      { do: 'closing', id: 'closing', if: 'old' },
    ],
  },

  // ---------------------------------------------------------------- 15
  {
    id: 'kind-letter', kind: 'writing', time: '5 to 15 minutes', minutes: 8,
    numbers: 'both', about: 'old-or-today', oldScene: 'no',
    title: 'A kind letter to myself',
    line: 'Write to yourself on that day as you would write to a good friend.',
    aim: 'To answer a hurt with warmth instead of with more attack.',
    why: ['Shame looks down on you from inside and from outside at the same time. When people wrote to themselves as they would write to a friend, the distress about a time they had felt judged went down for the moment. Letters written over two weeks lowered shame for at least a month.'],
    good: [
      'Do not write it right after an insult. Directly after criticism, kind writing helped no more than neutral writing. Wait until the evening.',
      'If the letter gives advice or tells you off, cross out every "should".',
      'If you cannot find the warm tone, think of someone who has it, and borrow it.',
    ],
    forms: [
      {
        id: 'short', title: 'Short', time: '5 to 8 minutes', minutes: 6,
        steps: [
          { do: 'write', id: 'what-happened', ask: 'What happened? What did you think, and what did you feel? Write it down without judging it.' },
          { do: 'write', id: 'others-too', ask: 'Other people would have felt something like this in your place. Write what they would have felt.' },
          { do: 'write', id: 'letter', keep: 'From my kind letter', ask: [
            'Now write to yourself on that day, as you would write to a good friend who had been through the same thing.',
            'What would you say to a friend who came home with these words in their head?',
            'Write the way someone who likes you would write.',
            'Begin with: "Of course this hurt, because …"',
          ] },
        ],
      },
      {
        id: 'long', title: 'Long', time: '10 to 15 minutes', minutes: 12, long: true,
        steps: [
          { do: 'read', id: 'to-whom', text: ['You write to yourself on that day, at the age you were then.'] },
          { do: 'write', id: 'four', ask: 'Two or three sentences for each of these four thoughts.', fields: [
            { id: 'makes-sense', label: 'It makes sense that this hurt.' },
            { id: 'will-pass', label: 'It will pass.' },
            { id: 'want-to-help', label: 'I want to help you.' },
            { id: 'human', label: 'Being hurt is part of being human.' },
          ] },
          { do: 'write', id: 'free', ask: 'Now write whatever else you want to say.', keep: 'From my kind letter' },
          { do: 'read', id: 'aloud', text: ['Read your letter aloud, slowly, in a warm voice. This is part of the exercise.'], show: ['makes-sense', 'will-pass', 'want-to-help', 'human', 'free'], onlyAnswers: true },
        ],
      },
      {
        id: 'answer', title: 'An answer from the younger me', time: 'about 10 minutes', minutes: 10,
        steps: [
          { do: 'earlier', id: 'letter-then', text: 'Your last letter.', form: 'long', from: ['makes-sense', 'will-pass', 'want-to-help', 'human', 'free'], onlyAnswers: true },
          { do: 'talk', id: 'answer', ask: 'Let the younger you answer: what does the younger you feel, and what is needed? Then write back once more, as the adult you are today.', hint: 'You may also be angry on the younger one\'s side.', voices: ['The younger me', 'Me today'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 16
  {
    id: 'friend-defends-me', kind: 'pictures', time: 'about 7 minutes', minutes: 7,
    numbers: 'both', about: 'old', oldScene: 'no',
    title: 'A friend defends me',
    line: 'Hear what a friend would say to the one who insulted you, then say it aloud in your own words.',
    aim: 'To have someone on your side, and then to be that someone yourself.',
    why: ['Kindness alone is sometimes not enough when nobody inside says "stop". Here a friend speaks up for you first, and then you say the same thing yourself, sitting upright. Anger on your own side can protect you. It is not revenge.'],
    good: [
      'Warmth may come, or heat. Both are welcome.',
      'If it turns into an insult in return, go to the last question and say what you are protecting.',
      'If you feel nothing, let the friend be angrier than you are.',
    ],
    steps: [
      { do: 'read', id: 'come', text: ['Let the insult come back for a moment.'] },
      { do: 'write', id: 'friend', hint: 'Two or three sentences, in that person\'s tone.', ask: [
        'A good friend is in the room, a real one or an invented one. What does your friend say to the one who insulted you?',
        'Someone who has always been on your side walks in. What do they say to the one who said it?',
        'The bravest person you know is standing next to you. What do they say?',
      ] },
      { do: 'write', id: 'my-words', ask: 'Now turn it into "I": "I do not want to be spoken to like this. I …"', keep: 'What I say for myself' },
      { do: 'timer', id: 'aloud', minutes: 0.5, show: ['my-words'], onlyAnswers: true, say: spread(30, ['Sit or stand upright.', 'Say it aloud.', 'Once more, a little more firmly.']) },
      { do: 'write', id: 'protect', short: true, ask: 'What are you protecting? One word.' },
    ],
  },

  // ---------------------------------------------------------------- 17
  {
    id: 'why-did-it-stay', kind: 'deeper', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'old', oldScene: 'no',
    title: 'Why did this word stay with me?',
    line: 'Find five really different answers, without deciding which one is right.',
    aim: 'To find more than one reason why the word stayed, so that it becomes one thing among others.',
    why: ['The first explanation is never the only one. When you find five different reasons why a word stayed with you, the story becomes more open, and more interesting. A doubt that once gave you safety, or kept you close to someone, had a good reason.'],
    good: [
      'If all five answers are the same accusation in other words, tap "Show me a question that helps" six times, and use only the last two.',
      'If an answer sounds like blame ("so I wanted it"), that is the critic speaking.',
      'Do not decide which answer is right. Next time, find one more.',
    ],
    steps: [
      { do: 'earlier', id: 'last-time', text: 'Last time you found these answers. Find one more that is really different.', from: ['reasons'], sameAbout: true, onlyAnswers: true },
      { do: 'list', id: 'reasons', lines: 5, ask: 'Why did this word stay with you, of all the words you have heard? Write five answers. They have to be really different.', hint: 'Stuck? Tap "Show me a question that helps".', help: [
        'What was going on in my life then?',
        'Who did I want to please?',
        'What was I proud of just before?',
        'What had I already been saying to myself?',
        'Could this blame really be meant for someone else?',
        'What would I lose if I stopped believing it?',
      ] },
      { do: 'choose', id: 'surprise', ask: 'Which answer surprises you?', from: 'reasons', options: [] },
      { do: 'read', id: 'leave', text: ['Leave it like this. Next time you will find one more.'] },
    ],
  },

  // ---------------------------------------------------------------- 18
  {
    id: 'old-insult-comes-to-mind', kind: 'body', time: 'about 3 minutes', minutes: 3,
    numbers: 'both', about: 'old', aboutNoName: true, oldScene: 'no',
    title: 'When an old insult comes to mind',
    line: 'When an old insult comes to mind by itself, greet it, give it a place outside you, and go back to your evening.',
    aim: 'To have a good evening with the old insult in the room, instead of fighting it.',
    why: ['Pushing a thought away often makes it push back. Here you greet it, give it a little space, and notice what else is there. It may come back ten minutes later. Then greet it again; that is part of it.'],
    good: [
      'The aim is a good evening with the insult in the room, not an evening without it.',
      'If you start asking why it has come again, "How did it happen?" or "Ten minutes tonight, not all day" are made for that.',
      'You can always choose to work on it another evening.',
    ],
    steps: [
      { do: 'read', id: 'notice', text: ['Notice it, and say silently: "An old one is here."'] },
      { do: 'read', id: 'greet', text: ['Say this short greeting silently. Do not go into it.', ['"Yes, that\'s there."', '"Ah, it\'s you."', '"I see you. You can sit there."']], passage: 'P14' },
      { do: 'choose', id: 'place', ask: 'Give it a place outside yourself, with a little space between you and it.', options: [
        { label: 'On the chair' }, { label: 'On the shelf' }, { label: 'On the other side of the window' }, { label: 'Somewhere else' },
      ] },
      { do: 'list', id: 'what-else', lines: 3, ask: 'What else is here? Find two or three other things.', example: 'tired feet' },
      { do: 'choose', id: 'now', ask: 'What would you like to do with it now?', options: [
        { label: 'Work on it now', action: 'work-old' },
        { label: 'Put it on my list for another evening', action: 'add-old' },
        { label: 'Leave it where it is, and go back to my evening' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 19
  {
    id: 'talk-by-name', kind: 'distance', time: 'about 2 minutes', minutes: 2,
    numbers: 'both', about: 'old-or-today', oldScene: 'no', name: true,
    title: 'Talk to myself by name',
    line: 'Ask yourself by your first name what hurts, and answer as if about a friend.',
    aim: 'To get a little distance from a feeling, quickly, without writing.',
    why: ['When people thought about a painful moment using their own name instead of "I", the bad feeling was a little weaker, by about a tenth on average. It is a small help, and it comes quickly. It is not running away: you still think about the feeling, only from another place.'],
    good: [
      'If you slip into "I", simply start again.',
      'Speak to yourself as you would to someone you like.',
      'It works silently too, also among people.',
    ],
    steps: [
      { do: 'timer', id: 'ask', minutes: 0.25, say: [
        { at: 0, text: [
          'Let the moment come for a few seconds. Then ask yourself silently: "Why do you feel this way, {name}?"',
          'Let the moment come for a few seconds. Then ask yourself silently: "What happened, {name}?"',
          'Let the moment come for a few seconds. Then ask yourself silently: "What is hard for you right now, {name}?"',
        ], empty: [
          'Let the moment come for a few seconds. Then ask yourself silently, with your first name: "Why do you feel this way?"',
          'Let the moment come for a few seconds. Then ask yourself silently, with your first name: "What happened?"',
          'Let the moment come for a few seconds. Then ask yourself silently, with your first name: "What is hard for you right now?"',
        ] },
        { at: 7, text: 'Answer silently, with your name or "you", not with "I": "{name} feels … because …"', empty: 'Answer silently, with your name or "you", not with "I".' },
      ] },
      { do: 'timer', id: 'help', minutes: 0.25, say: [
        { at: 0, text: 'Now ask: "What would help {name} now?"', empty: 'Now ask, with your first name: "What would help now?"' },
        { at: 7, text: 'Answer silently, in the same way.' },
      ] },
    ],
  },
];
