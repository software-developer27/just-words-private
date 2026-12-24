Project: just-words | Step: 05 | App version: 1.2 | Made by: npm run texts

# Every text in Just Words, version 1.2

1861 texts, in the order people meet them. The first column says where the text is in the code (T = src/content/texts.ts; the others are files with the same name in src/content/). {Words in brackets} are filled in by the app; the third column shows the finished sentence.

## The name of the app, and what stands under it when you install it

| Where in the code | On screen | With real values |
|---|---|---|
| `app.config.json name` | Just Words |  |
| `app.config.json shortName` | Just Words |  |
| `app.config.json description` | For the moments when someone's words hurt you, today or long ago. Everything stays on this device. |  |
| `MINUTE_ON_ICON` | A calm minute | (a long press on the app icon) |

## The menu (at the bottom on a phone, on the left on a wide screen)

| Where in the code | On screen | With real values |
|---|---|---|
| `T.nav.main` | Main menu |  |
| `T.nav.today` | Today |  |
| `T.nav.exercises` | Exercises |  |
| `T.nav.oldInsults` | Old insults |  |
| `T.nav.ownWords` | My own words |  |
| `T.nav.entries` | My entries |  |
| `T.nav.changes` | My changes |  |
| `T.nav.why` | Why words hurt |  |
| `T.nav.settings` | Settings |  |
| `T.nav.menu` | Menu |  |
| `T.nav.close` | Close the menu |  |

## The top of every page

| Where in the code | On screen | With real values |
|---|---|---|
| `T.top.skip` | Skip to the page |  |
| `T.top.toNight` | Switch to night colours |  |
| `T.top.toDay` | Switch to day colours |  |

## Messages above the page

| Where in the code | On screen | With real values |
|---|---|---|
| `T.notices.notSaving` | This browser is not saving right now. What you write is lost when you close the app. Save a backup in Settings to keep it. |  |
| `T.notices.otherCopy` | The app is open in another window too. This window now shows the newest entries. |  |
| `T.notices.leftOut.one` | One old entry could not be read and was left out. |  |
| `T.notices.leftOut.other` | {n} old entries could not be read and were left out. | 3 old entries could not be read and were left out. |
| `T.notices.saveOldCopy` | Save a copy of the old data |  |
| `T.notices.updated` | The app was updated to version {version}. | The app was updated to version 1.2. |
| `T.notices.seeNew` | See what's new |  |
| `T.notices.newVersion` | A new version of the app is ready. |  |
| `T.notices.updateNow` | Update now |  |
| `T.notices.ok` | OK |  |

## Today (the first page)

| Where in the code | On screen | With real values |
|---|---|---|
| `T.today.title` | Today |  |
| `T.today.minute` | A calm minute after an insult |  |
| `T.today.minuteBelow` | Nothing to type. |  |
| `T.today.carryOn` | Carry on: {exercise} | Carry on: A truer sentence about me |
| `T.today.openAt` | You stopped at screen {part} of {parts}. | You stopped at screen 2 of 7. |
| `T.today.openSaved` | Everything you wrote is saved. |  |
| `T.today.openEnd` | Close this exercise |  |
| `T.today.tonight` | Ten minutes tonight, at {time} | Ten minutes tonight, at 4:05 |
| `T.today.tonightTap` | The words came back. Later, at {time}. | The words came back. Later, at 4:05. |
| `T.today.tonightTapped` | All right. The words have their time at {time}. | All right. The words have their time at 4:05. |
| `T.today.tonightNoTime` | Ten minutes tonight |  |
| `T.today.tonightTapNoTime` | The words came back. Later. |  |
| `T.today.tonightTappedNoTime` | All right. The words have their time this evening. |  |
| `T.today.tonightStart` | Start my ten minutes |  |
| `T.today.backToToday` | Back to Today |  |
| `T.today.reasons` | Read my reasons |  |
| `T.today.reasonsTime` | 1 minute |  |
| `T.today.questions` | Today's questions |  |
| `T.today.questionsTime` | About one minute |  |
| `T.today.questionsStart` | Start |  |
| `T.today.questionsLater` | Not today |  |
| `T.today.questionsNow` | Answer today's questions now |  |
| `T.today.questionsChange` | Change today's answers |  |
| `T.today.check` | A week ago you worked on an old insult. Two quick questions about it? |  |
| `T.today.checkAnswer` | Answer |  |
| `T.today.checkNotNow` | Not now |  |
| `T.today.happened` | For what happened today |  |
| `T.today.openly` | It was said openly |  |
| `T.today.hinted` | It was only hinted at |  |
| `T.today.happenedElse` | Something else for today |  |
| `T.today.next` | Next step with an old insult |  |
| `T.today.part` | part {n} of {total} | part 3 of 3 |
| `T.today.withNext` | With the next insult on your list |  |
| `T.today.addFirst` | Add an old insult to your list |  |
| `T.today.orMonth` | Or: {exercise} · {time} | Or: A truer sentence about me · 4:05 |
| `T.today.monthSkip` | Not this time |  |
| `T.today.ready` | Get ready for next time |  |
| `T.today.another` | Another one |  |
| `T.today.short` | Tired or upset? Something short. |  |
| `T.today.else` | Choose something else |  |
| `T.today.lookHeading` | Look back |  |
| `T.today.lookFirst` | Has anything changed since you started? |  |
| `T.today.lookAgain` | Has anything changed in the last {days} days? | Has anything changed in the last 14 days? |
| `T.today.lookGo` | Look back (2 minutes) |  |
| `T.today.backupOld` | Your last backup is from {date}. | Your last backup is from Saturday 12 December. |
| `T.today.backupNone` | You have not saved a backup yet. |  |

## Today's questions

| Where in the code | On screen | With real values |
|---|---|---|
| `T.questions.title` | Today's questions |  |
| `T.questions.later` | Not today |  |
| `T.questions.next` | Next |  |
| `T.questions.addLine` | Add one line |  |
| `T.questions.saved` | Saved. |  |
| `T.questions.toToday` | Back to Today |  |
| `T.questions.back` | Back |  |
| `T.questions.progress` | Question {n} of {all} | Question 3 of 8 |

## Exercises (the box)

| Where in the code | On screen | With real values |
|---|---|---|
| `T.exercises.title` | Exercises |  |
| `T.exercises.ask` | What is happening? |  |
| `T.exercises.more` | More exercises |  |
| `T.exercises.all` | All exercises, A to Z |  |
| `T.exercises.done.one` | Done once, on {date} | Done once, on Saturday 12 December |
| `T.exercises.done.other` | Done {n} times, last on {date} | Done 3 times, last on Saturday 12 December |

## The kinds of exercises (a small label on the first page of an exercise)

| Where in the code | On screen | With real values |
|---|---|---|
| `T.kinds.sorting` | Sorting and checking |  |
| `T.kinds.deeper` | Going deeper |  |
| `T.kinds.thinking` | Thinking it through |  |
| `T.kinds.pictures` | Pictures in my mind |  |
| `T.kinds.word` | Working with the word |  |
| `T.kinds.light` | Something light |  |
| `T.kinds.writing` | Writing |  |
| `T.kinds.body` | Body and breath |  |
| `T.kinds.distance` | Stepping back |  |
| `T.kinds.practice` | Practising |  |
| `T.kinds.answer` | Ways to answer |  |
| `T.kinds.life` | In real life |  |
| `T.kinds.looking-back` | Looking back |  |

## The first page of one exercise

| Where in the code | On screen | With real values |
|---|---|---|
| `T.exercise.parts` | About this exercise |  |
| `T.exercise.tabStart` | Start |  |
| `T.exercise.tabWhy` | Why it can help |  |
| `T.exercise.tabNotes` | My notes |  |
| `T.exercise.under` | {kind} · {time} | Thinking it through · 4:05 |
| `T.exercise.aim` | What it is for |  |
| `T.exercise.formAsk` | How would you like to do it? |  |
| `T.exercise.good` | Good to know |  |
| `T.exercise.passage` | A line to read |  |
| `T.exercise.whatYouDo` | What you will do |  |
| `T.exercise.start` | Start |  |
| `T.exercise.startAgain` | Start from the beginning |  |
| `T.exercise.ladder` | Change the list of words |  |
| `T.exercise.earlier` | When you did it before |  |
| `T.exercise.earlierNone` | You have not done this exercise yet. |  |
| `T.exercise.notesLabel` | My notes on this exercise |  |
| `T.exercise.notesHint` | Saved as you type. |  |
| `T.exercise.notesChange` | Change my notes |  |
| `T.exercise.notesWrite` | Write a note |  |

## On the first page of one exercise, under "What you will do"

| Where in the code | On screen | With real values |
|---|---|---|
| `T.stepNames.read` | Read a short text |  |
| `T.stepNames.write` | Write |  |
| `T.stepNames.list` | Write a short list |  |
| `T.stepNames.choose` | Choose one answer |  |
| `T.stepNames.pick` | Choose what fits |  |
| `T.stepNames.rate` | Give a number from 0 to 10 |  |
| `T.stepNames.breathe` | Breathe with a circle |  |
| `T.stepNames.timer` | Follow along for a little while |  |
| `T.stepNames.sort` | Sort what you wrote |  |
| `T.stepNames.talk` | Let two voices talk |  |
| `T.stepNames.views` | Write a few short answers |  |
| `T.stepNames.plan` | Make a small plan |  |
| `T.stepNames.outside` | Do something in real life |  |
| `T.stepNames.earlier` | Read what you wrote before |  |
| `T.stepNames.oldlist` | Write down old insults |  |
| `T.stepNames.word` | Look at your word |  |
| `T.stepNames.beat` | Say a word aloud, again and again |  |
| `T.stepNames.closing` | Come back to today |  |
| `T.stepNames.ladder` | Write your words |  |

## While doing an exercise

| Where in the code | On screen | With real values |
|---|---|---|
| `T.play.progress` | Screen {part} of {parts} | Screen 2 of 7 |
| `T.play.stop` | Stop for now |  |
| `T.play.back` | Back |  |
| `T.play.next` | Next |  |
| `T.play.skip` | Skip |  |
| `T.play.finish` | Finish |  |
| `T.play.gone` | This exercise is no longer in the app. What you wrote is saved in My entries. |  |
| `T.play.before` | Before you start |  |
| `T.play.after` | Now, after the exercise |  |
| `T.play.skipNumbers` | Skip the numbers |  |
| `T.play.saved` | Saved. |  |
| `T.play.wayNext` | Saved. The next step is on the Today page. |  |
| `T.play.wayRest` | Saved. This insult now rests for a week. Then the app asks two quick questions about it. |  |
| `T.play.waits` | You are already working on another old insult. This one waits on your list. |  |
| `T.play.doneRead` | See it in My entries |  |
| `T.play.doneToday` | Back to Today |  |
| `T.play.stopForNow` | Stop for now |  |

## "What is this about?", and About this app

| Where in the code | On screen | With real values |
|---|---|---|
| `T.about.title` | About this app |  |
| `T.about.heading` | What is this about? |  |
| `T.about.line` | About: {what} | About: Neighbour, 2024 |
| `T.about.today` | Something recent |  |
| `T.about.todayField` | A few words for you, so you know later what this was |  |
| `T.about.todayExample` | Stairs, this morning |  |
| `T.about.old` | An old insult |  |
| `T.about.addOld` | Add an old insult |  |
| `T.about.later` | Later |  |
| `T.about.word` | Type the word |  |
| `T.about.wordHint` | Type it the way you heard it, in any language. |  |
| `T.about.wordChoose` | Or choose one of your covered words |  |
| `T.about.sentence` | Choose the sentence |  |
| `T.about.typeSentence` | Type the sentence |  |
| `T.about.noName` | I do not want to name it |  |
| `T.about.version` | Version {version} | Version 1.2 |

## When an exercise needs your first name

| Where in the code | On screen | With real values |
|---|---|---|
| `T.name.ask` | What is your first name? |  |
| `T.name.hint` | Some exercises speak to you by name. You can change it in Settings. |  |
| `T.name.save` | Save |  |
| `T.name.skip` | Skip |  |

## Questions with numbers from 0 to 10

| Where in the code | On screen | With real values |
|---|---|---|
| `T.rating.line` | {measure}: {value}. | How much it hurt: 6. |
| `T.rating.skippedLine` | {measure}: skipped. | How much it hurt: skipped. |
| `T.rating.beforeAfter` | {measure}: {before} before, {after} after. | How much it hurt: 7 before, 4 after. |
| `T.rating.onlyBefore` | {measure}: {before} before. | How much it hurt: 7 before. |
| `T.rating.onlyAfter` | {measure}: {after} after. | How much it hurt: 4 after. |
| `T.rating.skip` | Skip this question |  |
| `T.rating.skipped` | Skipped |  |

## Parts of an exercise

| Where in the code | On screen | With real values |
|---|---|---|
| `T.steps.addLine` | Add a line |  |
| `T.steps.lineNumber` | Line {n} | Line 3 |
| `T.steps.addOwn` | Add your own |  |
| `T.steps.add` | Add |  |
| `T.steps.timerStart` | Start |  |
| `T.steps.timerPause` | Pause |  |
| `T.steps.timerGoOn` | Go on |  |
| `T.steps.timerAgain` | Start again |  |
| `T.steps.timerOver` | Time is up. |  |
| `T.steps.timerLeft` | {time} left | 4:05 left |
| `T.steps.secondsLine.one` | 1 second left |  |
| `T.steps.secondsLine.other` | {n} seconds left | 3 seconds left |
| `T.steps.clockOver` | Time is up. You can stop here. |  |
| `T.steps.readAloud` | Read aloud |  |
| `T.steps.breatheIn` | Breathe in |  |
| `T.steps.breatheMore` | A little more |  |
| `T.steps.breatheHold` | Hold |  |
| `T.steps.breatheOut` | Breathe out |  |
| `T.steps.breatheReady` | Press Start when you are ready. |  |
| `T.steps.sortWhere` | Where does this belong? |  |
| `T.steps.sortLeft.one` | One left |  |
| `T.steps.sortLeft.other` | {n} left | 3 left |
| `T.steps.sortDone` | All sorted. Tap a line to sort it again. |  |
| `T.steps.sortEmpty` | There is nothing here yet, because an earlier screen is empty. You can go back and write something, or go on. |  |
| `T.steps.talkWho` | Who is talking now? |  |
| `T.steps.talkSay` | {voice}: | My inner critic: |
| `T.steps.talkSend` | Say it |  |
| `T.steps.talkBack` | Take back the last line |  |
| `T.steps.talkQuestions` | Your questions, one at a time: |  |
| `T.steps.outsideDid` | I did it |  |
| `T.steps.outsideLater` | Not yet, I will come back |  |
| `T.steps.outsideAsk` | Anything you want to write down? (You can leave this empty.) |  |
| `T.steps.keep` | Keep this sentence |  |
| `T.steps.keepLines` | Keep these lines |  |
| `T.steps.kept` | Kept |  |
| `T.steps.keptWhere` | In My own words |  |
| `T.steps.deleteWrote` | Delete what I just wrote |  |
| `T.steps.deleted` | Deleted. |  |
| `T.steps.help` | Show me a question that helps |  |
| `T.steps.tick` | Tick sound |  |
| `T.steps.secondsLeft` | Seconds left |  |

## Adding an old insult

| Where in the code | On screen | With real values |
|---|---|---|
| `T.insultForm.toList` | Put it on my list |  |
| `T.insultForm.name` | Short name |  |
| `T.insultForm.nameExample` | Neighbour, 2024 |  |
| `T.insultForm.nameHint` | Only for you. Your list shows this name. |  |
| `T.insultForm.weight` | How much does it hurt today? |  |
| `T.insultForm.low` | not at all |  |
| `T.insultForm.high` | as much as it possibly could |  |
| `T.insultForm.word` | The word itself, only if you want |  |
| `T.insultForm.wordHint` | Type it the way you heard it, in any language. The app will cover it everywhere else. |  |
| `T.insultForm.later` | Leave for later |  |
| `T.insultForm.save` | Save |  |
| `T.insultForm.cancel` | Cancel |  |
| `T.insultForm.onList` | On your list. |  |
| `T.insultForm.already` | It is already on your list. |  |
| `T.insultForm.another` | Add another |  |
| `T.insultForm.anotherHint` | Up to five is plenty for tonight. |  |

## "Change how the word looks"

| Where in the code | On screen | With real values |
|---|---|---|
| `T.word.smaller` | Smaller |  |
| `T.word.apart` | Letters apart |  |
| `T.word.upside` | Upside down |  |
| `T.word.typeface` | Another font |  |
| `T.word.paler` | Paler |  |
| `T.word.backwards` | Backwards |  |
| `T.word.edge` | Slide to the edge |  |
| `T.word.boring` | In a boring sentence |  |
| `T.word.undo` | Undo |  |
| `T.word.again` | Start again |  |
| `T.word.keep` | Keep it like this |  |
| `T.word.kept` | Kept like this. |  |
| `T.word.letters.one` | This word has 1 letter. |  |
| `T.word.letters.other` | This word has {n} letters. | This word has 3 letters. |
| `T.word.lettersMany` | These words have {n} letters. | These words have 3 letters. |
| `T.word.stop` | Stop |  |
| `T.word.none` | Go back one step and type the word first. |  |

## "A word appears, and I keep going"

| Where in the code | On screen | With real values |
|---|---|---|
| `T.ladder.rungs[0]` | One word, one minute |  |
| `T.ladder.rungs[1]` | The same word with an exclamation mark |  |
| `T.ladder.rungs[2]` | Two of your words, in an order you do not know |  |
| `T.ladder.rungs[3]` | Two minutes instead of one |  |
| `T.ladder.rungs[4]` | Read the word aloud once before the minute begins |  |
| `T.ladder.lastTwo` | The last two times on this level, it hurt {a} and {b} out of 10. | The last two times on this level, it hurt 2 and 3 out of 10. |
| `T.ladder.lastOne` | Last time on this level, it hurt {a} out of 10. | Last time on this level, it hurt 2 out of 10. |
| `T.ladder.goUp` | Go up one level? |  |
| `T.ladder.up` | Go up one level |  |
| `T.ladder.stay` | Stay on this level |  |
| `T.ladder.down` | Go down one level |  |
| `T.ladder.word` | The word |  |
| `T.ladder.weight` | How much would it hurt? |  |
| `T.ladder.hurts` | Would hurt: {n} out of 10 | Would hurt: 3 out of 10 |
| `T.ladder.add` | Add this word |  |
| `T.ladder.remove` | Delete this word |  |
| `T.ladder.none` | There are no words yet. Go back to the first screen and add one. |  |

## The closing line

| Where in the code | On screen | With real values |
|---|---|---|
| `T.closing.line` | That was then. Today I am older, and I am here. |  |
| `T.closing.look` | Look at three things in the room. |  |

## Old insults

| Where in the code | On screen | With real values |
|---|---|---|
| `T.insults.title` | Old insults |  |
| `T.insults.add` | Add an old insult |  |
| `T.insults.groups.next` | Working on it now |  |
| `T.insults.groups.resting` | Resting |  |
| `T.insults.groups.list` | On my list |  |
| `T.insults.groups.done` | Done for now |  |
| `T.insults.groups.later` | Later |  |
| `T.insults.stateNext` | Working on it now · step {n} of {total} | Working on it now · step 3 of 3 |
| `T.insults.stateResting` | Resting until {date} | Resting until Saturday 12 December |
| `T.insults.hurts` | Hurts today: {n} out of 10 | Hurts today: 3 out of 10 |
| `T.insults.hurtsOn` | {n} out of 10 on {date} | 3 out of 10 on Saturday 12 December |
| `T.insults.name` | Short name |  |
| `T.insults.weight` | How much does it hurt today? |  |
| `T.insults.word` | The word itself |  |
| `T.insults.sentence` | The sentence it left behind |  |
| `T.insults.truer` | Your truer sentence |  |
| `T.insults.history` | What you did with it |  |
| `T.insults.date` | Date |  |
| `T.insults.exercise` | Exercise |  |
| `T.insults.before` | Before |  |
| `T.insults.after` | After |  |
| `T.insults.cells` | The first number is how much it hurt, the second is how true it felt. |  |
| `T.insults.startWay` | Choose a way |  |
| `T.insults.carryOn` | Go to the next step |  |
| `T.insults.stopWay` | Stop, and put it back on my list |  |
| `T.insults.check` | Answer the two questions now |  |
| `T.insults.markLater` | Leave for later |  |
| `T.insults.backOnList` | Put back on my list |  |
| `T.insults.markDone` | Mark as done for now |  |
| `T.insults.edit` | Edit |  |
| `T.insults.delete` | Delete |  |
| `T.insults.stopped` | You stopped. The insult is back on your list. |  |
| `T.insults.deleteAsk` | Delete this insult? Your entries about it stay in My entries. |  |
| `T.insults.deleteYes` | Delete |  |
| `T.insults.keep` | Keep it |  |
| `T.insults.notes` | My notes about this list |  |
| `T.insults.empty` | No old insults yet. Add one in a few words: who, and about when. |  |
| `T.insults.heavy` | This one is heavy. You can start with it, or choose a lighter one first. |  |
| `T.insults.already` | You are already working on one. That is fine, but after seven days it is harder to see which way helped. |  |
| `T.insults.back` | Old insults |  |
| `T.insults.gone` | This insult is no longer on your list. |  |

## The next old insult, and the ways

| Where in the code | On screen | With real values |
|---|---|---|
| `T.next.title` | The next old insult on your list |  |
| `T.next.way` | Way: {way} | Way: Find the sentence and make it truer |
| `T.next.start` | Start |  |
| `T.next.changeWay` | Choose another way |  |
| `T.next.another` | Choose another insult |  |
| `T.next.ways` | Choose a way to work on this insult |  |
| `T.next.steps` | {n} steps, then a week of rest | 3 steps, then a week of rest |
| `T.next.anyTime` | You can stop at any time. |  |

## The two questions after seven days

| Where in the code | On screen | With real values |
|---|---|---|
| `T.check.title` | Two quick questions |  |
| `T.check.notNow` | Not now |  |
| `T.check.whatNext` | What next for this insult? |  |
| `T.check.whatNextBelow` | If the old sentence still feels true, an exercise with the younger me may help. |  |
| `T.check.done` | Done for now |  |
| `T.check.pictures` | 10 minutes |  |
| `T.check.gentle` | Help the younger me, gentler and shorter |  |
| `T.check.gentleTime` | 8 minutes |  |
| `T.check.another` | Another way |  |
| `T.check.later` | Leave for later |  |

## My own words

| Where in the code | On screen | With real values |
|---|---|---|
| `T.ownWords.title` | My own words |  |
| `T.ownWords.intro` | Sentences you chose to keep. Read them before you go out. |  |
| `T.ownWords.meta` | {label} · {exercise} · {date} | Your truer sentence · A truer sentence about me · Saturday 12 December |
| `T.ownWords.remove` | Remove from this page |  |
| `T.ownWords.removed` | Removed. It is still in My entries. |  |
| `T.ownWords.undo` | Undo |  |
| `T.ownWords.empty` | Nothing here yet. Many exercises end with a sentence of yours. Tap "Keep this sentence" to put it here. |  |

## Why words hurt

| Where in the code | On screen | With real values |
|---|---|---|
| `T.why.title` | Why words hurt |  |
| `T.why.read` | Last read |  |
| `T.why.back` | Why words hurt |  |

## Covered words

| Where in the code | On screen | With real values |
|---|---|---|
| `T.covered.bar` | Covered word. Tap to show. |  |
| `T.covered.table` | (covered word) |  |

## My entries

