// EXERCISES 20 TO 41: getting ready, all other moments, and looking back. Word for word from 04_CONTENT part 2.
// The numbers in the comments are the numbers in the files; they are never shown in the app. Ids never change.
import type { Exercise, Say } from './types';
import { spread } from './exercises-old';

// 21: three rounds; each shows your situation, counts 3, 2, 1, and then says: Now your sentence.
const ROUNDS: Say[] = [0, 10, 20].flatMap((t) => [
  { at: t, text: '{situation}', empty: 'Picture the situation.' },
  { at: t + 3, text: '3' }, { at: t + 4, text: '2' }, { at: t + 5, text: '1' },
  { at: t + 6, text: 'Now your sentence.' },
]);
const ROUNDS_BEFORE = 'Three times: you see your situation, the app counts 3, 2, 1, and you say your sentence.';

export const MORE: Exercise[] = [
  // ---------------------------------------------------------------- 20
  {
    id: 'word-appears', kind: 'practice', time: 'about 5 minutes', minutes: 5,
    numbers: 'hurt-after', about: 'none', oldScene: 'no',
    title: 'A word appears, and I keep going',
    line: 'A word you typed shows for one minute while you go on with something small, from lighter words to stronger ones.',
    aim: 'To practise staying with what you are doing while a word is there.',
    why: ['The first jolt from an insulting word may stay, even after many times. What can fade is everything that comes after it. Here you practise exactly that: the word is there, and you keep going.'],
    good: [
      'Only words you typed yourself appear. The heavy old ones do not belong here; they have their own exercises.',
      'If a level was too much, go down one. That is part of it.',
      'If you only wait for the word, choose something to do that needs a little more of you.',
    ],
    steps: [
      { do: 'ladder', id: 'ladder-words', if: 'ladder-edit', ask: 'Type a few words that could hurt you in daily life, and say how much.', hint: 'Not the heavy old ones. They have their own exercises.' },
      { do: 'choose', id: 'activity', ask: 'What will you do during the minute?', options: [
        { label: 'Breathe slowly' }, { label: 'Sort a drawer or a shelf' }, { label: 'Go on reading' },
        { label: 'Something else', field: { id: 'activity-other', short: true } },
      ] },
      { do: 'word', id: 'show', mode: 'show', ask: 'Today: {rung}', during: 'Stay with what you are doing. If you notice the word, say silently "a word", and go back to what you are doing.' },
    ],
  },

  // ---------------------------------------------------------------- 21
  {
    id: 'one-calm-sentence', kind: 'answer', time: '2 to 5 minutes', minutes: 5,
    numbers: 'none', about: 'none', oldScene: 'no',
    title: 'One calm sentence',
    line: 'Write three short answers, say them aloud, and keep the one that sounds like you.',
    aim: 'To have one calm sentence ready, so that you do not have to find it in the moment.',
    why: ['Words that come as a surprise are harder, because you have to find your position in the same second. A short sentence that you practised at home comes more quickly. And if the other person goes on, the same sentence once more is enough: long explanations usually make an attack last longer.'],
    good: [
      'On the day itself it may not come, or it comes later, on the stairs. That counts as practice.',
      'Keep it short: eight words or fewer.',
      'You do not have to explain or defend yourself.',
    ],
    forms: [
      {
        id: 'find', title: 'Find my sentence', time: 'about 5 minutes', minutes: 5,
        steps: [
          { do: 'write', id: 'situation', short: true, ask: 'Choose a situation that happens in your life.', example: 'On the stairs, with a neighbour' },
          { do: 'write', id: 'answers', ask: 'Write three answers of eight words or fewer.', fields: [
            { id: 'closes', label: 'One that closes the subject', example: 'I see that differently.', short: true },
            { id: 'asks', label: 'One that asks', example: 'What do you mean by that?', short: true },
            { id: 'limit', label: 'One that sets a limit', example: 'Not in that tone.', short: true },
          ] },
          { do: 'timer', id: 'aloud', minutes: 1, show: ['closes', 'asks', 'limit'], say: spread(60, ['Say each answer aloud three times.', 'Sit or stand upright. Speak slowly, and not louder than usual.']) },
          { do: 'choose', id: 'mine', ask: 'Which one sounds like you?', from: ['closes', 'asks', 'limit'], options: [], keep: 'My calm sentence' },
          { do: 'timer', id: 'practise', minutes: 0.5, before: ROUNDS_BEFORE, say: ROUNDS },
          { do: 'read', id: 'go-on', text: ['And if they go on: say the same sentence once more, unchanged. Then go, or turn to something else.'] },
        ],
      },
      {
        id: 'practise', title: 'Practise my sentence', time: 'about 2 minutes', minutes: 2, needs: 'calm-sentence',
        steps: [
          { do: 'read', id: 'my-sentence', text: ['Your sentence: {my calm sentence}', 'Your situation: {situation}'], empty: ['Your sentence: {my calm sentence}', ''] },
          { do: 'timer', id: 'practise', minutes: 0.5, before: ROUNDS_BEFORE, say: ROUNDS },
          { do: 'choose', id: 'still-fits', ask: 'Does it still sound like you?', options: [
            { label: 'Yes' }, { label: 'I want to change it', action: { form: 'find' } },
          ] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 22
  {
    id: 'choose-silence', kind: 'answer', time: 'about 4 minutes', minutes: 4,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P04',
    title: 'Choose to stay silent',
    line: 'Practise saying nothing on purpose, with one small sign or none.',
    aim: 'To make silence a choice, not a freeze.',
    why: ['Silence that you choose feels different in the body from silence that happens because you freeze. When you choose it, you stay present. A small sign, like not laughing, can show that you do not accept the remark. No sign at all can show that it did not reach you. Both are possible, and the choice is yours.'],
    good: [
      'If you stay silent and then argue in your head for hours, it was not finished. "What I felt before I felt small" in the evening can help, or "One calm sentence" for next time.',
      'Practise it in turn with "One calm sentence".',
    ],
    steps: [
      { do: 'timer', id: 'picture', minutes: 0.5, say: spread(30, ['Picture the situation.', 'Say silently: "I heard it. I am not going to answer this."']) },
      { do: 'timer', id: 'mirror', minutes: 1, title: 'In front of a mirror, if you have one.', say: spread(60, ['One breath.', 'Look into the mirror for two seconds, as if at the person.', 'Turn back to what you were doing.']) },
      { do: 'choose', id: 'sign', ask: 'Try it once with a small sign, and once with no sign at all. Which one is yours?', passage: 'P12', options: [
        { label: 'A small sign: a raised eyebrow' }, { label: 'A small sign: a pause that is a little too long' }, { label: 'A small sign: no laugh' }, { label: 'No sign at all' },
      ] },
      { do: 'read', id: 'afterwards', text: ['After a real situation, ask yourself: "Did I choose this, or did I freeze?" Both can happen. Freezing is not a failure; it is something bodies do.'] },
    ],
  },

  // ---------------------------------------------------------------- 23
  {
    id: 'ask-what-they-mean', kind: 'answer', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'today', aboutHint: 'A criticism you received, or one you are afraid of', oldScene: 'no',
    title: 'Ask what exactly they mean',
    line: 'With criticism that might be useful, first ask one exact question, and only then say your view.',
    aim: 'To turn a cloud of criticism into one or two things you can handle.',
    why: ['An exact question makes vague criticism concrete. If something in it is right, you can name that one thing. If it is wrong, you can say so in one sentence. This exercise is only for criticism that might be useful. Words that are only meant to hurt belong in "One calm sentence" or "Choose to stay silent".'],
    good: [
      'Agree only with what you would also say about yourself.',
      'Do not use the question as a trap. People hear that.',
      'The other person often calms down when you ask.',
    ],
    steps: [
      { do: 'write', id: 'criticism', ask: 'Write down the criticism, as exactly as you can.' },
      { do: 'write', id: 'question', ask: 'Write one exact question you could ask.', example: 'What exactly did you see?', hint: 'Or: "When was that?"' },
      { do: 'write', id: 'their-answer', ask: 'What might the person answer?' },
      { do: 'write', id: 'right-part', optional: true, ask: 'If something in it is right: name this one thing, and what you will do about it.' },
      { do: 'write', id: 'my-view', optional: true, ask: 'If something in it is wrong: say your view in one sentence, without making the other person small.' },
      { do: 'read', id: 'dialogue', text: ['Read it aloud like a conversation, their lines and yours.'], show: ['criticism', 'question', 'their-answer', 'right-part', 'my-view'] },
    ],
  },

  // ---------------------------------------------------------------- 24
  {
    id: 'difficult-moment', kind: 'practice', time: '2 to 10 minutes', minutes: 10,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P06',
    title: 'Get ready for a difficult moment',
    line: 'Write three short lines: for the minute before, for the moment itself, and for afterwards. Then go through it in your mind until it works.',
    aim: 'To have your own words ready for a situation that is coming.',
    why: ['People who are prepared find things easier to bear. A remark may still hurt, but you will be less surprised. The line for the moment itself is so short that it fits into one breath.'],
    good: [
      'Keep the lines short.',
      'Do it especially on the days when you hope that nothing will happen.',
      'If you are very afraid beforehand, take the short form of "A truer sentence about me" first.',
    ],
    forms: [
      {
        id: 'ready', title: 'Get ready', time: 'about 10 minutes', minutes: 10,
        steps: [
          { do: 'plan', id: 'situation', ask: 'Which situation is coming?', fields: [
            { id: 'who', label: 'Who?' }, { id: 'where', label: 'Where?' }, { id: 'when', label: 'When?' },
          ] },
          { do: 'write', id: 'before', ask: 'Your line for the minute before.', fields: [
            { id: 'task', label: 'What do I need to do there, or what do I want to say or get?' },
            { id: 'can-do', label: 'One sentence to yourself', prefill: 'It may be unpleasant, and I can do it.' },
          ] },
          { do: 'write', id: 'during', short: true, ask: 'Your line for the moment itself, so short that it fits into one breath.', hint: 'For example: "Saying it doesn\'t make it so."', passage: 'P13' },
          { do: 'write', id: 'after', ask: 'Your line for afterwards.', keep: 'My three lines', card: { id: 'my-three-lines', from: ['task', 'can-do', 'during', 'was-there', 'next-time'] }, fields: [
            { id: 'was-there', label: 'One sentence to yourself', prefill: 'I was there.' },
            { id: 'next-time', label: 'What will you try next time? Write a whole sentence.' },
          ] },
          { do: 'timer', id: 'rehearse', minutes: 2, aloud: true, say: spread(120, [
            'Close your eyes and go through it.',
            'You arrive. Someone makes the remark. You breathe out. Your line. You go on.',
            'In your mind, it always works.',
          ]) },
          { do: 'read', id: 'on-the-day', text: ['On the day, read your three lines one minute before. If you kept them, you find them in My own words.'] },
        ],
      },
      {
        id: 'after', title: 'Afterwards', time: 'about 2 minutes', minutes: 2,
        steps: [
          { do: 'choose', id: 'used', ask: 'Which line did you use?', options: [
            { label: 'The one for the minute before' }, { label: 'The one for the moment itself' }, { label: 'The one for afterwards' }, { label: 'None of them' }, { label: 'I did not go' },
          ] },
          { do: 'write', id: 'change', ask: 'What did not fit? Change it here.', prefill: '{three lines}', keep: 'My three lines', card: { id: 'my-three-lines', from: ['change'] } },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 25
  {
    id: 'useful-or-hurt', kind: 'thinking', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'today', aboutHint: 'A remark, old or new', oldScene: 'no',
    title: 'Useful, or only meant to hurt?',
    line: 'Put a remark through four questions, and then into one of three boxes.',
    aim: 'To tell useful criticism from words that are only meant to hurt.',
    why: ['Useful criticism and hurtful words need different treatment. In useful criticism you look for what you can use. In words that are only meant to hurt you do not search for a true part, because agreeing with them is exactly how they get in.'],
    good: [
      'The clear cases go quickly. The mixed ones teach you the most.',
      'If the questions turn into a trial against yourself, answer only the one about asking this person for advice, and stop there.',
      'In the first week, try it with three old remarks. After that, with each new one.',
    ],
    steps: [
      { do: 'write', id: 'remark', ask: 'Write down the remark, word for word if you can.', covered: true },
      { do: 'choose', id: 'did-or-am', ask: 'Is it about something you did, or about what you are?', options: [
        { label: 'Something I did' }, { label: 'What I am' }, { label: 'Both' }, { label: 'I am not sure' },
      ] },
      { do: 'choose', id: 'tomorrow', ask: 'Could you do something with it tomorrow?', options: [{ label: 'Yes' }, { label: 'No' }, { label: 'Perhaps' }] },
      { do: 'choose', id: 'purpose', ask: 'Was it said to help you understand something, or to make you feel small?', options: [
        { label: 'To help me understand' }, { label: 'To make me feel small' }, { label: 'I cannot tell' },
      ] },
      { do: 'choose', id: 'advice', ask: 'Would you ask this person for advice on this subject?', options: [{ label: 'Yes' }, { label: 'No' }, { label: 'Perhaps' }] },
      { do: 'choose', id: 'box', ask: 'Which box does it go into?', hint: 'Not sure? Take "Both".', options: [
        { label: 'Use it: there is something in it I can use' },
        { label: 'Only noise: done, there is nothing to look for in it' },
        { label: 'Both: I take what is useful and leave the tone' },
      ] },
      { do: 'write', id: 'one-thing', optional: true, ask: 'If there is something you can use: write that one thing.' },
    ],
  },

  // ---------------------------------------------------------------- 26
  {
    id: 'whose-opinion-counts', kind: 'thinking', time: 'about 8 minutes', minutes: 8,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P03',
    title: 'Whose opinion of me counts?',
    line: 'Put people into three circles, and decide whose opinion you want to hear, and about what.',
    aim: 'To decide whose opinion of you counts, and whose does not.',
    why: ['An insult needs a person whose opinion matters to you. When that person has no real place in your life, the same words lose much of their force. Deciding who counts, and for what, is something you can do at home, before anything happens.'],
    good: [
      'If you put everybody outside, that is a wall, not a shield. Keep at least one person inside.',
      'One or two people may end up in a place you did not expect.',
      'Do it again every few months, or when someone has hurt you.',
    ],
    steps: [
      { do: 'list', id: 'people', lines: 5, ask: 'Write down people whose opinion of you matters, or seems to matter. Include the people who insulted you.', hint: 'First names or a few words are enough.' },
      { do: 'sort', id: 'circles', ask: 'Put each person into a circle.', hint: 'Put the people who insulted you where they really belong.', from: 'people', groups: [
        'Inner circle: I want to hear their opinion of me, even when it hurts',
        'Middle circle: their opinion counts on one subject',
        'Outer circle: everybody else',
      ] },
      { do: 'write', id: 'subjects', optional: true, ask: 'For the middle circle: on which subject does each one\'s opinion count?', example: 'Anna: my work' },
      { do: 'pick', id: 'praise', optional: true, ask: 'Look at the outer circle. Would praise from any of them make you happy? Tap them.', hint: 'Then they are further inside than you think. That is worth knowing.', options: [], group: { step: 'circles', index: 2 } },
      { do: 'write', id: 'outer-sentence', ask: 'Write one sentence for the outer circle.', example: 'You may think so.', keep: 'My sentence for the outer circle' },
      { do: 'write', id: 'approval', optional: true, ask: 'If you have time: what does it cost you to want everybody\'s approval? And what does it give you?' },
    ],
  },

  // ---------------------------------------------------------------- 27
  {
    id: 'my-reasons', kind: 'writing', time: '1 to 10 minutes', minutes: 10,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P11',
    title: 'Why their words do not decide who I am',
    line: 'Write three to five reasons that you really believe, and read them every morning.',
    aim: 'To have your own reasons ready, written in your own words.',
    why: ['If approval decides your worth, every remark becomes a judgement. Reasons that you wrote yourself, and believe, begin to come by themselves on the day you need them. It is slow, and reading them every morning for some weeks helps.'],
    good: [
      'A reason that works only by making the others worthless does not hold for long.',
      'If you do not believe a reason at least 7 out of 10, make it smaller until it is true.',
      'Add a reason when you find one. Cross out what no longer feels true.',
    ],
    forms: [
      {
        id: 'write', title: 'Write my reasons', time: 'about 10 minutes', minutes: 10,
        steps: [
          { do: 'read', id: 'title', text: ['You will write three to five reasons, in your own words, under this title: Why their words do not decide who I am.'] },
          { do: 'list', id: 'reasons', lines: 3, ask: 'Write three to five reasons.', keep: 'My reasons', card: { id: 'my-reasons', from: ['reasons', 'stand-for'] }, fromLast: true },
          { do: 'read', id: 'check', text: ['Check each reason: do you believe it, 7 or more out of 10? If not, go back and make it smaller until it is true.'], button: { label: 'Back to my reasons', to: 'reasons' } },
          { do: 'write', id: 'stand-for', short: true, fromLast: true, ask: 'One more line. Begin with "I stand for …".', keep: 'My reasons', card: { id: 'my-reasons', from: ['reasons', 'stand-for'] } },
        ],
      },
      {
        id: 'read', title: 'Read my reasons', time: '1 minute', minutes: 1, needs: 'reasons',
        steps: [
          { do: 'read', id: 'read', text: ['Read your reasons, aloud if you can.'], show: ['reasons', 'stand-for'], onlyAnswers: true },
          { do: 'choose', id: 'changes', ask: 'Do they still fit?', options: [
            { label: 'Yes' }, { label: 'I want to add or cross out something', action: { form: 'write' } },
          ] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 28
  {
    id: 'quiet-minutes', kind: 'body', time: '5 to 12 minutes', minutes: 8,
    numbers: 'none', about: 'none', oldScene: 'no', readAloud: true,
    title: 'A few quiet minutes before I go out',
    line: 'Follow your breath for a few minutes before you go where someone may make a remark.',
    aim: 'To be a little quieter inside before you go out.',
    why: ['In one study, people who had paid attention to their breath for twelve minutes were hurt just as much when they were left out afterwards. But five minutes later, very few of them were still troubled. So a remark may hurt the same, and pass sooner.'],
    good: [
      'Do not use it to feel nothing. That would only disappoint you.',
      'A wandering mind is not a mistake. Coming back is the exercise.',
      'Do it on ordinary days too, so that it is familiar.',
    ],
    steps: [
      { do: 'choose', id: 'minutes', ask: 'How much time do you have?', options: [{ label: '5 minutes' }, { label: '8 minutes' }, { label: '12 minutes' }] },
      { do: 'timer', id: 'breath', minutes: 5, minutesFrom: 'minutes', aloud: true, say: [
        { at: 0, text: 'Sit down. Let your eyes close, or rest them on the floor.' },
        { at: 15, text: 'Notice your breath. Where do you feel it most: in your nose, your chest, or your belly?' },
        { at: 35, text: 'Stay there with your attention.' },
        { at: 50, text: 'When your mind wanders, notice it, and come back. That is the exercise.' },
      ], again: { every: 90, text: 'When your mind wanders, notice it, and come back. That is the exercise.' }, end: 'The time is over. Open your eyes, and go.' },
    ],
  },

  // ---------------------------------------------------------------- 29
  {
    id: 'one-small-thing', kind: 'life', time: 'about 5 minutes, plus the step', minutes: 5,
    numbers: 'none', about: 'none', oldScene: 'no',
    title: 'Do one small thing I usually avoid',
    line: 'Do one small thing that you avoid because somebody might make a remark, and look in the evening at what happened.',
    aim: 'To take back a little of what you have been avoiding.',
    why: ['Fear of a remark keeps people from doing things, and they often regret it later. When you go, you find out what really happens. Often nothing happens. Sometimes something does, and you find out that you can carry it.'],
    good: [
      'If the step is too big, cut it in half.',
      'It counts because you went, not because no remark came.',
      'One step a week is enough.',
    ],
    steps: [
      { do: 'write', id: 'avoid', ask: [
        'What do you avoid doing, because somebody might say something?',
        'Where do you avoid going, because of what someone might say?',
        'Which opinion did you keep to yourself this week?',
        'Who did you not greet, and why?',
      ] },
      { do: 'write', id: 'smaller', ask: 'Make it so small that you would probably really do it.', hint: 'For example: greet first, ask one question in the group, walk past there, or say "I see it differently" once.' },
      { do: 'plan', id: 'plan', fields: [
        { id: 'when-where', label: 'When and where?' },
        { id: 'expect', label: 'What do you expect will happen?' },
        { id: 'my-sentence', label: 'Your sentence, if a remark comes', hint: 'Your calm sentence is already in the field, if you have one.', prefill: '{my calm sentence}' },
      ] },
      { do: 'outside', id: 'do-it', ask: 'Now go and do it. Then come back here.', hint: 'You can carry on from the Today page.' },
      { do: 'write', id: 'happened', ask: 'What really happened?' },
      { do: 'choose', id: 'how-long', ask: 'If a remark came: how long did it stay with you?', options: [
        { label: 'No remark came' }, { label: 'A few minutes' }, { label: 'Up to an hour' }, { label: 'A few hours' }, { label: 'It is still here' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 30
  {
    id: 'long-breath-out', kind: 'body', time: 'about 5 minutes', minutes: 5,
    numbers: 'none', about: 'none', oldScene: 'no',
    title: 'A long breath out',
    line: 'Practise a long breath out at home, so that you have it in front of people.',
    aim: 'To have one breath ready that gives you two seconds to choose.',
    why: ['Breathing is something you can change on purpose, and it acts on how you feel. In one study, five minutes a day of breathing in twice and out long lifted people\'s mood more than meditation did, and more with each day of practice. In front of people, one long breath out gives you two seconds, and two seconds are enough for a choice.'],
    good: [
      'If you get dizzy, breathe more slowly and less deeply.',
      'If you forget it in the moment, do it afterwards, on the stairs.',
      'At home: every day or every other day, for a month.',
    ],
    steps: [
      { do: 'breathe', id: 'at-home', ask: 'Breathe in slowly through your nose. At the top, breathe in a little more. Then breathe out slowly, all the way, through your mouth.', in: 3, more: 1, out: 6, minutes: 5 },
      { do: 'timer', id: 'in-front', minutes: 0.5, title: 'Now the way to do it in front of people, with your eyes open.', say: spread(30, [
        'Feel your feet on the floor.',
        'One quiet breath in, and one long breath out, with your mouth closed. Nobody sees it.',
        'Look at one thing in the room.',
        { text: 'Say your short line silently: "{during line}"', empty: 'If you have a short line for moments like this, say it silently.' },
        'Now choose: say your sentence, stay silent, or leave.',
      ]) },
    ],
  },

  // ---------------------------------------------------------------- 31
  {
    id: 'one-minute-after', kind: 'distance', time: '1 minute', minutes: 1,
    numbers: 'hurt-after', about: 'none', oldScene: 'no', direct: true,
    title: 'A calm minute after an insult',
    line: 'One deep breath, a look at the scene from far away, then back to what you were doing.',
    aim: 'To get through the first minute without turning it against yourself.',
    why: ['Right after an insult, the head starts to explain it, usually against you. Students who had just been told off and looked at the scene from far away for 45 seconds were less angry than the others. That study measured anger, not doubt, and nobody has tested this whole minute. But it is the one thing that was tested at exactly that moment.'],
    good: [
      'Nothing to type. The words can wait for the evening.',
      'If you slip back into the scene and see it through your own eyes, take a few more steps back.',
      'If you only think of this exercise an hour later, do it then.',
    ],
    end: 'In the evening the app asks how long it stayed.',
    steps: [
      { do: 'timer', id: 'minute', minutes: 1, auto: true, aloud: true, say: [
        { at: 0, text: 'Sit or stand upright. One deep breath: in through your nose, a little more on top, and a long breath out.' },
        { at: 10, text: [
          'Now step back in your mind, further and further, until you see the place from far away, with small figures in it.',
          'Now step back in your mind, as if you were looking down from a high window.',
          'Now step back in your mind, as if you were standing on a hill above the town.',
        ] },
        { at: 30, text: 'One of the figures is {name}. Watch what happens to {name}, like a film. What is going on in that person?', empty: 'One of the figures is you. Watch what happens to that person, like a film.' },
        { at: 55, text: 'What were you doing? Go back to it.' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 32
  {
    id: 'how-did-it-happen', kind: 'writing', time: '7 to 10 minutes', minutes: 8,
    numbers: 'both', about: 'today', oldScene: 'no', passage: 'P02',
    title: 'How did it happen?',
    line: 'Describe the event like a camera, then how it came about, then one next step.',
    aim: 'To make the event smaller and more exact, so that it stops going round in your head.',
    why: ['Asking "why me?" or "what does this say about me?" has no end, and going round in it makes the hurt last longer. Asking "how did it happen?" keeps you close to the facts: this Tuesday, this staircase, and no longer "always". In one study, people who practised this went over things less than people who practised relaxation, most of all when it had become a habit.'],
    good: [
      'If a "why me?" comes up, there is a place for it near the end. Go back to "how".',
      'If it turns into a trial in which you look for your own fault, do only the first part.',
      'It works best when you use it often.',
    ],
    steps: [
      { do: 'write', id: 'camera', ask: 'Like a camera: what happened?', fields: [
        { id: 'where-when', label: 'Where and when?', short: true },
        { id: 'who', label: 'Who was there?', short: true },
        { id: 'words', label: 'Which words exactly?', covered: true, exact: true },
        { id: 'seen-heard', label: 'What could be seen and heard?' },
        { id: 'this-day', label: 'What was different about this day?' },
      ] },
      { do: 'write', id: 'came-about', hint: 'The order of things, one after the other.', ask: [
        'How did it come about?', 'What came just before it?', 'At which point could it have gone differently?', 'What kind of day was it, for them and for you?',
      ] },
      { do: 'write', id: 'next', ask: 'What next? One concrete step, with a time. Or write "nothing".', example: 'Tomorrow morning: greet her as usual.' },
      { do: 'write', id: 'side', optional: true, ask: 'Did a "why me?" or "what does this say about me?" come up? Put it here, and leave it here.' },
      { do: 'write', id: 'older', optional: true, ask: 'Does this remind you of an older insult? Then you can put it on your list.', toList: true },
    ],
  },

  // ---------------------------------------------------------------- 33
  {
    id: 'from-far-away', kind: 'distance', time: 'about 4 minutes', minutes: 4,
    numbers: 'both', about: 'old-or-today', oldScene: 'if-old', name: true,
    title: 'See it from far away',
    line: 'Watch the scene from across the street, and let someone passing by say one sentence about it.',
    aim: 'To see a hurtful scene from outside, so that it loses some of its heat.',
    why: ['Going over a scene again through your own eyes brings the feeling back and solves nothing. Looking at it from a distance, and using your name, lets you think about it from another place. You see two people where before there was only a word.'],
    good: [
      'If you look at yourself with contempt from over there, send someone kind across the street.',
      'If you slip back into the scene, step back again.',
      'It is also a gentle way to look at an old scene without going back into it.',
    ],
    steps: [
      { do: 'timer', id: 'step-back', minutes: 1, say: spread(60, [
        'Let the scene come, a new one or an old one.',
        'Now go back, step by step, until you stand on the other side of the street. You see everybody, also yourself.',
        'Watch it like a short film, without sound.',
        'Now once more, with sound.',
      ]) },
      { do: 'timer', id: 'understand', minutes: 1, say: [
        { at: 0, text: 'Look at the one over there who is you. Why does {name} feel like this?', empty: 'Look at the one over there who is you. Why does that person feel like this?' },
        { at: 30, text: 'And what about the other one?' },
      ] },
      { do: 'write', id: 'passer-by', short: true, ask: [
        'Someone passing by has seen it and says one sentence. Which one?',
        'A bus driver waiting at the lights has seen it and says one sentence. Which one?',
        'An old man on a bench, who has seen a lot, says one sentence. Which one?',
        'A child on the way to school has seen it and says one sentence. Which one?',
      ] },
      { do: 'choose', id: 'size', ask: 'How much of your whole week is this scene?', options: [{ label: 'A small part' }, { label: 'Quite a big part' }, { label: 'Most of my week' }] },
      { do: 'closing', id: 'closing', if: 'old' },
    ],
  },

  // ---------------------------------------------------------------- 34
  {
    id: 'in-my-body', kind: 'body', time: '10 to 15 minutes', minutes: 12,
    numbers: 'both', about: 'old-or-today', oldScene: 'no', readAloud: true,
    title: 'Where do I feel it in my body?',
    line: 'Feel for the place in your body, find a word that fits, and ask what it is about.',
    aim: 'To let your body find the words, instead of being given them.',
    why: ['Sometimes a problem sits in the body as a vague whole that has no words yet, and quick explanations from the head pass it by. When you stay with the vague feeling until the right word or picture comes, there can be a small release, like a breath. Here you find the word yourself.'],
    good: [
      'Perhaps nothing happens the first time. That is fine. It takes some practice.',
      'If you start thinking instead of feeling, go back to feeling the whole of it.',
      'If it feels wrong, do not push and do not run. Go back a little, and wait there.',
    ],
    steps: [
      { do: 'timer', id: 'make-space', minutes: 2, aloud: true, say: spread(120, ['Bring your attention inside, to your chest and belly.', 'What is there? Greet each thing, and put it a little to one side.']) },
      { do: 'pick', id: 'where', optional: true, ask: 'Where do you feel it most?', options: ['Throat', 'Chest', 'Belly', 'Shoulders', 'Somewhere else'] },
      { do: 'timer', id: 'whole', minutes: 2, aloud: true, say: spread(120, ['Choose one thing, and feel the whole of it, as a vague something.', 'Do not go into the details yet.']) },
      { do: 'write', id: 'feeling-word', short: true, ask: 'A word or a picture for how it feels.', example: 'tight' },
      { do: 'timer', id: 'compare', minutes: 1, aloud: true, say: [
        { at: 0, text: 'Your word: {feeling word}.', empty: 'Think of your word.' },
        { at: 30, text: 'Go back and forth between the word and the feeling. Does it fit? If not, let another word come.' },
      ] },
      { do: 'write', id: 'ask', ask: 'Now ask: "What is it in all this that feels \'{feeling word}\'?" Wait. Then write what comes.', empty: 'Now ask: "What is it in all this that feels like this?" Wait. Then write what comes.', hint: 'If a quick answer comes and nothing moves in your body, let it go by, and ask again.' },
      { do: 'timer', id: 'receive', minutes: 1, aloud: true, say: spread(60, ['Whatever came, receive it as you would receive a guest.', 'Let it be there for a while.']) },
    ],
  },

  // ---------------------------------------------------------------- 35
  {
    id: 'what-else-could-it-mean', kind: 'thinking', time: 'about 5 minutes', minutes: 5,
    numbers: 'both', about: 'today', aboutHint: 'An unclear sign, in a few words', oldScene: 'no',
    title: 'What else could it mean?',
    line: 'For an unclear sign, write what you saw, then four possible meanings, and do not choose one.',
    aim: 'To take what you noticed seriously, and still keep its meaning open.',
    why: ['What you noticed is real. What it means is open. A hint is hard to bear because it is friendly and unfriendly at the same time, and people then start to doubt what they saw. On the other hand, people who are always on the lookout notice a lot and can still misread why others do things. So this exercise never says "it was harmless", and never says "you imagined it".'],
    good: [
      'The first meaning does not go away. But now it is one of four.',
      'Do not try to convince yourself that it was harmless. That is not the exercise, and you would not believe it.',
      'If the hint was clear, "What if they really think badly of me?" fits better.',
    ],
    steps: [
      { do: 'write', id: 'saw', ask: 'Write down exactly what you saw or heard, but not what it means.', example: 'She stopped talking when I came in.', hint: 'This part is real. You noticed it, and nobody has to confirm it.' },
      { do: 'write', id: 'first-meaning', ask: 'What was the first meaning that came to you?' },
      { do: 'write', id: 'more-meanings', ask: 'Write three more meanings that are also possible.', fields: [
        { id: 'harmless', label: 'One that is harmless' },
        { id: 'about-them', label: 'One that has to do only with them' },
        { id: 'unpleasant', label: 'One that is unpleasant, but says nothing about your worth' },
      ] },
      { do: 'rate', id: 'likely', ask: 'How likely is each one? Do not choose one.', hint: 'What you noticed is real. What it means stays open.', low: 'not likely at all', high: 'very likely',
        rows: [{ text: '', from: 'first-meaning' }, { text: '', from: 'harmless' }, { text: '', from: 'about-them' }, { text: '', from: 'unpleasant' }] },
      { do: 'write', id: 'today', ask: 'If you never find out: what will you do today? One sentence.', keep: 'If I never find out' },
      { do: 'choose', id: 'ask', ask: 'Do you want to know?', options: [
        { label: 'Not now' },
        { label: 'I could ask', field: { id: 'ask-words', example: 'I had the feeling that … Was that so?' } },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 36
  {
    id: 'how-many-noticed', kind: 'sorting', time: '3 to 5 minutes', minutes: 3,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P15',
    title: 'How many people really noticed?',
    line: 'Guess how many people noticed, guess again later, and test your guess if you like.',
    aim: 'To check whether people notice you as much as you think.',
    why: ['We all stand in the middle of our own world, so we think others notice us more than they do. In one study, people in an embarrassing T-shirt guessed that twice as many people had noticed it as really had. After a quarter of an hour alone, their guesses were lower. Their guesses did not come from nowhere; they were only too high.'],
    good: [
      'This is about noticing. It does not say that people think well of you.',
      'If somebody did say something to you, this is the wrong exercise. "How did it happen?" fits better.',
      'The test is for fun, once or twice.',
    ],
    forms: [
      {
        id: 'guess', title: 'Guess and check', time: 'about 3 minutes', minutes: 3,
        steps: [
          { do: 'write', id: 'guess', ask: 'Think of something embarrassing, or of a moment when you felt that everybody looked.', fields: [
            { id: 'noticed', label: 'How many of the people there noticed it?', short: true, type: 'number' },
            { id: 'tomorrow', label: 'How many will still remember it tomorrow?', short: true, type: 'number' },
          ] },
          { do: 'write', id: 'others', ask: [
            'What do you remember about what the others did or wore last time?',
            'Who else did something clumsy that day? Do you remember?',
            'What did you notice about the others yesterday?',
          ] },
          { do: 'outside', id: 'wait', ask: 'Wait a quarter of an hour, then come back.', hint: 'You can carry on from the Today page.' },
          { do: 'write', id: 'guess-again', ask: 'Guess again.', fields: [
            { id: 'noticed-again', label: 'How many noticed it?', short: true, type: 'number' },
            { id: 'tomorrow-again', label: 'How many will remember it tomorrow?', short: true, type: 'number' },
          ] },
        ],
      },
      {
        id: 'test', title: 'Test it', time: 'about 5 minutes and one day', minutes: 5,
        steps: [
          { do: 'plan', id: 'test', ask: 'Wear or do something small and unusual.', fields: [
            { id: 'what', label: 'What will you wear or do?' },
            { id: 'where', label: 'Where, and with about how many people?' },
            { id: 'test-guess', label: 'Your guess: how many will notice?', type: 'number' },
          ] },
          { do: 'outside', id: 'do-it', ask: 'Do it. The next day, ask one person what they noticed. Then come back here.' },
          { do: 'write', id: 'result', ask: 'What did you find out?' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 37
  {
    id: 'what-if-they-think-badly', kind: 'deeper', time: 'about 8 minutes', minutes: 8,
    numbers: 'both', about: 'today', aboutHint: 'A person, or a hint, in a few words', oldScene: 'no',
    title: 'What if they really think badly of me?',
    line: 'Suppose that this person does think badly of you, and ask what that changes in your day.',
    aim: 'To move from "Am I like that?" to "How do I want to live next to this person?"',
    why: ['Sometimes a hint is meant badly, and you know it. Then "What else could it mean?" does not help. A low opinion can touch you even when nobody says it aloud. But the question of how you want to live next to this person is one you can answer.'],
    good: [
      'This is for hints that were meant badly, and for people who you know do not think well of you.',
      'If you start inventing a hundred versions of what they say about you, go back to the plain facts.',
      'If looking at them turns into contempt, describe only what you see.',
    ],
    steps: [
      { do: 'write', id: 'they-think', ask: 'Suppose it is so. Write in one sentence what this person thinks of you.', covered: true },
      { do: 'write', id: 'tomorrow', ask: 'What will be different in your day tomorrow, in plain facts?' },
      { do: 'write', id: 'look-back', ask: 'Right now you are looking at yourself with their eyes. Now use your own eyes. What do you see when you look at them?', hint: 'Describe only what you see.' },
      { do: 'choose', id: 'circle', ask: 'Which circle does this person belong in?', hint: 'The circles are in "Whose opinion of me counts?".', options: [
        { label: 'Inner circle: I want to hear their opinion of me' }, { label: 'Middle circle: their opinion counts on one subject' }, { label: 'Outer circle: everybody else' }, { label: 'I have not thought about it' },
      ] },
      { do: 'choose', id: 'from-now', ask: 'What will you do about this person from now on?', options: [
        { label: 'Greet them and go on' },
        { label: 'Say something once', field: { id: 'once-sentence', label: 'Which sentence?' } },
        { label: 'Ask them directly', field: { id: 'ask-words', label: 'What would you ask?' } },
        { label: 'Keep away' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 38
  {
    id: 'through-their-eyes', kind: 'deeper', time: 'about 5 minutes', minutes: 5,
    numbers: 'none', about: 'none', oldScene: 'no', passage: 'P10',
    title: 'Stop seeing myself through their eyes',
    line: 'Notice who is watching you in your head, and look instead at someone or something you value.',
    aim: 'To turn your attention away from the one who looks down on you, towards something you value.',
    why: ['Being looked down on is so hard to bear that people try to end it at once: by hiding, by pleasing, or by looking down on someone else. There is another way out: to turn your interest to a person or a thing you value. For moments, you forget how you look.'],
    good: [
      'It comes and goes. That is normal.',
      'If you now look down on the watcher, the game of above and below goes on, only the other way round.',
      'Use it at home, or just before you go out.',
    ],
    steps: [
      { do: 'choose', id: 'from-where', ask: 'Who is looking at you right now, in your head? From where?', options: [
        { label: 'From above' }, { label: 'From behind' }, { label: 'From the window' }, { label: 'From somewhere else' },
      ], fields: [{ id: 'who', label: 'Who is it?', short: true }] },
      { do: 'write', id: 'look-says', ask: 'What does this look say? One sentence.' },
      { do: 'list', id: 'details', lines: 3, ask: [
        'Now you are the one who looks. Choose a person or a thing that you value. Write three exact details about them or it.',
        'Now you are the one who looks. Choose a person that you value. What is this person busy with right now? Write three details.',
        'Now you are the one who looks. Choose a person that you value. What would you like to ask this person? Write three questions.',
      ] },
      { do: 'read', id: 'comes-back', text: ['When the watcher comes back, say silently: "Yes, you are here too." Then go back to your details.'] },
      { do: 'plan', id: 'next-time', ask: 'Next time you are among people, find out one thing about one person.', fields: [
        { id: 'whom', label: 'Which person?' }, { id: 'what', label: 'What would you like to find out?' },
      ] },
    ],
  },

  // ---------------------------------------------------------------- 39
  {
    id: 'ten-minutes-tonight', kind: 'sorting', time: '1 to 10 minutes', minutes: 10,
    numbers: 'none', about: 'none', oldScene: 'no',
    title: 'Ten minutes tonight, not all day',
    line: 'Give the words a fixed ten minutes in the evening, and send them there during the day.',
    aim: 'To give the words a time of their own, so that they leave the rest of the day alone.',
    why: ['When words keep coming back, fighting them rarely works. Here they get a fixed time in the evening, and during the day you send them there. In between they may come less often, because they have their time. Nobody has tested this exact version.'],
    good: [
      'This is for days on which the words come back again and again.',
      'If you forget it at your time, good. Leave it out.',
      'When the time is over, stop, even in the middle of a sentence.',
    ],
    forms: [
      {
        id: 'time', title: 'Choose my time', time: '1 minute', minutes: 1,
        steps: [
          { do: 'plan', id: 'time', fields: [
            { id: 'at', label: 'At what time this evening?', type: 'time', example: '20:00' },
            { id: 'where', label: 'Where? Not in your bed.' },
          ] },
          { do: 'read', id: 'during-day', text: ['Each time the words come before then: open the app, tap the button on the Today page, say silently "later, at {time}", and go back to what you were doing.'], empty: ['Each time the words come before then: open the app, tap the button on the Today page, say silently "later", and go back to what you were doing.'] },
        ],
      },
      {
        id: 'ten', title: 'My ten minutes', time: '10 minutes', minutes: 10,
        steps: [
          { do: 'choose', id: 'use', ask: 'How do you want to use your ten minutes?', options: [
            { label: 'Write how it happened, like a camera' }, { label: 'Write what I felt before I felt small' },
          ] },
          { do: 'write', id: 'ten', clock: 10, ask: 'Your ten minutes.', by: { step: 'use', fields: {
            'Write how it happened, like a camera': [
              { id: 'words', label: 'Which words exactly?', covered: true, exact: true },
              { id: 'happened', label: 'What happened, and how did it come about?' },
            ],
            'Write what I felt before I felt small': [
              { id: 'felt', label: 'What did you feel before you felt small? Let that feeling write.' },
            ],
          } } },
          { do: 'read', id: 'stop', text: ['The time is over. Stop now, even in the middle of a sentence. Stand up, and do something with your hands.'] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- 40
  {
    id: 'tell-one-person', kind: 'life', time: 'about 5 minutes, plus the talk', minutes: 5,
    numbers: 'both', about: 'old-or-today', oldScene: 'no',
    title: 'Tell one person',
    line: 'Tell someone you trust, in three sentences, what happened, and then talk about something else.',
    aim: 'So that you are not alone with it.',
    why: ['Being left alone with what happened can do more harm than the attack itself. Your own view of it becomes easier to believe when one other person has heard it. Three sentences are enough; a whole evening about it can make it last longer.'],
    good: [
      'If they play it down or give advice at once, that is their way of helping, not a second judgement. Next time, say your third sentence first.',
      'If there is nobody at the moment, spend an hour with someone who is glad to see you, without telling them. In one study, even a dog helped.',
      'Do this after an insult that stays longer than a day, and after hints, because hints leave you most alone.',
    ],
    steps: [
      { do: 'write', id: 'whom', short: true, ask: 'Who will you tell?', hint: 'Someone from your inner circle, if you have made one. Better not the person who always has advice at once.' },
      { do: 'write', id: 'three', ask: 'Prepare three sentences.', fields: [
        { id: 'what', label: 'What happened' },
        { id: 'did-to-me', label: 'What it did to me' },
        { id: 'like-from-you', label: 'What I would like from you', example: 'You do not have to do anything. I only want someone to know.' },
      ] },
      { do: 'choose', id: 'how', ask: 'When and how?', options: [{ label: 'When we meet' }, { label: 'By phone' }, { label: 'In a message' }] },
      { do: 'outside', id: 'tell', write: true, show: ['what', 'did-to-me', 'like-from-you'], ask: 'Tell it once. Then change the subject together. Come back here afterwards.', hint: 'You can carry on from the Today page.' },
      { do: 'write', id: 'they-said', ask: 'What did this person say that you could not say to yourself? Write it down word for word.', keep: 'What someone said to me' },
    ],
  },

  // ---------------------------------------------------------------- 41
  {
    id: 'one-month-later', kind: 'looking-back', time: 'about 6 minutes', minutes: 6,
    numbers: 'both', about: 'old', oldScene: 'yes',
    title: 'The same old insult, one month later',
    line: 'A month after working on an old insult, tell it again in a few lines, and compare it with what you wrote then.',
    aim: 'To see change in your own words, not only in numbers.',
    why: ['Change often shows in how you tell a story: it gets smaller and more exact. In the long analyses that psychoanalysts describe, change comes in cycles, with steps back. So whatever you find today is information, not a test.'],
    good: [
      'It is not a test you can fail. A high number is a hard day, and nothing else.',
      'If it is nearly the same as a month ago, another way may help.',
      'If the scene opens more than you wanted, tap "Stop for now". The app first helps you come back to today.',
    ],
    steps: [
      { do: 'write', id: 'tell-again', ask: 'Tell it again, in up to five lines, as it feels today.', hint: 'The word itself only if you want.' },
      { do: 'earlier', id: 'then', text: 'What you wrote then.', insult: true, reveal: 'Show what I wrote then' },
      { do: 'rate', id: 'true-today', ask: 'How true does each one feel today?', low: 'not true at all', high: 'completely true', rows: [
        { text: 'The sentence it left behind: {sentence}' }, { text: 'Your truer sentence: {truer sentence}' },
      ] },
      { do: 'write', id: 'different', ask: 'What is different today, and what is the same? One or two lines.', hint: 'Both answers are fine.' },
      { do: 'closing', id: 'closing' },
    ],
  },
];
