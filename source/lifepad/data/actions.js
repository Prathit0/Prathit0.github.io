// [name, minutes, how, level, tool]. Level 1 suits a first week; level 2 joins from week 2.
// tool: 'breath' paces your breathing, 'read' gives you a passage to read aloud. Everything else gets a plain timer.
export const AREAS = {
  body: { name: 'Body', about: 'Moving, standing, energy', list: [
    ['Stand against a wall', 2, 'Heels, hips, shoulders and head touching it. Breathe and notice how tall you feel.', 1],
    ['Walk after a meal', 5, 'Any meal, any route. Leave the phone in your pocket.', 1],
    ['Ten slow squats', 3, 'Three seconds down, three seconds up. Hold a chair if you like.', 1],
    ['Wall push-ups', 3, 'Hands on the wall, body straight, two sets of ten. Too easy? Step your feet back.', 1],
    ['Loosen your neck and shoulders', 4, 'Slow half circles, then roll your shoulders back ten times.', 1],
    ['Take the stairs once', 3, 'One trip where you would have used the lift.', 1],
    ['Stand on one leg', 2, 'One minute each side, near a wall. Do it while brushing your teeth.', 2],
    ['Walk fast for ten minutes', 10, 'Fast enough that singing would be hard but talking is fine.', 2],
    ['Squats and wall push-ups', 8, 'Ten of each, rest a minute, then again.', 2],
    ['Stretch before bed', 6, 'Calves, thighs, back, chest. Hold each for thirty seconds and never bounce.', 2],
    ['Sit up and roll your shoulders', 1, 'Ten slow circles back. Do it in the chair you are in now.', 1]] },
  skin: { name: 'Skin and grooming', about: 'Clean, protected, tidy', list: [
    ['Wash your face and moisturise', 2, 'A mild cleanser, pat dry, moisturise while your skin is still damp.', 1],
    ['Put on sunscreen', 1, 'Two finger lengths for face and neck. Put on more if you stay outside.', 1],
    ['Trim and clean your nails', 5, 'Hands today. Feet next time.', 1],
    ['Change your pillowcase', 2, 'A fresh one tonight, and once a week after that.', 1],
    ['Wash the day off', 2, 'Clean your face before bed, more so if you were outside.', 1],
    ['Clean your phone screen', 1, 'It touches your face all day. Clean your glasses too.', 1],
    ['Moisturise hands, elbows and feet', 3, 'Right after a bath works best.', 2],
    ['Tidy your eyebrows or beard line', 6, 'Good light, small changes, stop early.', 2],
    ['Read the back of one bottle', 4, 'Check the date and what it is for. Throw it out if it has expired.', 2],
    ['Lay out tomorrow\'s wash things', 2, 'Towel, face wash, sunscreen, all in one place.', 2]] },
  style: { name: 'Style', about: 'Clothes that fit and are ready', list: [
    ['Iron tomorrow\'s outfit tonight', 6, 'Hang it where you will see it in the morning.', 1],
    ['Wipe your shoes', 3, 'A damp cloth, then a dry one. Do the edges.', 1],
    ['Check one outfit for fit', 3, 'Do the shoulder seams sit on your shoulders? Do the trousers pile up on your shoes?', 1],
    ['Photograph an outfit that works', 4, 'Start an album. On a bad morning, copy it.', 1],
    ['Take out three things you never wear', 6, 'Give them away this week.', 1],
    ['Sew a button or remove loose threads', 8, 'One thing you have been avoiding because of a small fault.', 1],
    ['Try a new pairing', 6, 'Two things you own and have never worn together.', 2],
    ['Set out three days of clothes', 9, 'Three hangers, three full outfits, no thinking until Thursday.', 2],
    ['Take one thing to the tailor', 5, 'Pick it and put it by the door. A good fit costs less than a new shirt.', 2],
    ['Clear your bag or wallet', 5, 'Old bills out. Keep only what you used this month.', 2],
    ['Look at yourself from the back', 1, 'Collar down, label in, no lint. One look before you leave.', 1],
    ['Hang up what is on the chair', 2, 'Everything on it. Clean things to the cupboard, the rest to the wash.', 1]] },
  mind: { name: 'Mind', about: 'Calm, focus, sleep', list: [
    ['Breathe slowly for two minutes', 2, 'In for four, hold for four, out for six. Follow the circle.', 1, 'breath'],
    ['Write tomorrow\'s first task', 2, 'One line on paper, so the morning starts decided.', 1],
    ['Put your phone in another room', 10, 'Ten minutes with one thing and nothing else.', 1],
    ['Note three good things from today', 3, 'Small and exact. “The chai at four” beats “family”.', 1],
    ['Set a wind-down alarm', 1, 'Forty-five minutes before you want to sleep. When it rings, dim the lights.', 1],
    ['Empty your head on paper', 5, 'Everything on your mind, no order, no full sentences.', 1],
    ['Sit outside with no phone', 8, 'A balcony counts. Name five things you can hear.', 2],
    ['Finish one tiny pending thing', 9, 'A bill, a reply, a form. Only one.', 2],
    ['Message someone you miss', 4, 'Say one thing you remember about them.', 2],
    ['Breathe before a hard moment', 3, 'Three minutes before a call or a meeting. Follow the circle.', 2, 'breath']] },
  voice: { name: 'Voice', about: 'Speaking clearly, being heard', list: [
    ['Read aloud, slowly', 3, 'Half your usual speed. Stop fully at every full stop.', 1, 'read'],
    ['Hum a tune', 2, 'Feel it in your lips and nose. It warms up your voice.', 1],
    ['Say your name and one line', 2, '“Hi, I\'m …, I work on …” Five times, to the mirror, with your shoulders back.', 1],
    ['Pause before you answer', 1, 'In one conversation today, wait one full second first.', 1],
    ['Record thirty seconds', 3, 'Tell your phone about your morning. Listen once. Pick one thing to keep.', 1],
    ['Ask one question first', 2, 'In your next chat, ask before you tell.', 1],
    ['Read aloud to the back of the room', 4, 'Louder, not higher. Imagine someone sitting far away.', 2, 'read'],
    ['Explain your work in one minute', 4, 'As if to a cousin in Class 8. Try it twice.', 2],
    ['Drop one filler word', 1, 'Catch one “like” or “actually” today and leave a gap in its place.', 2],
    ['Tell a story in three lines', 5, 'What was normal, what changed, how it ended. Say it aloud three times.', 2]] }
};
export const EVENTS = { none: ['Nothing special', []], interview: ['An interview', ['voice', 'style']], wedding: ['A wedding or party', ['skin', 'style']], stage: ['A talk or stage show', ['voice', 'mind']] };
export const PASSAGES = [
  'The shop opens before the sun does. First the shutter, then the light, then the kettle. By six, the bench outside is full. Nobody orders. The old man behind the counter already knows. He pours, he nods, he pours again. When the first bus comes, the bench empties, and for a minute the street belongs to him.',
  'A river does not hurry to the sea. It bends around the hill. It rests in the wide places. It carries leaves, and boats, and the colour of the sky. If you stand on the bridge long enough, you will see that it never stops. It only changes its pace.',
  'My grandmother kept a tin box of buttons. Red ones, brass ones, one shaped like a star. When a shirt lost a button, we opened the box together. We never found a perfect match. She would hold one up to the light and say, close enough. The shirts lasted for years.',
  'It rained all night, and in the morning the city was clean. The buses were late. Nobody seemed to mind. Two boys floated a paper boat down the gutter and ran beside it, shouting orders. It went under a parked car, and for a moment they were silent. Then it came out on the other side.'
];