| Where in the code | On screen | With real values |
|---|---|---|
| `T.entries.title` | My entries |  |
| `T.entries.write` | Write a note |  |
| `T.entries.search` | Search in my entries |  |
| `T.entries.none` | Nothing here yet. When you finish an exercise or write a note, you find it here. |  |
| `T.entries.noMatch` | No entry has these words. |  |
| `T.entries.unfinished` | not finished |  |
| `T.entries.noteTitle` | Note |  |
| `T.entries.noteLabel` | Your note |  |
| `T.entries.saveNote` | Save the note |  |

## One entry

| Where in the code | On screen | With real values |
|---|---|---|
| `T.entry.back` | My entries |  |
| `T.entry.note` | My note |  |
| `T.entry.tags` | What the day was like |  |
| `T.entry.delete` | Delete this entry |  |
| `T.entry.deleteAsk` | Delete this entry? You cannot bring it back. |  |
| `T.entry.deleteYes` | Yes, delete it |  |
| `T.entry.cancel` | Cancel |  |
| `T.entry.carryOn` | Carry on with this exercise |  |
| `T.entry.again` | Do this exercise again |  |
| `T.entry.gone` | This entry does not exist any more. |  |
| `T.entry.changeNote` | Change the note |  |
| `T.entry.addNote` | Add a note |  |
| `T.entry.noteDone` | Done |  |

## My changes

| Where in the code | On screen | With real values |
|---|---|---|
| `T.changes.title` | My changes |  |
| `T.changes.period` | Which days? |  |
| `T.changes.p14` | Last 14 days |  |
| `T.changes.p30` | Last 30 days |  |
| `T.changes.pAll` | All |  |
| `T.changes.allDays` | All days |  |
| `T.changes.insults` | Old insults you worked on |  |
| `T.changes.before` | Before |  |
| `T.changes.rightAfter` | Right after |  |
| `T.changes.sevenDays` | After seven days |  |
| `T.changes.hurt` | How much it hurt |  |
| `T.changes.true` | How true it felt |  |
| `T.changes.howLong` | How long hurtful words stayed with you |  |
| `T.changes.howLongLine.one` | "{option}": once | "A few minutes": once |
| `T.changes.howLongLine.two` | "{option}": twice | "A few minutes": twice |
| `T.changes.howLongLine.other` | "{option}": {n} times | "A few minutes": 3 times |
| `T.changes.noneDays` | Days without hurtful words: {n} | Days without hurtful words: 3 |
| `T.changes.signs` | Your signs of change |  |
| `T.changes.noticed.one` | Noticed on 1 day |  |
| `T.changes.noticed.other` | Noticed on {n} days | Noticed on 3 days |
| `T.changes.daily` | Your daily question |  |
| `T.changes.dailyBelow` | How much other people's words decided how you saw yourself, 0 to 10. |  |
| `T.changes.kept` | Sentences you kept |  |
| `T.changes.end` | No score, no goal. A high number is a hard day, and nothing else. |  |
| `T.changes.dayNone` | Answer the first of today's questions on a few evenings. After three days you see a line here. |  |
| `T.changes.dayCount.one` | One day |  |
| `T.changes.dayCount.other` | {n} days in the last 30 | 3 days in the last 30 |
| `T.changes.table` | Show the numbers |  |
| `T.changes.dayColumn` | Day |  |
| `T.changes.valueColumn` | Number |  |
| `T.changes.helpsHeading` | Before and after each exercise |  |
| `T.changes.helpsText` | The empty circle is your average before the exercise, the filled circle your average after it. |  |
| `T.changes.helpsNone` | When you have done an exercise with the two numbers, you see it here. |  |
| `T.changes.helpsTooFew.one` | You gave both numbers once. The average shows after {min} times. | You gave both numbers once. The average shows after 5 times. |
| `T.changes.helpsTooFew.other` | You gave both numbers {n} times. The average shows after {min} times. | You gave both numbers 3 times. The average shows after 5 times. |
| `T.changes.helpsAverage` | Average of {n} times: {before} before, {after} after. | Average of 3 times: 7 before, 4 after. |
| `T.changes.helpsWhich` | Which question? |  |
| `T.changes.doneTimes.one` | Done once |  |
| `T.changes.doneTimes.other` | Done {n} times | Done 3 times |
| `T.changes.nothingYet` | Nothing here yet. |  |

## Look back

| Where in the code | On screen | With real values |
|---|---|---|
| `T.lookBack.title` | Look back |  |
| `T.lookBack.text` | The last 14 days. |  |
| `T.lookBack.back` | My changes |  |
| `T.lookBack.go` | Look back now |  |

## The first time

| Where in the code | On screen | With real values |
|---|---|---|
| `T.first.next` | Next |  |
| `T.first.skip` | Skip |  |
| `T.first.s1Title` | Just Words |  |
| `T.first.s1[0]` | This app is for the moments when someone's words hurt you, today or long ago. |  |
| `T.first.s1[1]` | Words will still sting sometimes. The aim is that they hurt less, pass sooner, and do not make you doubt yourself. A sting is not a failure. |  |
| `T.first.s2Title` | About you |  |
| `T.first.s2` | This is optional, and it stays on this device. |  |
| `T.first.nameHint` | Some exercises speak to you by name. |  |
| `T.first.s3Title` | Try the one-minute exercise |  |
| `T.first.s3` | When someone insults you, the button at the top of the Today page gives you one minute, with nothing to type. Try it now with a small insult you remember, so that you know it when you need it. |  |
| `T.first.s3Go` | Try it now |  |
| `T.first.s4Title` | Old insults |  |
| `T.first.s4` | Write down one or two light ones. That is enough for tonight. Heavy ones can wait: give them a short name and tap "Leave for later". |  |
| `T.first.s4Go` | Start |  |
| `T.first.s5Title` | A few questions each evening |  |
| `T.first.s5` | Every evening the app asks a few short questions. This is the first one. Over the weeks, the answers show what changes. |  |
| `T.first.s5Go` | Save my answer |  |
| `T.first.s6Title` | You are ready |  |
| `T.first.s6` | The Today page shows what you can do next. Do as much or as little as you like. The app never counts the days you skip. |  |
| `T.first.s6Go` | Go to Today |  |

## Settings

| Where in the code | On screen | With real values |
|---|---|---|
| `T.settings.title` | Settings |  |
| `T.settings.colours` | Colours |  |
| `T.settings.asDevice` | Same as device |  |
| `T.settings.day` | Day |  |
| `T.settings.night` | Night |  |
| `T.settings.textSize` | Text size |  |
| `T.settings.normal` | Normal |  |
| `T.settings.large` | Large |  |
| `T.settings.larger` | Very large |  |
| `T.settings.sound` | Sound when the time is up |  |
| `T.settings.on` | On |  |
| `T.settings.off` | Off |  |
| `T.settings.you` | About you |  |
| `T.settings.firstName` | Your first name |  |
| `T.settings.firstNameHint` | Some exercises speak to you by name. |  |
| `T.settings.evening` | Evening starts at |  |
| `T.settings.eveningHint` | From this time, the Today page shows today's questions. |  |
| `T.settings.covered` | Words I keep covered |  |
| `T.settings.coveredText` | These words are covered everywhere except where you work with them. Tap a bar to see the word. |  |
| `T.settings.stopCover` | Stop covering this word |  |
| `T.settings.coverAnother` | Cover another word |  |
| `T.settings.typeWord` | Type the word |  |
| `T.settings.saveWord` | Save |  |
| `T.settings.cannotCover` | The app can only cover one to four words, with at least two letters. |  |
| `T.settings.csv` | Show covered words in the table (CSV) |  |
| `T.settings.csvHint` | When this is off, the table writes "(covered word)" instead. Backups always keep everything. |  |
| `T.settings.dataHeading` | My data |  |
| `T.settings.dataText` | Everything is saved only in this browser, on this device. A backup is a file you keep yourself. |  |
| `T.settings.backup` | Save a backup |  |
| `T.settings.lastBackup` | Last backup: {date}. | Last backup: Saturday 12 December. |
| `T.settings.noBackup` | No backup yet. |  |
| `T.settings.load` | Load a backup |  |
| `T.settings.table` | Save my entries as a table |  |
| `T.settings.tableHint` | A CSV file for LibreOffice, or for looking at your results with Claude. |  |
| `T.settings.keep` | Ask the browser to keep my data |  |
| `T.settings.kept` | The browser keeps your data, even when space runs low. |  |
| `T.settings.notKept` | The browser did not agree. Save a backup now and then. |  |
| `T.settings.noteHeading` | Notes for the next version |  |
| `T.settings.noteText` | Is something unclear, wrong or missing? Write it down while you use the app. Later you save the notes as a file and use them to improve the app. |  |
| `T.settings.noteButton` | Show the notes button on every page |  |
| `T.settings.noteList.one` | See my note |  |
| `T.settings.noteList.other` | See my {n} notes | See my 3 notes |
| `T.settings.versionHeading` | Version |  |
| `T.settings.version` | Version {version}, {date} | Version 1.2, Saturday 12 December |
| `T.settings.whatsNew` | What's new |  |
| `T.settings.look` | Look for a new version |  |
| `T.settings.looking` | Looking for a new version. |  |
| `T.settings.newest` | You have the newest version. |  |
| `T.settings.found` | Version {version} is ready. | Version 1.2 is ready. |
| `T.settings.loading` | Version {version} is loading. You see "Update now" here when it is ready. | Version 1.2 is loading. You see "Update now" here when it is ready. |
| `T.settings.cannotLook` | Could not look right now. Are you online? |  |
| `T.settings.about` | About this app |  |
| `T.settings.deleteHeading` | Delete everything |  |
| `T.settings.delete` | Delete everything in this app |  |
| `T.settings.deleteAsk` | This deletes all entries, answers and notes in this app, on this device. Backups you saved stay where they are. |  |
| `T.settings.deleteYes` | Yes, delete everything |  |
| `T.settings.deleted` | Everything was deleted. |  |
| `T.settings.cancel` | Cancel |  |
| `T.settings.back` | Settings |  |

## Settings, after choosing a backup file

| Where in the code | On screen | With real values |
|---|---|---|
| `T.load.ask` | This backup has {what}. What should happen? | This backup has 12 entries and 3 old insults. What should happen? |
| `T.load.entries.one` | one entry |  |
| `T.load.entries.other` | {n} entries | 3 entries |
| `T.load.insults.one` | one old insult |  |
| `T.load.insults.other` | {n} old insults | 3 old insults |
| `T.load.and` | {a} and {b} | 12 entries and 3 old insults |
| `T.load.nothing` | no entries |  |
| `T.load.add` | Add it to what is here |  |
| `T.load.replace` | Replace everything with it |  |
| `T.load.replaceHint` | If you replace everything, the app first saves a backup of what is here now. |  |
| `T.load.added` | The backup was added. |  |
| `T.load.replaced` | Everything was replaced with the backup. |  |
| `T.load.replacedSaved` | Everything was replaced with the backup. What was here before is in your downloads: {file} | Everything was replaced with the backup. What was here before is in your downloads: just-words-backup_before-replacing_2026-12-24.json |
| `T.load.notBackup` | This file is not a backup from {app}. Nothing was changed. | This file is not a backup from Just Words. Nothing was changed. |
| `T.load.newer` | This backup comes from a newer version of the app. Update the app first. Nothing was changed. |  |
| `T.load.leftOut.one` | One item in this backup cannot be read. It would be left out. |  |
| `T.load.leftOut.other` | {n} items in this backup cannot be read. They would be left out. | 3 items in this backup cannot be read. They would be left out. |

## Notes for the next version

| Where in the code | On screen | With real values |
|---|---|---|
| `T.appNotes.title` | Notes for the next version |  |
| `T.appNotes.open` | Write a note for the next version |  |
| `T.appNotes.what` | What is your note about? |  |
| `T.appNotes.aText` | A text on this page |  |
| `T.appNotes.else` | Something else |  |
| `T.appNotes.tapText` | Now tap the text you mean. |  |
| `T.appNotes.stopTap` | Cancel |  |
| `T.appNotes.theText` | The text: |  |
| `T.appNotes.reason` | What is the problem? |  |
| `T.appNotes.r1` | I do not understand it |  |
| `T.appNotes.r2` | Nobody says it like that |  |
| `T.appNotes.r3` | It is wrong |  |
| `T.appNotes.r4` | Something else |  |
| `T.appNotes.comment` | Anything to add? (You can leave this empty.) |  |
| `T.appNotes.better` | What should it say? (You can leave this empty.) |  |
| `T.appNotes.idea` | What did you notice, or what is missing? |  |
| `T.appNotes.save` | Save the note |  |
| `T.appNotes.saved` | Saved. |  |
| `T.appNotes.cancel` | Cancel |  |
| `T.appNotes.none` | No notes yet. |  |
| `T.appNotes.file` | Save the notes as a file |  |
| `T.appNotes.fileHint` | Give this file to the pipeline helper. It belongs to step 07A. |  |
| `T.appNotes.clear` | Delete these notes |  |
| `T.appNotes.clearAsk` | Delete all these notes? Do this after you have saved the file. |  |
| `T.appNotes.clearYes` | Yes, delete them |  |
| `T.appNotes.remove` | Delete |  |

## What's new

| Where in the code | On screen | With real values |
|---|---|---|
| `T.news.title` | What's new |  |
| `T.news.version` | Version {version} | Version 1.2 |
| `T.news.now` | This is the version you have. |  |

## When a page breaks

| Where in the code | On screen | With real values |
|---|---|---|
| `T.broken.title` | This page has a problem |  |
| `T.broken.text` | Your data is safe. Go back to Today, or load the app again. |  |
| `T.broken.today` | Go to Today |  |
| `T.broken.reload` | Load the app again |  |

## When saved data cannot be read

| Where in the code | On screen | With real values |
|---|---|---|
| `T.recover.title` | Your saved data could not be read |  |
| `T.recover.text` | Nothing was changed or deleted. First save a copy, then start again. You can ask Claude to repair the copy. |  |
| `T.recover.copy` | Save a copy |  |
| `T.recover.fresh` | Start again with no data |  |

## When an address does not exist

| Where in the code | On screen | With real values |
|---|---|---|
| `T.notFound.title` | This page does not exist |  |
| `T.notFound.go` | Go to Today |  |

## Questions with numbers

| Where in the code | On screen | With real values |
|---|---|---|
| `measures.hurt.ask` | How much does this hurt right now? |  |
| `measures.hurt.low` | 0 = not at all |  |
| `measures.hurt.high` | 10 = as much as it possibly could |  |
| `measures.hurt.name` | How much it hurt | How much it hurt: 7 before, 4 after. |
| `measures.belief.ask` | How true does it feel right now? |  |
| `measures.belief.below` | Not what you know, but how it feels. |  |
| `measures.belief.low` | 0 = not at all |  |
| `measures.belief.high` | 10 = completely |  |
| `measures.belief.name` | How true it felt | How true it felt: 7 before, 4 after. |
| `measures.daily-words.ask` | How much did other people's words decide how you saw yourself today? |  |
| `measures.daily-words.below` | Words from today and from long ago both count. |  |
| `measures.daily-words.low` | 0 = not at all |  |
| `measures.daily-words.high` | 10 = completely |  |
| `measures.daily-words.name` | How much other people's words decided how you saw yourself | How much other people's words decided how you saw yourself: 6. |

## Signs of change

| Where in the code | On screen | With real values |
|---|---|---|
| `signs[0]` | Someone insults me, and an hour later I am back to what I was doing. |  |
| `signs[1]` | I answer with one calm sentence, or I stay silent because I choose to. |  |
| `signs[2]` | I can tell useful criticism from words that are only meant to hurt. |  |
| `signs[3]` | An old insult comes to mind, and it does not spoil my evening. |  |
| `signs[4]` | I meet people or say my opinion, even if someone might make a remark. |  |

## Exercise: Old insults, lightest first (Sorting and checking, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.my-old-insults.title` | Old insults, lightest first |  |
| `exercises.my-old-insults.line` | Write down old insults in a few words, and choose a light one to begin with. |  |
| `exercises.my-old-insults.aim` | To have your old insults in one place, and to begin with a light one. |  |
| `exercises.my-old-insults.time` | about 8 minutes |  |
| `exercises.my-old-insults.why[0]` | Starting with something light is easier, and it shows you how the work goes before the heavy ones come. Several insults often say the same thing about you, so work on one may help with others too. |  |
| `exercises.my-old-insults.good[0]` | A few words are enough: who, and about when. The story can wait. | (Good to know) |
| `exercises.my-old-insults.good[1]` | Please do not take the heaviest one first, just to have it behind you. You decide when you are ready for it. | (Good to know) |
| `exercises.my-old-insults.good[2]` | Writing the list can sting. That is expected, and it is not a failure. | (Good to know) |
| `exercises.my-old-insults.end` | Your list is in Old insults. You can add to it whenever something comes to mind. | (on the last screen) |
| `exercises.my-old-insults.steps[0].text[0]` | You will write down a few old insults, each in a few words. You do not have to write the word itself. Stop whenever you have had enough. |  |
| `exercises.my-old-insults.steps[1].ask` | Write down one old insult in a few words: who, and about when. |  |
| `exercises.my-old-insults.steps[2].ask` | Which one would you like to start with? |  |
| `exercises.my-old-insults.steps[2].hint` | Take one that hurts about 2 to 5 out of 10. The light ones show you how it works. |  |
| `exercises.my-old-insults.steps[2].options[0]` | Not tonight |  |
| `exercises.my-old-insults.steps[3].ask` | Are there heavy ones you want to leave for later? Tap them. |  |
| `exercises.my-old-insults.steps[3].hint` | The app will not suggest them. Only you can change this. |  |
| `exercises.my-old-insults.steps[4].ask` | Look at your list. Do some of them seem to say the same thing about you? Write which ones. |  |
| `exercises.my-old-insults.steps[4].hint` | Perhaps several insults say only one thing. |  |

## Exercise: How many people really noticed? (Sorting and checking, 3 to 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.how-many-noticed.title` | How many people really noticed? |  |
| `exercises.how-many-noticed.line` | Guess how many people noticed, guess again later, and test your guess if you like. |  |
| `exercises.how-many-noticed.aim` | To check whether people notice you as much as you think. |  |
| `exercises.how-many-noticed.time` | 3 to 5 minutes |  |
| `exercises.how-many-noticed.why[0]` | We all stand in the middle of our own world, so we think others notice us more than they do. In one study, people in an embarrassing T-shirt guessed that twice as many people had noticed it as really had. After a quarter of an hour alone, their guesses were lower. Their guesses did not come from nowhere; they were only too high. |  |
| `exercises.how-many-noticed.good[0]` | This is about noticing. It does not say that people think well of you. | (Good to know) |
| `exercises.how-many-noticed.good[1]` | If somebody did say something to you, this is the wrong exercise. "How did it happen?" fits better. | (Good to know) |
| `exercises.how-many-noticed.good[2]` | The test is for fun, once or twice. | (Good to know) |
| `exercises.how-many-noticed.forms[0].title` | Guess and check |  |
| `exercises.how-many-noticed.forms[0].time` | about 3 minutes |  |
| `exercises.how-many-noticed.forms[0].steps[0].ask` | Think of something embarrassing, or of a moment when you felt that everybody looked. |  |
| `exercises.how-many-noticed.forms[0].steps[0].fields[0].label` | How many of the people there noticed it? |  |
| `exercises.how-many-noticed.forms[0].steps[0].fields[1].label` | How many will still remember it tomorrow? |  |
| `exercises.how-many-noticed.forms[0].steps[1].ask[0]` | What do you remember about what the others did or wore last time? | (the app shows a different one each time) |
| `exercises.how-many-noticed.forms[0].steps[1].ask[1]` | Who else did something clumsy that day? Do you remember? |  |
| `exercises.how-many-noticed.forms[0].steps[1].ask[2]` | What did you notice about the others yesterday? |  |
| `exercises.how-many-noticed.forms[0].steps[2].ask` | Wait a quarter of an hour, then come back. |  |
| `exercises.how-many-noticed.forms[0].steps[2].hint` | You can carry on from the Today page. |  |
| `exercises.how-many-noticed.forms[0].steps[3].ask` | Guess again. |  |
| `exercises.how-many-noticed.forms[0].steps[3].fields[0].label` | How many noticed it? |  |
| `exercises.how-many-noticed.forms[0].steps[3].fields[1].label` | How many will remember it tomorrow? |  |
| `exercises.how-many-noticed.forms[1].title` | Test it |  |
| `exercises.how-many-noticed.forms[1].time` | about 5 minutes and one day |  |
| `exercises.how-many-noticed.forms[1].steps[0].ask` | Wear or do something small and unusual. |  |
| `exercises.how-many-noticed.forms[1].steps[0].fields[0].label` | What will you wear or do? |  |
| `exercises.how-many-noticed.forms[1].steps[0].fields[1].label` | Where, and with about how many people? |  |
| `exercises.how-many-noticed.forms[1].steps[0].fields[2].label` | Your guess: how many will notice? |  |
| `exercises.how-many-noticed.forms[1].steps[1].ask` | Do it. The next day, ask one person what they noticed. Then come back here. |  |
| `exercises.how-many-noticed.forms[1].steps[2].ask` | What did you find out? |  |

## Exercise: Ten minutes tonight, not all day (Sorting and checking, 1 to 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.ten-minutes-tonight.title` | Ten minutes tonight, not all day |  |
| `exercises.ten-minutes-tonight.line` | Give the words a fixed ten minutes in the evening, and send them there during the day. |  |
| `exercises.ten-minutes-tonight.aim` | To give the words a time of their own, so that they leave the rest of the day alone. |  |
| `exercises.ten-minutes-tonight.time` | 1 to 10 minutes |  |
| `exercises.ten-minutes-tonight.why[0]` | When words keep coming back, fighting them rarely works. Here they get a fixed time in the evening, and during the day you send them there. In between they may come less often, because they have their time. Nobody has tested this exact version. |  |
| `exercises.ten-minutes-tonight.good[0]` | This is for days on which the words come back again and again. | (Good to know) |
| `exercises.ten-minutes-tonight.good[1]` | If you forget it at your time, good. Leave it out. | (Good to know) |
| `exercises.ten-minutes-tonight.good[2]` | When the time is over, stop, even in the middle of a sentence. | (Good to know) |
| `exercises.ten-minutes-tonight.forms[0].title` | Choose my time |  |
| `exercises.ten-minutes-tonight.forms[0].time` | 1 minute |  |
| `exercises.ten-minutes-tonight.forms[0].steps[0].fields[0].label` | At what time this evening? |  |
| `exercises.ten-minutes-tonight.forms[0].steps[0].fields[0].example` | 20:00 | (grey text inside the empty field) |
| `exercises.ten-minutes-tonight.forms[0].steps[0].fields[1].label` | Where? Not in your bed. |  |
| `exercises.ten-minutes-tonight.forms[0].steps[1].text[0]` | Each time the words come before then: open the app, tap the button on the Today page, say silently "later, at {time}", and go back to what you were doing. |  |
| `exercises.ten-minutes-tonight.forms[0].steps[1].empty[0]` | Each time the words come before then: open the app, tap the button on the Today page, say silently "later", and go back to what you were doing. | (when a bracket is empty) |
| `exercises.ten-minutes-tonight.forms[1].title` | My ten minutes |  |
| `exercises.ten-minutes-tonight.forms[1].time` | 10 minutes |  |
| `exercises.ten-minutes-tonight.forms[1].steps[0].ask` | How do you want to use your ten minutes? |  |
| `exercises.ten-minutes-tonight.forms[1].steps[0].options[0]` | Write how it happened, like a camera |  |
| `exercises.ten-minutes-tonight.forms[1].steps[0].options[1]` | Write what I felt before I felt small |  |
| `exercises.ten-minutes-tonight.forms[1].steps[1].ask` | Your ten minutes. |  |
| `exercises.ten-minutes-tonight.forms[1].steps[1].fields[0].label` | Which words exactly? |  |
| `exercises.ten-minutes-tonight.forms[1].steps[1].fields[1].label` | What happened, and how did it come about? |  |
| `exercises.ten-minutes-tonight.forms[1].steps[1].fields[2].label` | What did you feel before you felt small? Let that feeling write. |  |
| `exercises.ten-minutes-tonight.forms[1].steps[2].text[0]` | The time is over. Stop now, even in the middle of a sentence. Stand up, and do something with your hands. |  |

## Exercise: Find the sentence it left behind (Going deeper, about 6 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.find-the-sentence.title` | Find the sentence it left behind |  |
| `exercises.find-the-sentence.line` | Ask what the insult says about you, until you find the one sentence it left behind. |  |
| `exercises.find-the-sentence.aim` | To find the sentence about yourself that an old insult left behind. |  |
| `exercises.find-the-sentence.time` | about 6 minutes |  |
| `exercises.find-the-sentence.why[0]` | An old insult often leaves a sentence about yourself, like "I am …" or "People will …". It goes on working long after the scene is over. Once you have found it, you can compare it with what you know today, in "A truer sentence about me". |  |
| `exercises.find-the-sentence.good[0]` | The sentence is often not the word that was said. It can feel embarrassingly simple. | (Good to know) |
| `exercises.find-the-sentence.good[1]` | If it suddenly feels completely true, you have found it. Feeling true does not make it true. | (Good to know) |
| `exercises.find-the-sentence.good[2]` | If your answer is about the other person ("That was rude"), ask once more: what would it say about you? | (Good to know) |
| `exercises.find-the-sentence.steps[0].text[0]` | Let the scene come back for a moment. You do not have to go into it. A few seconds are enough. |  |
| `exercises.find-the-sentence.steps[1].ask[0]` | What is the worst thing about it for you? | (the app shows a different one each time) |
| `exercises.find-the-sentence.steps[1].ask[1]` | Which part of it hurt most? |  |
| `exercises.find-the-sentence.steps[1].ask[2]` | What stays with you most when you think of it? |  |
| `exercises.find-the-sentence.steps[2].ask` | And if that were so, what would it say about you as a person? |  |
| `exercises.find-the-sentence.steps[3].ask` | Ask the same about your answer: if that were true, what would it say about you? |  |
| `exercises.find-the-sentence.steps[4].ask` | Put it into one or two short sentences, the way they sound inside you. |  |
| `exercises.find-the-sentence.steps[4].hint` | They often begin with "I am …" or "People will …". |  |
| `exercises.find-the-sentence.steps[5].ask` | How true does this sentence feel right now? Not what you know, but how it feels. |  |
| `exercises.find-the-sentence.steps[5].low` | 0 = not true at all |  |
| `exercises.find-the-sentence.steps[5].high` | 10 = completely true |  |
| `exercises.find-the-sentence.steps[6].ask` | When did you feel this for the first time? |  |
| `exercises.find-the-sentence.steps[6].hint` | If it is older than this insult, you can put the older scene on your list. |  |
| `exercises.find-the-sentence.steps[7].ask` | Where does this sentence come from? |  |
| `exercises.find-the-sentence.steps[7].fields[0].label` | It comes from … |  |
| `exercises.find-the-sentence.steps[7].fields[0].example` | my first year at school | (grey text inside the empty field) |
| `exercises.find-the-sentence.steps[7].fields[1].label` | How old is this sentence, in years? |  |

## Exercise: Why did they say it? (Going deeper, about 6 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.why-did-they-say-it.title` | Why did they say it? |  |
| `exercises.why-did-they-say-it.line` | For six minutes, look only at the one who said it, and at what it gave them. |  |
| `exercises.why-did-they-say-it.aim` | To see the insult as something that happened between two people on one day. |  |
| `exercises.why-did-they-say-it.time` | about 6 minutes |  |
| `exercises.why-did-they-say-it.why[0]` | An insult also says something about the person who says it. Some people put others down to get rid of their own shame, or to hide that they are embarrassed. You will not find out the truth. One other possible story is enough. |  |
| `exercises.why-did-they-say-it.good[0]` | Put "perhaps" into every sentence. This is not a diagnosis, and it is not contempt. | (Good to know) |
| `exercises.why-did-they-say-it.good[1]` | Understanding it does not mean that it was all right. | (Good to know) |
| `exercises.why-did-they-say-it.good[2]` | Stop after six minutes, so that this person does not get your whole evening. | (Good to know) |
| `exercises.why-did-they-say-it.steps[0].ask` | What do you know about that moment? |  |
| `exercises.why-did-they-say-it.steps[0].fields[0].label` | Who was there, listening? |  |
| `exercises.why-did-they-say-it.steps[0].fields[1].label` | What had happened to the other person just before, as far as you know? |  |
| `exercises.why-did-they-say-it.steps[1].ask` | What did saying it perhaps give them? Tap all that might fit. |  |
| `exercises.why-did-they-say-it.steps[1].options[0]` | A moment of standing above someone |  |
| `exercises.why-did-they-say-it.steps[1].options[1]` | Laughter from the others |  |
| `exercises.why-did-they-say-it.steps[1].options[2]` | An end to something embarrassing for them |  |
| `exercises.why-did-they-say-it.steps[1].options[3]` | A place to put their anger |  |
| `exercises.why-did-they-say-it.steps[1].options[4]` | Pulling you away from what you were doing |  |
| `exercises.why-did-they-say-it.steps[1].own` | Something else |  |
| `exercises.why-did-they-say-it.steps[2].ask` | Perhaps this word says something about them. What did they not want to be, or not want others to see in them? |  |
| `exercises.why-did-they-say-it.steps[2].hint` | Begin with "Perhaps …". |  |
| `exercises.why-did-they-say-it.steps[3].ask` | Would they have said it to someone else who happened to stand there? |  |
| `exercises.why-did-they-say-it.steps[3].options[0]` | Yes, probably |  |
| `exercises.why-did-they-say-it.steps[3].options[1]` | Perhaps |  |
| `exercises.why-did-they-say-it.steps[3].options[2]` | No, I think it was meant for me |  |
| `exercises.why-did-they-say-it.steps[3].options[3]` | I do not know |  |
| `exercises.why-did-they-say-it.steps[4].ask` | Finish the sentence: "On that day it was perhaps about … And I was the one who stood there." |  |
| `exercises.why-did-they-say-it.steps[4].keep` | On that day | (label on My own words) |

## Exercise: Whose voice is it? (Going deeper, about 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.whose-voice.title` | Whose voice is it? |  |
| `exercises.whose-voice.line` | Listen to how the sentence sounds, and follow the voice to where it comes from. |  |
| `exercises.whose-voice.aim` | To hear whose voice speaks in the old sentence, and which part of it is not yours. |  |
| `exercises.whose-voice.time` | about 10 minutes |  |
| `exercises.whose-voice.why[0]` | The voice that agrees with an insult can sound like someone from long ago, like several people mixed together, or like your own anger. When you hear whose it is, it becomes easier to give back what was never yours. There is no right answer, and the answer may change over the years. |  |
| `exercises.whose-voice.good[0]` | The voice is often not that of the person who insulted you. | (Good to know) |
| `exercises.whose-voice.good[1]` | Do not force an answer. "Nobody" is also an answer, and one answer is never the only one. | (Good to know) |
| `exercises.whose-voice.good[2]` | The aim is to hear. Nobody has to be found guilty. | (Good to know) |
| `exercises.whose-voice.steps[0].ask[0]` | Think of the sentence the insult left behind. How does it sound? Tap what fits. | (the app shows a different one each time) |
| `exercises.whose-voice.steps[0].ask[1]` | Say the old sentence silently, the way you usually hear it. What is its tone? Tap what fits. |  |
| `exercises.whose-voice.steps[0].ask[2]` | If the old sentence had a voice, what would it be like? Tap what fits. |  |
| `exercises.whose-voice.steps[0].fields[0].label` | In which language does it speak? |  |
| `exercises.whose-voice.steps[0].options[0]` | High |  |
| `exercises.whose-voice.steps[0].options[1]` | Low |  |
| `exercises.whose-voice.steps[0].options[2]` | Fast |  |
| `exercises.whose-voice.steps[0].options[3]` | Slow |  |
| `exercises.whose-voice.steps[0].options[4]` | Tired |  |
| `exercises.whose-voice.steps[0].options[5]` | Sharp |  |
| `exercises.whose-voice.steps[0].options[6]` | Amused |  |
| `exercises.whose-voice.steps[0].options[7]` | Cold |  |
| `exercises.whose-voice.steps[0].options[8]` | Worried |  |
| `exercises.whose-voice.steps[0].own` | Something else |  |
| `exercises.whose-voice.steps[1].ask` | Who speaks like that? Write the first two or three people who come to mind. Do not check whether it fits. |  |
| `exercises.whose-voice.steps[1].hint` | "Nobody" is also an answer, and so is "I myself, when I am angry". |  |
| `exercises.whose-voice.steps[1].quick[0]` | Nobody |  |
| `exercises.whose-voice.steps[1].quick[1]` | I myself, when I am angry |  |
| `exercises.whose-voice.steps[2].ask` | Choose one of them. |  |
| `exercises.whose-voice.steps[3].ask` | When did this person sound like this? What was going on in them at that time? |  |
| `exercises.whose-voice.steps[3].hint` | Worry, shame, envy, tiredness? |  |
| `exercises.whose-voice.steps[4].ask` | What did this voice want from you? What were you supposed to be, so that things were all right between you? |  |
| `exercises.whose-voice.steps[5].ask` | Divide the sentence into parts. |  |
| `exercises.whose-voice.steps[5].fields[0].label` | This part belongs to that person |  |
| `exercises.whose-voice.steps[5].fields[1].label` | This part I added myself |  |
| `exercises.whose-voice.steps[5].fields[2].label` | This part I want to keep |  |
| `exercises.whose-voice.steps[6].ask` | Finish the sentence: "When I hear …, I also hear …" |  |
| `exercises.whose-voice.steps[6].keep` | Whose voice it is | (label on My own words) |

## Exercise: What I noticed but did not trust (Going deeper, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.what-i-noticed.title` | What I noticed but did not trust |  |
| `exercises.what-i-noticed.line` | Look for what you saw in that moment and did not dare to believe, and finish the thought. |  |
| `exercises.what-i-noticed.aim` | To let your own view of what happened count again. |  |
| `exercises.what-i-noticed.time` | about 8 minutes |  |
| `exercises.what-i-noticed.why[0]` | Under pressure from someone stronger, people often give up their own view for a moment and see themselves with the other person's eyes. This happens by itself, and it once protected you. What you noticed is often still there, quiet, and it is worth believing. |  |
| `exercises.what-i-noticed.good[0]` | These things are quiet and often come late, sometimes only while you tell the story. | (Good to know) |
| `exercises.what-i-noticed.good[1]` | If you blame yourself for having gone along: it happened by itself, and it was protection. | (Good to know) |
| `exercises.what-i-noticed.good[2]` | If you find nothing, ask what a person who likes you would have noticed. | (Good to know) |
| `exercises.what-i-noticed.steps[0].ask` | What did you become in that moment? Tap what fits. |  |
| `exercises.what-i-noticed.steps[0].options[0]` | Small |  |
| `exercises.what-i-noticed.steps[0].options[1]` | Quiet |  |
| `exercises.what-i-noticed.steps[0].options[2]` | Polite |  |
| `exercises.what-i-noticed.steps[0].options[3]` | Guilty |  |
| `exercises.what-i-noticed.steps[0].options[4]` | Invisible |  |
| `exercises.what-i-noticed.steps[0].options[5]` | Frozen |  |
| `exercises.what-i-noticed.steps[0].options[6]` | Eager to please |  |
| `exercises.what-i-noticed.steps[0].own` | Something else |  |
| `exercises.what-i-noticed.steps[1].ask` | What did the other person need you to be? |  |
| `exercises.what-i-noticed.steps[2].ask[0]` | What did you notice, perhaps only for a second, that did not fit their picture of you? | (the app shows a different one each time) |
| `exercises.what-i-noticed.steps[2].ask[1]` | What did you see in their face or hear in their voice that you did not let count? |  |
| `exercises.what-i-noticed.steps[2].ask[2]` | What did you know at that moment that nobody said? |  |
| `exercises.what-i-noticed.steps[2].hint` | For example: they were embarrassed. They did not know the facts. Someone else was ashamed for them. It was unfair. |  |
| `exercises.what-i-noticed.steps[3].ask` | Write it as a plain sentence, and finish the thought. |  |
| `exercises.what-i-noticed.steps[3].fields[0].label` | I saw that … |  |
| `exercises.what-i-noticed.steps[3].fields[0].keep` | What I noticed | (label on My own words) |
| `exercises.what-i-noticed.steps[3].fields[1].label` | This means that … |  |
| `exercises.what-i-noticed.steps[4].ask` | Say both sentences aloud, twice. How much do you believe them today? |  |
| `exercises.what-i-noticed.steps[4].low` | 0 = not at all |  |
| `exercises.what-i-noticed.steps[4].high` | 10 = completely |  |
| `exercises.what-i-noticed.steps[5].ask` | Finish the sentence: "If nothing bad could have followed, I would have said: …" |  |

## Exercise: Question my inner critic (Going deeper, about 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.question-my-critic.title` | Question my inner critic |  |
| `exercises.question-my-critic.line` | Let your inner critic speak, and then ask it questions instead of defending yourself. |  |
| `exercises.question-my-critic.aim` | To stop being only the one who is judged, and to take a look at the critic instead. |  |
| `exercises.question-my-critic.time` | about 10 minutes |  |
| `exercises.question-my-critic.why[0]` | Arguing with an inner critic can go on for years. Here you do something else: you do not answer its charge, you ask about its right to judge. The critic may not go silent, but it can lose its place as the court and become one opinion among others. |  |
| `exercises.question-my-critic.good[0]` | After two lines you may be defending yourself again. That happens to everybody: go back to the questions. | (Good to know) |
| `exercises.question-my-critic.good[1]` | If you now look down on yourself for having such a critic, that is the critic again. Ask it too. | (Good to know) |
| `exercises.question-my-critic.good[2]` | Once a week is enough, or when the critic has been loud. | (Good to know) |
| `exercises.question-my-critic.steps[0].ask` | Let the voice in you that agrees with the insult speak. One to three sentences, beginning with "You". |  |
| `exercises.question-my-critic.steps[1].text[0]` | Do not answer it. Now you are the one who asks the questions. |  |
| `exercises.question-my-critic.steps[2].ask` | Ask your inner critic. Write down its answers. |  |
| `exercises.question-my-critic.steps[2].voices[0]` | Me | Me: |
| `exercises.question-my-critic.steps[2].voices[1]` | My inner critic | My inner critic: |
| `exercises.question-my-critic.steps[2].questions[0]` | What do you base this on? |  |
| `exercises.question-my-critic.steps[2].questions[1]` | Who gave you this job? |  |
| `exercises.question-my-critic.steps[2].questions[2]` | What are you afraid of? |  |
| `exercises.question-my-critic.steps[2].questions[3]` | Do you come mostly when something goes well for me? |  |
| `exercises.question-my-critic.steps[2].then` | What would have to happen for you to be satisfied? Has that ever happened? |  |
| `exercises.question-my-critic.steps[3].ask` | What is your opinion of this critic? Tap all that fit. |  |
| `exercises.question-my-critic.steps[3].fields[0].label` | My opinion of this critic, in two or three sentences |  |
| `exercises.question-my-critic.steps[3].options[0]` | Fair |  |
| `exercises.question-my-critic.steps[3].options[1]` | Unfair |  |
| `exercises.question-my-critic.steps[3].options[2]` | Knows the facts |  |
| `exercises.question-my-critic.steps[3].options[3]` | Does not know the facts |  |
| `exercises.question-my-critic.steps[3].options[4]` | Envious |  |
| `exercises.question-my-critic.steps[3].options[5]` | Frightened |  |
| `exercises.question-my-critic.steps[3].own` | Something else |  |
| `exercises.question-my-critic.steps[4].ask` | Is there something in it that you really regret? Then say it in your own words: "I regret that …" |  |
| `exercises.question-my-critic.steps[4].hint` | This regret is yours now. You do not need the critic for it. |  |
| `exercises.question-my-critic.steps[5].ask` | Who would you rather have in its place? Someone fair you know or knew, or someone from a book. What would this person say about it, in one sentence? |  |
| `exercises.question-my-critic.steps[5].keep` | What a fair person would say | (label on My own words) |

## Exercise: What I felt before I felt small (Going deeper, about 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.felt-before-small.title` | What I felt before I felt small |  |
| `exercises.felt-before-small.line` | Look for the feeling that came before you felt small, ask where it went, and let it write for three minutes. |  |
| `exercises.felt-before-small.aim` | To find the feeling you put aside, so that the doubt does not have to carry it. |  |
| `exercises.felt-before-small.time` | about 10 minutes |  |
| `exercises.felt-before-small.why[0]` | Under the doubt there is often another feeling that was put aside: anger, fear, grief, or the wish to be liked. Anger that was meant for someone else can also turn round and become a reproach against yourself. When the feeling gets a place, the doubt may get smaller. |  |
| `exercises.felt-before-small.good[0]` | Sometimes one feeling hides another. Anger can cover fear. | (Good to know) |
| `exercises.felt-before-small.good[1]` | If you only think about the feeling, write faster, without full stops. | (Good to know) |
| `exercises.felt-before-small.good[2]` | Nobody reads what you write in the three minutes. You can delete it right afterwards. | (Good to know) |
| `exercises.felt-before-small.steps[0].ask[0]` | Before I felt small, for a moment I felt … | (the app shows a different one each time) |
| `exercises.felt-before-small.steps[0].ask[1]` | In that second, before I stopped myself, I wanted to … |  |
| `exercises.felt-before-small.steps[0].ask[2]` | What did I not show? |  |
| `exercises.felt-before-small.steps[0].ask[3]` | If my body could have spoken, it would have said … |  |
| `exercises.felt-before-small.steps[0].hint` | Anger? Fear? Grief? The wish to be liked? |  |
| `exercises.felt-before-small.steps[1].ask` | Which feeling was it? Choose one or two. |  |
| `exercises.felt-before-small.steps[1].options[0]` | Anger |  |
| `exercises.felt-before-small.steps[1].options[1]` | Fear |  |
| `exercises.felt-before-small.steps[1].options[2]` | Grief |  |
| `exercises.felt-before-small.steps[1].options[3]` | The wish to be liked |  |
| `exercises.felt-before-small.steps[1].options[4]` | Shame |  |
| `exercises.felt-before-small.steps[1].own` | Something else |  |
| `exercises.felt-before-small.steps[2].ask` | Where did the feeling go? Tap all that fit. |  |
| `exercises.felt-before-small.steps[2].options[0]` | I smiled |  |
| `exercises.felt-before-small.steps[2].options[1]` | I explained |  |
| `exercises.felt-before-small.steps[2].options[2]` | I went quiet |  |
| `exercises.felt-before-small.steps[2].options[3]` | My body got tense |  |
| `exercises.felt-before-small.steps[2].options[4]` | I imagined what they all think |  |
| `exercises.felt-before-small.steps[2].options[5]` | It turned against me, and I was angry with myself instead |  |
| `exercises.felt-before-small.steps[2].own` | Something else |  |
| `exercises.felt-before-small.steps[3].ask` | Check your body. How tense is it right now? |  |
| `exercises.felt-before-small.steps[3].options[0]` | It is all right. Go on. |  |
| `exercises.felt-before-small.steps[3].options[1]` | Very tense. A few long breaths out first. |  |
| `exercises.felt-before-small.steps[3].options[2]` | Too much. Stop for today. |  |
| `exercises.felt-before-small.steps[4].ask` | Long breaths out. |  |
| `exercises.felt-before-small.steps[5].ask` | Let the feeling write, without stopping. {feeling} says: "I …" |  |
| `exercises.felt-before-small.steps[5].empty` | Let the feeling write, without stopping: "I am this feeling, and I …" | (when a bracket is empty) |
| `exercises.felt-before-small.steps[5].hint` | Nobody reads this. Write fast; full stops are not needed. |  |
| `exercises.felt-before-small.steps[6].ask` | One line: "Under the doubt there was …" |  |
| `exercises.felt-before-small.steps[6].keep` | Under the doubt | (label on My own words) |
| `exercises.felt-before-small.steps[7].ask` | With which other people do you put this feeling aside? |  |
| `exercises.felt-before-small.steps[8].ask` | Does this remind you of an older insult? Then you can put it on your list. |  |

## Exercise: Why did this word stay with me? (Going deeper, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.why-did-it-stay.title` | Why did this word stay with me? |  |
| `exercises.why-did-it-stay.line` | Find five really different answers, without deciding which one is right. |  |
| `exercises.why-did-it-stay.aim` | To find more than one reason why the word stayed, so that it becomes one thing among others. |  |
| `exercises.why-did-it-stay.time` | about 8 minutes |  |
| `exercises.why-did-it-stay.why[0]` | The first explanation is never the only one. When you find five different reasons why a word stayed with you, the story becomes more open, and more interesting. A doubt that once gave you safety, or kept you close to someone, had a good reason. |  |
| `exercises.why-did-it-stay.good[0]` | If all five answers are the same accusation in other words, tap "Show me a question that helps" six times, and use only the last two. | (Good to know) |
| `exercises.why-did-it-stay.good[1]` | If an answer sounds like blame ("so I wanted it"), that is the critic speaking. | (Good to know) |
| `exercises.why-did-it-stay.good[2]` | Do not decide which answer is right. Next time, find one more. | (Good to know) |
| `exercises.why-did-it-stay.steps[0].text` | Last time you found these answers. Find one more that is really different. |  |
| `exercises.why-did-it-stay.steps[1].ask` | Why did this word stay with you, of all the words you have heard? Write five answers. They have to be really different. |  |
| `exercises.why-did-it-stay.steps[1].hint` | Stuck? Tap "Show me a question that helps". |  |
| `exercises.why-did-it-stay.steps[1].help[0]` | What was going on in my life then? |  |
| `exercises.why-did-it-stay.steps[1].help[1]` | Who did I want to please? |  |
| `exercises.why-did-it-stay.steps[1].help[2]` | What was I proud of just before? |  |
| `exercises.why-did-it-stay.steps[1].help[3]` | What had I already been saying to myself? |  |
| `exercises.why-did-it-stay.steps[1].help[4]` | Could this blame really be meant for someone else? |  |
| `exercises.why-did-it-stay.steps[1].help[5]` | What would I lose if I stopped believing it? |  |
| `exercises.why-did-it-stay.steps[2].ask` | Which answer surprises you? |  |
| `exercises.why-did-it-stay.steps[3].text[0]` | Leave it like this. Next time you will find one more. |  |

## Exercise: What if they really think badly of me? (Going deeper, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.what-if-they-think-badly.title` | What if they really think badly of me? |  |
| `exercises.what-if-they-think-badly.line` | Suppose that this person does think badly of you, and ask what that changes in your day. |  |
| `exercises.what-if-they-think-badly.aim` | To move from "Am I like that?" to "How do I want to live next to this person?" |  |
| `exercises.what-if-they-think-badly.time` | about 8 minutes |  |
| `exercises.what-if-they-think-badly.why[0]` | Sometimes a hint is meant badly, and you know it. Then "What else could it mean?" does not help. A low opinion can touch you even when nobody says it aloud. But the question of how you want to live next to this person is one you can answer. |  |
| `exercises.what-if-they-think-badly.good[0]` | This is for hints that were meant badly, and for people who you know do not think well of you. | (Good to know) |
| `exercises.what-if-they-think-badly.good[1]` | If you start inventing a hundred versions of what they say about you, go back to the plain facts. | (Good to know) |
| `exercises.what-if-they-think-badly.good[2]` | If looking at them turns into contempt, describe only what you see. | (Good to know) |
| `exercises.what-if-they-think-badly.aboutHint` | A person, or a hint, in a few words | (on "What is this about?") |
| `exercises.what-if-they-think-badly.steps[0].ask` | Suppose it is so. Write in one sentence what this person thinks of you. |  |
| `exercises.what-if-they-think-badly.steps[1].ask` | What will be different in your day tomorrow, in plain facts? |  |
| `exercises.what-if-they-think-badly.steps[2].ask` | Right now you are looking at yourself with their eyes. Now use your own eyes. What do you see when you look at them? |  |
| `exercises.what-if-they-think-badly.steps[2].hint` | Describe only what you see. |  |
| `exercises.what-if-they-think-badly.steps[3].ask` | Which circle does this person belong in? |  |
| `exercises.what-if-they-think-badly.steps[3].hint` | The circles are in "Whose opinion of me counts?". |  |
| `exercises.what-if-they-think-badly.steps[3].options[0]` | Inner circle: I want to hear their opinion of me |  |
| `exercises.what-if-they-think-badly.steps[3].options[1]` | Middle circle: their opinion counts on one subject |  |
| `exercises.what-if-they-think-badly.steps[3].options[2]` | Outer circle: everybody else |  |
| `exercises.what-if-they-think-badly.steps[3].options[3]` | I have not thought about it |  |
| `exercises.what-if-they-think-badly.steps[4].ask` | What will you do about this person from now on? |  |
| `exercises.what-if-they-think-badly.steps[4].fields[0].label` | Which sentence? |  |
| `exercises.what-if-they-think-badly.steps[4].fields[1].label` | What would you ask? |  |
| `exercises.what-if-they-think-badly.steps[4].options[0]` | Greet them and go on |  |
| `exercises.what-if-they-think-badly.steps[4].options[1]` | Say something once |  |
| `exercises.what-if-they-think-badly.steps[4].options[2]` | Ask them directly |  |
| `exercises.what-if-they-think-badly.steps[4].options[3]` | Keep away |  |

## Exercise: Stop seeing myself through their eyes (Going deeper, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.through-their-eyes.title` | Stop seeing myself through their eyes |  |
| `exercises.through-their-eyes.line` | Notice who is watching you in your head, and look instead at someone or something you value. |  |
| `exercises.through-their-eyes.aim` | To turn your attention away from the one who looks down on you, towards something you value. |  |
| `exercises.through-their-eyes.time` | about 5 minutes |  |
| `exercises.through-their-eyes.why[0]` | Being looked down on is so hard to bear that people try to end it at once: by hiding, by pleasing, or by looking down on someone else. There is another way out: to turn your interest to a person or a thing you value. For moments, you forget how you look. |  |
| `exercises.through-their-eyes.good[0]` | It comes and goes. That is normal. | (Good to know) |
| `exercises.through-their-eyes.good[1]` | If you now look down on the watcher, the game of above and below goes on, only the other way round. | (Good to know) |
| `exercises.through-their-eyes.good[2]` | Use it at home, or just before you go out. | (Good to know) |
| `exercises.through-their-eyes.steps[0].ask` | Who is looking at you right now, in your head? From where? |  |
| `exercises.through-their-eyes.steps[0].fields[0].label` | Who is it? |  |
| `exercises.through-their-eyes.steps[0].options[0]` | From above |  |
| `exercises.through-their-eyes.steps[0].options[1]` | From behind |  |
| `exercises.through-their-eyes.steps[0].options[2]` | From the window |  |
| `exercises.through-their-eyes.steps[0].options[3]` | From somewhere else |  |
| `exercises.through-their-eyes.steps[1].ask` | What does this look say? One sentence. |  |
| `exercises.through-their-eyes.steps[2].ask[0]` | Now you are the one who looks. Choose a person or a thing that you value. Write three exact details about them or it. | (the app shows a different one each time) |
| `exercises.through-their-eyes.steps[2].ask[1]` | Now you are the one who looks. Choose a person that you value. What is this person busy with right now? Write three details. |  |
| `exercises.through-their-eyes.steps[2].ask[2]` | Now you are the one who looks. Choose a person that you value. What would you like to ask this person? Write three questions. |  |
| `exercises.through-their-eyes.steps[3].text[0]` | When the watcher comes back, say silently: "Yes, you are here too." Then go back to your details. |  |
| `exercises.through-their-eyes.steps[4].ask` | Next time you are among people, find out one thing about one person. |  |
| `exercises.through-their-eyes.steps[4].fields[0].label` | Which person? |  |
| `exercises.through-their-eyes.steps[4].fields[1].label` | What would you like to find out? |  |

## Exercise: A truer sentence about me (Thinking it through, 5 to 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.truer-sentence.title` | A truer sentence about me |  |
| `exercises.truer-sentence.line` | Compare the old sentence with what you know today, and write a truer one. |  |
| `exercises.truer-sentence.aim` | To make the sentence an old insult left behind fit what you know today. |  |
| `exercises.truer-sentence.time` | 5 to 10 minutes |  |
| `exercises.truer-sentence.why[0]` | A sentence from long ago can feel true even when your head knows better. When people compared what made such a sentence seem true then with what they know now, it felt less true, and a week later it still did. The new sentence does not have to be nice, only true. |  |
| `exercises.truer-sentence.good[0]` | Write only what you really believe. A weak sentence that is true is better than a strong one that sounds false. | (Good to know) |
| `exercises.truer-sentence.good[1]` | If the page turns into a quarrel with yourself, stop, and write one single line next time. | (Good to know) |
| `exercises.truer-sentence.good[2]` | After the last part, read the new sentence again over the next few days. If you kept it, you find it in My own words. | (Good to know) |
| `exercises.truer-sentence.forms[0].title` | In three parts |  |
| `exercises.truer-sentence.forms[0].time` | about 7 minutes each |  |
| `exercises.truer-sentence.forms[0].parts[0][0].text[0]` | Tonight you write one thing that made this sentence seem true then, and what you know today that answers it. Both on the same evening, so that you do not go to bed with only the accusation. |  |
| `exercises.truer-sentence.forms[0].parts[0][1].ask` | Then, and today. |  |
| `exercises.truer-sentence.forms[0].parts[0][1].fields[0].label` | What made it seem true then? One thing. |  |
| `exercises.truer-sentence.forms[0].parts[0][1].fields[0].hint` | How old were you? What did you know? Who did you depend on? |  |
| `exercises.truer-sentence.forms[0].parts[0][1].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[0].parts[0][1].fields[1].hint` | Would you judge another person of that age for this? |  |
| `exercises.truer-sentence.forms[0].parts[1][0].text[0]` | One more thing that made the sentence seem true then, and its answer from today. |  |
| `exercises.truer-sentence.forms[0].parts[1][1].ask` | Then, and today. |  |
| `exercises.truer-sentence.forms[0].parts[1][1].fields[0].label` | What else made it seem true then? |  |
| `exercises.truer-sentence.forms[0].parts[1][1].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[0].parts[1][1].fields[1].hint` | Who has seen you differently, before or since? |  |
| `exercises.truer-sentence.forms[0].parts[1][2].ask` | One more, if there is one. |  |
| `exercises.truer-sentence.forms[0].parts[1][2].fields[0].label` | What else made it seem true then? |  |
| `exercises.truer-sentence.forms[0].parts[1][2].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[0].parts[2][0].ask` | Is there one more thing that made it seem true then? Only if there is. |  |
| `exercises.truer-sentence.forms[0].parts[2][0].fields[0].label` | What made it seem true then? |  |
| `exercises.truer-sentence.forms[0].parts[2][0].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[0].parts[2][1].ask` | How else can that day be explained? |  |
| `exercises.truer-sentence.forms[0].parts[2][1].hint` | What does it say about the one who said it? What was going on around you? |  |
| `exercises.truer-sentence.forms[0].parts[2][2].ask` | Now write a new sentence that fits everything above. It does not have to be nice, only true. |  |
| `exercises.truer-sentence.forms[0].parts[2][2].example` | I was fourteen and alone, and there were three of them. | (grey text inside the empty field) |
| `exercises.truer-sentence.forms[0].parts[2][2].keep` | Your truer sentence | (label on My own words) |
| `exercises.truer-sentence.forms[0].parts[2][3].ask` | How true does your new sentence feel right now? |  |
| `exercises.truer-sentence.forms[0].parts[2][3].low` | 0 = not true at all |  |
| `exercises.truer-sentence.forms[0].parts[2][3].high` | 10 = completely true |  |
| `exercises.truer-sentence.forms[1].title` | All at once |  |
| `exercises.truer-sentence.forms[1].time` | 20 to 30 minutes |  |
| `exercises.truer-sentence.forms[1].steps[0].text[0]` | Take your time. Write only what you really believe. |  |
| `exercises.truer-sentence.forms[1].steps[1].ask` | Then, and today. |  |
| `exercises.truer-sentence.forms[1].steps[1].fields[0].label` | What made it seem true then? One thing. |  |
| `exercises.truer-sentence.forms[1].steps[1].fields[0].hint` | How old were you? What did you know? Who did you depend on? |  |
| `exercises.truer-sentence.forms[1].steps[1].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[1].steps[1].fields[1].hint` | Would you judge another person of that age for this? |  |
| `exercises.truer-sentence.forms[1].steps[2].ask` | Then, and today. |  |
| `exercises.truer-sentence.forms[1].steps[2].fields[0].label` | What else made it seem true then? |  |
| `exercises.truer-sentence.forms[1].steps[2].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[1].steps[2].fields[1].hint` | Who has seen you differently, before or since? |  |
| `exercises.truer-sentence.forms[1].steps[3].ask` | One more, if there is one. |  |
| `exercises.truer-sentence.forms[1].steps[3].fields[0].label` | What else made it seem true then? |  |
| `exercises.truer-sentence.forms[1].steps[3].fields[1].label` | What do you know today that answers it? |  |
| `exercises.truer-sentence.forms[1].steps[4].ask` | How else can that day be explained? |  |
| `exercises.truer-sentence.forms[1].steps[4].hint` | What does it say about the one who said it? What was going on around you? |  |
| `exercises.truer-sentence.forms[1].steps[5].ask` | Now write a new sentence that fits everything above. It does not have to be nice, only true. |  |
| `exercises.truer-sentence.forms[1].steps[5].example` | I was fourteen and alone, and there were three of them. | (grey text inside the empty field) |
| `exercises.truer-sentence.forms[1].steps[5].keep` | Your truer sentence | (label on My own words) |
| `exercises.truer-sentence.forms[1].steps[6].ask` | How true does your new sentence feel right now? |  |
| `exercises.truer-sentence.forms[1].steps[6].low` | 0 = not true at all |  |
| `exercises.truer-sentence.forms[1].steps[6].high` | 10 = completely true |  |
| `exercises.truer-sentence.forms[2].title` | Short |  |
| `exercises.truer-sentence.forms[2].time` | 5 to 10 minutes |  |
| `exercises.truer-sentence.forms[2].steps[0].ask[0]` | What does it cost you to go on believing this? | (the app shows a different one each time) |
| `exercises.truer-sentence.forms[2].steps[0].ask[1]` | Which part of this is a fact, and which part is a fear? |  |
| `exercises.truer-sentence.forms[2].steps[0].ask[2]` | What would a fair person who saw it say? |  |
| `exercises.truer-sentence.forms[2].steps[0].ask[3]` | How will you see this in a year? |  |
| `exercises.truer-sentence.forms[2].steps[1].ask` | What supports a kinder way of seeing it? |  |
| `exercises.truer-sentence.forms[2].steps[2].ask` | Write one sentence that fits better. |  |
| `exercises.truer-sentence.forms[2].steps[2].keep` | A sentence that fits better | (label on My own words) |

## Exercise: Ask five people in my mind (Thinking it through, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.five-people.title` | Ask five people in my mind |  |
| `exercises.five-people.line` | Imagine five people. Each one says something they have seen of you that has to do with the old sentence. |  |
| `exercises.five-people.aim` | To let more people than your inner critic have a say about the old sentence. |  |
| `exercises.five-people.time` | about 8 minutes |  |
| `exercises.five-people.why[0]` | Inside, there is often a critic and an accused, but nobody else. When other people speak about what they have really seen, the result is seldom "not true at all". It is usually more exact: what is true, when, and how much. |  |
| `exercises.five-people.good[0]` | Only what they have seen counts, not praise. | (Good to know) |
| `exercises.five-people.good[1]` | If all five only comfort you, or all five agree with the critic, change one of them. | (Good to know) |
| `exercises.five-people.good[2]` | Next time, choose other people. | (Good to know) |
| `exercises.five-people.steps[0].text[0]` | This is the sentence you look at today: {sentence} |  |
| `exercises.five-people.steps[0].empty[0]` | Think of the sentence you look at today. | (when a bracket is empty) |
| `exercises.five-people.steps[1].ask` | Choose five people. They can be real or imagined. |  |
| `exercises.five-people.steps[1].examples[0][0]` | Someone who loves you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[0][1]` | Someone who has worked with you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[0][2]` | A child who knows you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[0][3]` | A fair person who does not know you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[0][4]` | You yourself, at another age | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[1][0]` | An old friend | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[1][1]` | A neighbour who likes you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[1][2]` | A teacher you had | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[1][3]` | Someone who saw you on a good day | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[1][4]` | You yourself, ten years from now | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[2][0]` | Someone you helped | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[2][1]` | Someone who disagrees with you but is fair | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[2][2]` | Someone from your family | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[2][3]` | A stranger who once was kind to you | (grey text inside the empty line) |
| `exercises.five-people.steps[1].examples[2][4]` | You yourself, as a child | (grey text inside the empty line) |
| `exercises.five-people.steps[2].ask` | What has each of them seen of you that has to do with this sentence? Only what they saw, no praise. |  |
| `exercises.five-people.steps[3].ask` | Let two of them disagree for a moment. What do they say? |  |
| `exercises.five-people.steps[4].ask` | What comes out of it? It does not have to be a final answer. "It is more like this: …" |  |
| `exercises.five-people.steps[4].keep` | What five people saw | (label on My own words) |

## Exercise: Useful, or only meant to hurt? (Thinking it through, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.useful-or-hurt.title` | Useful, or only meant to hurt? |  |
| `exercises.useful-or-hurt.line` | Put a remark through four questions, and then into one of three boxes. |  |
| `exercises.useful-or-hurt.aim` | To tell useful criticism from words that are only meant to hurt. |  |
| `exercises.useful-or-hurt.time` | about 8 minutes |  |
| `exercises.useful-or-hurt.why[0]` | Useful criticism and hurtful words need different treatment. In useful criticism you look for what you can use. In words that are only meant to hurt you do not search for a true part, because agreeing with them is exactly how they get in. |  |
| `exercises.useful-or-hurt.good[0]` | The clear cases go quickly. The mixed ones teach you the most. | (Good to know) |
| `exercises.useful-or-hurt.good[1]` | If the questions turn into a trial against yourself, answer only the one about asking this person for advice, and stop there. | (Good to know) |
| `exercises.useful-or-hurt.good[2]` | In the first week, try it with three old remarks. After that, with each new one. | (Good to know) |
| `exercises.useful-or-hurt.aboutHint` | A remark, old or new | (on "What is this about?") |
| `exercises.useful-or-hurt.steps[0].ask` | Write down the remark, word for word if you can. |  |
| `exercises.useful-or-hurt.steps[1].ask` | Is it about something you did, or about what you are? |  |
| `exercises.useful-or-hurt.steps[1].options[0]` | Something I did |  |
| `exercises.useful-or-hurt.steps[1].options[1]` | What I am |  |
| `exercises.useful-or-hurt.steps[1].options[2]` | Both |  |
| `exercises.useful-or-hurt.steps[1].options[3]` | I am not sure |  |
| `exercises.useful-or-hurt.steps[2].ask` | Could you do something with it tomorrow? |  |
| `exercises.useful-or-hurt.steps[2].options[0]` | Yes |  |
| `exercises.useful-or-hurt.steps[2].options[1]` | No |  |
| `exercises.useful-or-hurt.steps[2].options[2]` | Perhaps |  |
| `exercises.useful-or-hurt.steps[3].ask` | Was it said to help you understand something, or to make you feel small? |  |
| `exercises.useful-or-hurt.steps[3].options[0]` | To help me understand |  |
| `exercises.useful-or-hurt.steps[3].options[1]` | To make me feel small |  |
| `exercises.useful-or-hurt.steps[3].options[2]` | I cannot tell |  |
| `exercises.useful-or-hurt.steps[4].ask` | Would you ask this person for advice on this subject? |  |
| `exercises.useful-or-hurt.steps[4].options[0]` | Yes |  |
| `exercises.useful-or-hurt.steps[4].options[1]` | No |  |
| `exercises.useful-or-hurt.steps[4].options[2]` | Perhaps |  |
| `exercises.useful-or-hurt.steps[5].ask` | Which box does it go into? |  |
| `exercises.useful-or-hurt.steps[5].hint` | Not sure? Take "Both". |  |
| `exercises.useful-or-hurt.steps[5].options[0]` | Use it: there is something in it I can use |  |
| `exercises.useful-or-hurt.steps[5].options[1]` | Only noise: done, there is nothing to look for in it |  |
| `exercises.useful-or-hurt.steps[5].options[2]` | Both: I take what is useful and leave the tone |  |
| `exercises.useful-or-hurt.steps[6].ask` | If there is something you can use: write that one thing. |  |

## Exercise: Whose opinion of me counts? (Thinking it through, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.whose-opinion-counts.title` | Whose opinion of me counts? |  |
| `exercises.whose-opinion-counts.line` | Put people into three circles, and decide whose opinion you want to hear, and about what. |  |
| `exercises.whose-opinion-counts.aim` | To decide whose opinion of you counts, and whose does not. |  |
| `exercises.whose-opinion-counts.time` | about 8 minutes |  |
| `exercises.whose-opinion-counts.why[0]` | An insult needs a person whose opinion matters to you. When that person has no real place in your life, the same words lose much of their force. Deciding who counts, and for what, is something you can do at home, before anything happens. |  |
| `exercises.whose-opinion-counts.good[0]` | If you put everybody outside, that is a wall, not a shield. Keep at least one person inside. | (Good to know) |
| `exercises.whose-opinion-counts.good[1]` | One or two people may end up in a place you did not expect. | (Good to know) |
| `exercises.whose-opinion-counts.good[2]` | Do it again every few months, or when someone has hurt you. | (Good to know) |
| `exercises.whose-opinion-counts.steps[0].ask` | Write down people whose opinion of you matters, or seems to matter. Include the people who insulted you. |  |
| `exercises.whose-opinion-counts.steps[0].hint` | First names or a few words are enough. |  |
| `exercises.whose-opinion-counts.steps[1].ask` | Put each person into a circle. |  |
| `exercises.whose-opinion-counts.steps[1].hint` | Put the people who insulted you where they really belong. |  |
| `exercises.whose-opinion-counts.steps[1].groups[0]` | Inner circle: I want to hear their opinion of me, even when it hurts |  |
| `exercises.whose-opinion-counts.steps[1].groups[1]` | Middle circle: their opinion counts on one subject |  |
| `exercises.whose-opinion-counts.steps[1].groups[2]` | Outer circle: everybody else |  |
| `exercises.whose-opinion-counts.steps[2].ask` | For the middle circle: on which subject does each one's opinion count? |  |
| `exercises.whose-opinion-counts.steps[2].example` | Anna: my work | (grey text inside the empty field) |
| `exercises.whose-opinion-counts.steps[3].ask` | Look at the outer circle. Would praise from any of them make you happy? Tap them. |  |
| `exercises.whose-opinion-counts.steps[3].hint` | Then they are further inside than you think. That is worth knowing. |  |
| `exercises.whose-opinion-counts.steps[4].ask` | Write one sentence for the outer circle. |  |
| `exercises.whose-opinion-counts.steps[4].example` | You may think so. | (grey text inside the empty field) |
| `exercises.whose-opinion-counts.steps[4].keep` | My sentence for the outer circle | (label on My own words) |
| `exercises.whose-opinion-counts.steps[5].ask` | If you have time: what does it cost you to want everybody's approval? And what does it give you? |  |

## Exercise: What else could it mean? (Thinking it through, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.what-else-could-it-mean.title` | What else could it mean? |  |
| `exercises.what-else-could-it-mean.line` | For an unclear sign, write what you saw, then four possible meanings, and do not choose one. |  |
| `exercises.what-else-could-it-mean.aim` | To take what you noticed seriously, and still keep its meaning open. |  |
| `exercises.what-else-could-it-mean.time` | about 5 minutes |  |
| `exercises.what-else-could-it-mean.why[0]` | What you noticed is real. What it means is open. A hint is hard to bear because it is friendly and unfriendly at the same time, and people then start to doubt what they saw. On the other hand, people who are always on the lookout notice a lot and can still misread why others do things. So this exercise never says "it was harmless", and never says "you imagined it". |  |
| `exercises.what-else-could-it-mean.good[0]` | The first meaning does not go away. But now it is one of four. | (Good to know) |
| `exercises.what-else-could-it-mean.good[1]` | Do not try to convince yourself that it was harmless. That is not the exercise, and you would not believe it. | (Good to know) |
| `exercises.what-else-could-it-mean.good[2]` | If the hint was clear, "What if they really think badly of me?" fits better. | (Good to know) |
| `exercises.what-else-could-it-mean.aboutHint` | An unclear sign, in a few words | (on "What is this about?") |
| `exercises.what-else-could-it-mean.steps[0].ask` | Write down exactly what you saw or heard, but not what it means. |  |
| `exercises.what-else-could-it-mean.steps[0].hint` | This part is real. You noticed it, and nobody has to confirm it. |  |
| `exercises.what-else-could-it-mean.steps[0].example` | She stopped talking when I came in. | (grey text inside the empty field) |
| `exercises.what-else-could-it-mean.steps[1].ask` | What was the first meaning that came to you? |  |
| `exercises.what-else-could-it-mean.steps[2].ask` | Write three more meanings that are also possible. |  |
| `exercises.what-else-could-it-mean.steps[2].fields[0].label` | One that is harmless |  |
| `exercises.what-else-could-it-mean.steps[2].fields[1].label` | One that has to do only with them |  |
| `exercises.what-else-could-it-mean.steps[2].fields[2].label` | One that is unpleasant, but says nothing about your worth |  |
| `exercises.what-else-could-it-mean.steps[3].ask` | How likely is each one? Do not choose one. |  |
| `exercises.what-else-could-it-mean.steps[3].hint` | What you noticed is real. What it means stays open. |  |
| `exercises.what-else-could-it-mean.steps[3].low` | 0 = not likely at all |  |
| `exercises.what-else-could-it-mean.steps[3].high` | 10 = very likely |  |
| `exercises.what-else-could-it-mean.steps[4].ask` | If you never find out: what will you do today? One sentence. |  |
| `exercises.what-else-could-it-mean.steps[4].keep` | If I never find out | (label on My own words) |
| `exercises.what-else-could-it-mean.steps[5].ask` | Do you want to know? |  |
| `exercises.what-else-could-it-mean.steps[5].fields[0].example` | I had the feeling that … Was that so? | (grey text inside the empty field) |
| `exercises.what-else-could-it-mean.steps[5].options[0]` | Not now |  |
| `exercises.what-else-could-it-mean.steps[5].options[1]` | I could ask |  |

## Exercise: See it again, then help the younger me (Pictures in my mind, about 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.see-it-again.title` | See it again, then help the younger me |  |
| `exercises.see-it-again.line` | Go through one bad minute as it was, then from the side of the room, then with you in it as you are today. |  |
| `exercises.see-it-again.aim` | To change how an old scene feels, by bringing who you are today into it. |  |
| `exercises.see-it-again.time` | about 10 minutes |  |
| `exercises.see-it-again.why[0]` | Going back into a memory and changing it helped people more than only going back into it. The third round, when you come in as you are today, is the one that can change the feeling. So the three rounds always stay together. |  |
| `exercises.see-it-again.good[0]` | Do "A truer sentence about me" first. If the old sentence no longer feels true a week later, you may not need this one. | (Good to know) |
| `exercises.see-it-again.good[1]` | If the first round gets too strong, open your eyes and go straight to the third round. | (Good to know) |
| `exercises.see-it-again.good[2]` | Strong or violent pictures may come. They are only pictures. Say only what you believe, and leave out an apology from the other person if it sounds false. | (Good to know) |
| `exercises.see-it-again.forms[0].title` | One bad minute |  |
| `exercises.see-it-again.forms[0].time` | about 10 minutes |  |
| `exercises.see-it-again.forms[0].steps[0].text[0]` | Take only the worst minute of the scene, not the whole story. Sit comfortably, and close your eyes if you like. |  |
| `exercises.see-it-again.forms[0].steps[0].aloud` | The app reads each round aloud. | (only when the app reads aloud) |
| `exercises.see-it-again.forms[0].steps[1].say[0]` | Say how old you were then, and where you are: "I am … years old. I am standing in …" |  |
| `exercises.see-it-again.forms[0].steps[1].say[1]` | Speak as if it were happening now: "I see", not "I saw". |  |
| `exercises.see-it-again.forms[0].steps[2].title` | First round: as it was. |  |
| `exercises.see-it-again.forms[0].steps[2].say[0]` | What do you see? |  |
| `exercises.see-it-again.forms[0].steps[2].say[1]` | What do you hear? |  |
| `exercises.see-it-again.forms[0].steps[2].say[2]` | What do the others do? |  |
| `exercises.see-it-again.forms[0].steps[2].say[3]` | What do you feel? What do you think about yourself right now? |  |
| `exercises.see-it-again.forms[0].steps[2].jump` | Go straight to the third round |  |
| `exercises.see-it-again.forms[0].steps[3].title` | Second round: from the side of the room. |  |
| `exercises.see-it-again.forms[0].steps[3].say[0]` | You stand at the wall. Nobody sees you. |  |
| `exercises.see-it-again.forms[0].steps[3].say[1]` | Talk about the younger you by your name, or as "he" or "she". |  |
| `exercises.see-it-again.forms[0].steps[3].say[2]` | What is in the other person's face? |  |
| `exercises.see-it-again.forms[0].steps[3].say[3]` | What is the younger you trying to do right? |  |
| `exercises.see-it-again.forms[0].steps[4].title` | Third round: you come in. |  |
| `exercises.see-it-again.forms[0].steps[4].say[0]` | Go back into the scene. Just before the worst moment, the door opens, and you come in as you are today. |  |
| `exercises.see-it-again.forms[0].steps[4].say[1]` | What do you do? What do you say to the one who insulted you? Say it aloud. |  |
| `exercises.see-it-again.forms[0].steps[4].say[2]` | Now turn to the younger you. What did you need back then? Give it. |  |
| `exercises.see-it-again.forms[0].steps[4].say[3]` | Ask: "Is there anything else you need?" Go on until the answer is no. |  |
| `exercises.see-it-again.forms[0].steps[4].say[4]` | Stop only when the younger you is calm. Take the time you need, then tap "Next". |  |
| `exercises.see-it-again.forms[0].steps[5].after` | Open your eyes. |  |
| `exercises.see-it-again.forms[0].steps[6].ask` | Write one sentence for the younger you to keep. |  |
| `exercises.see-it-again.forms[0].steps[6].keep` | What the younger me can keep | (label on My own words) |
| `exercises.see-it-again.forms[1].title` | The whole scene |  |
| `exercises.see-it-again.forms[1].time` | 30 to 45 minutes |  |
| `exercises.see-it-again.forms[1].steps[0].text[0]` | Take the whole scene this time, from beginning to end. Sit comfortably, and close your eyes if you like. |  |
| `exercises.see-it-again.forms[1].steps[0].aloud` | The app reads each round aloud. | (only when the app reads aloud) |
| `exercises.see-it-again.forms[1].steps[1].say[0]` | Say how old you were then, and where you are: "I am … years old. I am standing in …" |  |
| `exercises.see-it-again.forms[1].steps[1].say[1]` | Speak as if it were happening now: "I see", not "I saw". |  |
| `exercises.see-it-again.forms[1].steps[2].title` | First round: as it was. |  |
| `exercises.see-it-again.forms[1].steps[2].say[0]` | What do you see? |  |
| `exercises.see-it-again.forms[1].steps[2].say[1]` | What do you hear? |  |
| `exercises.see-it-again.forms[1].steps[2].say[2]` | What do the others do? |  |
| `exercises.see-it-again.forms[1].steps[2].say[3]` | What do you feel? What do you think about yourself right now? |  |
| `exercises.see-it-again.forms[1].steps[2].jump` | Go straight to the third round |  |
| `exercises.see-it-again.forms[1].steps[3].title` | Second round: from the side of the room. |  |
| `exercises.see-it-again.forms[1].steps[3].say[0]` | You stand at the wall. Nobody sees you. |  |
| `exercises.see-it-again.forms[1].steps[3].say[1]` | Talk about the younger you by your name, or as "he" or "she". |  |
| `exercises.see-it-again.forms[1].steps[3].say[2]` | What is in the other person's face? |  |
| `exercises.see-it-again.forms[1].steps[3].say[3]` | What is the younger you trying to do right? |  |
| `exercises.see-it-again.forms[1].steps[4].title` | Third round: you come in. |  |
| `exercises.see-it-again.forms[1].steps[4].say[0]` | Go back into the scene. Just before the worst moment, the door opens, and you come in as you are today. |  |
| `exercises.see-it-again.forms[1].steps[4].say[1]` | What do you do? What do you say to the one who insulted you? Say it aloud. |  |
| `exercises.see-it-again.forms[1].steps[4].say[2]` | Now turn to the younger you. What did you need back then? Give it. |  |
| `exercises.see-it-again.forms[1].steps[4].say[3]` | Ask: "Is there anything else you need?" Go on until the answer is no. |  |
| `exercises.see-it-again.forms[1].steps[4].say[4]` | Stop only when the younger you is calm. Take the time you need, then tap "Next". |  |
| `exercises.see-it-again.forms[1].steps[5].after` | Open your eyes. |  |
| `exercises.see-it-again.forms[1].steps[6].ask` | Write one sentence for the younger you to keep. |  |
| `exercises.see-it-again.forms[1].steps[6].keep` | What the younger me can keep | (label on My own words) |

## Exercise: Help the younger me (Pictures in my mind, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.help-the-younger-me.title` | Help the younger me |  |
| `exercises.help-the-younger-me.line` | Stop the scene just before the worst moment, come in as you are today, and give the younger you what was missing. |  |
| `exercises.help-the-younger-me.aim` | To bring help into an old scene, without going through it again. |  |
| `exercises.help-the-younger-me.time` | about 8 minutes |  |
| `exercises.help-the-younger-me.why[0]` | In exercises with the younger me, the moment that can change the feeling is when you come in as you are today. Here you begin with that moment, so it is gentler and shorter than "See it again, then help the younger me". |  |
| `exercises.help-the-younger-me.good[0]` | Once can be enough for one memory. After seven days the app asks the two questions again. | (Good to know) |
| `exercises.help-the-younger-me.good[1]` | If you do not know what to say, take the younger you by the hand and leave. Or borrow your sentence from "A friend defends me". | (Good to know) |
| `exercises.help-the-younger-me.good[2]` | Do not plan how the other person reacts. Let it come by itself. | (Good to know) |
| `exercises.help-the-younger-me.steps[0].text[0]` | Sit comfortably, and close your eyes if you like. |  |
| `exercises.help-the-younger-me.steps[0].aloud` | The app reads the steps aloud. | (only when the app reads aloud) |
| `exercises.help-the-younger-me.steps[1].say[0]` | Let the scene stand still, like a photo, one moment before the worst. |  |
| `exercises.help-the-younger-me.steps[1].say[1]` | The door opens, and you come in, as you are today, with everything you know. |  |
| `exercises.help-the-younger-me.steps[1].say[2]` | What do you want to do? Say something to the one who insulted you? Stand between them? Take the younger you out of there? Do it. Say the words aloud. |  |
| `exercises.help-the-younger-me.steps[1].say[3]` | How does the other person react? Let it come by itself. |  |
| `exercises.help-the-younger-me.steps[1].say[4]` | Now turn to the younger you. What did you need back then: a sentence, a hand, to leave, to laugh? Give it. |  |
| `exercises.help-the-younger-me.steps[1].say[5]` | Ask: "Is there anything else you need?" Go on until the answer is no. |  |
| `exercises.help-the-younger-me.steps[1].say[6]` | When you are ready, tap "Next". |  |
| `exercises.help-the-younger-me.steps[2].after` | Come back to the room. |  |
| `exercises.help-the-younger-me.steps[3].ask` | Write one sentence for the younger you to keep. |  |
| `exercises.help-the-younger-me.steps[3].keep` | What the younger me can keep | (label on My own words) |

## Exercise: A friend defends me (Pictures in my mind, about 7 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.friend-defends-me.title` | A friend defends me |  |
| `exercises.friend-defends-me.line` | Hear what a friend would say to the one who insulted you, then say it aloud in your own words. |  |
| `exercises.friend-defends-me.aim` | To have someone on your side, and then to be that someone yourself. |  |
| `exercises.friend-defends-me.time` | about 7 minutes |  |
| `exercises.friend-defends-me.why[0]` | Kindness alone is sometimes not enough when nobody inside says "stop". Here a friend speaks up for you first, and then you say the same thing yourself, sitting upright. Anger on your own side can protect you. It is not revenge. |  |
| `exercises.friend-defends-me.good[0]` | Warmth may come, or heat. Both are welcome. | (Good to know) |
| `exercises.friend-defends-me.good[1]` | If it turns into an insult in return, go to the last question and say what you are protecting. | (Good to know) |
| `exercises.friend-defends-me.good[2]` | If you feel nothing, let the friend be angrier than you are. | (Good to know) |
| `exercises.friend-defends-me.steps[0].text[0]` | Let the insult come back for a moment. |  |
| `exercises.friend-defends-me.steps[1].ask[0]` | A good friend is in the room, a real one or an invented one. What does your friend say to the one who insulted you? | (the app shows a different one each time) |
| `exercises.friend-defends-me.steps[1].ask[1]` | Someone who has always been on your side walks in. What do they say to the one who said it? |  |
| `exercises.friend-defends-me.steps[1].ask[2]` | The bravest person you know is standing next to you. What do they say? |  |
| `exercises.friend-defends-me.steps[1].hint` | Two or three sentences, in that person's tone. |  |
| `exercises.friend-defends-me.steps[2].ask` | Now turn it into "I": "I do not want to be spoken to like this. I …" |  |
| `exercises.friend-defends-me.steps[2].keep` | What I say for myself | (label on My own words) |
| `exercises.friend-defends-me.steps[3].say[0]` | Sit or stand upright. |  |
| `exercises.friend-defends-me.steps[3].say[1]` | Say it aloud. |  |
| `exercises.friend-defends-me.steps[3].say[2]` | Once more, a little more firmly. |  |
| `exercises.friend-defends-me.steps[4].ask` | What are you protecting? One word. |  |

## Exercise: Say the word until it is just a sound (Working with the word, about 3 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.just-a-sound.title` | Say the word until it is just a sound |  |
| `exercises.just-a-sound.line` | After a warm-up with a harmless word, say your word aloud once a second for half a minute. |  |
| `exercises.just-a-sound.aim` | To loosen the grip of a word, so that it becomes more of a sound. |  |
| `exercises.just-a-sound.time` | about 3 minutes |  |
| `exercises.just-a-sound.why[0]` | A word is also just a sound that we learned to connect with a meaning. When people said their hurtful word aloud for half a minute, it hurt less and felt less true right afterwards. With one word per second, some of that still held a month later. |  |
| `exercises.just-a-sound.good[0]` | Usually the hurt goes down first, and the belief more slowly. | (Good to know) |
| `exercises.just-a-sound.good[1]` | Say it like a word in a foreign language, not like an accusation. | (Good to know) |
| `exercises.just-a-sound.good[2]` | If you cannot speak aloud, whisper, or move only your lips. Nobody has tested this. | (Good to know) |
| `exercises.just-a-sound.good[3]` | This is not the place to prove the word wrong. Here it only becomes a sound. | (Good to know) |
| `exercises.just-a-sound.aboutHint` | Your word, or the main word of the sentence it left behind. | (on "What is this about?") |
| `exercises.just-a-sound.steps[0].hint` | When you have done this exercise three times, you can skip the warm-up. |  |
| `exercises.just-a-sound.steps[0].text[0]` | First a warm-up with a harmless word. Say "milk" once, slowly, and notice what comes with it: white, cold, the taste. |  |
| `exercises.just-a-sound.steps[0].skip` | Skip the warm-up |  |
| `exercises.just-a-sound.steps[1].ask` | Say "milk" aloud once a second. Is it still white and cold at the end? |  |
| `exercises.just-a-sound.steps[1].word` | milk |  |
| `exercises.just-a-sound.steps[2].ask` | Now your word. Say it aloud once a second, clearly, and a little louder than usual. |  |
| `exercises.just-a-sound.steps[2].word` | {word} |  |
| `exercises.just-a-sound.steps[3].ask` | Do you want one more round? |  |
| `exercises.just-a-sound.steps[3].hint` | If the word still feels true, one more round can help. |  |
| `exercises.just-a-sound.steps[3].options[0]` | One more round |  |
| `exercises.just-a-sound.steps[3].options[1]` | That is enough for now |  |

## Exercise: Change how the word looks (Working with the word, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.change-how-the-word-looks.title` | Change how the word looks |  |
| `exercises.change-how-the-word-looks.line` | Type the real word, see it large, and change how it looks until it loses force. |  |
| `exercises.change-how-the-word-looks.aim` | To look at the word that hurt you until it has less power. |  |
| `exercises.change-how-the-word-looks.time` | about 5 minutes |  |
| `exercises.change-how-the-word-looks.why[0]` | This exercise was your own idea. A word can lose some of its grip when its form changes. Nobody has tested this exact exercise, so your two numbers are the test. |  |
| `exercises.change-how-the-word-looks.good[0]` | With some words it works, with others it does nothing. Both are fine. | (Good to know) |
| `exercises.change-how-the-word-looks.good[1]` | If it turns into a game without any feeling, look at it again for ten seconds. | (Good to know) |
| `exercises.change-how-the-word-looks.good[2]` | If the word gets stronger, let it slide to the edge and stop. "When an old insult comes to mind" can help then. | (Good to know) |
| `exercises.change-how-the-word-looks.end` | If you tapped "Keep it like this", the app shows the word in this form next time. | (on the last screen) |
| `exercises.change-how-the-word-looks.steps[0].ask` | Here is your word, in large letters. Look at it for ten seconds, without doing anything. |  |
| `exercises.change-how-the-word-looks.steps[1].ask` | How does the word feel now? |  |
| `exercises.change-how-the-word-looks.steps[1].hint` | Try one change at a time. Stay with the one that takes away the most force. |  |

## Exercise: My inner critic as a dinner guest (Something light, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.critic-at-dinner.title` | My inner critic as a dinner guest |  |
| `exercises.critic-at-dinner.line` | Imagine your inner critic at a dinner, count how many different sentences it knows, and give it a name. |  |
| `exercises.critic-at-dinner.aim` | To see how few sentences your inner critic really has. |  |
| `exercises.critic-at-dinner.time` | about 5 minutes |  |
| `exercises.critic-at-dinner.why[0]` | An inner critic can feel like a judge. But when you listen closely, it often has only two or three sentences, and nothing new to say about you. Seeing it as a dull guest can bring a small smile, and that is a different place to stand. |  |
| `exercises.critic-at-dinner.good[0]` | Laugh about the guest and the evening, never about your hurt. | (Good to know) |
| `exercises.critic-at-dinner.good[1]` | Some things are not funny. Then leave this one for another time. | (Good to know) |
| `exercises.critic-at-dinner.good[2]` | Later, the name alone is enough. | (Good to know) |
| `exercises.critic-at-dinner.steps[0].ask` | Imagine your inner critic is invited to a dinner. |  |
| `exercises.critic-at-dinner.steps[0].fields[0].label` | How does the guest come in? |  |
| `exercises.critic-at-dinner.steps[0].fields[1].label` | What is the guest wearing? |  |
| `exercises.critic-at-dinner.steps[0].fields[2].label` | Who does the guest remind you of? |  |
| `exercises.critic-at-dinner.steps[0].fields[3].label` | Where does the guest sit? |  |
| `exercises.critic-at-dinner.steps[1].ask` | Let the guest talk. Write down everything the guest says. |  |
| `exercises.critic-at-dinner.steps[2].ask` | How many really different sentences are there? |  |
| `exercises.critic-at-dinner.steps[2].options[0]` | 1 |  |
| `exercises.critic-at-dinner.steps[2].options[1]` | 2 |  |
| `exercises.critic-at-dinner.steps[2].options[2]` | 3 |  |
| `exercises.critic-at-dinner.steps[2].options[3]` | 4 |  |
| `exercises.critic-at-dinner.steps[2].options[4]` | 5 |  |
| `exercises.critic-at-dinner.steps[2].options[5]` | More than 5 |  |
| `exercises.critic-at-dinner.steps[3].ask` | What do the other guests do when they hear it for the third time? |  |
| `exercises.critic-at-dinner.steps[4].ask` | What does the guest never talk about? |  |
| `exercises.critic-at-dinner.steps[5].ask` | How do you change the subject politely? |  |
| `exercises.critic-at-dinner.steps[6].ask` | Give the guest a name that only you know. Next time the critic speaks, you can say: "Ah, it's …" |  |
| `exercises.critic-at-dinner.steps[6].keep` | My inner critic's name | (label on My own words) |

## Exercise: A kind letter to myself (Writing, 5 to 15 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.kind-letter.title` | A kind letter to myself |  |
| `exercises.kind-letter.line` | Write to yourself on that day as you would write to a good friend. |  |
| `exercises.kind-letter.aim` | To answer a hurt with warmth instead of with more attack. |  |
| `exercises.kind-letter.time` | 5 to 15 minutes |  |
| `exercises.kind-letter.why[0]` | Shame looks down on you from inside and from outside at the same time. When people wrote to themselves as they would write to a friend, the distress about a time they had felt judged went down for the moment. Letters written over two weeks lowered shame for at least a month. |  |
| `exercises.kind-letter.good[0]` | Do not write it right after an insult. Directly after criticism, kind writing helped no more than neutral writing. Wait until the evening. | (Good to know) |
| `exercises.kind-letter.good[1]` | If the letter gives advice or tells you off, cross out every "should". | (Good to know) |
| `exercises.kind-letter.good[2]` | If you cannot find the warm tone, think of someone who has it, and borrow it. | (Good to know) |
| `exercises.kind-letter.forms[0].title` | Short |  |
| `exercises.kind-letter.forms[0].time` | 5 to 8 minutes |  |
| `exercises.kind-letter.forms[0].steps[0].ask` | What happened? What did you think, and what did you feel? Write it down without judging it. |  |
| `exercises.kind-letter.forms[0].steps[1].ask` | Other people would have felt something like this in your place. Write what they would have felt. |  |
| `exercises.kind-letter.forms[0].steps[2].ask[0]` | Now write to yourself on that day, as you would write to a good friend who had been through the same thing. | (the app shows a different one each time) |
| `exercises.kind-letter.forms[0].steps[2].ask[1]` | What would you say to a friend who came home with these words in their head? |  |
| `exercises.kind-letter.forms[0].steps[2].ask[2]` | Write the way someone who likes you would write. |  |
| `exercises.kind-letter.forms[0].steps[2].ask[3]` | Begin with: "Of course this hurt, because …" |  |
| `exercises.kind-letter.forms[0].steps[2].keep` | From my kind letter | (label on My own words) |
| `exercises.kind-letter.forms[1].title` | Long |  |
| `exercises.kind-letter.forms[1].time` | 10 to 15 minutes |  |
| `exercises.kind-letter.forms[1].steps[0].text[0]` | You write to yourself on that day, at the age you were then. |  |
| `exercises.kind-letter.forms[1].steps[1].ask` | Two or three sentences for each of these four thoughts. |  |
| `exercises.kind-letter.forms[1].steps[1].fields[0].label` | It makes sense that this hurt. |  |
| `exercises.kind-letter.forms[1].steps[1].fields[1].label` | It will pass. |  |
| `exercises.kind-letter.forms[1].steps[1].fields[2].label` | I want to help you. |  |
| `exercises.kind-letter.forms[1].steps[1].fields[3].label` | Being hurt is part of being human. |  |
| `exercises.kind-letter.forms[1].steps[2].ask` | Now write whatever else you want to say. |  |
| `exercises.kind-letter.forms[1].steps[2].keep` | From my kind letter | (label on My own words) |
| `exercises.kind-letter.forms[1].steps[3].text[0]` | Read your letter aloud, slowly, in a warm voice. This is part of the exercise. |  |
| `exercises.kind-letter.forms[2].title` | An answer from the younger me |  |
| `exercises.kind-letter.forms[2].time` | about 10 minutes |  |
| `exercises.kind-letter.forms[2].steps[0].text` | Your last letter. |  |
| `exercises.kind-letter.forms[2].steps[1].ask` | Let the younger you answer: what does the younger you feel, and what is needed? Then write back once more, as the adult you are today. |  |
| `exercises.kind-letter.forms[2].steps[1].hint` | You may also be angry on the younger one's side. |  |
| `exercises.kind-letter.forms[2].steps[1].voices[0]` | The younger me | The younger me: |
| `exercises.kind-letter.forms[2].steps[1].voices[1]` | Me today | Me today: |

## Exercise: Why their words do not decide who I am (Writing, 1 to 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.my-reasons.title` | Why their words do not decide who I am |  |
| `exercises.my-reasons.line` | Write three to five reasons that you really believe, and read them every morning. |  |
| `exercises.my-reasons.aim` | To have your own reasons ready, written in your own words. |  |
| `exercises.my-reasons.time` | 1 to 10 minutes |  |
| `exercises.my-reasons.why[0]` | If approval decides your worth, every remark becomes a judgement. Reasons that you wrote yourself, and believe, begin to come by themselves on the day you need them. It is slow, and reading them every morning for some weeks helps. |  |
| `exercises.my-reasons.good[0]` | A reason that works only by making the others worthless does not hold for long. | (Good to know) |
| `exercises.my-reasons.good[1]` | If you do not believe a reason at least 7 out of 10, make it smaller until it is true. | (Good to know) |
| `exercises.my-reasons.good[2]` | Add a reason when you find one. Cross out what no longer feels true. | (Good to know) |
| `exercises.my-reasons.forms[0].title` | Write my reasons |  |
| `exercises.my-reasons.forms[0].time` | about 10 minutes |  |
| `exercises.my-reasons.forms[0].steps[0].text[0]` | You will write three to five reasons, in your own words, under this title: Why their words do not decide who I am. |  |
| `exercises.my-reasons.forms[0].steps[1].ask` | Write three to five reasons. |  |
| `exercises.my-reasons.forms[0].steps[1].keep` | My reasons | (label on My own words) |
| `exercises.my-reasons.forms[0].steps[2].text[0]` | Check each reason: do you believe it, 7 or more out of 10? If not, go back and make it smaller until it is true. |  |
| `exercises.my-reasons.forms[0].steps[2].button` | Back to my reasons |  |
| `exercises.my-reasons.forms[0].steps[3].ask` | One more line. Begin with "I stand for …". |  |
| `exercises.my-reasons.forms[0].steps[3].keep` | My reasons | (label on My own words) |
| `exercises.my-reasons.forms[1].title` | Read my reasons |  |
| `exercises.my-reasons.forms[1].time` | 1 minute |  |
| `exercises.my-reasons.forms[1].steps[0].text[0]` | Read your reasons, aloud if you can. |  |
| `exercises.my-reasons.forms[1].steps[1].ask` | Do they still fit? |  |
| `exercises.my-reasons.forms[1].steps[1].options[0]` | Yes |  |
| `exercises.my-reasons.forms[1].steps[1].options[1]` | I want to add or cross out something |  |

## Exercise: How did it happen? (Writing, 7 to 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.how-did-it-happen.title` | How did it happen? |  |
| `exercises.how-did-it-happen.line` | Describe the event like a camera, then how it came about, then one next step. |  |
| `exercises.how-did-it-happen.aim` | To make the event smaller and more exact, so that it stops going round in your head. |  |
| `exercises.how-did-it-happen.time` | 7 to 10 minutes |  |
| `exercises.how-did-it-happen.why[0]` | Asking "why me?" or "what does this say about me?" has no end, and going round in it makes the hurt last longer. Asking "how did it happen?" keeps you close to the facts: this Tuesday, this staircase, and no longer "always". In one study, people who practised this went over things less than people who practised relaxation, most of all when it had become a habit. |  |
| `exercises.how-did-it-happen.good[0]` | If a "why me?" comes up, there is a place for it near the end. Go back to "how". | (Good to know) |
| `exercises.how-did-it-happen.good[1]` | If it turns into a trial in which you look for your own fault, do only the first part. | (Good to know) |
| `exercises.how-did-it-happen.good[2]` | It works best when you use it often. | (Good to know) |
| `exercises.how-did-it-happen.steps[0].ask` | Like a camera: what happened? |  |
| `exercises.how-did-it-happen.steps[0].fields[0].label` | Where and when? |  |
| `exercises.how-did-it-happen.steps[0].fields[1].label` | Who was there? |  |
| `exercises.how-did-it-happen.steps[0].fields[2].label` | Which words exactly? |  |
| `exercises.how-did-it-happen.steps[0].fields[3].label` | What could be seen and heard? |  |
| `exercises.how-did-it-happen.steps[0].fields[4].label` | What was different about this day? |  |
| `exercises.how-did-it-happen.steps[1].ask[0]` | How did it come about? | (the app shows a different one each time) |
| `exercises.how-did-it-happen.steps[1].ask[1]` | What came just before it? |  |
| `exercises.how-did-it-happen.steps[1].ask[2]` | At which point could it have gone differently? |  |
| `exercises.how-did-it-happen.steps[1].ask[3]` | What kind of day was it, for them and for you? |  |
| `exercises.how-did-it-happen.steps[1].hint` | The order of things, one after the other. |  |
| `exercises.how-did-it-happen.steps[2].ask` | What next? One concrete step, with a time. Or write "nothing". |  |
| `exercises.how-did-it-happen.steps[2].example` | Tomorrow morning: greet her as usual. | (grey text inside the empty field) |
| `exercises.how-did-it-happen.steps[3].ask` | Did a "why me?" or "what does this say about me?" come up? Put it here, and leave it here. |  |
| `exercises.how-did-it-happen.steps[4].ask` | Does this remind you of an older insult? Then you can put it on your list. |  |

## Exercise: When an old insult comes to mind (Body and breath, about 3 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.old-insult-comes-to-mind.title` | When an old insult comes to mind |  |
| `exercises.old-insult-comes-to-mind.line` | When an old insult comes to mind by itself, greet it, give it a place outside you, and go back to your evening. |  |
| `exercises.old-insult-comes-to-mind.aim` | To have a good evening with the old insult in the room, instead of fighting it. |  |
| `exercises.old-insult-comes-to-mind.time` | about 3 minutes |  |
| `exercises.old-insult-comes-to-mind.why[0]` | Pushing a thought away often makes it push back. Here you greet it, give it a little space, and notice what else is there. It may come back ten minutes later. Then greet it again; that is part of it. |  |
| `exercises.old-insult-comes-to-mind.good[0]` | The aim is a good evening with the insult in the room, not an evening without it. | (Good to know) |
| `exercises.old-insult-comes-to-mind.good[1]` | If you start asking why it has come again, "How did it happen?" or "Ten minutes tonight, not all day" are made for that. | (Good to know) |
| `exercises.old-insult-comes-to-mind.good[2]` | You can always choose to work on it another evening. | (Good to know) |
| `exercises.old-insult-comes-to-mind.steps[0].text[0]` | Notice it, and say silently: "An old one is here." |  |
| `exercises.old-insult-comes-to-mind.steps[1].text[0]` | Say this short greeting silently. Do not go into it. |  |
| `exercises.old-insult-comes-to-mind.steps[1].text[1][0]` | "Yes, that's there." | (the app shows a different one each time) |
| `exercises.old-insult-comes-to-mind.steps[1].text[1][1]` | "Ah, it's you." |  |
| `exercises.old-insult-comes-to-mind.steps[1].text[1][2]` | "I see you. You can sit there." |  |
| `exercises.old-insult-comes-to-mind.steps[2].ask` | Give it a place outside yourself, with a little space between you and it. |  |
| `exercises.old-insult-comes-to-mind.steps[2].options[0]` | On the chair |  |
| `exercises.old-insult-comes-to-mind.steps[2].options[1]` | On the shelf |  |
| `exercises.old-insult-comes-to-mind.steps[2].options[2]` | On the other side of the window |  |
| `exercises.old-insult-comes-to-mind.steps[2].options[3]` | Somewhere else |  |
| `exercises.old-insult-comes-to-mind.steps[3].ask` | What else is here? Find two or three other things. |  |
| `exercises.old-insult-comes-to-mind.steps[3].example` | tired feet | (grey text inside the empty field) |
| `exercises.old-insult-comes-to-mind.steps[4].ask` | What would you like to do with it now? |  |
| `exercises.old-insult-comes-to-mind.steps[4].options[0]` | Work on it now |  |
| `exercises.old-insult-comes-to-mind.steps[4].options[1]` | Put it on my list for another evening |  |
| `exercises.old-insult-comes-to-mind.steps[4].options[2]` | Leave it where it is, and go back to my evening |  |

## Exercise: A few quiet minutes before I go out (Body and breath, 5 to 12 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.quiet-minutes.title` | A few quiet minutes before I go out |  |
| `exercises.quiet-minutes.line` | Follow your breath for a few minutes before you go where someone may make a remark. |  |
| `exercises.quiet-minutes.aim` | To be a little quieter inside before you go out. |  |
| `exercises.quiet-minutes.time` | 5 to 12 minutes |  |
| `exercises.quiet-minutes.why[0]` | In one study, people who had paid attention to their breath for twelve minutes were hurt just as much when they were left out afterwards. But five minutes later, very few of them were still troubled. So a remark may hurt the same, and pass sooner. |  |
| `exercises.quiet-minutes.good[0]` | Do not use it to feel nothing. That would only disappoint you. | (Good to know) |
| `exercises.quiet-minutes.good[1]` | A wandering mind is not a mistake. Coming back is the exercise. | (Good to know) |
| `exercises.quiet-minutes.good[2]` | Do it on ordinary days too, so that it is familiar. | (Good to know) |
| `exercises.quiet-minutes.steps[0].ask` | How much time do you have? |  |
| `exercises.quiet-minutes.steps[0].options[0]` | 5 minutes |  |
| `exercises.quiet-minutes.steps[0].options[1]` | 8 minutes |  |
| `exercises.quiet-minutes.steps[0].options[2]` | 12 minutes |  |
| `exercises.quiet-minutes.steps[1].say[0]` | Sit down. Let your eyes close, or rest them on the floor. |  |
| `exercises.quiet-minutes.steps[1].say[1]` | Notice your breath. Where do you feel it most: in your nose, your chest, or your belly? |  |
| `exercises.quiet-minutes.steps[1].say[2]` | Stay there with your attention. |  |
| `exercises.quiet-minutes.steps[1].say[3]` | When your mind wanders, notice it, and come back. That is the exercise. |  |
| `exercises.quiet-minutes.steps[1].again` | When your mind wanders, notice it, and come back. That is the exercise. | again every 90 seconds |
| `exercises.quiet-minutes.steps[1].end` | The time is over. Open your eyes, and go. | (when the time is over) |

## Exercise: A long breath out (Body and breath, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.long-breath-out.title` | A long breath out |  |
| `exercises.long-breath-out.line` | Practise a long breath out at home, so that you have it in front of people. |  |
| `exercises.long-breath-out.aim` | To have one breath ready that gives you two seconds to choose. |  |
| `exercises.long-breath-out.time` | about 5 minutes |  |
| `exercises.long-breath-out.why[0]` | Breathing is something you can change on purpose, and it acts on how you feel. In one study, five minutes a day of breathing in twice and out long lifted people's mood more than meditation did, and more with each day of practice. In front of people, one long breath out gives you two seconds, and two seconds are enough for a choice. |  |
| `exercises.long-breath-out.good[0]` | If you get dizzy, breathe more slowly and less deeply. | (Good to know) |
| `exercises.long-breath-out.good[1]` | If you forget it in the moment, do it afterwards, on the stairs. | (Good to know) |
| `exercises.long-breath-out.good[2]` | At home: every day or every other day, for a month. | (Good to know) |
| `exercises.long-breath-out.steps[0].ask` | Breathe in slowly through your nose. At the top, breathe in a little more. Then breathe out slowly, all the way, through your mouth. |  |
| `exercises.long-breath-out.steps[1].title` | Now the way to do it in front of people, with your eyes open. |  |
| `exercises.long-breath-out.steps[1].say[0]` | Feel your feet on the floor. |  |
| `exercises.long-breath-out.steps[1].say[1]` | One quiet breath in, and one long breath out, with your mouth closed. Nobody sees it. |  |
| `exercises.long-breath-out.steps[1].say[2]` | Look at one thing in the room. |  |
| `exercises.long-breath-out.steps[1].say[3]` | Say your short line silently: "{during line}" |  |
| `exercises.long-breath-out.steps[1].say[3].empty` | If you have a short line for moments like this, say it silently. |  |
| `exercises.long-breath-out.steps[1].say[4]` | Now choose: say your sentence, stay silent, or leave. |  |

## Exercise: Where do I feel it in my body? (Body and breath, 10 to 15 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.in-my-body.title` | Where do I feel it in my body? |  |
| `exercises.in-my-body.line` | Feel for the place in your body, find a word that fits, and ask what it is about. |  |
| `exercises.in-my-body.aim` | To let your body find the words, instead of being given them. |  |
| `exercises.in-my-body.time` | 10 to 15 minutes |  |
| `exercises.in-my-body.why[0]` | Sometimes a problem sits in the body as a vague whole that has no words yet, and quick explanations from the head pass it by. When you stay with the vague feeling until the right word or picture comes, there can be a small release, like a breath. Here you find the word yourself. |  |
| `exercises.in-my-body.good[0]` | Perhaps nothing happens the first time. That is fine. It takes some practice. | (Good to know) |
| `exercises.in-my-body.good[1]` | If you start thinking instead of feeling, go back to feeling the whole of it. | (Good to know) |
| `exercises.in-my-body.good[2]` | If it feels wrong, do not push and do not run. Go back a little, and wait there. | (Good to know) |
| `exercises.in-my-body.steps[0].say[0]` | Bring your attention inside, to your chest and belly. |  |
| `exercises.in-my-body.steps[0].say[1]` | What is there? Greet each thing, and put it a little to one side. |  |
| `exercises.in-my-body.steps[1].ask` | Where do you feel it most? |  |
| `exercises.in-my-body.steps[1].options[0]` | Throat |  |
| `exercises.in-my-body.steps[1].options[1]` | Chest |  |
| `exercises.in-my-body.steps[1].options[2]` | Belly |  |
| `exercises.in-my-body.steps[1].options[3]` | Shoulders |  |
| `exercises.in-my-body.steps[1].options[4]` | Somewhere else |  |
| `exercises.in-my-body.steps[2].say[0]` | Choose one thing, and feel the whole of it, as a vague something. |  |
| `exercises.in-my-body.steps[2].say[1]` | Do not go into the details yet. |  |
| `exercises.in-my-body.steps[3].ask` | A word or a picture for how it feels. |  |
| `exercises.in-my-body.steps[3].example` | tight | (grey text inside the empty field) |
| `exercises.in-my-body.steps[4].say[0]` | Your word: {feeling word}. |  |
| `exercises.in-my-body.steps[4].say[0].empty` | Think of your word. |  |
| `exercises.in-my-body.steps[4].say[1]` | Go back and forth between the word and the feeling. Does it fit? If not, let another word come. |  |
| `exercises.in-my-body.steps[5].ask` | Now ask: "What is it in all this that feels '{feeling word}'?" Wait. Then write what comes. |  |
| `exercises.in-my-body.steps[5].empty` | Now ask: "What is it in all this that feels like this?" Wait. Then write what comes. | (when a bracket is empty) |
| `exercises.in-my-body.steps[5].hint` | If a quick answer comes and nothing moves in your body, let it go by, and ask again. |  |
| `exercises.in-my-body.steps[6].say[0]` | Whatever came, receive it as you would receive a guest. |  |
| `exercises.in-my-body.steps[6].say[1]` | Let it be there for a while. |  |

## Exercise: Talk to myself by name (Stepping back, about 2 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.talk-by-name.title` | Talk to myself by name |  |
| `exercises.talk-by-name.line` | Ask yourself by your first name what hurts, and answer as if about a friend. |  |
| `exercises.talk-by-name.aim` | To get a little distance from a feeling, quickly, without writing. |  |
| `exercises.talk-by-name.time` | about 2 minutes |  |
| `exercises.talk-by-name.why[0]` | When people thought about a painful moment using their own name instead of "I", the bad feeling was a little weaker, by about a tenth on average. It is a small help, and it comes quickly. It is not running away: you still think about the feeling, only from another place. |  |
| `exercises.talk-by-name.good[0]` | If you slip into "I", simply start again. | (Good to know) |
| `exercises.talk-by-name.good[1]` | Speak to yourself as you would to someone you like. | (Good to know) |
| `exercises.talk-by-name.good[2]` | It works silently too, also among people. | (Good to know) |
| `exercises.talk-by-name.steps[0].say[0][0]` | Let the moment come for a few seconds. Then ask yourself silently: "Why do you feel this way, {name}?" | (the app shows a different one each time) |
| `exercises.talk-by-name.steps[0].say[0][1]` | Let the moment come for a few seconds. Then ask yourself silently: "What happened, {name}?" |  |
| `exercises.talk-by-name.steps[0].say[0][2]` | Let the moment come for a few seconds. Then ask yourself silently: "What is hard for you right now, {name}?" |  |
| `exercises.talk-by-name.steps[0].say[0].empty[0]` | Let the moment come for a few seconds. Then ask yourself silently, with your first name: "Why do you feel this way?" | (the app shows a different one each time) |
| `exercises.talk-by-name.steps[0].say[0].empty[1]` | Let the moment come for a few seconds. Then ask yourself silently, with your first name: "What happened?" |  |
| `exercises.talk-by-name.steps[0].say[0].empty[2]` | Let the moment come for a few seconds. Then ask yourself silently, with your first name: "What is hard for you right now?" |  |
| `exercises.talk-by-name.steps[0].say[1]` | Answer silently, with your name or "you", not with "I": "{name} feels … because …" |  |
| `exercises.talk-by-name.steps[0].say[1].empty` | Answer silently, with your name or "you", not with "I". |  |
| `exercises.talk-by-name.steps[1].say[0]` | Now ask: "What would help {name} now?" |  |
| `exercises.talk-by-name.steps[1].say[0].empty` | Now ask, with your first name: "What would help now?" |  |
| `exercises.talk-by-name.steps[1].say[1]` | Answer silently, in the same way. |  |

## Exercise: A calm minute after an insult (Stepping back, 1 minute)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.one-minute-after.title` | A calm minute after an insult |  |
| `exercises.one-minute-after.line` | One deep breath, a look at the scene from far away, then back to what you were doing. |  |
| `exercises.one-minute-after.aim` | To get through the first minute without turning it against yourself. |  |
| `exercises.one-minute-after.time` | 1 minute |  |
| `exercises.one-minute-after.why[0]` | Right after an insult, the head starts to explain it, usually against you. Students who had just been told off and looked at the scene from far away for 45 seconds were less angry than the others. That study measured anger, not doubt, and nobody has tested this whole minute. But it is the one thing that was tested at exactly that moment. |  |
| `exercises.one-minute-after.good[0]` | Nothing to type. The words can wait for the evening. | (Good to know) |
| `exercises.one-minute-after.good[1]` | If you slip back into the scene and see it through your own eyes, take a few more steps back. | (Good to know) |
| `exercises.one-minute-after.good[2]` | If you only think of this exercise an hour later, do it then. | (Good to know) |
| `exercises.one-minute-after.end` | In the evening the app asks how long it stayed. | (on the last screen) |
| `exercises.one-minute-after.steps[0].say[0]` | Sit or stand upright. One deep breath: in through your nose, a little more on top, and a long breath out. |  |
| `exercises.one-minute-after.steps[0].say[1][0]` | Now step back in your mind, further and further, until you see the place from far away, with small figures in it. | (the app shows a different one each time) |
| `exercises.one-minute-after.steps[0].say[1][1]` | Now step back in your mind, as if you were looking down from a high window. |  |
| `exercises.one-minute-after.steps[0].say[1][2]` | Now step back in your mind, as if you were standing on a hill above the town. |  |
| `exercises.one-minute-after.steps[0].say[2]` | One of the figures is {name}. Watch what happens to {name}, like a film. What is going on in that person? |  |
| `exercises.one-minute-after.steps[0].say[2].empty` | One of the figures is you. Watch what happens to that person, like a film. |  |
| `exercises.one-minute-after.steps[0].say[3]` | What were you doing? Go back to it. |  |

## Exercise: See it from far away (Stepping back, about 4 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.from-far-away.title` | See it from far away |  |
| `exercises.from-far-away.line` | Watch the scene from across the street, and let someone passing by say one sentence about it. |  |
| `exercises.from-far-away.aim` | To see a hurtful scene from outside, so that it loses some of its heat. |  |
| `exercises.from-far-away.time` | about 4 minutes |  |
| `exercises.from-far-away.why[0]` | Going over a scene again through your own eyes brings the feeling back and solves nothing. Looking at it from a distance, and using your name, lets you think about it from another place. You see two people where before there was only a word. |  |
| `exercises.from-far-away.good[0]` | If you look at yourself with contempt from over there, send someone kind across the street. | (Good to know) |
| `exercises.from-far-away.good[1]` | If you slip back into the scene, step back again. | (Good to know) |
| `exercises.from-far-away.good[2]` | It is also a gentle way to look at an old scene without going back into it. | (Good to know) |
| `exercises.from-far-away.steps[0].say[0]` | Let the scene come, a new one or an old one. |  |
| `exercises.from-far-away.steps[0].say[1]` | Now go back, step by step, until you stand on the other side of the street. You see everybody, also yourself. |  |
| `exercises.from-far-away.steps[0].say[2]` | Watch it like a short film, without sound. |  |
| `exercises.from-far-away.steps[0].say[3]` | Now once more, with sound. |  |
| `exercises.from-far-away.steps[1].say[0]` | Look at the one over there who is you. Why does {name} feel like this? |  |
| `exercises.from-far-away.steps[1].say[0].empty` | Look at the one over there who is you. Why does that person feel like this? |  |
| `exercises.from-far-away.steps[1].say[1]` | And what about the other one? |  |
| `exercises.from-far-away.steps[2].ask[0]` | Someone passing by has seen it and says one sentence. Which one? | (the app shows a different one each time) |
| `exercises.from-far-away.steps[2].ask[1]` | A bus driver waiting at the lights has seen it and says one sentence. Which one? |  |
| `exercises.from-far-away.steps[2].ask[2]` | An old man on a bench, who has seen a lot, says one sentence. Which one? |  |
| `exercises.from-far-away.steps[2].ask[3]` | A child on the way to school has seen it and says one sentence. Which one? |  |
| `exercises.from-far-away.steps[3].ask` | How much of your whole week is this scene? |  |
| `exercises.from-far-away.steps[3].options[0]` | A small part |  |
| `exercises.from-far-away.steps[3].options[1]` | Quite a big part |  |
| `exercises.from-far-away.steps[3].options[2]` | Most of my week |  |

## Exercise: A word appears, and I keep going (Practising, about 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.word-appears.title` | A word appears, and I keep going |  |
| `exercises.word-appears.line` | A word you typed shows for one minute while you go on with something small, from lighter words to stronger ones. |  |
| `exercises.word-appears.aim` | To practise staying with what you are doing while a word is there. |  |
| `exercises.word-appears.time` | about 5 minutes |  |
| `exercises.word-appears.why[0]` | The first jolt from an insulting word may stay, even after many times. What can fade is everything that comes after it. Here you practise exactly that: the word is there, and you keep going. |  |
| `exercises.word-appears.good[0]` | Only words you typed yourself appear. The heavy old ones do not belong here; they have their own exercises. | (Good to know) |
| `exercises.word-appears.good[1]` | If a level was too much, go down one. That is part of it. | (Good to know) |
| `exercises.word-appears.good[2]` | If you only wait for the word, choose something to do that needs a little more of you. | (Good to know) |
| `exercises.word-appears.steps[0].ask` | Type a few words that could hurt you in daily life, and say how much. |  |
| `exercises.word-appears.steps[0].hint` | Not the heavy old ones. They have their own exercises. |  |
| `exercises.word-appears.steps[1].ask` | What will you do during the minute? |  |
| `exercises.word-appears.steps[1].options[0]` | Breathe slowly |  |
| `exercises.word-appears.steps[1].options[1]` | Sort a drawer or a shelf |  |
| `exercises.word-appears.steps[1].options[2]` | Go on reading |  |
| `exercises.word-appears.steps[1].options[3]` | Something else |  |
| `exercises.word-appears.steps[2].ask` | Today: {rung} |  |
| `exercises.word-appears.steps[2].during` | Stay with what you are doing. If you notice the word, say silently "a word", and go back to what you are doing. |  |

## Exercise: Get ready for a difficult moment (Practising, 2 to 10 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.difficult-moment.title` | Get ready for a difficult moment |  |
| `exercises.difficult-moment.line` | Write three short lines: for the minute before, for the moment itself, and for afterwards. Then go through it in your mind until it works. |  |
| `exercises.difficult-moment.aim` | To have your own words ready for a situation that is coming. |  |
| `exercises.difficult-moment.time` | 2 to 10 minutes |  |
| `exercises.difficult-moment.why[0]` | People who are prepared find things easier to bear. A remark may still hurt, but you will be less surprised. The line for the moment itself is so short that it fits into one breath. |  |
| `exercises.difficult-moment.good[0]` | Keep the lines short. | (Good to know) |
| `exercises.difficult-moment.good[1]` | Do it especially on the days when you hope that nothing will happen. | (Good to know) |
| `exercises.difficult-moment.good[2]` | If you are very afraid beforehand, take the short form of "A truer sentence about me" first. | (Good to know) |
| `exercises.difficult-moment.forms[0].title` | Get ready |  |
| `exercises.difficult-moment.forms[0].time` | about 10 minutes |  |
| `exercises.difficult-moment.forms[0].steps[0].ask` | Which situation is coming? |  |
| `exercises.difficult-moment.forms[0].steps[0].fields[0].label` | Who? |  |
| `exercises.difficult-moment.forms[0].steps[0].fields[1].label` | Where? |  |
| `exercises.difficult-moment.forms[0].steps[0].fields[2].label` | When? |  |
| `exercises.difficult-moment.forms[0].steps[1].ask` | Your line for the minute before. |  |
| `exercises.difficult-moment.forms[0].steps[1].fields[0].label` | What do I need to do there, or what do I want to say or get? |  |
| `exercises.difficult-moment.forms[0].steps[1].fields[1].label` | One sentence to yourself |  |
| `exercises.difficult-moment.forms[0].steps[1].fields[1].prefill` | It may be unpleasant, and I can do it. | (already in the field) |
| `exercises.difficult-moment.forms[0].steps[2].ask` | Your line for the moment itself, so short that it fits into one breath. |  |
| `exercises.difficult-moment.forms[0].steps[2].hint` | For example: "Saying it doesn't make it so." |  |
| `exercises.difficult-moment.forms[0].steps[3].ask` | Your line for afterwards. |  |
| `exercises.difficult-moment.forms[0].steps[3].keep` | My three lines | (label on My own words) |
| `exercises.difficult-moment.forms[0].steps[3].fields[0].label` | One sentence to yourself |  |
| `exercises.difficult-moment.forms[0].steps[3].fields[0].prefill` | I was there. | (already in the field) |
| `exercises.difficult-moment.forms[0].steps[3].fields[1].label` | What will you try next time? Write a whole sentence. |  |
| `exercises.difficult-moment.forms[0].steps[4].say[0]` | Close your eyes and go through it. |  |
| `exercises.difficult-moment.forms[0].steps[4].say[1]` | You arrive. Someone makes the remark. You breathe out. Your line. You go on. |  |
| `exercises.difficult-moment.forms[0].steps[4].say[2]` | In your mind, it always works. |  |
| `exercises.difficult-moment.forms[0].steps[5].text[0]` | On the day, read your three lines one minute before. If you kept them, you find them in My own words. |  |
| `exercises.difficult-moment.forms[1].title` | Afterwards |  |
| `exercises.difficult-moment.forms[1].time` | about 2 minutes |  |
| `exercises.difficult-moment.forms[1].steps[0].ask` | Which line did you use? |  |
| `exercises.difficult-moment.forms[1].steps[0].options[0]` | The one for the minute before |  |
| `exercises.difficult-moment.forms[1].steps[0].options[1]` | The one for the moment itself |  |
| `exercises.difficult-moment.forms[1].steps[0].options[2]` | The one for afterwards |  |
| `exercises.difficult-moment.forms[1].steps[0].options[3]` | None of them |  |
| `exercises.difficult-moment.forms[1].steps[0].options[4]` | I did not go |  |
| `exercises.difficult-moment.forms[1].steps[1].ask` | What did not fit? Change it here. |  |
| `exercises.difficult-moment.forms[1].steps[1].keep` | My three lines | (label on My own words) |
| `exercises.difficult-moment.forms[1].steps[1].prefill` | {three lines} | (already in the field) |

## Exercise: One calm sentence (Ways to answer, 2 to 5 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.one-calm-sentence.title` | One calm sentence |  |
| `exercises.one-calm-sentence.line` | Write three short answers, say them aloud, and keep the one that sounds like you. |  |
| `exercises.one-calm-sentence.aim` | To have one calm sentence ready, so that you do not have to find it in the moment. |  |
| `exercises.one-calm-sentence.time` | 2 to 5 minutes |  |
| `exercises.one-calm-sentence.why[0]` | Words that come as a surprise are harder, because you have to find your position in the same second. A short sentence that you practised at home comes more quickly. And if the other person goes on, the same sentence once more is enough: long explanations usually make an attack last longer. |  |
| `exercises.one-calm-sentence.good[0]` | On the day itself it may not come, or it comes later, on the stairs. That counts as practice. | (Good to know) |
| `exercises.one-calm-sentence.good[1]` | Keep it short: eight words or fewer. | (Good to know) |
| `exercises.one-calm-sentence.good[2]` | You do not have to explain or defend yourself. | (Good to know) |
| `exercises.one-calm-sentence.forms[0].title` | Find my sentence |  |
| `exercises.one-calm-sentence.forms[0].time` | about 5 minutes |  |
| `exercises.one-calm-sentence.forms[0].steps[0].ask` | Choose a situation that happens in your life. |  |
| `exercises.one-calm-sentence.forms[0].steps[0].example` | On the stairs, with a neighbour | (grey text inside the empty field) |
| `exercises.one-calm-sentence.forms[0].steps[1].ask` | Write three answers of eight words or fewer. |  |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[0].label` | One that closes the subject |  |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[0].example` | I see that differently. | (grey text inside the empty field) |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[1].label` | One that asks |  |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[1].example` | What do you mean by that? | (grey text inside the empty field) |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[2].label` | One that sets a limit |  |
| `exercises.one-calm-sentence.forms[0].steps[1].fields[2].example` | Not in that tone. | (grey text inside the empty field) |
| `exercises.one-calm-sentence.forms[0].steps[2].say[0]` | Say each answer aloud three times. |  |
| `exercises.one-calm-sentence.forms[0].steps[2].say[1]` | Sit or stand upright. Speak slowly, and not louder than usual. |  |
| `exercises.one-calm-sentence.forms[0].steps[3].ask` | Which one sounds like you? |  |
| `exercises.one-calm-sentence.forms[0].steps[3].keep` | My calm sentence | (label on My own words) |
| `exercises.one-calm-sentence.forms[0].steps[4].before` | Three times: you see your situation, the app counts 3, 2, 1, and you say your sentence. | (before you press Start) |
| `exercises.one-calm-sentence.forms[0].steps[4].say[0]` | {situation} |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[0].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[1]` | 3 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[2]` | 2 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[3]` | 1 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[4]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[5]` | {situation} |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[5].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[6]` | 3 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[7]` | 2 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[8]` | 1 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[9]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[10]` | {situation} |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[10].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[11]` | 3 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[12]` | 2 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[13]` | 1 |  |
| `exercises.one-calm-sentence.forms[0].steps[4].say[14]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[0].steps[5].text[0]` | And if they go on: say the same sentence once more, unchanged. Then go, or turn to something else. |  |
| `exercises.one-calm-sentence.forms[1].title` | Practise my sentence |  |
| `exercises.one-calm-sentence.forms[1].time` | about 2 minutes |  |
| `exercises.one-calm-sentence.forms[1].steps[0].text[0]` | Your sentence: {my calm sentence} |  |
| `exercises.one-calm-sentence.forms[1].steps[0].text[1]` | Your situation: {situation} |  |
| `exercises.one-calm-sentence.forms[1].steps[0].empty[0]` | Your sentence: {my calm sentence} | (when a bracket is empty) |
| `exercises.one-calm-sentence.forms[1].steps[0].empty[1]` |  | (when a bracket is empty) |
| `exercises.one-calm-sentence.forms[1].steps[1].before` | Three times: you see your situation, the app counts 3, 2, 1, and you say your sentence. | (before you press Start) |
| `exercises.one-calm-sentence.forms[1].steps[1].say[0]` | {situation} |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[0].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[1]` | 3 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[2]` | 2 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[3]` | 1 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[4]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[5]` | {situation} |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[5].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[6]` | 3 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[7]` | 2 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[8]` | 1 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[9]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[10]` | {situation} |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[10].empty` | Picture the situation. |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[11]` | 3 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[12]` | 2 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[13]` | 1 |  |
| `exercises.one-calm-sentence.forms[1].steps[1].say[14]` | Now your sentence. |  |
| `exercises.one-calm-sentence.forms[1].steps[2].ask` | Does it still sound like you? |  |
| `exercises.one-calm-sentence.forms[1].steps[2].options[0]` | Yes |  |
| `exercises.one-calm-sentence.forms[1].steps[2].options[1]` | I want to change it |  |

## Exercise: Choose to stay silent (Ways to answer, about 4 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.choose-silence.title` | Choose to stay silent |  |
| `exercises.choose-silence.line` | Practise saying nothing on purpose, with one small sign or none. |  |
| `exercises.choose-silence.aim` | To make silence a choice, not a freeze. |  |
| `exercises.choose-silence.time` | about 4 minutes |  |
| `exercises.choose-silence.why[0]` | Silence that you choose feels different in the body from silence that happens because you freeze. When you choose it, you stay present. A small sign, like not laughing, can show that you do not accept the remark. No sign at all can show that it did not reach you. Both are possible, and the choice is yours. |  |
| `exercises.choose-silence.good[0]` | If you stay silent and then argue in your head for hours, it was not finished. "What I felt before I felt small" in the evening can help, or "One calm sentence" for next time. | (Good to know) |
| `exercises.choose-silence.good[1]` | Practise it in turn with "One calm sentence". | (Good to know) |
| `exercises.choose-silence.steps[0].say[0]` | Picture the situation. |  |
| `exercises.choose-silence.steps[0].say[1]` | Say silently: "I heard it. I am not going to answer this." |  |
| `exercises.choose-silence.steps[1].title` | In front of a mirror, if you have one. |  |
| `exercises.choose-silence.steps[1].say[0]` | One breath. |  |
| `exercises.choose-silence.steps[1].say[1]` | Look into the mirror for two seconds, as if at the person. |  |
| `exercises.choose-silence.steps[1].say[2]` | Turn back to what you were doing. |  |
| `exercises.choose-silence.steps[2].ask` | Try it once with a small sign, and once with no sign at all. Which one is yours? |  |
| `exercises.choose-silence.steps[2].options[0]` | A small sign: a raised eyebrow |  |
| `exercises.choose-silence.steps[2].options[1]` | A small sign: a pause that is a little too long |  |
| `exercises.choose-silence.steps[2].options[2]` | A small sign: no laugh |  |
| `exercises.choose-silence.steps[2].options[3]` | No sign at all |  |
| `exercises.choose-silence.steps[3].text[0]` | After a real situation, ask yourself: "Did I choose this, or did I freeze?" Both can happen. Freezing is not a failure; it is something bodies do. |  |

## Exercise: Ask what exactly they mean (Ways to answer, about 8 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.ask-what-they-mean.title` | Ask what exactly they mean |  |
| `exercises.ask-what-they-mean.line` | With criticism that might be useful, first ask one exact question, and only then say your view. |  |
| `exercises.ask-what-they-mean.aim` | To turn a cloud of criticism into one or two things you can handle. |  |
| `exercises.ask-what-they-mean.time` | about 8 minutes |  |
| `exercises.ask-what-they-mean.why[0]` | An exact question makes vague criticism concrete. If something in it is right, you can name that one thing. If it is wrong, you can say so in one sentence. This exercise is only for criticism that might be useful. Words that are only meant to hurt belong in "One calm sentence" or "Choose to stay silent". |  |
| `exercises.ask-what-they-mean.good[0]` | Agree only with what you would also say about yourself. | (Good to know) |
| `exercises.ask-what-they-mean.good[1]` | Do not use the question as a trap. People hear that. | (Good to know) |
| `exercises.ask-what-they-mean.good[2]` | The other person often calms down when you ask. | (Good to know) |
| `exercises.ask-what-they-mean.aboutHint` | A criticism you received, or one you are afraid of | (on "What is this about?") |
| `exercises.ask-what-they-mean.steps[0].ask` | Write down the criticism, as exactly as you can. |  |
| `exercises.ask-what-they-mean.steps[1].ask` | Write one exact question you could ask. |  |
| `exercises.ask-what-they-mean.steps[1].hint` | Or: "When was that?" |  |
| `exercises.ask-what-they-mean.steps[1].example` | What exactly did you see? | (grey text inside the empty field) |
| `exercises.ask-what-they-mean.steps[2].ask` | What might the person answer? |  |
| `exercises.ask-what-they-mean.steps[3].ask` | If something in it is right: name this one thing, and what you will do about it. |  |
| `exercises.ask-what-they-mean.steps[4].ask` | If something in it is wrong: say your view in one sentence, without making the other person small. |  |
| `exercises.ask-what-they-mean.steps[5].text[0]` | Read it aloud like a conversation, their lines and yours. |  |

## Exercise: Do one small thing I usually avoid (In real life, about 5 minutes, plus the step)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.one-small-thing.title` | Do one small thing I usually avoid |  |
| `exercises.one-small-thing.line` | Do one small thing that you avoid because somebody might make a remark, and look in the evening at what happened. |  |
| `exercises.one-small-thing.aim` | To take back a little of what you have been avoiding. |  |
| `exercises.one-small-thing.time` | about 5 minutes, plus the step |  |
| `exercises.one-small-thing.why[0]` | Fear of a remark keeps people from doing things, and they often regret it later. When you go, you find out what really happens. Often nothing happens. Sometimes something does, and you find out that you can carry it. |  |
| `exercises.one-small-thing.good[0]` | If the step is too big, cut it in half. | (Good to know) |
| `exercises.one-small-thing.good[1]` | It counts because you went, not because no remark came. | (Good to know) |
| `exercises.one-small-thing.good[2]` | One step a week is enough. | (Good to know) |
| `exercises.one-small-thing.steps[0].ask[0]` | What do you avoid doing, because somebody might say something? | (the app shows a different one each time) |
| `exercises.one-small-thing.steps[0].ask[1]` | Where do you avoid going, because of what someone might say? |  |
| `exercises.one-small-thing.steps[0].ask[2]` | Which opinion did you keep to yourself this week? |  |
| `exercises.one-small-thing.steps[0].ask[3]` | Who did you not greet, and why? |  |
| `exercises.one-small-thing.steps[1].ask` | Make it so small that you would probably really do it. |  |
| `exercises.one-small-thing.steps[1].hint` | For example: greet first, ask one question in the group, walk past there, or say "I see it differently" once. |  |
| `exercises.one-small-thing.steps[2].fields[0].label` | When and where? |  |
| `exercises.one-small-thing.steps[2].fields[1].label` | What do you expect will happen? |  |
| `exercises.one-small-thing.steps[2].fields[2].label` | Your sentence, if a remark comes |  |
| `exercises.one-small-thing.steps[2].fields[2].hint` | Your calm sentence is already in the field, if you have one. |  |
| `exercises.one-small-thing.steps[2].fields[2].prefill` | {my calm sentence} | (already in the field) |
| `exercises.one-small-thing.steps[3].ask` | Now go and do it. Then come back here. |  |
| `exercises.one-small-thing.steps[3].hint` | You can carry on from the Today page. |  |
| `exercises.one-small-thing.steps[4].ask` | What really happened? |  |
| `exercises.one-small-thing.steps[5].ask` | If a remark came: how long did it stay with you? |  |
| `exercises.one-small-thing.steps[5].options[0]` | No remark came |  |
| `exercises.one-small-thing.steps[5].options[1]` | A few minutes |  |
| `exercises.one-small-thing.steps[5].options[2]` | Up to an hour |  |
| `exercises.one-small-thing.steps[5].options[3]` | A few hours |  |
| `exercises.one-small-thing.steps[5].options[4]` | It is still here |  |

## Exercise: Tell one person (In real life, about 5 minutes, plus the talk)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.tell-one-person.title` | Tell one person |  |
| `exercises.tell-one-person.line` | Tell someone you trust, in three sentences, what happened, and then talk about something else. |  |
| `exercises.tell-one-person.aim` | So that you are not alone with it. |  |
| `exercises.tell-one-person.time` | about 5 minutes, plus the talk |  |
| `exercises.tell-one-person.why[0]` | Being left alone with what happened can do more harm than the attack itself. Your own view of it becomes easier to believe when one other person has heard it. Three sentences are enough; a whole evening about it can make it last longer. |  |
| `exercises.tell-one-person.good[0]` | If they play it down or give advice at once, that is their way of helping, not a second judgement. Next time, say your third sentence first. | (Good to know) |
| `exercises.tell-one-person.good[1]` | If there is nobody at the moment, spend an hour with someone who is glad to see you, without telling them. In one study, even a dog helped. | (Good to know) |
| `exercises.tell-one-person.good[2]` | Do this after an insult that stays longer than a day, and after hints, because hints leave you most alone. | (Good to know) |
| `exercises.tell-one-person.steps[0].ask` | Who will you tell? |  |
| `exercises.tell-one-person.steps[0].hint` | Someone from your inner circle, if you have made one. Better not the person who always has advice at once. |  |
| `exercises.tell-one-person.steps[1].ask` | Prepare three sentences. |  |
| `exercises.tell-one-person.steps[1].fields[0].label` | What happened |  |
| `exercises.tell-one-person.steps[1].fields[1].label` | What it did to me |  |
| `exercises.tell-one-person.steps[1].fields[2].label` | What I would like from you |  |
| `exercises.tell-one-person.steps[1].fields[2].example` | You do not have to do anything. I only want someone to know. | (grey text inside the empty field) |
| `exercises.tell-one-person.steps[2].ask` | When and how? |  |
| `exercises.tell-one-person.steps[2].options[0]` | When we meet |  |
| `exercises.tell-one-person.steps[2].options[1]` | By phone |  |
| `exercises.tell-one-person.steps[2].options[2]` | In a message |  |
| `exercises.tell-one-person.steps[3].ask` | Tell it once. Then change the subject together. Come back here afterwards. |  |
| `exercises.tell-one-person.steps[3].hint` | You can carry on from the Today page. |  |
| `exercises.tell-one-person.steps[4].ask` | What did this person say that you could not say to yourself? Write it down word for word. |  |
| `exercises.tell-one-person.steps[4].keep` | What someone said to me | (label on My own words) |

## Exercise: The same old insult, one month later (Looking back, about 6 minutes)

| Where in the code | On screen | With real values |
|---|---|---|
| `exercises.one-month-later.title` | The same old insult, one month later |  |
| `exercises.one-month-later.line` | A month after working on an old insult, tell it again in a few lines, and compare it with what you wrote then. |  |
| `exercises.one-month-later.aim` | To see change in your own words, not only in numbers. |  |
| `exercises.one-month-later.time` | about 6 minutes |  |
| `exercises.one-month-later.why[0]` | Change often shows in how you tell a story: it gets smaller and more exact. In the long analyses that psychoanalysts describe, change comes in cycles, with steps back. So whatever you find today is information, not a test. |  |
| `exercises.one-month-later.good[0]` | It is not a test you can fail. A high number is a hard day, and nothing else. | (Good to know) |
| `exercises.one-month-later.good[1]` | If it is nearly the same as a month ago, another way may help. | (Good to know) |
| `exercises.one-month-later.good[2]` | If the scene opens more than you wanted, tap "Stop for now". The app first helps you come back to today. | (Good to know) |
| `exercises.one-month-later.steps[0].ask` | Tell it again, in up to five lines, as it feels today. |  |
| `exercises.one-month-later.steps[0].hint` | The word itself only if you want. |  |
| `exercises.one-month-later.steps[1].text` | What you wrote then. |  |
| `exercises.one-month-later.steps[1].reveal` | Show what I wrote then |  |
| `exercises.one-month-later.steps[2].ask` | How true does each one feel today? |  |
| `exercises.one-month-later.steps[2].low` | 0 = not true at all |  |
| `exercises.one-month-later.steps[2].high` | 10 = completely true |  |
| `exercises.one-month-later.steps[2].rows[0]` | The sentence it left behind: {sentence} |  |
| `exercises.one-month-later.steps[2].rows[1]` | Your truer sentence: {truer sentence} |  |
| `exercises.one-month-later.steps[3].ask` | What is different today, and what is the same? One or two lines. |  |
| `exercises.one-month-later.steps[3].hint` | Both answers are fine. |  |

## The exercise box: groups

| Where in the code | On screen | With real values |
|---|---|---|
| `BOX[0].title` | Someone just insulted me |  |
| `BOX[1].title` | I want to practise for when it happens in front of people |  |
| `BOX[2].title` | The words keep repeating in my head |  |
| `BOX[3].title` | An old insult came to mind by itself |  |
| `BOX[4].title` | It was only hinted at |  |
| `BOX[5].title` | Someone criticised me, and I am not sure if it is useful |  |
| `BOX[6].title` | I keep thinking about what they think of me |  |
| `BOX[7].title` | Something difficult is coming |  |
| `BOX[8].title` | I want to work on an old insult |  |
| `BOX[9].title` | I have more time (20 to 30 minutes) |  |

## The four ways through one old insult

| Where in the code | On screen | With real values |
|---|---|---|
| `WAYS[0].name` | Find the sentence and make it truer |  |
| `WAYS[0].text` | For most insults. Suggested first. |  |
| `WAYS[1].name` | Listen to who is speaking |  |
| `WAYS[1].text` | When you want to understand whose voice it is, and what in you agrees with it. |  |
| `WAYS[2].name` | Take my own side |  |
| `WAYS[2].text` | When you were alone with it at that time. |  |
| `WAYS[3].name` | Work with the word itself |  |
| `WAYS[3].text` | For tired evenings, and for words with no big story behind them. |  |

## Today's questions (after the first one)

| Where in the code | On screen | With real values |
|---|---|---|
| `HOW_LONG.ask` | If something someone said or hinted hurt you today, how long did it stay with you? |  |
| `HOW_LONG.options[0]` | Nothing like that today |  |
| `HOW_LONG.options[1]` | A few minutes |  |
| `HOW_LONG.options[2]` | Up to an hour |  |
| `HOW_LONG.options[3]` | A few hours |  |
| `HOW_LONG.options[4]` | It is still here |  |
| `SIGNS_QUESTION.ask` | Did you notice any of these today? |  |
| `SIGNS_QUESTION.below` | Tap the ones you noticed. |  |
| `GOOD_THING.ask` | One thing I did today that I think was good, even if nobody saw it. |  |

## Signs of change, short form (tapped in the evening)

| Where in the code | On screen | With real values |
|---|---|---|
| `SIGNS_SHORT[0]` | Words hurt me, and within an hour I was back to what I was doing. |  |
| `SIGNS_SHORT[1]` | I answered with one calm sentence, or I chose to stay silent. |  |
| `SIGNS_SHORT[2]` | I could tell useful criticism from words meant only to hurt. |  |
| `SIGNS_SHORT[3]` | An old insult came to mind, and it did not spoil my evening. |  |
| `SIGNS_SHORT[4]` | I met people or said my opinion, even though someone might make a remark. |  |

## Why words hurt: the reading pages

| Where in the code | On screen | With real values |
|---|---|---|
| `READING_INTRO` | Short pages to read when you like. One screen each. |  |
| `READING[0].title` | What an insult does |  |
| `R01.title` | Three things an insult does |  |
| `R01.text` | An insult does three things, at three speeds. First the jolt: a burst of attention within a quarter of a second, before you can think. Then the hurt: it lasts minutes or hours, and it can get smaller. Then, sometimes, the doubt: it begins when you take the other person's picture of you as true, and it can stay for years. This app works on the hurt, and most of all on the doubt. It does not promise to switch off the jolt. That is why a sting is not a failure. |  |
| `R02.title` | Why the first second always hurts |  |
| `R02.text` | In one study, people read insults on a screen while their brain activity was measured. The first reaction came within a quarter of a second. It was just as strong when the insult was about somebody else, and still as strong after 120 insults. This jolt reacts to the word, which has gathered its force over a lifetime of hearing it used. It has not checked whether the word fits you. The later, more thoughtful reaction did fade during the session. |  |
| `R03.title` | Why a sentence can feel true when I know better |  |
| `R03.text` | In one study, people rated an old sentence about themselves in two ways: how much they believed it with their head, and how true it felt. With the head they gave it about 52 to 65 out of 100. As a feeling, it was 83 to 90. Your head and your feeling can be far apart. That is why this app asks how true something feels, not what you know. If you answer with your head, you will hardly see a change. |  |
| `R04.title` | The sentence an insult leaves behind |  |
| `R04.text` | A humiliating moment can leave two things: a picture, and a sentence about yourself, such as "I am …" or "People will …". Later, when something looks a little like that moment, both come back and feel like the present. The scene is over, but the sentence goes on working. Finding it, and comparing it with what you know today, is the main work of this app. |  |
| `R05.title` | Why old insults still hurt |  |
| `R05.text` | When people remembered an old social hurt, they felt it again more strongly than when they remembered an old bodily pain. That is how memory works for this kind of pain. It is not a weakness of yours. It is also why old insults are worth working on, one at a time. |  |
| `R06.title` | Offended or ashamed: two different things |  |
| `R06.text` | When someone tries to make you small, two things can happen. You can notice: this person is trying to put me down. You may be surprised, bored, even amused, but your view of yourself stays yours. The philosopher Emma McTernan calls this taking offence, and she sees it as a way of not accepting the other person's picture. Or you take over their picture and look at yourself with their eyes. That is shame. The doubt lives in the second. |  |
| `READING[1].title` | Why some words stay with me |  |
| `R07.title` | Why we sometimes become what they say |  |
| `R07.text` | Faced with someone stronger, a person may give up their own view for a moment, read the other person from inside, and become what is expected: not only in behaviour, but in what they see and feel. The psychoanalyst Sándor Ferenczi called this "identification with the aggressor". It happens by itself, and it once helped people get through. Ferenczi saw the most harmful part in this: the child takes over the attacker's guilt and feels bad, because that is easier to bear than feeling helpless. Jay Frankel showed that milder forms of it are part of everyday life. |  |
| `R08.title` | The picture someone once had of me |  |
| `R08.text` | Frankel describes two outcomes. A child who lived with danger learns to become whatever others want at the moment. A child who lived with criticism goes on being the picture a parent once had of them, long after the parent has stopped saying it. If an old insult feels like a description of who you are, it may be such a picture. |  |
| `R09.title` | Something of theirs that I kept |  |
| `R09.text` | In psychoanalysis, "projection" means putting something of one's own into another person. Frankel sees an everyday form of it in how ready we are to take in what others project into us. Ronald Britton describes a patient whose mother, as he reads it, put her own sense of being faulty into her son, and then saw something wrong in him. An insult can be looked at in the same way: someone puts something of their own into you, and you keep it. |  |
| `R10.title` | The old deal: I will be what you need, and you will love me |  |
| `R10.text` | Why do we let ourselves be judged like this? The psychoanalyst Adam Phillips finds Freud's answer very simple: we are afraid of losing love. A child makes a kind of deal with the parents: to be what they need, in return for love and protection. A voice in you that agrees with an insult may still be keeping that old deal. |  |
| `R11.title` | When anger turns against myself |  |
| `R11.text` | Phillips follows Freud's reading of Hamlet: anger that was meant for someone else can turn against oneself and become self-blame. After an insult, it is worth asking where your anger went. Sometimes the blame you feel was really meant for the person who said it. |  |
| `READING[2].title` | The inner critic |  |
| `R12.title` | The inner critic, and who gave it its place |  |
| `R12.text` | Psychoanalysis calls the inner judge the "super-ego". Freud saw it as the heir of the parents' authority, and even of the parents' own inner judge. Melanie Klein thought that something hostile is in it from the very beginning, and that only love softens it. Britton asks less how harsh it is, and more what position it has: who in you has the right to judge? He compares it to a country. A kinder king is good, but a change of the constitution is better. |  |
| `R13.title` | What the inner critic is really like |  |
| `R13.text` | Phillips describes the inner critic as narrow, repetitive and poor in words. It has no news about us. It frightens us because it is frightened itself. And where there is self-hatred, there is also self-love: the critic gives a pleasure that nobody forbids. That is why counting its sentences, as in "My inner critic as a dinner guest", can help. |  |
| `R14.title` | Why the inner critic comes when something goes well |  |
| `R14.text` | Britton describes a kind of inner critic that attacks exactly when a person stands up for themselves or succeeds. He calls it "ego-destructive": it works against the self, out of envy. If an old insult comes back on a good day, it may be this critic speaking. That says more about the critic than about you. |  |
| `R15.title` | Why the doubt is hard to give up |  |
| `R15.text` | Doubt is unpleasant, and still it can be a familiar place. Britton describes a patient for whom feeling unappreciated was no pleasure, but it was safe. Frankel adds that taking on a bad picture of oneself can be a way to stay connected with someone who is out of reach. So the doubt may once have had good reasons. Seeing them can make it easier to let it go. |  |
| `R16.title` | "I regret this" and "You are bad" are not the same |  |
| `R16.text` | An inner accusation and your own regret are different things. Regret belongs to you: you know what you would do differently. An accusation comes from a judge who wants you small. Britton writes that when you take over the regret yourself, the accuser loses power. That is why "Question my inner critic" asks what you really regret. |  |
| `R17.title` | The first explanation is never the only one |  |
| `R17.text` | The inner critic speaks as if there were only one way to understand what happened. Phillips suggests the opposite: more than one interpretation, and talking instead of judging. When you find several explanations, none of them has to be the last word. That is the idea behind "Why did this word stay with me?". |  |
| `READING[3].title` | Hints, looks and other people |  |
| `R18.title` | Why a hint can hurt more than an open insult |  |
| `R18.text` | A hint is friendly and unfriendly at the same time, and that makes it hard to bear. Ferenczi saw what happens when someone hides boredom or dislike behind a kind face: the other person begins to blame themselves and to doubt what they noticed. He thought this even more harmful than open cruelty, because it leaves a person alone with what they lived through. He wrote about parents and analysts. This app carries it over to neighbours and others. |  |
| `R19.title` | What I noticed is real. What it means is open. |  |
| `R19.text` | With a hint, keep two things apart. What you noticed is real: the tone, the look, the silence. Nobody has to confirm it. What it means is open. People who are always on the lookout notice a great deal, and can still misread why others act as they do. So this app never says "you imagined it", and never says "it was harmless". It asks you to keep more than one meaning open. |  |
| `R20.title` | Being seen: shame and the one who looks on |  |
| `R20.text` | The psychoanalyst John Steiner separates two figures. Trouble with the person you love and need leads mainly to guilt. Trouble with the person who looks on and judges leads to shame. Being looked down on feels so unbearable that people want to end it at once: by hiding, by winning admiration, or by putting someone else down. Steiner describes another way out: interest in a person you value can take the place of the fight with the one who looks down. |  |
| `R21.title` | Other people notice less than we think |  |
| `R21.text` | Each of us stands in the middle of our own world, so we think others notice us more than they do. In one study, people wearing an embarrassing T-shirt guessed that about twice as many people had noticed it as really had. After a group talk, people thought that their slips had stood out more than they had. Their guesses did not come from nowhere; they were only too high. The study is about noticing. It does not say that people think well of us. |  |
| `R22.title` | What an insult says about the one who says it |  |
| `R22.text` | An insult is also news about the person who says it. Some people humiliate others to get rid of their own humiliation. Some see in you what they cannot bear in themselves. Some hide that they are embarrassed. Some want to pull you away from what you are doing. Seneca noticed that those who most like to insult others can bear insults least. You will seldom know for sure. And it must not turn into contempt: no exercise in this app works by making the other person worthless. |  |
| `R23.title` | Being easily touched is also a gift |  |
| `R23.text` | People who seem untouchable are sometimes defending themselves against how easily they are touched. Frankel points out that the same openness that lets words in can also become generosity and compassion. The aim of this app is not a wall. It is this: I notice that the words hurt me. I know whose view this is. I have something to say, or I choose to say nothing. And I get back to my evening. |  |
| `READING[4].title` | What helps, and what this app does not say |  |
| `R24.title` | Asking "how did it happen?" instead of "why me?" |  |
| `R24.text` | "Why me?" and "What does this say about me?" are questions without an end. They turn one event into a rule about yourself. "How did it happen?" stays with this day, this place, these words: what came first, what came next, where it could have gone differently. In one study, people who practised the "how" question every day went over things less than people who practised relaxation. |  |
| `R25.title` | Two kinds of laughing |  |
| `R25.text` | Humour can be kind: for a moment, the part of you that watches and the part of you that acts meet in amusement. But humour can also attack you, or cover something up. Seneca advised laughing at yourself first, before others can. Whether that suits you is your decision. In this app, you may laugh about your inner critic, never about your hurt. |  |
| `R26.title` | Anger on my own side |  |
| `R26.text` | Kindness to yourself may not be enough when nobody inside says "stop". People with a harsh inner critic often give in under its attacks. Anger on your own side sets a limit. It is protection, not revenge. The texts disagree about anger: some say calm it down, because it clouds the mind; others say use it, and look where it went. This app does both: calm in front of others, and anger on your own side at home. |  |
| `R27.title` | What hurts most is not what is truest |  |
| `R27.text` | Seneca tells of a senator who bore heavy accusations calmly, and then cried over one silly name. How much a word hurts says nothing about whether it is true. A word hurts because it finds a place in you, not because it is right. |  |
| `R28.title` | Why this app never says "only you can hurt yourself" |  |
| `R28.text` | Some texts say that nobody but you can put you down: only your own thoughts hurt. Others say that power, rank and being left alone are real, and that they work on us. This app never says "only you can hurt yourself", because that would be one more accusation. Your thoughts matter, and so does what others really did. |  |

## Passages

| Where in the code | On screen | With real values |
|---|---|---|
| `P01.text` | "The invulnerable is not that which is never struck, but that which is never wounded." |  |
| `P01.from` | Seneca, On the Firmness of the Wise Man, chapter 3. Translated by Aubrey Stewart, 1889. |  |
| `P02.text` | "He receives some blows, but when he has received them he rises superior to them, heals them, and brings them to an end." |  |
| `P02.from` | Seneca, On the Firmness of the Wise Man, chapter 10. |  |
| `P02.about` | Seneca says this about great losses. He counts insults as smaller still. |  |
| `P03.text` | "It necessarily follows that he who is disquieted at anyone's scorn would value that person's admiration." |  |
| `P03.from` | Seneca, On the Firmness of the Wise Man, chapter 13 (part of a longer sentence). |  |
| `P04.text` | "He will do as Cato did when he was struck in the face; he did not flare up and revenge the outrage, he did not even pardon it, but ignored it, showing more magnanimity in not acknowledging it than if he had forgiven it." |  |
| `P04.from` | Seneca, On the Firmness of the Wise Man, chapter 14. |  |
| `P05.text` | "Those who are most eager to offer affronts are least able to endure them." |  |
| `P05.from` | Seneca, On the Firmness of the Wise Man, chapter 18 (part of a longer sentence). |  |
| `P06.text` | "As for insults, offensive language, marks of disgrace, and suchlike disfigurements, he ought to bear them as he would bear the shouts of the enemy, and darts or stones flung from a distance, which rattle upon his helmet without causing a wound." |  |
| `P06.from` | Seneca, On the Firmness of the Wise Man, chapter 19 (the sentence goes on). |  |
| `P07.text` | "Where judgment is, there conversation should be." |  |
| `P07.from` | Adam Phillips, Against Self-Criticism, 2015. |  |
| `P07.about` | The inner critic only judges. Phillips wants it to have to talk with others. |  |
| `P08.text` | "We stop being ourselves and transform ourselves into someone else's image of us." |  |
| `P08.from` | Jay Frankel, on Ferenczi's idea of identification with the aggressor, 2002, page 102. |  |
| `P08.about` | What happens by itself when someone stronger threatens us. |  |
| `P09.text` | "Even though this function could not be silenced, it could be assessed" |  |
| `P09.from` | Ronald Britton, Sex, Death, and the Superego, 2003, page 116. |  |
| `P09.about` | About his patient's inner critic at the end of their work: it could not be made silent, but it could be judged. |  |
| `P10.text` | "Patients feel humiliated when they feel small, dependent, and looked down on." |  |
| `P10.from` | John Steiner, Seeing and Being Seen, 2011, page 26. |  |
| `P10.about` | Why a look can be as bad as a word. |  |
| `P11.text` | "Why give another individual the power and right to judge you?" |  |
| `P11.from` | David D. Burns, Feeling Good, 1980, chapter 11. |  |
| `P11.about` | No person is a court for another person. |  |
| `P12.text` | "in taking offense, one resists another's view" |  |
| `P12.from` | Emma McTernan, Taking Offense, 2021, part III. |  |
| `P12.about` | The difference between being offended and being ashamed. |  |
| `P13.text` | "saying it doesn't make it so" |  |
| `P13.from` | A teaching page based on Raymond Novaco's stress inoculation. |  |
| `P13.about` | Someone says it, but that does not make it true. |  |
| `P14.text` | "Yes, that's there." |  |
| `P14.from` | Eugene Gendlin, Focusing, 1978, step 1. |  |
| `P14.about` | Greeting something without going into it. |  |
| `P15.text` | "the social spotlight has less wattage than we generally believe" |  |
| `P15.from` | Thomas Gilovich, Victoria Medvec and Kenneth Savitsky, The Spotlight Effect, 2000, page 221. |  |
| `P15.about` | People notice less of us than we think. |  |

## About this app

| Where in the code | On screen | With real values |
|---|---|---|
| `about[0].heading` | What it is for |  |
| `about[0].text[0]` | When someone insults you, or only hints at something about you, the words can get in and make you doubt yourself. This app helps the words hurt less, pass sooner, and stop making you doubt yourself. Words will still sting sometimes. A sting is not a failure. |  |
| `about[1].heading` | How it works |  |
| `about[1].text[0]` | The main work is old insults, one at a time: you find the sentence an insult left behind, make it truer, and see a week later whether that held. Beside it runs a short practice for next time: one calm sentence, chosen silence, a long breath out, small steps out into life. When something happens during the day, the button at the top of the Today page gives you one minute, with nothing to type. |  |
| `about[2].heading` | What it is built on |  |
| `about[2].text[0]` | Psychoanalysis, cognitive behavioural therapy, social psychology, mindfulness, kind writing to yourself, the body, and philosophy, all equally important. Some exercises come straight from studies or clinical texts. Others are new, built on them. Nobody has tested an app like this one, so your own numbers show what helps you. |  |
| `ABOUT_SIGNS.heading` | Your signs of change |  |
| `ABOUT_SIGNS.text` | These matter more than any number in the app: |  |
| `ABOUT_ENTRIES.heading` | Your entries |  |
| `ABOUT_ENTRIES.text` | Everything stays on this device. Nothing is sent anywhere, and there is no account. To move your entries between the phone and the computer, save a backup on one and load it on the other. |  |
| `ABOUT_TEXTS.heading` | The main texts behind the exercises |  |
| `ABOUT_TEXTS.text` | Seneca, On the Firmness of the Wise Man · Sándor Ferenczi, read by Jay Frankel · Ronald Britton · Adam Phillips · John Steiner · Jennifer Wild and David M. Clark · David D. Burns · Raymond Novaco · Edward Watkins · Nader Amir · Akihiko Masuda · Ethan Kross and colleagues · Thomas Gilovich · Madeline Swee, Catherine Burnham and Júlia Halamová, on kind writing to yourself · Eugene Gendlin · Emma McTernan. |  |

## What's new

| Where in the code | On screen | With real values |
|---|---|---|
| `versions[0].title` | 1.2: Carry on later, and a shorter Today page |  |
| `versions[0].points[0]` | Clearer words in many places, after the language review. New names: "Old insults", "A calm minute after an insult" and "Why words hurt". |  |
| `versions[0].points[1]` | You can leave an exercise at any time and carry on later, from Today or from My entries. The minute no longer closes it. |  |
| `versions[0].points[2]` | "Next" also keeps what you typed in a small field without tapping "Save" or "Add". |  |
| `versions[0].points[3]` | Exercises do only what you choose: "Not tonight" starts nothing, and the screen for the word stays until you tap "Next". |  |
| `versions[0].points[4]` | On a phone, a normal evening on Today fits on one screen. The short exercises are behind one button. |  |
| `versions[0].points[5]` | Today's questions have a "Back" button, and you can change today's answers until 4 in the morning. |  |
| `versions[0].points[6]` | Covered words stay under a grey bar in more places, for example in earlier answers and in the sentence an insult left behind. |  |
| `versions[0].points[7]` | The search in My entries also finds the word or the old insult that an exercise was about. |  |
| `versions[0].points[8]` | A new group in Exercises: "Someone criticised me, and I am not sure if it is useful". |  |
| `versions[0].points[9]` | Before "Replace everything with it", the app saves a backup of what is here now. Today tells you when your last backup is more than a month old. |  |
| `versions[1].title` | 1.1: Clearer words, and nothing lost |  |
| `versions[1].points[0]` | Clearer words in many places, after the language review. |  |
| `versions[1].points[1]` | What you type is no longer lost when the app is open in two windows, or when it closes before you save. |  |
| `versions[1].points[2]` | The two questions after seven days do not come back once you have answered or skipped them. |  |
| `versions[1].points[3]` | A covered word stays under its grey bar in your notes too. "Change the note" opens the note. |  |
| `versions[1].points[4]` | The Today page changes by itself in the evening and in the morning, also when the app stays open. |  |
| `versions[1].points[5]` | With larger text, the menu at the bottom stays in one row. |  |
| `versions[1].points[6]` | You can say "Not this time" to "The same old insult, one month later". |  |
| `versions[2].title` | 1.0: The first version |  |
| `versions[2].points[0]` | 41 exercises for old insults, for getting ready, and for the moments in between. |  |
| `versions[2].points[1]` | My old insults, with four ways through each one. |  |
| `versions[2].points[2]` | One minute after an insult, at the top of Today and on the app icon. |  |

## Words that were already decided

These are the owner's choices (src/content/word-list.json). A test stops the words in the second column from coming back.

| Use | Not | Why |
|---|---|---|
| insult | affront | One plain word for what was said or hinted |
| insult | abuse | One plain word for what was said or hinted |
| insult | offence | One plain word for what was said or hinted. (The reading page about Emma McTernan uses her term "taking offence".) |
| the word | slur | Only for the hurtful word you typed yourself |
| the word | trigger word | Only for the hurtful word you typed yourself |
| the sentence it left behind | core belief | Says what it is, without an explanation |
| the sentence it left behind | schema | Says what it is, without an explanation |
| the sentence it left behind | thought | Says what it is, without an explanation. ("thought" in its everyday sense stays.) |
| your truer sentence | positive thought | It has to be true, not nice |
| your truer sentence | affirmation | It has to be true, not nice |
| inner critic | super-ego | The terms are explained on the reading pages |
| inner critic | judge | On buttons and in steps. ("to judge" as a verb stays.) |
| the younger me (in titles), the younger you (in steps) | inner child | Plain, and it is you |
| old scene | trauma | Some old scenes were traumatic; the app does not label them |
| old scene | memory work | Some old scenes were traumatic; the app does not label them |
| How much does this hurt? | pain score | The question itself is clear |
| How much does this hurt? | distress level | The question itself is clear |
| how true it feels | believability | Head and feeling differ; the app asks the feeling |
| how true it feels | conviction | Head and feeling differ; the app asks the feeling |
| How much does it hurt today? (on the screen) | weight | "Weight" read word by word means kilograms. It stays in the files only |
| How much does it hurt today? (on the screen) | severity | It stays in the files only |
| a hint, only hinted at | insinuation | Everyday words |
| a hint, only hinted at | implied | Everyday words |
| remark | comment | A remark is what people make in passing |
| criticism | feedback | "Feedback" can mean anything |
| way (to work on an old insult) | path | "Choose a way" says what happens |
| way (to work on an old insult) | programme | "Choose a way" says what happens |
| way (to work on an old insult) | protocol | "Choose a way" says what happens |
| step | module |  |
| step | session |  |
| part 2 of 3 | block 2 |  |
| part 2 of 3 | stage 2 |  |
| Resting until {date} | waiting period |  |
| Resting until {date} | cooling off |  |
| Done for now | healed | Nothing here is ever final |
| Done for now | finished | Nothing here is ever final. (Only for an old insult; "not finished" for an exercise stays.) |
| Later | too heavy | Neutral; only you set it |
| Later | postponed | Neutral; only you set it |
| covered, a grey bar | hidden | It is still there; one tap shows it |
| covered, a grey bar | censored | It is still there; one tap shows it |
| covered, a grey bar | blocked | It is still there; one tap shows it |
| Keep this sentence | favourite | Says what happens |
| Keep this sentence | bookmark | Says what happens |
| My own words | affirmations | They are yours |
| My own words | collection | They are yours |
| Stop, Stop for now | quit | "Leave" could mean never again |
| Stop, Stop for now | abort | "Leave" could mean never again |
| Stop, Stop for now | leave | On the button that stops an exercise. ("leave" in a sentence stays.) |
| Skip, Skip the numbers | ignore |  |
| Not today (for today's questions) | dismiss | "Later" hides them until tomorrow. ("Later" stays for old insults and in the two questions after seven days.) |
| Not today (for today's questions) | Later (for today's questions) | "Later" hides them until tomorrow. ("Later" stays for old insults and in the two questions after seven days.) |
| Get ready for next time | training |  |
| Get ready for next time | homework |  |
| Get ready for next time | drill |  |
| Today's questions | check-in |  |
| Today's questions | survey |  |
| Today's questions | mood log |  |
| signs of change | goals | Nothing is a goal to reach |
| signs of change | outcomes | Nothing is a goal to reach |
| signs of change | targets | Nothing is a goal to reach |
| a sting | relapse | A sting is not a failure |
| a sting | setback | A sting is not a failure |
| the jolt | startle response |  |
| one calm sentence | comeback | It is not about winning |
| one calm sentence | retort | It is not about winning |
| Choose to stay silent | ignore them | Chosen silence is different from freezing |
| See it from far away | self-distancing |  |
| How did it happen? | concreteness training |  |
| the exercise names on the screen | imagery rescripting |  |
| perhaps | maybe | One word, used the same way everywhere |
| feel small | diminished |  |
| feel small | belittled |  |
| put it on my list | add an item |  |
| put it on my list | create an entry |  |
| You did this once · twice · 3 times | 1 times | Numbers must read well when filled in |
| (nothing shown) | You missed | Nothing is ever counted as missing |
| (nothing shown) | streaks | Nothing is ever counted as missing |
| Screen 2 of 7 (one screen of an exercise) | Part {part} of {parts} | "Part 2 of 7" was used for screens, but "part 2 of 3" means one evening of an exercise |
| say silently | say inside | People don't say it |
| say silently | argue inside | People don't say it |
| level (in "A word appears") | rung | Not school English. The placeholder {rung} in the code stays |
| someone makes a remark | remark falls | In English, a remark is made |
| someone makes a remark | remark may fall | In English, a remark is made |
| The Today page (at the start of a sentence) | Today will offer | At the start of a sentence, "Today" reads as the day |
| an exercise with the younger me | picture work | A name from the plan; "picture" also means a photo |
| what made it seem true | spoke for | A word-for-word phrase |
| what made it seem true | speaks for | A word-for-word phrase |
| what made it seem true | speaks against | A word-for-word phrase |
| the Today page (in a sentence) | on Today | Reads as the day |
| the Today page (in a sentence) | top of Today | Reads as the day |
| A calm minute after an insult | One minute after an insult | Reads as a time |
| Old insults | My old insults | Reads as: the ones I say to others |
| Why words hurt | Why words get in | Get in where? |
| Why some words stay with me | Why some words get in | Get in where? |
| hurt | hit | Reads as a blow with the hand |
| How much does this hurt? | How much do these words hurt | After a look or a hint, there were no words |
| compare with | weigh | Word by word, this is about kilograms |
| compare with | weighed | Word by word, this is about kilograms |
| who | whom | Correct, but nobody says it. (No test: the code uses this word in names.) |
| Leave for later | Mark as later | Nobody marks something as later |
| Show me a question that helps | Help me with a question | Reads as: I have a question |
| can keep | takes along | Put together word by word |
| the moment itself | for during | Not English |
| the minute before; the moment itself; afterwards | before, during and after | Not English on a button, and one name for each line |
| without deciding which one is right | do not choose the right | Reads as: choose a wrong one |
| once a second | with each beat | "Beat" also means hit |
| You can carry on from the Today page | will offer to carry on | The page does not carry on. You do |
| Delete everything in this app | Delete everything on this device | Reads as: empty the whole phone |
| font | typeface | A printer's word |
