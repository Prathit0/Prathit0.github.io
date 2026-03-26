"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ============================================================
// CONSTANTS & DATA
// ============================================================

const STORAGE_KEYS = {
  panel: "hpf_selected_panel",
  players: "hpf_player_count",
  favorites: "hpf_favorites",
  recent: "hpf_recent_games",
  plan: "hpf_party_plan",
  scoreboard: "hpf_scoreboard",
  notes: "hpf_notes",
  theme: "hpf_theme",
  completed: "hpf_completed_games",
  ageVerified: "hpf_age_verified",
};

const FILTERS = [
  { id: "no-accessories", label: "No Accessories", icon: "🚫" },
  { id: "low-energy", label: "Low Energy", icon: "🧘" },
  { id: "high-energy", label: "High Energy", icon: "⚡" },
  { id: "funny", label: "Funny", icon: "😂" },
  { id: "competitive", label: "Competitive", icon: "🏆" },
  { id: "team-based", label: "Team Based", icon: "👥" },
  { id: "quick", label: "Quick Games", icon: "⏱️" },
  { id: "long", label: "Long Games", icon: "⏰" },
  { id: "seated", label: "Seated", icon: "🪑" },
  { id: "drinking-optional", label: "Drinking Optional", icon: "🥤" },
  { id: "no-drinking", label: "No Drinking", icon: "🚱" },
  { id: "icebreaker", label: "Icebreaker", icon: "🧊" },
  { id: "indoor-small", label: "Small Space", icon: "🏠" },
  { id: "beginner", label: "Beginner Friendly", icon: "🌟" },
];

const FAMILY_CATEGORIES = [
  "Icebreakers", "Guessing Games", "Memory Games", "Storytelling",
  "Team Challenges", "Drawing Games", "Acting & Charades", "Quiz & Trivia",
  "Paper & Pen", "No Material", "Phone Games", "Snack Games",
  "Music Games", "Dance & Movement", "Kids Inclusive", "Festival & Occasion"
];

const ADULT_CATEGORIES = [
  "Flirty Icebreakers", "Playful Dares", "Cheeky Questions",
  "Chemistry Games", "Laugh Challenges", "Secret Vote",
  "Confession Cards", "Compatibility", "Roleplay Prompts",
  "Most Likely To", "Bold Challenges", "Mock Awards",
  "Drinking Optional", "Truth or Dare Variants"
];

// ============================================================
// GAME DATABASE - 50 Family + 30 Adult = 80 Games
// ============================================================

const GAMES_DB = [
  // ---- FAMILY & FRIENDS (50 games) ----
  {id:"f1",slug:"two-truths-one-lie",title:"Two Truths & One Lie",panelType:"family",minPlayers:2,maxPlayers:20,category:"Icebreakers",tags:["icebreaker","no-accessories","seated","beginner","funny","indoor-small","quick"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. Each person thinks of two true facts and one lie about themselves.",rules:["Each player takes a turn sharing 3 statements about themselves","Two statements must be true, one must be a lie","Other players vote on which statement is the lie","Reveal the lie after everyone votes","Score 1 point for each correct guess"],variations:["Use themed categories like travel, food, or childhood","Two Lies and One Truth (reverse version)","Write answers on paper for anonymous guessing"],scoringMethod:"1 point per correct guess. Most points wins.",notes:"Great for getting to know new people",safetyNote:"",icon:"🤥",featured:true,popularityScore:95},
  {id:"f2",slug:"charades-classic",title:"Classic Charades",panelType:"family",minPlayers:4,maxPlayers:20,category:"Acting & Charades",tags:["no-accessories","high-energy","funny","team-based","beginner","indoor-small"],ageGroup:"All Ages",durationMinutes:30,energyLevel:"High",accessories:[],setupInstructions:"Split into two teams. Prepare categories: movies, books, songs, actions.",rules:["One player acts out a word/phrase without speaking","Their team guesses within 60 seconds","Alternate between teams","Standard signals: number of words, syllables, sounds like"],variations:["Reverse Charades: whole team acts, one person guesses","Speed Charades: 30-second rounds","Theme rounds: only Disney, only food, etc."],scoringMethod:"1 point per correct guess within time limit",notes:"A timeless party classic",safetyNote:"Clear space for acting — watch for furniture!",icon:"🎭",featured:true,popularityScore:98},
  {id:"f3",slug:"never-have-i-ever-family",title:"Never Have I Ever (Family Edition)",panelType:"family",minPlayers:3,maxPlayers:15,category:"Icebreakers",tags:["no-accessories","seated","beginner","funny","icebreaker","indoor-small","quick"],ageGroup:"8+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Everyone holds up 10 fingers (or uses tokens/candies as lives).",rules:["Take turns saying 'Never have I ever...' followed by something you haven't done","Anyone who HAS done it puts a finger down","Keep it family-friendly!","Last person with fingers up wins"],variations:["Use candy — eat one each time you put a finger down","Category-specific rounds (travel, school, food)"],scoringMethod:"Last player with fingers remaining wins",notes:"Keep prompts age-appropriate for mixed groups",safetyNote:"",icon:"🖐️",featured:false,popularityScore:88},
  {id:"f4",slug:"pictionary",title:"Pictionary",panelType:"family",minPlayers:4,maxPlayers:16,category:"Drawing Games",tags:["team-based","competitive","funny","beginner","quick"],ageGroup:"All Ages",durationMinutes:30,energyLevel:"Medium",accessories:["Paper or whiteboard","Markers or pens"],setupInstructions:"Split into teams. Prepare word cards or use a word generator app.",rules:["One player draws a word without using letters or numbers","Their team has 60 seconds to guess","No talking, gestures, or mouthing by the drawer","Alternate between teams each round"],variations:["Blind Pictionary: draw with eyes closed","Speed Pictionary: 15-second rounds","Telephone Pictionary: draw, pass, guess, draw again"],scoringMethod:"1 point per correct guess. First to 10 wins.",notes:"Have extra paper ready",safetyNote:"",icon:"🎨",featured:true,popularityScore:94},
  {id:"f5",slug:"musical-chairs",title:"Musical Chairs",panelType:"family",minPlayers:4,maxPlayers:15,category:"Music Games",tags:["high-energy","competitive","beginner","kids-inclusive"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"High",accessories:["Chairs (one fewer than players)","Music player"],setupInstructions:"Arrange chairs in a circle, one fewer than the number of players.",rules:["Play music while everyone walks around chairs","When music stops, everyone sits","Person without a chair is eliminated","Remove one chair each round","Last person seated wins"],variations:["Musical Statues: freeze when music stops","Musical Bumps: sit on the floor instead","Cooperative: everyone must share remaining chairs"],scoringMethod:"Elimination. Last person seated wins.",notes:"Great for all ages",safetyNote:"Watch for rough sitting — padding helps for kids",icon:"🪑",featured:false,popularityScore:85},
  {id:"f6",slug:"20-questions",title:"20 Questions",panelType:"family",minPlayers:2,maxPlayers:10,category:"Guessing Games",tags:["no-accessories","seated","beginner","quick","indoor-small","low-energy"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"One person thinks of a person, place, or thing.",rules:["The 'thinker' picks something and announces the category","Others take turns asking yes/no questions","Maximum 20 questions total","Anyone can guess at any time (counts as a question)","If no one guesses in 20 questions, the thinker wins"],variations:["Animal, Vegetable, Mineral categories","Famous People only","Limit to items in the room"],scoringMethod:"Guesser who gets it right becomes the next thinker",notes:"Great travel game too",safetyNote:"",icon:"❓",featured:false,popularityScore:82},
  {id:"f7",slug:"telephone-game",title:"Telephone (Chinese Whispers)",panelType:"family",minPlayers:4,maxPlayers:20,category:"Storytelling",tags:["no-accessories","seated","funny","beginner","icebreaker","quick","indoor-small"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a line or circle.",rules:["First person whispers a phrase to the next person","Each person whispers what they heard to the next","No repeating — you only hear it once","Last person says the phrase out loud","Compare with the original!"],variations:["Use song lyrics or movie quotes","Telephone Pictionary: alternate drawing and guessing","Action Telephone: pass a gesture down the line"],scoringMethod:"No winner — the fun is in the transformation!",notes:"Longer, funnier phrases work best",safetyNote:"",icon:"📞",featured:false,popularityScore:80},
  {id:"f8",slug:"heads-up",title:"Heads Up!",panelType:"family",minPlayers:2,maxPlayers:10,category:"Guessing Games",tags:["high-energy","funny","competitive","quick","beginner"],ageGroup:"8+",durationMinutes:15,energyLevel:"High",accessories:["Phone or cards"],setupInstructions:"One player holds a phone or card on their forehead showing a word.",rules:["Hold the word on your forehead so everyone else can see it","Other players give clues (no saying the word or rhymes)","Tilt phone down for correct, up to pass","60 seconds per round","Most correct guesses wins"],variations:["Act-only clues (no talking)","One-word clues only","Themed decks: celebrities, animals, foods"],scoringMethod:"Count correct guesses per round",notes:"Use the Heads Up! app or make your own cards",safetyNote:"",icon:"📱",featured:true,popularityScore:91},
  {id:"f9",slug:"sardines",title:"Sardines (Reverse Hide & Seek)",panelType:"family",minPlayers:4,maxPlayers:15,category:"Team Challenges",tags:["high-energy","funny","kids-inclusive","no-accessories"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"High",accessories:[],setupInstructions:"One person hides. Everyone else seeks.",rules:["One player hides somewhere in the house","Everyone else counts to 30, then searches","When you find the hider, quietly hide WITH them","Last person to find the group loses","The first finder becomes the next hider"],variations:["Timed rounds — must find within 5 minutes","Teams of two hide together","Flashlight Sardines in the dark"],scoringMethod:"Last finder loses. First finder hides next.",notes:"Works best in larger houses",safetyNote:"Set boundaries — no hiding in unsafe spots",icon:"🐟",featured:false,popularityScore:78},
  {id:"f10",slug:"story-chain",title:"Story Chain",panelType:"family",minPlayers:3,maxPlayers:12,category:"Storytelling",tags:["no-accessories","seated","funny","beginner","icebreaker","indoor-small","low-energy","quick"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. Choose a starting theme if you like.",rules:["First person says one sentence to start a story","Each person adds exactly one sentence","Story must follow logically (mostly!)","Go around 3 full circles","Vote on the funniest contribution"],variations:["One-word story: each person adds just one word","Genre-specific: horror, romance, sci-fi","Add a random word each person must include"],scoringMethod:"Vote for funniest contribution",notes:"Encourage creativity over coherence",safetyNote:"",icon:"📖",featured:false,popularityScore:76},
  {id:"f11",slug:"trivia-night",title:"Trivia Night",panelType:"family",minPlayers:2,maxPlayers:20,category:"Quiz & Trivia",tags:["seated","competitive","team-based","beginner","indoor-small","long"],ageGroup:"10+",durationMinutes:45,energyLevel:"Low",accessories:["Trivia questions","Paper and pens"],setupInstructions:"Prepare 5 rounds of 10 questions each. Split into teams.",rules:["Host reads questions one at a time","Teams write answers on paper","No phones or searching allowed","Reveal answers after each round","Tally scores between rounds"],variations:["Picture round: identify images","Music round: name that tune","Speed round: 10 seconds per question"],scoringMethod:"1 point per correct answer. Highest total wins.",notes:"Mix easy and hard questions",safetyNote:"",icon:"🧠",featured:true,popularityScore:90},
  {id:"f12",slug:"freeze-dance",title:"Freeze Dance",panelType:"family",minPlayers:3,maxPlayers:20,category:"Dance & Movement",tags:["high-energy","funny","kids-inclusive","no-accessories","beginner"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"High",accessories:["Music player"],setupInstructions:"Clear a dance floor area. Queue up fun songs.",rules:["Play music — everyone dances","When music stops, everyone freezes immediately","Anyone caught still moving is out","Last dancer standing wins","DJ can fake stops to trick players"],variations:["Freeze in a specific pose each round","Animal dance: must dance like assigned animal","Slow-motion freeze dance"],scoringMethod:"Elimination. Last standing wins.",notes:"Great energy booster mid-party",safetyNote:"Clear breakable items from dance area",icon:"💃",featured:false,popularityScore:83},
  {id:"f13",slug:"word-association",title:"Word Association",panelType:"family",minPlayers:2,maxPlayers:10,category:"No Material",tags:["no-accessories","seated","quick","beginner","icebreaker","indoor-small","low-energy"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle or face each other.",rules:["First player says any word","Next player immediately says the first word that comes to mind","Must respond within 3 seconds","No repeating words used in the current round","Hesitate or repeat = you're out"],variations:["Category restriction: only foods, animals, etc.","Reverse association: say opposite meaning","Chain must rhyme"],scoringMethod:"Elimination. Last player remaining wins.",notes:"Speed makes it funnier",safetyNote:"",icon:"💬",featured:false,popularityScore:77},
  {id:"f14",slug:"simon-says",title:"Simon Says",panelType:"family",minPlayers:3,maxPlayers:20,category:"Kids Inclusive",tags:["no-accessories","high-energy","beginner","kids-inclusive","funny","quick"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Medium",accessories:[],setupInstructions:"One person is 'Simon'. Everyone else stands facing Simon.",rules:["Simon gives commands starting with 'Simon says...'","Players must follow 'Simon says' commands","If Simon gives a command WITHOUT saying 'Simon says', don't do it","Anyone who follows a non-Simon command is out","Last player standing becomes the new Simon"],variations:["Speed Simon: increasingly faster commands","Reverse Simon: do the opposite","Double Simon: two Simons giving conflicting commands"],scoringMethod:"Elimination. Last player standing wins.",notes:"Great for mixed age groups",safetyNote:"",icon:"👆",featured:false,popularityScore:84},
  {id:"f15",slug:"scavenger-hunt",title:"Indoor Scavenger Hunt",panelType:"family",minPlayers:2,maxPlayers:20,category:"Team Challenges",tags:["high-energy","competitive","team-based","kids-inclusive"],ageGroup:"All Ages",durationMinutes:30,energyLevel:"High",accessories:["Printed list or phone"],setupInstructions:"Prepare a list of 15-20 items to find around the house.",rules:["Give each team the same list","Set a time limit (15-20 minutes)","Teams must find or photograph each item","First team to complete the list wins","Bonus points for creative interpretations"],variations:["Photo scavenger hunt: take specific photos","Riddle clues that lead to locations","Progressive: each item gives a clue to the next"],scoringMethod:"1 point per item found. Bonus for finishing first.",notes:"Hide a few surprise items for extra fun",safetyNote:"Set off-limits areas clearly",icon:"🔍",featured:true,popularityScore:89},
  {id:"f16",slug:"hot-potato",title:"Hot Potato",panelType:"family",minPlayers:4,maxPlayers:15,category:"Music Games",tags:["high-energy","funny","kids-inclusive","quick","beginner"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Medium",accessories:["Ball or soft object","Music player"],setupInstructions:"Sit in a circle. Choose a soft ball or pillow as the 'potato'.",rules:["Pass the potato around while music plays","When music stops, whoever holds it is out","If the potato is mid-air, the person who threw it is out","Last person remaining wins"],variations:["Multiple potatoes in play","Reverse direction randomly","Action potato: do a dare if you're caught"],scoringMethod:"Elimination. Last remaining wins.",notes:"Use something soft and easy to pass",safetyNote:"",icon:"🥔",featured:false,popularityScore:79},
  {id:"f17",slug:"would-you-rather-family",title:"Would You Rather (Family)",panelType:"family",minPlayers:2,maxPlayers:20,category:"Icebreakers",tags:["no-accessories","seated","funny","beginner","icebreaker","indoor-small","low-energy","quick"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Take turns asking 'Would you rather' questions.",rules:["One person asks a 'Would You Rather' question with two options","Everyone must choose one — no 'neither' or 'both'","Discuss your reasoning","Most popular answer gets a point (optional)"],variations:["Themed rounds: food, superpowers, travel","Write answers secretly, then reveal","Escalating difficulty"],scoringMethod:"Optional: vote on best questions",notes:"Keep it creative and fun for all ages",safetyNote:"",icon:"🤔",featured:false,popularityScore:86},
  {id:"f18",slug:"balloon-pop-relay",title:"Balloon Pop Relay",panelType:"family",minPlayers:4,maxPlayers:16,category:"Team Challenges",tags:["high-energy","competitive","team-based","funny"],ageGroup:"6+",durationMinutes:15,energyLevel:"High",accessories:["Balloons (lots!)"],setupInstructions:"Inflate 20+ balloons. Set up a relay course across the room.",rules:["Teams line up at the start","First player runs to the balloon pile, grabs one, brings it back","Must pop it by sitting on it — no hands!","Next player goes once balloon is popped","First team to pop 5 balloons wins"],variations:["Pop between two people without hands","Carry balloon without using hands","Water balloon version (outdoors only!)"],scoringMethod:"First team to pop all assigned balloons wins",notes:"Have extra balloons ready — they're hard to pop!",safetyNote:"Watch for latex allergies. Loud pops may startle young kids.",icon:"🎈",featured:false,popularityScore:81},
  {id:"f19",slug:"murder-mystery",title:"Murder Mystery Game",panelType:"family",minPlayers:4,maxPlayers:12,category:"Acting & Charades",tags:["long","seated","competitive","indoor-small"],ageGroup:"12+",durationMinutes:60,energyLevel:"Low",accessories:["Character cards","Clue sheets"],setupInstructions:"Assign each player a character with a backstory and secrets.",rules:["Each player receives a character card with background and secrets","Players mingle and share information strategically","Clues are revealed in rounds","Everyone discusses and accuses","Final vote to identify the 'murderer'"],variations:["Themed: 1920s, space station, haunted mansion","Create your own mystery with inside jokes","Add costume requirements"],scoringMethod:"Correct accusation wins. Murderer wins if not caught.",notes:"Prepare materials in advance for best experience",safetyNote:"",icon:"🔪",featured:true,popularityScore:87},
  {id:"f20",slug:"name-that-tune",title:"Name That Tune",panelType:"family",minPlayers:2,maxPlayers:20,category:"Music Games",tags:["seated","competitive","team-based","funny","indoor-small"],ageGroup:"8+",durationMinutes:20,energyLevel:"Low",accessories:["Music player","Song playlist"],setupInstructions:"Prepare a playlist of well-known songs across genres and decades.",rules:["Play 2-5 seconds of a song","First player/team to correctly name the song and artist gets the point","No phone searching allowed","Play 15-20 songs per round","Bonus point for naming the album"],variations:["Hum-only: someone hums the tune","Lyrics round: read lyrics without the melody","Decade-specific rounds"],scoringMethod:"1 point per correct song. Bonus for artist name.",notes:"Mix old and new songs for diverse groups",safetyNote:"",icon:"🎵",featured:false,popularityScore:83},
  {id:"f21",slug:"category-blitz",title:"Category Blitz",panelType:"family",minPlayers:2,maxPlayers:10,category:"No Material",tags:["no-accessories","quick","competitive","seated","indoor-small","beginner"],ageGroup:"8+",durationMinutes:10,energyLevel:"Medium",accessories:[],setupInstructions:"Choose a category and a starting letter.",rules:["Someone names a category (fruits, countries, etc.)","Go around the circle — each person names one item","Must answer within 5 seconds","No repeats allowed","Fail to answer = eliminated"],variations:["Alphabetical order required","Two categories at once, alternating","Speed round: 3 seconds only"],scoringMethod:"Elimination. Last standing wins.",notes:"Great warm-up game",safetyNote:"",icon:"🔤",featured:false,popularityScore:75},
  {id:"f22",slug:"sock-wrestling",title:"Sock Wrestling",panelType:"family",minPlayers:2,maxPlayers:10,category:"Team Challenges",tags:["high-energy","funny","competitive","quick"],ageGroup:"8+",durationMinutes:10,energyLevel:"High",accessories:["Socks (worn by players)"],setupInstructions:"Clear a safe area on carpet or mat. Players keep socks on.",rules:["Two players face off on hands and knees","Goal: pull off the opponent's socks","Both socks off = you lose","First to remove both opponent socks wins","Tournament bracket for multiple players"],variations:["Team version: 2v2","Timed rounds: most socks removed in 60 seconds","Crawl-only: no standing allowed"],scoringMethod:"Remove both opponent socks to win",notes:"Surprisingly hilarious to watch",safetyNote:"Play on soft surface. No standing or rough moves.",icon:"🧦",featured:false,popularityScore:74},
  {id:"f23",slug:"wink-murder",title:"Wink Murder",panelType:"family",minPlayers:5,maxPlayers:15,category:"Guessing Games",tags:["no-accessories","seated","indoor-small","low-energy","beginner","funny"],ageGroup:"8+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Everyone sits in a circle. Secretly assign one person as the 'murderer'.",rules:["The murderer 'kills' by secretly winking at someone","If you're winked at, count to 5 then dramatically 'die'","Survivors can accuse: 'I accuse [name]'","Wrong accusation = the accuser is also out","Game ends when murderer is caught or everyone is 'dead'"],variations:["Two murderers for larger groups","Murderer can also use subtle gestures","Detective version: one person leaves, returns to guess"],scoringMethod:"Murderer wins if uncaught. Detective wins if caught.",notes:"Dramatic deaths make it way more fun",safetyNote:"",icon:"😉",featured:false,popularityScore:80},
  {id:"f24",slug:"cup-stacking-race",title:"Cup Stacking Race",panelType:"family",minPlayers:2,maxPlayers:10,category:"Team Challenges",tags:["competitive","quick","high-energy","beginner"],ageGroup:"6+",durationMinutes:10,energyLevel:"Medium",accessories:["Plastic cups (20+ per player)"],setupInstructions:"Give each player 10-15 plastic cups.",rules:["On 'Go!', stack cups into a pyramid","Must build up and then unstack back down","First to complete the cycle wins","If pyramid falls, start over from scratch","Best of 3 rounds"],variations:["Relay: team members alternate stacking","One-handed stacking","Blindfolded with partner giving instructions"],scoringMethod:"Fastest completion wins",notes:"Dollar store cups work great",safetyNote:"",icon:"🥤",featured:false,popularityScore:73},
  {id:"f25",slug:"celebrity-name-game",title:"Celebrity Name Game",panelType:"family",minPlayers:3,maxPlayers:12,category:"Guessing Games",tags:["no-accessories","seated","competitive","quick","indoor-small"],ageGroup:"12+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Write celebrity names on sticky notes. Place on each player's forehead.",rules:["Each player gets a celebrity name on their forehead (they can't see it)","Ask yes/no questions to figure out who you are","One question per turn","First to guess their celebrity wins","Eliminated players can still answer others' questions"],variations:["Fictional characters allowed","Historical figures only","Players choose names for the person across from them"],scoringMethod:"First to guess correctly wins",notes:"Use well-known names everyone would recognize",safetyNote:"",icon:"⭐",featured:false,popularityScore:82},
  {id:"f26",slug:"human-knot",title:"Human Knot",panelType:"family",minPlayers:4,maxPlayers:12,category:"Team Challenges",tags:["high-energy","team-based","icebreaker","no-accessories","funny"],ageGroup:"10+",durationMinutes:15,energyLevel:"Medium",accessories:[],setupInstructions:"Stand in a tight circle.",rules:["Everyone reaches across and grabs two different hands","Must hold hands with two different people (not neighbors)","Without letting go, untangle into a circle","Communicate and work together","Time limit: 10 minutes"],variations:["Silent version: no talking allowed","Blindfolded version (with a sighted guide)","Competition: two groups race to untangle"],scoringMethod:"Success = untangling completely. Race version: fastest wins.",notes:"Great team bonding exercise",safetyNote:"Be gentle — don't force movements. Let go if uncomfortable.",icon:"🪢",featured:false,popularityScore:77},
  {id:"f27",slug:"spoon-egg-race",title:"Spoon & Egg Race",panelType:"family",minPlayers:2,maxPlayers:15,category:"Team Challenges",tags:["competitive","funny","kids-inclusive","high-energy"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"High",accessories:["Spoons","Hard-boiled or plastic eggs"],setupInstructions:"Set up a race course. Give each player a spoon and egg.",rules:["Balance egg on spoon held in one hand","Race from start to finish line","If egg falls, return to start","No touching egg with other hand","First to cross finish line wins"],variations:["Relay version with teams","Obstacle course added","Use ping pong balls instead of eggs"],scoringMethod:"First to finish wins. Relay: first team done wins.",notes:"Use hard-boiled eggs indoors to avoid mess",safetyNote:"",icon:"🥄",featured:false,popularityScore:76},
  {id:"f28",slug:"yes-no-game",title:"The Yes/No Game",panelType:"family",minPlayers:2,maxPlayers:8,category:"No Material",tags:["no-accessories","quick","funny","seated","indoor-small","beginner","low-energy"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Pair up or play in a group.",rules:["One player asks rapid-fire questions","The answerer must respond without saying 'Yes' or 'No'","Also banned: nodding, shaking head, 'yeah', 'nah', 'yep'","Lasts 60 seconds per turn","Count how many questions survived"],scoringMethod:"Most questions answered without yes/no wins",notes:"Rapid questions make it harder and funnier",safetyNote:"",icon:"🚫",featured:false,popularityScore:74},
  {id:"f29",slug:"paper-airplane-contest",title:"Paper Airplane Contest",panelType:"family",minPlayers:2,maxPlayers:15,category:"Paper & Pen",tags:["competitive","funny","kids-inclusive","beginner"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"Low",accessories:["Paper sheets"],setupInstructions:"Give everyone a sheet of paper. Clear a long throwing area.",rules:["5 minutes to design and fold your airplane","Each player gets 3 throws","Measure the longest flight distance","Award categories: distance, hangtime, accuracy, style","Final round: trick shot competition"],variations:["Team builds: one designer, one thrower","Decorate planes for style points","Target landing zone for accuracy"],scoringMethod:"Longest distance wins. Multiple category awards.",notes:"A4 paper works best. Have extras ready.",safetyNote:"",icon:"✈️",featured:false,popularityScore:72},
  {id:"f30",slug:"minute-to-win-it",title:"Minute to Win It",panelType:"family",minPlayers:2,maxPlayers:16,category:"Team Challenges",tags:["competitive","funny","high-energy","quick","beginner"],ageGroup:"All Ages",durationMinutes:30,energyLevel:"High",accessories:["Various household items"],setupInstructions:"Prepare 5-8 one-minute challenges using household items.",rules:["Each challenge must be completed within 60 seconds","Examples: stack 5 apples, move cotton balls with spoon on nose, etc.","Players attempt challenges one at a time","Score points for each completed challenge","Most challenges completed wins"],variations:["Team relay version","Elimination tournament","Create custom challenges from items available"],scoringMethod:"1 point per completed challenge. Most points wins.",notes:"YouTube has great challenge ideas",safetyNote:"Ensure challenges are safe for all ages present",icon:"⏱️",featured:true,popularityScore:88},
  {id:"f31",slug:"memory-tray",title:"Memory Tray",panelType:"family",minPlayers:2,maxPlayers:15,category:"Memory Games",tags:["seated","competitive","indoor-small","quick","beginner"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:["Tray","15-20 small household items","Paper and pens"],setupInstructions:"Place 15-20 random items on a tray. Cover with a cloth.",rules:["Reveal the tray for 30 seconds","Cover it again","Everyone writes down as many items as they remember","Most correctly remembered items wins","Bonus: describe the exact position of items"],variations:["Remove one item — guess what's missing","Add items between rounds","Photo version: spot differences"],scoringMethod:"1 point per correctly remembered item",notes:"Use varied, unusual items for more challenge",safetyNote:"",icon:"🧩",featured:false,popularityScore:78},
  {id:"f32",slug:"taste-test-challenge",title:"Taste Test Challenge",panelType:"family",minPlayers:2,maxPlayers:10,category:"Snack Games",tags:["funny","seated","indoor-small","beginner"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"Low",accessories:["Blindfolds","Various foods"],setupInstructions:"Prepare 10-15 different foods/drinks. Have blindfolds ready.",rules:["Blindfolded player tastes a sample","Must identify the food correctly","No touching or smelling (for harder version)","3 guesses allowed per item","Most correct identifications wins"],variations:["Brand comparison: Coke vs Pepsi style","Spice challenge: identify the spice","Baby food edition (hilarious!)"],scoringMethod:"1 point per correct identification",notes:"Check for allergies first!",safetyNote:"Always check dietary restrictions and allergies beforehand!",icon:"👅",featured:false,popularityScore:80},
  {id:"f33",slug:"rhyme-time",title:"Rhyme Time",panelType:"family",minPlayers:3,maxPlayers:10,category:"No Material",tags:["no-accessories","quick","seated","indoor-small","beginner","funny","low-energy"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle.",rules:["First player says a word","Next player says a word that rhymes","Continue around the circle — 5 seconds to answer","No repeating words","Fail to rhyme = out"],variations:["Double rhyme: two-syllable words only","Sentence rhyme: must use the word in a sentence","Category rhyme: must be within a topic"],scoringMethod:"Elimination. Last player standing wins.",notes:"Start with easy words and escalate",safetyNote:"",icon:"📝",featured:false,popularityScore:70},
  {id:"f34",slug:"guess-the-drawing",title:"Guess the Drawing Relay",panelType:"family",minPlayers:4,maxPlayers:16,category:"Drawing Games",tags:["team-based","funny","competitive","beginner"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"Medium",accessories:["Paper","Pens"],setupInstructions:"Split into teams. Give each team a stack of paper and a pen.",rules:["First player gets a word and draws it (30 seconds)","Next player sees the drawing and writes what they think it is","Next player draws THAT word (without seeing original)","Continue alternating draw/write","Compare the original word with the final result"],variations:["Speed version: 15 seconds per drawing","Theme rounds","Single continuous drawing passed around"],scoringMethod:"Vote on funniest transformation",notes:"The worse the drawing, the funnier the result",safetyNote:"",icon:"✏️",featured:false,popularityScore:82},
  {id:"f35",slug:"four-corners",title:"Four Corners",panelType:"family",minPlayers:5,maxPlayers:20,category:"Kids Inclusive",tags:["high-energy","no-accessories","beginner","kids-inclusive","quick"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"Medium",accessories:[],setupInstructions:"Label four corners of the room (1, 2, 3, 4).",rules:["One player is 'It' and closes their eyes in the center","Everyone else quietly moves to a corner","'It' calls out a number (1-4)","Everyone in that corner is eliminated","Continue until one player remains"],variations:["Themed corners: seasons, colors, animals","Music plays while moving, stops to choose","'It' gives a category, corners are answers"],scoringMethod:"Elimination. Last remaining player wins and becomes 'It'.",notes:"Great for large groups",safetyNote:"",icon:"🔢",featured:false,popularityScore:75},
  {id:"f36",slug:"impressions-game",title:"Impressions Game",panelType:"family",minPlayers:3,maxPlayers:12,category:"Acting & Charades",tags:["no-accessories","funny","seated","indoor-small","quick"],ageGroup:"10+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Each player prepares 2-3 impressions of famous people, characters, or even other players.",rules:["One player performs their impression","Others guess who they're imitating","30 seconds maximum per impression","Score 2 points if guessed within 10 seconds, 1 point after","Player with most points wins"],variations:["Animal impressions only","Impression of people in the room (lighthearted!)","Movie scene recreation"],scoringMethod:"2 points for fast guess, 1 for slow. Most points wins.",notes:"Encouragement over criticism — everyone's impressions are funny",safetyNote:"Keep impressions lighthearted and kind",icon:"🎙️",featured:false,popularityScore:76},
  {id:"f37",slug:"storytelling-dice",title:"Story Dice",panelType:"family",minPlayers:2,maxPlayers:8,category:"Storytelling",tags:["funny","seated","indoor-small","beginner","low-energy"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"Low",accessories:["Dice or random word generator"],setupInstructions:"Use story dice, random word cards, or a phone app for prompts.",rules:["Roll dice or draw cards to get story elements","Build a story using all elements within 2 minutes","Other players rate: creativity, humor, and coherence","Each player gets a turn","Best story (by vote) wins"],variations:["Collaborative: each roll adds to a group story","Genre restriction: must be horror, comedy, etc.","Timed challenge: 60-second stories"],scoringMethod:"Group vote on best story",notes:"More absurd elements = more fun",safetyNote:"",icon:"🎲",featured:false,popularityScore:73},
  {id:"f38",slug:"hide-and-seek-extreme",title:"Extreme Hide & Seek",panelType:"family",minPlayers:4,maxPlayers:15,category:"Kids Inclusive",tags:["high-energy","no-accessories","kids-inclusive","funny"],ageGroup:"All Ages",durationMinutes:25,energyLevel:"High",accessories:[],setupInstructions:"Define hiding boundaries. Seeker counts at a 'home base'.",rules:["Seeker counts to 50 at home base","Hiders must touch home base before being tagged to be 'safe'","If seeker tags you, you're caught","Last person found or first to touch base safely wins","Caught players can join the seeker as helpers"],variations:["Flashlight version in dim rooms","Hiders can relocate during the game","Team hiding: pairs must stay together"],scoringMethod:"Last found wins. Or first safe at base wins.",notes:"Set clear boundaries for younger players",safetyNote:"Define off-limits areas and no running on stairs",icon:"🙈",featured:false,popularityScore:78},
  {id:"f39",slug:"building-challenge",title:"Building Challenge",panelType:"family",minPlayers:2,maxPlayers:12,category:"Team Challenges",tags:["competitive","team-based","funny","beginner"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"Low",accessories:["Building materials: cards, blocks, pasta, marshmallows, tape"],setupInstructions:"Give each team identical building materials.",rules:["Teams have 10 minutes to build the tallest free-standing structure","Must stand on its own for 10 seconds to count","No external supports or attachments to walls/tables","Measure height from table surface","Tallest standing structure wins"],variations:["Spaghetti & marshmallow tower","Card tower competition","Bridge building: must support a weight"],scoringMethod:"Tallest standing structure wins",notes:"Marshmallows and spaghetti are classic materials",safetyNote:"",icon:"🏗️",featured:false,popularityScore:79},
  {id:"f40",slug:"lip-sync-battle",title:"Lip Sync Battle",panelType:"family",minPlayers:2,maxPlayers:10,category:"Music Games",tags:["high-energy","funny","competitive","beginner"],ageGroup:"All Ages",durationMinutes:20,energyLevel:"High",accessories:["Music player","Optional: props and costumes"],setupInstructions:"Each player picks a song. Prepare a 'stage' area.",rules:["Each player performs a lip sync to their chosen song","Performance lasts 60-90 seconds","Judged on: energy, accuracy, showmanship, comedy","Audience votes or panel of judges scores","Props and costumes encouraged but optional"],variations:["Random song assignment","Duet battles","Genre-specific rounds"],scoringMethod:"Audience vote or judge scores. Best performance wins.",notes:"Ham it up — the more dramatic, the better!",safetyNote:"Clear the performance area",icon:"🎤",featured:true,popularityScore:86},
  {id:"f41",slug:"emoji-translate",title:"Emoji Translation",panelType:"family",minPlayers:2,maxPlayers:10,category:"Phone Games",tags:["seated","funny","quick","indoor-small","beginner"],ageGroup:"10+",durationMinutes:15,energyLevel:"Low",accessories:["Phones"],setupInstructions:"Each player opens their phone's emoji keyboard.",rules:["One player translates a movie, song, or phrase into emojis only","Shows their phone screen to others","Others race to guess the answer","First correct guess gets the point","Take turns being the emoji translator"],variations:["Book titles only","Song lyrics","Personal stories told in emoji"],scoringMethod:"1 point per correct guess",notes:"Limit to 10 emojis per clue for fairness",safetyNote:"",icon:"😀",featured:false,popularityScore:78},
  {id:"f42",slug:"mafia-game",title:"Mafia",panelType:"family",minPlayers:6,maxPlayers:15,category:"Guessing Games",tags:["seated","competitive","long","indoor-small"],ageGroup:"12+",durationMinutes:30,energyLevel:"Low",accessories:["Playing cards for role assignment"],setupInstructions:"Assign roles: 2 Mafia, 1 Doctor, 1 Detective, rest are Villagers.",rules:["Night phase: everyone closes eyes. Mafia silently picks a victim. Doctor saves one. Detective investigates one.","Day phase: reveal if someone was killed. Group discusses and votes to eliminate a suspect.","Eliminated players reveal their role.","Mafia wins if they equal villagers. Village wins if all Mafia are eliminated."],variations:["Add Vigilante, Jester, or Lovers roles","Timed discussions (3 minutes)","No talking during night phase"],scoringMethod:"Mafia or Village team wins as a group",notes:"A moderator makes the game much smoother",safetyNote:"",icon:"🕵️",featured:true,popularityScore:90},
  {id:"f43",slug:"blind-makeover",title:"Blind Makeover Challenge",panelType:"family",minPlayers:2,maxPlayers:10,category:"Drawing Games",tags:["funny","seated","quick","beginner"],ageGroup:"10+",durationMinutes:15,energyLevel:"Low",accessories:["Makeup or face paint","Blindfolds"],setupInstructions:"Pair up. One person is blindfolded, the other is the 'canvas'.",rules:["Blindfolded player applies makeup to their partner","3-minute time limit per makeover","No mirrors allowed during the process","Reveal results for everyone to see","Vote on best/funniest/most creative"],variations:["Use only specific colors","Theme makeovers: zombie, celebrity, animal","Use face paint instead of real makeup"],scoringMethod:"Group vote on categories: best, funniest, scariest",notes:"Use washable/safe face products only",safetyNote:"Use hypoallergenic products. Skip if anyone has skin sensitivities.",icon:"💄",featured:false,popularityScore:75},
  {id:"f44",slug:"the-floor-is-lava",title:"The Floor Is Lava",panelType:"family",minPlayers:3,maxPlayers:10,category:"Kids Inclusive",tags:["high-energy","funny","kids-inclusive","no-accessories","quick"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"High",accessories:[],setupInstructions:"Designate safe zones: furniture, pillows, rugs.",rules:["Someone shouts 'THE FLOOR IS LAVA!'","Everyone has 5 seconds to get off the floor","Anyone touching the floor is 'out'","Last person standing wins the round","Play multiple rounds"],variations:["Musical version: lava when music stops","Shrinking safe zones each round","Add silly poses while on safe zones"],scoringMethod:"Last standing wins each round. Most round wins overall.",notes:"Clear fragile items from the area!",safetyNote:"Ensure furniture is stable. No jumping on glass tables or unstable surfaces!",icon:"🌋",featured:false,popularityScore:82},
  {id:"f45",slug:"alphabet-game",title:"The Alphabet Game",panelType:"family",minPlayers:2,maxPlayers:8,category:"No Material",tags:["no-accessories","seated","quick","indoor-small","beginner","low-energy"],ageGroup:"8+",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Choose a category (animals, countries, foods, etc.).",rules:["Go around the circle, A to Z","Each person names something in the category starting with the next letter","5 seconds to answer","If you can't answer, you get a strike","3 strikes and you're out"],variations:["Speed round: 3 seconds only","Multiple categories simultaneously","Reverse: Z to A"],scoringMethod:"Elimination or points per successful answer",notes:"Skip Q, X, Z if too difficult for the category",safetyNote:"",icon:"🔠",featured:false,popularityScore:71},
  {id:"f46",slug:"puzzle-race",title:"Puzzle Race",panelType:"family",minPlayers:2,maxPlayers:8,category:"Team Challenges",tags:["competitive","seated","indoor-small","team-based"],ageGroup:"8+",durationMinutes:20,energyLevel:"Low",accessories:["Identical puzzles (50-100 pieces each)"],setupInstructions:"Give each team/player an identical puzzle face-down.",rules:["On 'Go!', flip puzzles and start assembling","No help from spectators","First to complete their puzzle wins","If stuck, you can 'steal' one minute of another team's time (optional)"],variations:["Relay puzzle: team members alternate","Blindfold puzzle: one sees, one assembles","Mix pieces from multiple puzzles together"],scoringMethod:"First complete wins",notes:"50-piece puzzles work best for party setting",safetyNote:"",icon:"🧩",featured:false,popularityScore:70},
  {id:"f47",slug:"back-to-back-drawing",title:"Back to Back Drawing",panelType:"family",minPlayers:2,maxPlayers:10,category:"Drawing Games",tags:["funny","seated","team-based","indoor-small","beginner"],ageGroup:"8+",durationMinutes:15,energyLevel:"Low",accessories:["Paper","Pens"],setupInstructions:"Pair up and sit back to back.",rules:["One person gets a simple image/shape to describe","They describe it WITHOUT naming the object","Partner draws based only on verbal instructions","Compare the original with the drawing","Switch roles and play again"],variations:["Timed: 60 seconds only","Complex images for expert level","Chain: A describes to B, B describes to C"],scoringMethod:"Vote on most accurate recreation",notes:"'Draw a circle in the upper left' — no saying 'draw a sun'",safetyNote:"",icon:"🖼️",featured:false,popularityScore:77},
  {id:"f48",slug:"the-laughing-game",title:"The Laughing Game",panelType:"family",minPlayers:3,maxPlayers:15,category:"No Material",tags:["no-accessories","funny","quick","seated","indoor-small","beginner","low-energy"],ageGroup:"All Ages",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle facing each other.",rules:["One person says 'Ha', next says 'Ha Ha', next 'Ha Ha Ha'","Must keep a straight face while saying it","If you laugh or smile, you're out","The ridiculous sounds of forced laughter make everyone crack up","Last person with a straight face wins"],variations:["Use silly words instead of 'Ha'","Staring contest version","Must say it in a funny voice"],scoringMethod:"Last person to keep a straight face wins",notes:"Nearly impossible — that's the point!",safetyNote:"",icon:"😆",featured:false,popularityScore:79},
  {id:"f49",slug:"scattergories",title:"Scattergories",panelType:"family",minPlayers:2,maxPlayers:10,category:"Paper & Pen",tags:["competitive","seated","indoor-small","quick"],ageGroup:"10+",durationMinutes:20,energyLevel:"Low",accessories:["Paper","Pens","Timer"],setupInstructions:"Create a list of 10 categories. Roll a die or pick a random letter.",rules:["Everyone gets the same list of categories and a letter","2 minutes to write an answer for each category starting with that letter","Answers must be unique — matching another player cancels both","Score 1 point for each unique valid answer","Play 3 rounds with different letters"],variations:["Alliterative answers: first AND last name start with the letter","Double letter: use two letters alternating","Create custom category lists"],scoringMethod:"1 point per unique answer. Most points after 3 rounds wins.",notes:"Obscure but valid answers are the best strategy",safetyNote:"",icon:"📋",featured:false,popularityScore:81},
  {id:"f50",slug:"dance-off",title:"Dance Off",panelType:"family",minPlayers:2,maxPlayers:15,category:"Dance & Movement",tags:["high-energy","funny","competitive","beginner"],ageGroup:"All Ages",durationMinutes:15,energyLevel:"High",accessories:["Music player"],setupInstructions:"Clear a dance floor. Queue up energetic songs.",rules:["Two players face off in the center","Each gets 30 seconds of a song to show their moves","Audience judges by applause volume","Winner faces the next challenger","Final winner is the dance champion"],variations:["Style rounds: disco, robot, hip-hop, ballet","Copycat: must incorporate opponent's move","Group dance: teams choreograph a routine"],scoringMethod:"Audience applause/vote determines winner",notes:"Enthusiasm beats skill every time!",safetyNote:"Clear the area of tripping hazards",icon:"🕺",featured:false,popularityScore:84},

  // ---- 18+ PARTY (30 games) ----
  {id:"a1",slug:"truth-or-dare-spicy",title:"Truth or Dare: Spicy Edition",panelType:"adult",minPlayers:3,maxPlayers:15,category:"Truth or Dare Variants",tags:["icebreaker","seated","funny","beginner","indoor-small","drinking-optional"],ageGroup:"18+",durationMinutes:30,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. Agree on boundaries and remind everyone they can skip any prompt.",rules:["Spin a bottle or go clockwise","Chosen player picks Truth or Dare","Truth: must answer honestly (or drink/do a penalty)","Dare: must attempt the dare (or drink/do a penalty)","Anyone can say 'Skip' at any time — no pressure"],variations:["Double dare: dare the person who dared you","Truth chain: 3 truths in a row for bonus points","Couple vs Couple edition"],scoringMethod:"No score — just fun! Optional: track who skipped least",notes:"Keep it playful, not cruel. Set a 'veto' rule for dares that cross lines.",safetyNote:"Consent first! Anyone can skip any truth or dare without penalty. No dares involving danger, destruction, or anything non-consensual.",icon:"🔥",featured:true,popularityScore:96},
  {id:"a2",slug:"most-likely-to",title:"Most Likely To...",panelType:"adult",minPlayers:3,maxPlayers:20,category:"Most Likely To",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick","beginner","drinking-optional"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. Everyone holds up both hands.",rules:["One person reads a 'Most Likely To...' scenario","On the count of 3, everyone points at the person they think fits most","Person with the most points gets a point (or takes a sip if playing with drinks)","Rotate who reads the prompts"],variations:["Anonymous voting with paper","Explain your vote round","Superlative awards at the end"],scoringMethod:"Most votes per round = 1 point (or a sip)",notes:"Keep it cheeky but kind — avoid targeting sensitive topics",safetyNote:"Keep the mood light. Skip anything that feels mean-spirited.",icon:"👉",featured:true,popularityScore:93},
  {id:"a3",slug:"never-have-i-ever-adult",title:"Never Have I Ever (Adult Edition)",panelType:"adult",minPlayers:3,maxPlayers:15,category:"Cheeky Questions",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick","drinking-optional","beginner"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:[],setupInstructions:"Everyone holds up 10 fingers or has a drink in hand.",rules:["Take turns: 'Never have I ever...' (something cheeky)","If you HAVE done it, put a finger down (or sip)","No judgment — it's a game!","Last person with fingers up wins","Keep it flirty, fun, and consensual"],variations:["Category rounds: dating, travel, work, nightlife","Reverse: 'I definitely have...'","Points version: most fingers down after 10 rounds wins"],scoringMethod:"Last person with fingers remaining wins",notes:"The goal is laughs, not exposing secrets people aren't comfortable sharing",safetyNote:"Everyone can pass on any statement. No pressure to reveal.",icon:"🖐️",featured:true,popularityScore:92},
  {id:"a4",slug:"who-in-the-room",title:"Who In This Room...",panelType:"adult",minPlayers:4,maxPlayers:15,category:"Secret Vote",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick","beginner"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. Optional: use a phone for anonymous voting.",rules:["Reader asks 'Who in this room would most likely...'","Everyone closes eyes and points","Open eyes and see who got the most votes","Discuss and defend yourselves!","Rotate reader each round"],variations:["Anonymous written votes","Person with most votes gets to ask the next question","Award ceremony at the end"],scoringMethod:"Track who gets voted for most across all rounds",notes:"Keep scenarios funny, not hurtful",safetyNote:"Focus on funny, flattering, or silly scenarios — not hurtful ones.",icon:"🤫",featured:false,popularityScore:87},
  {id:"a5",slug:"paranoia",title:"Paranoia",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Cheeky Questions",tags:["no-accessories","seated","funny","indoor-small","drinking-optional"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle.",rules:["Player A whispers a question to Player B (e.g. 'Who's the best dancer here?')","Player B answers OUT LOUD with a name — but only the answer, not the question","The named person can flip a coin — heads: the question is revealed; tails: it stays secret","If revealed, everyone hears the juicy question","If not, the mystery remains!"],variations:["Drink if you want to hear the question","Write questions on cards for randomness","Everyone gets to ask 2 questions each"],scoringMethod:"No scoring — the suspense IS the game",notes:"The not-knowing drives everyone wild",safetyNote:"Questions should be playful, not targeting insecurities.",icon:"😰",featured:true,popularityScore:91},
  {id:"a6",slug:"kiss-marry-avoid",title:"Kiss, Marry, Avoid",panelType:"adult",minPlayers:3,maxPlayers:12,category:"Compatibility",tags:["no-accessories","seated","funny","quick","indoor-small","beginner"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a circle. One person gives three options (celebrities, fictional characters, etc.).",rules:["Present 3 names (celebrities, characters — NOT people in the room unless everyone consents)","Each player says who they'd kiss, marry, or avoid","Must choose one for each category — no duplicates","Discuss and debate your choices","Funniest reasoning wins the round"],variations:["Use only people everyone knows (actors, musicians)","Themed: only Disney characters, only superheroes","Rapid-fire: 10-second decisions only"],scoringMethod:"Group vote on funniest/most surprising answers",notes:"Using people in the room is optional and only if everyone's comfortable",safetyNote:"Don't use real people present unless everyone explicitly agrees and is comfortable.",icon:"💋",featured:false,popularityScore:85},
  {id:"a7",slug:"hot-takes",title:"Hot Takes",panelType:"adult",minPlayers:3,maxPlayers:15,category:"Laugh Challenges",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Sit in a group. One person reads a hot take prompt.",rules:["Reader shares a controversial (but fun) opinion prompt","Examples: 'Pineapple on pizza is superior' or 'Breakfast for dinner is the best meal'","Everyone votes: agree or disagree","Minority opinion holders must defend their position","Group votes on best argument"],variations:["Relationship hot takes","Pop culture hot takes","Anonymous hot takes: write and shuffle"],scoringMethod:"Best argument wins each round",notes:"Keep it light — food debates, movie opinions, not politics",safetyNote:"Avoid genuinely divisive or personal topics.",icon:"🌶️",featured:false,popularityScore:83},
  {id:"a8",slug:"two-truths-one-lie-spicy",title:"Two Truths & A Lie: After Dark",panelType:"adult",minPlayers:3,maxPlayers:12,category:"Flirty Icebreakers",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick","beginner"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Same as classic, but with spicier content. Sit in a circle.",rules:["Share 2 truths and 1 lie about dating, nightlife, or cheeky experiences","Group votes on the lie","If the group guesses wrong, you earn 2 points","If they guess right, they each get 1 point","Keep it fun and flirty"],variations:["All statements must be about dating/romance","'Two Lies and a Truth' reverse","Written anonymous version"],scoringMethod:"2 points for fooling the group, 1 point per correct guesser",notes:"The best lies are the ones that COULD be true",safetyNote:"Share only what you're comfortable with. No pressure to reveal more than you want.",icon:"😏",featured:false,popularityScore:86},
  {id:"a9",slug:"beer-pong-mocktail",title:"Pong Tournament (Drinks Optional)",panelType:"adult",minPlayers:2,maxPlayers:8,category:"Drinking Optional",tags:["competitive","team-based","high-energy","drinking-optional"],ageGroup:"18+",durationMinutes:30,energyLevel:"Medium",accessories:["Cups (10 per side)","Ping pong balls","Table","Drinks (any)"],setupInstructions:"Arrange 10 cups in a triangle on each end of a table. Fill with drink of choice.",rules:["Teams of 2 take turns throwing ping pong balls into opponent's cups","If a ball lands in a cup, opposing team drinks and removes the cup","Each player throws one ball per turn","First team to eliminate all opposing cups wins","Re-rack at 6 and 3 cups remaining"],variations:["Water pong (non-drinking version)","Speed pong: 5-second shot clock","Bounce shots count as 2 cups"],scoringMethod:"Eliminate all opponent cups to win",notes:"Works great with mocktails, juice, or water too",safetyNote:"Pace yourselves if using alcohol. Have water available. No pressure to drink.",icon:"🏓",featured:true,popularityScore:89},
  {id:"a10",slug:"cards-against-friends",title:"Cards Against Friends (DIY)",panelType:"adult",minPlayers:3,maxPlayers:10,category:"Laugh Challenges",tags:["seated","funny","competitive","indoor-small","drinking-optional"],ageGroup:"18+",durationMinutes:30,energyLevel:"Low",accessories:["Blank index cards","Pens"],setupInstructions:"Give everyone 10 blank cards. Each person writes funny/cheeky fill-in-the-blank answers.",rules:["One player draws a prompt card (create your own or use premade)","Everyone submits their funniest answer (anonymously)","Reader picks the funniest answer — winner gets the point","Rotate reader each round","Play to 5 or 10 points"],variations:["Personalized prompts about the group","Speed round: 10 seconds to write","Everyone votes instead of one judge"],scoringMethod:"1 point per round won. First to target score wins.",notes:"DIY cards make it more personal and hilarious",safetyNote:"Set a ground rule: punch up, not down. Avoid targeting individuals cruelly.",icon:"🃏",featured:true,popularityScore:90},
  {id:"a11",slug:"speed-dating-game",title:"Speed Dating Questions",panelType:"adult",minPlayers:4,maxPlayers:20,category:"Flirty Icebreakers",tags:["icebreaker","seated","funny","quick","indoor-small"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:[],setupInstructions:"Arrange chairs in two rows facing each other.",rules:["Pairs face each other for 2 minutes","Ask rapid-fire fun questions (not actual dating — unless you want to!)","When buzzer sounds, one row shifts right","Continue until everyone has met","Vote on best conversation partner"],variations:["Themed rounds: travel, dreams, embarrassing stories","One serious question, one silly question rule","Anonymous 'would chat again' votes"],scoringMethod:"Optional: vote on most interesting conversationalist",notes:"Great for mixing friend groups who don't know each other well",safetyNote:"No one is obligated to answer any question they're not comfortable with.",icon:"💬",featured:false,popularityScore:82},
  {id:"a12",slug:"body-language-challenge",title:"Body Language Challenge",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Chemistry Games",tags:["funny","team-based","high-energy","icebreaker"],ageGroup:"18+",durationMinutes:20,energyLevel:"Medium",accessories:[],setupInstructions:"Pair up (couples or random pairs).",rules:["One pair goes to the 'stage'","They're given a scenario to act out using ONLY body language","No talking, no mouthing words","Audience guesses the scenario","Examples: 'asking for a number at a coffee shop', 'apologizing after forgetting an anniversary'"],variations:["Reverse: audience creates the scenario","Competitive: pairs race to communicate fastest","Chain: pass the scenario down pairs"],scoringMethod:"1 point per correct audience guess within 60 seconds",notes:"The miscommunications are the funniest part",safetyNote:"Keep scenarios light and fun. No forcing physical contact beyond comfort levels.",icon:"🤸",featured:false,popularityScore:80},
  {id:"a13",slug:"confession-roulette",title:"Confession Roulette",panelType:"adult",minPlayers:3,maxPlayers:10,category:"Confession Cards",tags:["no-accessories","seated","funny","indoor-small","low-energy","drinking-optional"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:["Phone (for random number or spinner)"],setupInstructions:"Sit in a circle. Use a phone spinner or assign numbers.",rules:["Spin to select a player","That player must share a confession from a prompt card","Examples: 'Your most embarrassing date story' or 'A text you wish you could unsend'","Player can choose to confess or take a penalty (dare or drink)","No follow-up questions unless the confessor allows it"],variations:["Anonymous confessions: write and shuffle","Category confessions: work, dating, travel","Confession chain: each inspires the next topic"],scoringMethod:"No scores — it's about the stories!",notes:"Some of the best party moments come from this game",safetyNote:"100% voluntary. The skip/penalty option is ALWAYS available. Never pressure revelations.",icon:"🎡",featured:false,popularityScore:84},
  {id:"a14",slug:"drink-or-dare",title:"Sip or Dare",panelType:"adult",minPlayers:3,maxPlayers:12,category:"Drinking Optional",tags:["drinking-optional","seated","funny","quick","icebreaker","indoor-small"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:[],setupInstructions:"Everyone has a drink (alcoholic or non-alcoholic). Sit in a circle.",rules:["Reader presents a dare","Player chooses: complete the dare or take a sip","Dares are silly and harmless (text someone 'I love you', do 10 pushups, etc.)","Sipping is always the safe alternative","No judgment either way"],variations:["Escalating dares each round","Dare the dealer: reader must do it too if nobody else will","Team dares"],scoringMethod:"Optional: track completed dares",notes:"Non-alcoholic drinks work just as well!",safetyNote:"Drinking is always optional. Non-alcoholic alternatives should always be available.",icon:"🥂",featured:false,popularityScore:83},
  {id:"a15",slug:"superlatives",title:"Party Superlatives",panelType:"adult",minPlayers:4,maxPlayers:20,category:"Mock Awards",tags:["no-accessories","seated","funny","icebreaker","indoor-small","quick","beginner"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:["Paper and pens"],setupInstructions:"Give everyone paper. Read out categories one at a time.",rules:["Read a superlative category (e.g. 'Most likely to become famous')","Everyone writes down a name from the group","Reveal answers — person with most nominations 'wins' the award","Award silly prizes or titles","Track the ultimate 'Most Awarded' champion"],variations:["Anonymous nominations","Acceptance speeches required","Create custom superlatives for your friend group"],scoringMethod:"Most awards wins the 'Party MVP' title",notes:"Focus on positive and funny superlatives",safetyNote:"Keep it flattering or funny — avoid categories that could genuinely upset someone.",icon:"🏅",featured:false,popularityScore:85},
  {id:"a16",slug:"dare-jenga",title:"Dare Jenga",panelType:"adult",minPlayers:2,maxPlayers:8,category:"Playful Dares",tags:["competitive","funny","seated","indoor-small"],ageGroup:"18+",durationMinutes:30,energyLevel:"Low",accessories:["Jenga set","Marker"],setupInstructions:"Write a dare on each Jenga block with a marker before the party.",rules:["Play Jenga normally","When you pull a block, you must do the dare written on it","Or: put the block back and pull a different one (but tower must stay standing!)","Tower falls = you do the ULTIMATE dare (pre-agreed)","Keep dares fun and consensual"],variations:["Color-coded: different dare categories","Blank blocks = you create a dare for someone else","Truth blocks mixed in"],scoringMethod:"Tower collapse = lose. Most blocks pulled = wins the bragging rights.",notes:"Write dares in advance for best experience",safetyNote:"Pre-screen all dares. Remove anything that feels uncomfortable for the group.",icon:"🧱",featured:true,popularityScore:88},
  {id:"a17",slug:"what-are-the-odds",title:"What Are the Odds?",panelType:"adult",minPlayers:2,maxPlayers:10,category:"Bold Challenges",tags:["no-accessories","funny","quick","seated","indoor-small","drinking-optional"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Just sit together — no materials needed!",rules:["Player A dares Player B: 'What are the odds you...[dare]?'","Player B picks odds: 'one in [number]' (e.g. 'one in 10')","Both players simultaneously count down and say a number between 1 and the odds","If they say the SAME number, Player B does the dare","If different numbers, Player B is safe"],variations:["Minimum odds of 5 (prevents easy escapes)","Reverse: winner dares the loser","Group version: everyone picks a number"],scoringMethod:"Track completed dares for bragging rights",notes:"Higher odds = wilder dare is the unspoken rule",safetyNote:"Dares must be safe and consensual. Always have a skip option.",icon:"🎲",featured:false,popularityScore:86},
  {id:"a18",slug:"gossip-game",title:"The Gossip Game",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Secret Vote",tags:["no-accessories","seated","funny","indoor-small","quick"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:[],setupInstructions:"Everyone writes a secret about themselves on a piece of paper.",rules:["Everyone writes a surprising-but-true fact about themselves anonymously","Shuffle all papers into a pile","Read each one out loud","Group votes: who do they think wrote it?","Reveal the author after voting"],variations:["Two truths and one made-up secret in the pile","Guessing in rounds for points","The reader acts out the secret"],scoringMethod:"1 point per correct guess",notes:"The revelations are always surprising!",safetyNote:"Share only what you're truly comfortable with. Nothing shared leaves the party.",icon:"🗣️",featured:false,popularityScore:81},
  {id:"a19",slug:"flip-cup",title:"Flip Cup",panelType:"adult",minPlayers:4,maxPlayers:16,category:"Drinking Optional",tags:["team-based","competitive","high-energy","drinking-optional","quick"],ageGroup:"18+",durationMinutes:15,energyLevel:"High",accessories:["Plastic cups","Table","Drinks (any)"],setupInstructions:"Two teams line up on opposite sides of a table. Each player has a cup with a small amount of drink.",rules:["On 'Go!', first player drinks their cup (or pretends to sip if not drinking)","Then places cup upside-down on table edge and flips it to land upright","Once landed, next player goes","First team to finish wins","Relay continues down the line"],variations:["Speed cup: time each individual","Survivor flip cup: losing team eliminates one player","Reverse flip cup: flip it upside down"],scoringMethod:"First team done wins",notes:"Water works just as well as any drink!",safetyNote:"Non-alcoholic version is equally fun. No pressure to drink.",icon:"🥤",featured:false,popularityScore:84},
  {id:"a20",slug:"where-do-you-stand",title:"Where Do You Stand?",panelType:"adult",minPlayers:4,maxPlayers:20,category:"Compatibility",tags:["no-accessories","high-energy","funny","icebreaker"],ageGroup:"18+",durationMinutes:15,energyLevel:"Medium",accessories:[],setupInstructions:"Designate two sides of the room as 'Agree' and 'Disagree'.",rules:["Read a statement (e.g. 'It's OK to text an ex at 2am')","Everyone physically moves to the Agree or Disagree side","Minority side must defend their position","Best argument converts people to their side","Most converts wins the round"],variations:["Sliding scale: stand on a spectrum, not just two sides","Secret vote first, then discuss","Themed rounds: dating, work, pop culture"],scoringMethod:"Most converts per round wins",notes:"The debates get hilariously passionate",safetyNote:"Keep it fun and lighthearted. Avoid truly divisive or personal topics.",icon:"🧍",featured:false,popularityScore:80},
  {id:"a21",slug:"compliment-battle",title:"Compliment Battle",panelType:"adult",minPlayers:2,maxPlayers:10,category:"Flirty Icebreakers",tags:["no-accessories","funny","quick","seated","indoor-small","beginner","low-energy"],ageGroup:"18+",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Two players face each other. Everyone else watches.",rules:["Two players take turns giving each other creative compliments","Compliments must be genuine and specific","Must keep a straight face","First person to blush, laugh, or break eye contact loses","Winner faces the next challenger"],variations:["Poetic compliments only","Compliment using only food metaphors","Compliment someone you just met"],scoringMethod:"Last person with a straight face wins",notes:"Unexpectedly wholesome and hilarious",safetyNote:"Keep compliments respectful and appropriate.",icon:"💝",featured:false,popularityScore:78},
  {id:"a22",slug:"emoji-decode",title:"Emoji Decode: After Dark",panelType:"adult",minPlayers:2,maxPlayers:10,category:"Cheeky Questions",tags:["seated","funny","quick","indoor-small","beginner"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:["Phones"],setupInstructions:"Each player uses their phone's emoji keyboard.",rules:["One player creates an emoji sequence representing a cheeky scenario, movie scene, or saying","Others race to decode it","First to guess correctly gets the point","Rotate who creates the emoji puzzle","Most points wins"],variations:["Theme: only romantic movies","Emoji stories: full narrative in emojis","Create emoji dating profiles"],scoringMethod:"1 point per correct decode",notes:"The adult interpretations of innocent emojis are hilarious",safetyNote:"Keep decodes playful and fun.",icon:"📱",featured:false,popularityScore:77},
  {id:"a23",slug:"power-couple-quiz",title:"Power Couple Quiz",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Chemistry Games",tags:["seated","funny","team-based","indoor-small","competitive"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:["Paper","Pens"],setupInstructions:"Pairs sit together (couples or randomly paired friends). Give each pair paper and pens.",rules:["Ask questions about each other (e.g. 'What's their guilty pleasure?')","Both write answers secretly","Reveal simultaneously — matching answers score a point","10 questions per round","Most matching answers wins"],variations:["Friendship edition: best friends compete","Stranger edition: paired with someone you just met","Speed version: 5 seconds to write"],scoringMethod:"1 point per matching answer. Most matches wins.",notes:"The wrong answers are funnier than the right ones",safetyNote:"Keep questions light and fun. Skip anything too personal.",icon:"💑",featured:false,popularityScore:82},
  {id:"a24",slug:"dare-or-drink-tower",title:"Dare Tower",panelType:"adult",minPlayers:3,maxPlayers:10,category:"Playful Dares",tags:["competitive","funny","seated","indoor-small","drinking-optional"],ageGroup:"18+",durationMinutes:25,energyLevel:"Low",accessories:["Deck of cards"],setupInstructions:"Assign a dare/rule to each card value before starting.",rules:["Draw a card from the deck","Perform the dare/rule associated with that card value","Or take a penalty (drink, do pushups, etc.)","Example rules: Ace = make a rule, King = categories, Queen = question master","Game ends when all cards drawn or someone concedes"],variations:["Create custom rule cards","Increasing intensity as the deck shrinks","Team version: alternate draws"],scoringMethod:"Last player standing or most dares completed wins",notes:"Customize the card meanings for your group",safetyNote:"All dares must be consensual. Skip option always available.",icon:"🗼",featured:false,popularityScore:81},
  {id:"a25",slug:"impression-impersonation",title:"Couple Impersonation",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Laugh Challenges",tags:["no-accessories","funny","high-energy","quick"],ageGroup:"18+",durationMinutes:15,energyLevel:"Medium",accessories:[],setupInstructions:"Pairs volunteer or are randomly selected.",rules:["A pair is selected","Another pair (or the group) assigns them a famous couple to impersonate","They must have a 1-minute 'conversation' as that couple","Group votes on accuracy, humor, and commitment","Best impersonation wins the round"],variations:["Movie couple scenes","Fictional couples from TV shows","Impersonate other couples in the room (with consent!)"],scoringMethod:"Group vote on best performance",notes:"The worse the impression, the funnier it usually is",safetyNote:"Only impersonate present people with their enthusiastic permission.",icon:"🎭",featured:false,popularityScore:79},
  {id:"a26",slug:"text-message-roulette",title:"Text Message Roulette",panelType:"adult",minPlayers:3,maxPlayers:10,category:"Bold Challenges",tags:["funny","quick","seated","indoor-small"],ageGroup:"18+",durationMinutes:15,energyLevel:"Low",accessories:["Phones"],setupInstructions:"Everyone has their phone unlocked and ready.",rules:["Group collectively composes a text message","The selected player must send it to a contact chosen at random from their phone","Or: group picks which contact to send to","Read the reply out loud","Rotate who sends next"],variations:["Group writes the text, player picks who receives it","Photo roulette: send a silly selfie to a random contact","Voice note roulette"],scoringMethod:"Funniest reply wins. Best overall reactions = party MVP.",notes:"Choose messages that are harmless and funny, not damaging",safetyNote:"Never send anything hurtful, misleading about emergencies, or relationship-damaging. Player has absolute veto.",icon:"📩",featured:false,popularityScore:80},
  {id:"a27",slug:"act-out-the-date",title:"Act Out the Worst Date",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Roleplay Prompts",tags:["funny","high-energy","icebreaker"],ageGroup:"18+",durationMinutes:20,energyLevel:"Medium",accessories:[],setupInstructions:"Two volunteers become 'daters'. Others are the audience.",rules:["Two players are assigned a 'worst date' scenario","They must act it out for 2 minutes","Scenarios: 'Your date talks only about their ex', 'Your date is a conspiracy theorist'","Audience votes on most dramatic performance","Switch pairs each round"],variations:["Best date vs. worst date comparison","Audience shouts plot twists mid-scene","Speed dating: 30 seconds per scenario"],scoringMethod:"Audience vote for funniest scene",notes:"The more committed the acting, the better",safetyNote:"Keep scenarios humorous, not based on real traumas or targeting anyone present.",icon:"🎬",featured:false,popularityScore:79},
  {id:"a28",slug:"rapid-fire-questions",title:"Rapid Fire: Cheeky Edition",panelType:"adult",minPlayers:2,maxPlayers:10,category:"Cheeky Questions",tags:["no-accessories","quick","seated","indoor-small","funny","icebreaker","beginner","low-energy"],ageGroup:"18+",durationMinutes:10,energyLevel:"Low",accessories:[],setupInstructions:"Face each other. Timer ready.",rules:["One player faces rapid-fire cheeky questions for 60 seconds","Must answer immediately — no pausing longer than 3 seconds","Questions range from silly to bold","Hesitate or refuse = 1 point lost","Most honest/funniest answers = most points"],variations:["Lie detector: group votes if they believe the answer","Themed rounds: dating, secrets, preferences","Hot seat: everyone asks one question each"],scoringMethod:"Most answered within time limit wins",notes:"Speed makes people say the funniest things",safetyNote:"All questions should be playful. Player can pass without penalty if truly uncomfortable.",icon:"⚡",featured:false,popularityScore:82},
  {id:"a29",slug:"partner-trivia",title:"How Well Do You Know Me?",panelType:"adult",minPlayers:4,maxPlayers:12,category:"Chemistry Games",tags:["seated","competitive","team-based","funny","indoor-small"],ageGroup:"18+",durationMinutes:20,energyLevel:"Low",accessories:["Paper","Pens"],setupInstructions:"Pairs sit together with paper and pens.",rules:["One partner answers a question about themselves secretly on paper","The other partner guesses their answer out loud","Matching = 1 point","10 questions per round","Swap who answers and who guesses halfway through"],variations:["Strangers edition: pair people who barely know each other","Progressively harder questions","Speed round: 5 seconds to guess"],scoringMethod:"Most matching answers wins 'Best Connection' title",notes:"The mismatches are the entertaining part",safetyNote:"Questions should be fun and light, not probing into sensitive territory.",icon:"🧠",featured:false,popularityScore:81},
  {id:"a30",slug:"silent-disco-challenge",title:"Silent Disco Challenge",panelType:"adult",minPlayers:3,maxPlayers:15,category:"Bold Challenges",tags:["high-energy","funny","no-accessories"],ageGroup:"18+",durationMinutes:15,energyLevel:"High",accessories:["Phone with headphones per player"],setupInstructions:"Everyone puts in their own headphones playing different songs.",rules:["Everyone plays a different song on their headphones","Dance as if you're at a club — to YOUR music","Others can't hear what you're dancing to","Random stops: everyone must explain what song they were dancing to","Vote for best dancer, most committed, funniest"],variations:["Genre assigned: everyone gets a different genre","Sync challenge: try to dance to someone else's rhythm without hearing it","Musical statues with individual headphones"],scoringMethod:"Vote on best dancer across categories",notes:"Watching people dance to music you can't hear is peak comedy",safetyNote:"Watch your surroundings — you can't hear others!",icon:"🎧",featured:false,popularityScore:83},
];


// ============================================================
// PARTY HACKS DATA
// ============================================================

const PARTY_HACKS = [
  {id:"ph1",title:"How to Break the Ice Quickly",icon:"🧊",phase:"before",content:"Start with a low-stakes group game in the first 15 minutes. Two Truths & A Lie or Word Association gets everyone talking without pressure. Greet every guest personally and introduce them to at least one other person immediately. Have a conversation-starter question written on a board near the entrance."},
  {id:"ph2",title:"How to Divide Teams Fairly",icon:"⚖️",phase:"before",content:"Use the 'snake draft' method: alternate team captains pick players, but reverse the order each round. Or go random — deal playing cards, odds vs evens. Avoid letting close friends always team up; mixed teams create better energy and new connections."},
  {id:"ph3",title:"How to Keep Energy High",icon:"⚡",phase:"during",content:"Alternate between high-energy and low-energy games. Never play two seated games in a row. Have a 'hype song' playlist ready to blast between activities. Sugar helps — time snack breaks strategically. Watch for energy dips around the 90-minute mark and deploy your best game then."},
  {id:"ph4",title:"How to Avoid Awkward Silences",icon:"🤐",phase:"during",content:"Keep a list of backup questions on your phone. Use 'Would You Rather' as a fill-in between activities. Assign a co-host to help maintain conversation. Background music should always be playing — silence amplifies awkwardness. If a game falls flat, pivot immediately. Don't try to salvage it."},
  {id:"ph5",title:"Music Flow Tips",icon:"🎵",phase:"during",content:"Start with chill background music during arrivals. Build energy with upbeat tracks as games begin. Match music to game energy. Have themed playlists ready. Lower volume during talking games, raise it during physical ones. End the night with feel-good classics everyone can sing along to."},
  {id:"ph6",title:"Food & Snack Timing",icon:"🍕",phase:"before",content:"Have snacks ready when guests arrive — hungry people are grumpy people. Serve main food 45-60 minutes in. Keep finger foods available throughout. Avoid messy foods during games. Sweet snacks boost energy during the mid-party dip. Always have water easily accessible."},
  {id:"ph7",title:"Lighting Ideas",icon:"💡",phase:"before",content:"Dim overhead lights and use warm lamps, string lights, or LED strips. Colored bulbs create instant party vibes. Candles add ambiance for smaller gatherings (use battery-operated for safety). For game rounds, bright enough to read cards but dim enough to feel festive."},
  {id:"ph8",title:"Backup Games If the Vibe Drops",icon:"🆘",phase:"during",content:"Always have 3 emergency games ready. If energy drops: (1) Never Have I Ever requires zero setup. (2) Musical Chairs gets people moving instantly. (3) Most Likely To sparks conversation. Read the room — sometimes people just need a 10-minute chat break, not another game."},
  {id:"ph9",title:"Host Checklist",icon:"✅",phase:"before",content:"Pre-party: clean up, set up game area, prepare snacks, charge speakers, test lighting, prepare game materials, share WiFi password visibly, have extra phone chargers. During: greet everyone, start first game early, manage energy flow, check drink levels. After: thank guests, share photos, start cleanup."},
  {id:"ph10",title:"Cleanup Hacks",icon:"🧹",phase:"after",content:"Use paper plates and cups — eco-friendly ones if possible. Set up a clear trash area with labeled bins. Do a 'lightning round cleanup' — everyone helps for exactly 10 minutes with music blasting. Clean as you go during the party. A tidy party space between games keeps the vibe up."},
  {id:"ph11",title:"Safety & Consent Tips for 18+ Parties",icon:"🛡️",phase:"during",content:"Set the tone early: 'Everyone can skip any dare or question, no explanation needed.' Have non-alcoholic options always available. Watch for anyone looking uncomfortable and offer an out. Establish a safe word or signal that means 'I want to sit this one out.' Never film or photograph without permission. Ensure everyone has a safe way home."},
  {id:"ph12",title:"Noise & Neighbor Etiquette",icon:"🔇",phase:"before",content:"Give neighbors a heads-up before the party. Set a hard volume cap after 10pm (or earlier depending on your area). Move high-energy games earlier in the evening. Close windows during loud moments. Have a 'quiet games' rotation ready for later hours. Be the neighbor you'd want to live next to."},
  {id:"ph13",title:"Small Apartment Hosting Tricks",icon:"🏠",phase:"before",content:"Push furniture to walls to maximize floor space. Use vertical space: hang decorations high. Seated games work better in tight spaces. Set up a coat/bag area in a bedroom. Stagger invites if space is truly limited — quality over quantity. A balcony or patio extends your usable area."},
  {id:"ph14",title:"Budget Party Ideas",icon:"💰",phase:"before",content:"DIY decorations from what you have. Potluck format: each guest brings a dish or drinks. Free games that need no accessories: charades, storytelling, word games. Use phones for timers, scorekeeping, and music. String lights from a previous holiday add instant ambiance. Focus on people, not production value."},
  {id:"ph15",title:"Intro Rounds That Actually Work",icon:"👋",phase:"during",content:"Skip 'tell us about yourself' — it's boring. Try: 'Your name + the worst movie you secretly love.' Or: 'Your name + a talent you never use.' Give everyone 10 seconds max. Make it a round so nobody feels singled out. Laugh together at the answers — instant bonding."},
  {id:"ph16",title:"Crowd Reading Tips",icon:"👀",phase:"during",content:"Watch body language: crossed arms, phone checking, and glancing at the door mean energy is low. Listen for conversation volume — declining volume means declining interest. Check in: 'Ready for the next game or need a break?' Let the crowd guide the pace. The best hosts are flexible."},
  {id:"ph17",title:"Emergency Vibe Savers",icon:"🚨",phase:"during",content:"If energy tanks: blast a universally loved song and start a sing-along. Break out dessert or a surprise snack. Switch from competitive to collaborative games. Tell a funny personal story. Suggest a 5-minute phone break (people secretly want to check their phones). Sometimes just changing the music is enough."},
  {id:"ph18",title:"Playlist Flow",icon:"🎧",phase:"before",content:"Arrival (30 min): Chill indie, lo-fi, acoustic. Warm-up (30 min): Pop hits, feel-good tracks. Peak party (60+ min): Dance hits, high energy. Wind-down (30 min): Classic sing-alongs, nostalgic hits. End of night: Soft, warm, closing vibes. Pre-build playlists so you're not DJing all night."},
];


// ============================================================
// TRUTH OR DARE CARD DECKS
// ============================================================

const TRUTH_CARDS = {
  family: [
    "What's the most embarrassing thing your parent caught you doing?",
    "What's the longest you've gone without showering?",
    "Who in this room would you want as a teammate in a zombie apocalypse?",
    "What's the worst gift you've ever received but pretended to like?",
    "If you could swap lives with anyone here for a day, who?",
    "What's a skill you pretend to have but actually don't?",
    "What's the silliest thing you've ever been afraid of?",
    "What's a rule you always break?",
    "Who was your most embarrassing celebrity crush?",
    "What's the worst food you've ever eaten to be polite?",
  ],
  adult: [
    "What's the most embarrassing thing on your phone right now?",
    "What's the boldest thing you've ever done on a date?",
    "Have you ever sent a text to the wrong person? What happened?",
    "What's your most irrational dealbreaker in dating?",
    "What's a secret talent you only reveal after midnight?",
    "Who in this room would you most want to be stuck in an elevator with?",
    "What's the worst pickup line you've ever used or received?",
    "What's something you've done that you'd never tell your parents?",
    "What's your guilty pleasure that you're secretly proud of?",
    "If you could date any fictional character, who?",
  ]
};

const DARE_CARDS = {
  family: [
    "Do your best impression of someone in this room",
    "Speak in an accent for the next 3 rounds",
    "Do 10 jumping jacks right now",
    "Let someone draw on your face with a washable marker",
    "Sing the chorus of any song at full volume",
    "Talk without closing your mouth for 30 seconds",
    "Do your best robot dance for 20 seconds",
    "Let the group pick a new nickname for you — use it all night",
    "Balance a spoon on your nose for 15 seconds",
    "Act out a movie scene — others guess the movie",
  ],
  adult: [
    "Send a compliment to the 3rd person in your recent texts",
    "Do your best 'smoldering look' and hold it for 10 seconds",
    "Let the person to your right post anything on your social media story",
    "Give a dramatic toast to the person across from you",
    "Call a friend and sing happy birthday to them (even if it's not their birthday)",
    "Show the group your most-used emoji — explain why",
    "Do a dramatic slow-motion walk across the room",
    "Give the person on your left the most poetic compliment you can",
    "Show the last photo you took on your phone",
    "Do your best impression of a celebrity ordering fast food",
  ]
};

const CHALLENGE_PROMPTS = [
  "Try to make someone laugh in 10 seconds using only facial expressions",
  "Name 5 movies starting with the same letter in 15 seconds",
  "Do an interpretive dance of your morning routine",
  "Give a 30-second motivational speech about potatoes",
  "List 10 animals in alphabetical order in 30 seconds",
  "Describe your life using only 3 emojis",
  "Imitate 3 different animals — group guesses each one",
  "Recite a nursery rhyme in a dramatic movie trailer voice",
  "Mime opening an increasingly difficult series of doors",
  "Tell a 30-second story where every sentence starts with the next letter of the alphabet",
];


// ============================================================
// LOCAL STORAGE HELPERS
// ============================================================

function loadStorage(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function saveStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}


// ============================================================
// ICONS (SVG Components)
// ============================================================

const Icons = {
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  Heart: ({filled}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>,
  Moon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>,
  Sun: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>,
  ArrowLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Zap: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Minus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>,
  Shuffle: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Play: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  Pause: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  RotateCcw: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>,
};

// ============================================================
// CONFETTI ANIMATION
// ============================================================
const Confetti = ({ active }) => {
  if (!active) return null;
  const pieces = Array.from({ length: 50 }, (_, i) => {
    const colors = ['#FF6B6B','#4ECDC4','#45B7D1','#FFA07A','#98D8C8','#F7DC6F','#BB8FCE','#85C1E9'];
    const color = colors[i % colors.length];
    const left = Math.random() * 100;
    const delay = Math.random() * 2;
    const duration = 2 + Math.random() * 2;
    const size = 6 + Math.random() * 6;
    return (
      <div key={i} style={{
        position: 'fixed', top: -20, left: `${left}%`, width: size, height: size,
        backgroundColor: color, borderRadius: Math.random() > 0.5 ? '50%' : '2px',
        animation: `confettiFall ${duration}s ease-in ${delay}s forwards`,
        zIndex: 9999, pointerEvents: 'none',
        transform: `rotate(${Math.random() * 360}deg)`,
      }} />
    );
  });
  return <>{pieces}</>;
};


// ============================================================
// MAIN APP COMPONENT
// ============================================================

export default function HousePartyFun() {
  // Navigation
  const [page, setPage] = useState("home");
  const [prevPages, setPrevPages] = useState([]);

  // Core state
  const [selectedPanel, setSelectedPanel] = useState(() => loadStorage(STORAGE_KEYS.panel, null));
  const [playerCount, setPlayerCount] = useState(() => loadStorage(STORAGE_KEYS.players, null));
  const [darkMode, setDarkMode] = useState(() => loadStorage(STORAGE_KEYS.theme, true));
  const [favorites, setFavorites] = useState(() => loadStorage(STORAGE_KEYS.favorites, []));
  const [recentGames, setRecentGames] = useState(() => loadStorage(STORAGE_KEYS.recent, []));
  const [partyPlan, setPartyPlan] = useState(() => loadStorage(STORAGE_KEYS.plan, []));
  const [completedGames, setCompletedGames] = useState(() => loadStorage(STORAGE_KEYS.completed, []));
  const [notes, setNotes] = useState(() => loadStorage(STORAGE_KEYS.notes, {}));
  const [ageVerified, setAgeVerified] = useState(() => loadStorage(STORAGE_KEYS.ageVerified, false));

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showAgeGate, setShowAgeGate] = useState(false);

  // Scoreboard state
  const [scoreboardPlayers, setScoreboardPlayers] = useState(() => loadStorage(STORAGE_KEYS.scoreboard, []));
  const [newPlayerName, setNewPlayerName] = useState("");

  // Toolkit state
  const [activeTool, setActiveTool] = useState(null);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerRemaining, setTimerRemaining] = useState(60);
  const [spinnerResult, setSpinnerResult] = useState(null);
  const [spinnerSpinning, setSpinnerSpinning] = useState(false);
  const [drawnCard, setDrawnCard] = useState(null);
  const [cardType, setCardType] = useState("truth");
  const [notepadText, setNotepadText] = useState(() => loadStorage("hpf_notepad", ""));

  // Persist state
  useEffect(() => { saveStorage(STORAGE_KEYS.panel, selectedPanel); }, [selectedPanel]);
  useEffect(() => { saveStorage(STORAGE_KEYS.players, playerCount); }, [playerCount]);
  useEffect(() => { saveStorage(STORAGE_KEYS.theme, darkMode); }, [darkMode]);
  useEffect(() => { saveStorage(STORAGE_KEYS.favorites, favorites); }, [favorites]);
  useEffect(() => { saveStorage(STORAGE_KEYS.recent, recentGames); }, [recentGames]);
  useEffect(() => { saveStorage(STORAGE_KEYS.plan, partyPlan); }, [partyPlan]);
  useEffect(() => { saveStorage(STORAGE_KEYS.completed, completedGames); }, [completedGames]);
  useEffect(() => { saveStorage(STORAGE_KEYS.notes, notes); }, [notes]);
  useEffect(() => { saveStorage(STORAGE_KEYS.scoreboard, scoreboardPlayers); }, [scoreboardPlayers]);
  useEffect(() => { saveStorage(STORAGE_KEYS.ageVerified, ageVerified); }, [ageVerified]);
  useEffect(() => { saveStorage("hpf_notepad", notepadText); }, [notepadText]);

  // Timer
  useEffect(() => {
    if (!timerRunning || timerRemaining <= 0) {
      if (timerRemaining <= 0 && timerRunning) {
        setTimerRunning(false);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
      return;
    }
    const interval = setInterval(() => setTimerRemaining(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timerRemaining]);

  // Navigation helpers
  const navigate = useCallback((newPage) => {
    setPrevPages(p => [...p, page]);
    setPage(newPage);
    window.scrollTo(0, 0);
  }, [page]);

  const goBack = useCallback(() => {
    if (prevPages.length > 0) {
      const prev = prevPages[prevPages.length - 1];
      setPrevPages(p => p.slice(0, -1));
      setPage(prev);
    } else {
      setPage("home");
    }
    window.scrollTo(0, 0);
  }, [prevPages]);

  // Game helpers
  const toggleFavorite = useCallback((gameId) => {
    setFavorites(f => f.includes(gameId) ? f.filter(id => id !== gameId) : [...f, gameId]);
  }, []);

  const addToPartyPlan = useCallback((gameId) => {
    if (!partyPlan.includes(gameId)) {
      setPartyPlan(p => [...p, gameId]);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }, [partyPlan]);

  const removeFromPartyPlan = useCallback((gameId) => {
    setPartyPlan(p => p.filter(id => id !== gameId));
  }, []);

  const openGame = useCallback((game) => {
    setSelectedGame(game);
    setRecentGames(r => {
      const filtered = r.filter(id => id !== game.id);
      return [game.id, ...filtered].slice(0, 20);
    });
    navigate("gameDetail");
  }, [navigate]);

  // Filtered games
  const filteredGames = useMemo(() => {
    let games = GAMES_DB;
    if (selectedPanel === "family") games = games.filter(g => g.panelType === "family");
    if (selectedPanel === "adult") games = games.filter(g => g.panelType === "adult");
    if (playerCount) {
      const count = playerCount === "4+" ? 99 : parseInt(playerCount);
      games = games.filter(g => g.minPlayers <= count && (playerCount === "4+" || g.maxPlayers >= count));
    }
    if (activeFilters.length > 0) {
      games = games.filter(g => activeFilters.every(f => g.tags.includes(f)));
    }
    if (activeCategory) {
      games = games.filter(g => g.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      games = games.filter(g =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.tags.some(t => t.includes(q))
      );
    }
    return games.sort((a, b) => b.popularityScore - a.popularityScore);
  }, [selectedPanel, playerCount, activeFilters, activeCategory, searchQuery]);

  const randomGame = useCallback(() => {
    const pool = filteredGames.length > 0 ? filteredGames : GAMES_DB;
    const game = pool[Math.floor(Math.random() * pool.length)];
    openGame(game);
  }, [filteredGames, openGame]);

  // Scoreboard helpers
  const addPlayer = useCallback(() => {
    if (newPlayerName.trim()) {
      setScoreboardPlayers(p => [...p, { name: newPlayerName.trim(), score: 0, penalties: 0, bonuses: 0 }]);
      setNewPlayerName("");
    }
  }, [newPlayerName]);

  const updateScore = useCallback((index, delta) => {
    setScoreboardPlayers(p => p.map((pl, i) => i === index ? { ...pl, score: pl.score + delta } : pl));
  }, []);

  const removePlayer = useCallback((index) => {
    setScoreboardPlayers(p => p.filter((_, i) => i !== index));
  }, []);

  // Spinner
  const spin = useCallback(() => {
    if (scoreboardPlayers.length < 2) return;
    setSpinnerSpinning(true);
    setSpinnerResult(null);
    setTimeout(() => {
      const winner = scoreboardPlayers[Math.floor(Math.random() * scoreboardPlayers.length)];
      setSpinnerResult(winner.name);
      setSpinnerSpinning(false);
    }, 2000);
  }, [scoreboardPlayers]);

  // Card drawer
  const drawCard = useCallback(() => {
    const deck = cardType === "truth"
      ? TRUTH_CARDS[selectedPanel === "adult" ? "adult" : "family"]
      : cardType === "dare"
      ? DARE_CARDS[selectedPanel === "adult" ? "adult" : "family"]
      : CHALLENGE_PROMPTS;
    setDrawnCard(deck[Math.floor(Math.random() * deck.length)]);
  }, [cardType, selectedPanel]);

  // Team creator
  const [teamCount, setTeamCount] = useState(2);
  const createTeams = useCallback(() => {
    if (scoreboardPlayers.length < 2) return [];
    const shuffled = [...scoreboardPlayers].sort(() => Math.random() - 0.5);
    const teams = Array.from({ length: teamCount }, () => []);
    shuffled.forEach((p, i) => teams[i % teamCount].push(p));
    return teams;
  }, [scoreboardPlayers, teamCount]);
  const [generatedTeams, setGeneratedTeams] = useState([]);


  // ============================================================
  // STYLES
  // ============================================================

  const theme = darkMode ? {
    bg: "#0a0a0f", bgCard: "#14141f", bgCardHover: "#1a1a2e", bgInput: "#1a1a2e",
    text: "#e8e6f0", textMuted: "#8a87a0", textAccent: "#b8b5cc",
    primary: "#7c3aed", primaryGlow: "rgba(124,58,237,0.3)", primaryLight: "#a78bfa",
    secondary: "#06b6d4", secondaryGlow: "rgba(6,182,212,0.2)",
    accent: "#f43f5e", accentGlow: "rgba(244,63,94,0.2)",
    success: "#10b981", warning: "#f59e0b", border: "#2a2a3e",
    gradient1: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
    gradient2: "linear-gradient(135deg, #f43f5e 0%, #f59e0b 100%)",
    gradient3: "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
    shadow: "0 4px 24px rgba(0,0,0,0.4)",
  } : {
    bg: "#faf9fe", bgCard: "#ffffff", bgCardHover: "#f5f3ff", bgInput: "#f0eef5",
    text: "#1a1625", textMuted: "#6b6580", textAccent: "#4a4560",
    primary: "#7c3aed", primaryGlow: "rgba(124,58,237,0.15)", primaryLight: "#a78bfa",
    secondary: "#0891b2", secondaryGlow: "rgba(8,145,178,0.1)",
    accent: "#e11d48", accentGlow: "rgba(225,29,72,0.1)",
    success: "#059669", warning: "#d97706", border: "#e5e1f0",
    gradient1: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
    gradient2: "linear-gradient(135deg, #f43f5e 0%, #f59e0b 100%)",
    gradient3: "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
    shadow: "0 4px 24px rgba(0,0,0,0.08)",
  };

  const baseStyles = {
    container: { minHeight: '100vh', background: theme.bg, color: theme.text, fontFamily: "'Outfit', 'Nunito', sans-serif", paddingBottom: 80, transition: 'background 0.3s, color 0.3s' },
    card: { background: theme.bgCard, borderRadius: 16, border: `1px solid ${theme.border}`, padding: 20, transition: 'all 0.2s', cursor: 'pointer' },
    button: { padding: '12px 24px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 15, transition: 'all 0.2s', fontFamily: 'inherit' },
    primaryBtn: { background: theme.gradient1, color: '#fff', boxShadow: `0 4px 16px ${theme.primaryGlow}` },
    secondaryBtn: { background: theme.bgCard, color: theme.text, border: `1px solid ${theme.border}` },
    input: { background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 12, padding: '12px 16px', color: theme.text, fontSize: 15, fontFamily: 'inherit', outline: 'none', width: '100%' },
    chip: { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s', border: `1px solid ${theme.border}` },
    page: { maxWidth: 900, margin: '0 auto', padding: '0 16px' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', position: 'sticky', top: 0, background: theme.bg, zIndex: 100, borderBottom: `1px solid ${theme.border}` },
    bottomBar: { position: 'fixed', bottom: 0, left: 0, right: 0, background: theme.bgCard, borderTop: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-around', padding: '8px 0', zIndex: 100 },
    navBtn: (active) => ({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 11, color: active ? theme.primary : theme.textMuted, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', fontFamily: 'inherit' }),
  };


  // ============================================================
  // RENDER HELPERS
  // ============================================================

  const GameCard = ({ game, compact }) => (
    <div
      style={{ ...baseStyles.card, padding: compact ? 14 : 20 }}
      onClick={() => openGame(game)}
      onMouseEnter={e => e.currentTarget.style.background = theme.bgCardHover}
      onMouseLeave={e => e.currentTarget.style.background = theme.bgCard}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: compact ? 28 : 36 }}>{game.icon}</div>
        <button
          onClick={e => { e.stopPropagation(); toggleFavorite(game.id); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: favorites.includes(game.id) ? theme.accent : theme.textMuted, padding: 4 }}
        >
          <Icons.Heart filled={favorites.includes(game.id)} />
        </button>
      </div>
      <h3 style={{ fontSize: compact ? 15 : 17, fontWeight: 700, marginTop: 8, marginBottom: 4 }}>{game.title}</h3>
      <p style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>{game.category}</p>
      <div style={{ display: 'flex', gap: 12, fontSize: 12, color: theme.textMuted, flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icons.Users /> {game.minPlayers}-{game.maxPlayers}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icons.Clock /> {game.durationMinutes}m</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Icons.Zap /> {game.energyLevel}</span>
      </div>
      {game.panelType === "adult" && (
        <span style={{ ...baseStyles.chip, marginTop: 8, background: theme.accentGlow, color: theme.accent, border: `1px solid ${theme.accent}30`, fontSize: 11, padding: '3px 10px' }}>18+</span>
      )}
    </div>
  );


  // ============================================================
  // PAGE: HOME
  // ============================================================

  const HomePage = () => (
    <div style={baseStyles.page}>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '40px 0 32px', position: 'relative' }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🎉</div>
        <h1 style={{ fontSize: 36, fontWeight: 900, background: theme.gradient1, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8, lineHeight: 1.2 }}>
          House Party Fun
        </h1>
        <p style={{ fontSize: 17, color: theme.textMuted, maxWidth: 400, margin: '0 auto', lineHeight: 1.5 }}>
          Games, dares, laughs, and unforgettable party moments.
        </p>
      </div>

      {/* Panel Selection */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div
          style={{ ...baseStyles.card, textAlign: 'center', padding: 24, border: `2px solid ${selectedPanel === 'family' ? theme.primary : theme.border}`, position: 'relative', overflow: 'hidden' }}
          onClick={() => { setSelectedPanel('family'); navigate('choosePanel'); }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: theme.gradient3 }} />
          <div style={{ fontSize: 40, marginBottom: 8 }}>👨‍👩‍👧‍👦</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Family & Friends</h3>
          <p style={{ fontSize: 12, color: theme.textMuted }}>Fun for all ages. 50+ games ready to play!</p>
        </div>
        <div
          style={{ ...baseStyles.card, textAlign: 'center', padding: 24, border: `2px solid ${selectedPanel === 'adult' ? theme.accent : theme.border}`, position: 'relative', overflow: 'hidden' }}
          onClick={() => {
            if (!ageVerified) { setShowAgeGate(true); return; }
            setSelectedPanel('adult');
            navigate('choosePanel');
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: theme.gradient2 }} />
          <div style={{ fontSize: 40, marginBottom: 8 }}>🔥</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>18+ Party</h3>
          <p style={{ fontSize: 12, color: theme.textMuted }}>Bold, cheeky & consent-based. 30+ games!</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn, flex: 1, minWidth: 140 }} onClick={() => { if (selectedPanel) navigate('choosePanel'); }}>
          🚀 Start the Party
        </button>
        <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, flex: 1, minWidth: 140 }} onClick={() => navigate('games')}>
          🎮 Browse Games
        </button>
      </div>

      {/* Random Game */}
      <button
        style={{ ...baseStyles.button, width: '100%', marginBottom: 24, background: theme.gradient2, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 4px 16px ${theme.accentGlow}` }}
        onClick={randomGame}
      >
        <Icons.Shuffle /> Surprise Me — Random Game!
      </button>

      {/* Party Hacks Highlight */}
      <div
        style={{ ...baseStyles.card, background: `linear-gradient(135deg, ${theme.primaryGlow}, ${theme.secondaryGlow})`, border: `1px solid ${theme.primary}30`, padding: 24, marginBottom: 24, cursor: 'pointer' }}
        onClick={() => navigate('partyHacks')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 36 }}>💡</div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Party Hacks</h3>
            <p style={{ fontSize: 13, color: theme.textMuted }}>Hosting tips, vibe savers, playlist flow, and more.</p>
          </div>
        </div>
      </div>

      {/* Featured Games */}
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>⭐ Featured Games</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
        {GAMES_DB.filter(g => g.featured).slice(0, 6).map(g => (
          <GameCard key={g.id} game={g} compact />
        ))}
      </div>

      {/* Quick Toolkit */}
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>🧰 Party Toolkit</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
        {[
          { icon: '⏱️', label: 'Timer', tool: 'timer' },
          { icon: '📊', label: 'Scoreboard', tool: 'scoreboard' },
          { icon: '🎡', label: 'Spinner', tool: 'spinner' },
          { icon: '🃏', label: 'Card Draw', tool: 'cards' },
          { icon: '👥', label: 'Teams', tool: 'teams' },
          { icon: '📝', label: 'Notepad', tool: 'notepad' },
        ].map(t => (
          <div
            key={t.tool}
            style={{ ...baseStyles.card, textAlign: 'center', padding: 16, cursor: 'pointer' }}
            onClick={() => { setActiveTool(t.tool); navigate('toolkit'); }}
          >
            <div style={{ fontSize: 28 }}>{t.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{t.label}</div>
          </div>
        ))}
      </div>
    </div>
  );


  // ============================================================
  // PAGE: CHOOSE PANEL (Player Count)
  // ============================================================

  const ChoosePanelPage = () => (
    <div style={baseStyles.page}>
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>How many people are playing?</h2>
        <p style={{ color: theme.textMuted, marginBottom: 32 }}>We'll show the best games for your group size.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, maxWidth: 400, margin: '0 auto' }}>
          {[{ val: "2", label: "2 Players", icon: "👫" }, { val: "3", label: "3 Players", icon: "👨‍👩‍👦" }, { val: "4", label: "4 Players", icon: "👨‍👩‍👧‍👦" }, { val: "4+", label: "More than 4", icon: "🎉" }].map(opt => (
            <div
              key={opt.val}
              style={{ ...baseStyles.card, textAlign: 'center', padding: 24, border: `2px solid ${playerCount === opt.val ? theme.primary : theme.border}` }}
              onClick={() => { setPlayerCount(opt.val); navigate('games'); }}
            >
              <div style={{ fontSize: 36, marginBottom: 8 }}>{opt.icon}</div>
              <div style={{ fontWeight: 700 }}>{opt.label}</div>
            </div>
          ))}
        </div>
        <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, marginTop: 24 }} onClick={() => navigate('games')}>
          Skip — Show All Games
        </button>
      </div>
    </div>
  );


  // ============================================================
  // PAGE: GAMES BROWSER
  // ============================================================

  const GamesPage = () => {
    const categories = selectedPanel === "adult" ? ADULT_CATEGORIES : selectedPanel === "family" ? FAMILY_CATEGORIES : [...FAMILY_CATEGORIES, ...ADULT_CATEGORIES];
    return (
      <div style={baseStyles.page}>
        <div style={{ padding: '16px 0' }}>
          {/* Search */}
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textMuted }}><Icons.Search /></div>
            <input
              style={{ ...baseStyles.input, paddingLeft: 42 }}
              placeholder="Search games..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Panel toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {[{val:null,label:'All'},{val:'family',label:'👨‍👩‍👧‍👦 Family'},{val:'adult',label:'🔥 18+'}].map(p => (
              <button key={String(p.val)} style={{ ...baseStyles.chip, background: selectedPanel === p.val ? theme.primary : theme.bgInput, color: selectedPanel === p.val ? '#fff' : theme.text }}
                onClick={() => {
                  if (p.val === 'adult' && !ageVerified) { setShowAgeGate(true); return; }
                  setSelectedPanel(p.val);
                }}>
                {p.label}
              </button>
            ))}
          </div>

          {/* Categories */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12, marginBottom: 12, WebkitOverflowScrolling: 'touch' }}>
            <button style={{ ...baseStyles.chip, background: !activeCategory ? theme.primary : theme.bgInput, color: !activeCategory ? '#fff' : theme.text, whiteSpace: 'nowrap' }}
              onClick={() => setActiveCategory(null)}>All</button>
            {categories.map(c => (
              <button key={c} style={{ ...baseStyles.chip, background: activeCategory === c ? theme.primary : theme.bgInput, color: activeCategory === c ? '#fff' : theme.text, whiteSpace: 'nowrap' }}
                onClick={() => setActiveCategory(activeCategory === c ? null : c)}>{c}</button>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 12, marginBottom: 16, WebkitOverflowScrolling: 'touch' }}>
            {FILTERS.map(f => (
              <button key={f.id} style={{ ...baseStyles.chip, background: activeFilters.includes(f.id) ? theme.secondaryGlow : theme.bgInput, color: activeFilters.includes(f.id) ? theme.secondary : theme.textMuted, border: `1px solid ${activeFilters.includes(f.id) ? theme.secondary : theme.border}`, whiteSpace: 'nowrap', fontSize: 12 }}
                onClick={() => setActiveFilters(af => af.includes(f.id) ? af.filter(x => x !== f.id) : [...af, f.id])}>
                {f.icon} {f.label}
              </button>
            ))}
          </div>

          {/* Results count + random */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ color: theme.textMuted, fontSize: 14 }}>{filteredGames.length} games found</span>
            <button style={{ ...baseStyles.chip, background: theme.gradient2, color: '#fff', border: 'none' }} onClick={randomGame}>
              <Icons.Shuffle /> Random
            </button>
          </div>

          {/* Game Grid */}
          {filteredGames.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: theme.textMuted }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <p>No games match your filters. Try adjusting your criteria!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              {filteredGames.map(g => <GameCard key={g.id} game={g} />)}
            </div>
          )}
        </div>
      </div>
    );
  };


  // ============================================================
  // PAGE: GAME DETAIL
  // ============================================================

  const GameDetailPage = () => {
    if (!selectedGame) return null;
    const g = selectedGame;
    const gameNote = notes[g.id] || "";
    return (
      <div style={baseStyles.page}>
        <div style={{ padding: '16px 0' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>{g.icon}</div>
            <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>{g.title}</h1>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              <span style={{ ...baseStyles.chip, background: theme.primaryGlow, color: theme.primaryLight }}>{g.category}</span>
              {g.panelType === "adult" && <span style={{ ...baseStyles.chip, background: theme.accentGlow, color: theme.accent }}>18+</span>}
              <span style={baseStyles.chip}>{g.ageGroup}</span>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 24 }}>
            {[
              { label: 'Players', value: `${g.minPlayers}-${g.maxPlayers}`, icon: '👥' },
              { label: 'Duration', value: `${g.durationMinutes}m`, icon: '⏱️' },
              { label: 'Energy', value: g.energyLevel, icon: '⚡' },
              { label: 'Difficulty', value: g.accessories.length === 0 ? 'Easy' : 'Medium', icon: '🎯' },
            ].map(s => (
              <div key={s.label} style={{ ...baseStyles.card, textAlign: 'center', padding: 12 }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: theme.textMuted }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Accessories */}
          {g.accessories.length > 0 && (
            <div style={{ ...baseStyles.card, marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>📦 What You Need</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {g.accessories.map(a => <span key={a} style={{ ...baseStyles.chip, background: theme.bgInput }}>{a}</span>)}
              </div>
            </div>
          )}

          {/* Setup */}
          <div style={{ ...baseStyles.card, marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>🔧 Setup</h3>
            <p style={{ color: theme.textMuted, lineHeight: 1.6 }}>{g.setupInstructions}</p>
          </div>

          {/* Rules */}
          <div style={{ ...baseStyles.card, marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>📜 How to Play</h3>
            <ol style={{ paddingLeft: 20, color: theme.textMuted, lineHeight: 1.8 }}>
              {g.rules.map((r, i) => <li key={i} style={{ marginBottom: 4 }}>{r}</li>)}
            </ol>
          </div>

          {/* Scoring */}
          <div style={{ ...baseStyles.card, marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>🏆 Scoring</h3>
            <p style={{ color: theme.textMuted, lineHeight: 1.6 }}>{g.scoringMethod}</p>
          </div>

          {/* Variations */}
          {g.variations.length > 0 && (
            <div style={{ ...baseStyles.card, marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>🔄 Variations</h3>
              <ul style={{ paddingLeft: 20, color: theme.textMuted, lineHeight: 1.8 }}>
                {g.variations.map((v, i) => <li key={i} style={{ marginBottom: 4 }}>{v}</li>)}
              </ul>
            </div>
          )}

          {/* Host Tips */}
          {g.notes && (
            <div style={{ ...baseStyles.card, marginBottom: 16, background: `linear-gradient(135deg, ${theme.primaryGlow}, transparent)` }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>💡 Host Tip</h3>
              <p style={{ color: theme.textMuted, lineHeight: 1.6 }}>{g.notes}</p>
            </div>
          )}

          {/* Safety Note */}
          {g.safetyNote && (
            <div style={{ ...baseStyles.card, marginBottom: 16, borderLeft: `4px solid ${theme.warning}` }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>⚠️ Safety Note</h3>
              <p style={{ color: theme.textMuted, lineHeight: 1.6 }}>{g.safetyNote}</p>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn }} onClick={() => addToPartyPlan(g.id)}>
              {partyPlan.includes(g.id) ? '✅ In Plan' : '📋 Add to Plan'}
            </button>
            <button style={{ ...baseStyles.button, ...(favorites.includes(g.id) ? { background: theme.accentGlow, color: theme.accent, border: `1px solid ${theme.accent}` } : baseStyles.secondaryBtn) }}
              onClick={() => toggleFavorite(g.id)}>
              {favorites.includes(g.id) ? '❤️ Favorited' : '🤍 Favorite'}
            </button>
            <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn }} onClick={() => { setActiveTool('scoreboard'); navigate('toolkit'); }}>
              📊 Scoreboard
            </button>
            <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn }} onClick={() => {
              setCompletedGames(c => c.includes(g.id) ? c : [...c, g.id]);
              setShowConfetti(true);
              setTimeout(() => setShowConfetti(false), 3000);
            }}>
              {completedGames.includes(g.id) ? '✅ Completed' : '🎮 Mark Done'}
            </button>
          </div>

          {/* Notes */}
          <div style={{ ...baseStyles.card }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>📝 Your Notes</h3>
            <textarea
              style={{ ...baseStyles.input, minHeight: 80, resize: 'vertical' }}
              placeholder="Add personal notes for this game..."
              value={gameNote}
              onChange={e => setNotes(n => ({ ...n, [g.id]: e.target.value }))}
            />
          </div>
        </div>
      </div>
    );
  };


  // ============================================================
  // PAGE: PARTY PLAN
  // ============================================================

  const PartyPlanPage = () => {
    const planGames = partyPlan.map(id => GAMES_DB.find(g => g.id === id)).filter(Boolean);
    const totalDuration = planGames.reduce((sum, g) => sum + g.durationMinutes, 0);
    return (
      <div style={baseStyles.page}>
        <div style={{ padding: '16px 0' }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>🎯 Tonight's Party Plan</h2>
          <p style={{ color: theme.textMuted, marginBottom: 16 }}>{planGames.length} games · ~{totalDuration} minutes total</p>

          {planGames.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: theme.textMuted }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <p>No games in your plan yet. Browse games and add some!</p>
              <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn, marginTop: 16 }} onClick={() => navigate('games')}>Browse Games</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {planGames.map((g, i) => (
                <div key={g.id} style={{ ...baseStyles.card, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: theme.gradient1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{i + 1}</div>
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => openGame(g)}>
                    <div style={{ fontWeight: 700 }}>{g.icon} {g.title}</div>
                    <div style={{ fontSize: 12, color: theme.textMuted }}>{g.durationMinutes}m · {g.energyLevel}</div>
                  </div>
                  <button onClick={() => removeFromPartyPlan(g.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.textMuted, padding: 4 }}>
                    <Icons.Trash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };


  // ============================================================
  // PAGE: FAVORITES
  // ============================================================

  const FavoritesPage = () => {
    const favGames = favorites.map(id => GAMES_DB.find(g => g.id === id)).filter(Boolean);
    return (
      <div style={baseStyles.page}>
        <div style={{ padding: '16px 0' }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>❤️ Favorites</h2>
          {favGames.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: theme.textMuted }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>❤️</div>
              <p>No favorites yet. Heart any game to save it here!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              {favGames.map(g => <GameCard key={g.id} game={g} />)}
            </div>
          )}
        </div>
      </div>
    );
  };


  // ============================================================
  // PAGE: TOOLKIT
  // ============================================================

  const ToolkitPage = () => (
    <div style={baseStyles.page}>
      <div style={{ padding: '16px 0' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>🧰 Party Toolkit</h2>

        {/* Tool selector */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 24, paddingBottom: 8 }}>
          {[
            { id: 'timer', icon: '⏱️', label: 'Timer' },
            { id: 'scoreboard', icon: '📊', label: 'Scoreboard' },
            { id: 'spinner', icon: '🎡', label: 'Spinner' },
            { id: 'cards', icon: '🃏', label: 'Cards' },
            { id: 'teams', icon: '👥', label: 'Teams' },
            { id: 'notepad', icon: '📝', label: 'Notes' },
          ].map(t => (
            <button key={t.id} style={{ ...baseStyles.chip, background: activeTool === t.id ? theme.primary : theme.bgInput, color: activeTool === t.id ? '#fff' : theme.text, whiteSpace: 'nowrap' }}
              onClick={() => setActiveTool(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Timer Tool */}
        {activeTool === 'timer' && (
          <div style={{ ...baseStyles.card, textAlign: 'center', padding: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>⏱️ Party Timer</h3>
            <div style={{ fontSize: 64, fontWeight: 900, fontVariantNumeric: 'tabular-nums', marginBottom: 24, fontFamily: 'monospace', color: timerRemaining <= 10 && timerRemaining > 0 ? theme.accent : theme.text }}>
              {Math.floor(timerRemaining / 60)}:{String(timerRemaining % 60).padStart(2, '0')}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
              {[15, 30, 60, 120, 300].map(s => (
                <button key={s} style={{ ...baseStyles.chip, background: timerSeconds === s ? theme.primary : theme.bgInput, color: timerSeconds === s ? '#fff' : theme.text }}
                  onClick={() => { setTimerSeconds(s); setTimerRemaining(s); setTimerRunning(false); }}>
                  {s < 60 ? `${s}s` : `${s/60}m`}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn }} onClick={() => setTimerRunning(!timerRunning)}>
                {timerRunning ? <><Icons.Pause /> Pause</> : <><Icons.Play /> Start</>}
              </button>
              <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn }} onClick={() => { setTimerRunning(false); setTimerRemaining(timerSeconds); }}>
                <Icons.RotateCcw /> Reset
              </button>
            </div>
          </div>
        )}

        {/* Scoreboard Tool */}
        {activeTool === 'scoreboard' && (
          <div style={{ ...baseStyles.card, padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>📊 Scoreboard</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input style={{ ...baseStyles.input, flex: 1 }} placeholder="Player name..." value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPlayer()} />
              <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn }} onClick={addPlayer}><Icons.Plus /> Add</button>
            </div>
            {scoreboardPlayers.length === 0 ? (
              <p style={{ color: theme.textMuted, textAlign: 'center', padding: 20 }}>Add players to get started!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...scoreboardPlayers].sort((a, b) => b.score - a.score).map((p, i) => {
                  const originalIndex = scoreboardPlayers.indexOf(p);
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: theme.bgInput, borderRadius: 12, border: i === 0 && scoreboardPlayers.length > 1 ? `2px solid ${theme.warning}` : 'none' }}>
                      <span style={{ fontWeight: 800, fontSize: 18, minWidth: 24 }}>{i === 0 && scoreboardPlayers.length > 1 ? '👑' : `#${i+1}`}</span>
                      <span style={{ flex: 1, fontWeight: 600 }}>{p.name}</span>
                      <button onClick={() => updateScore(originalIndex, -1)} style={{ ...baseStyles.chip, padding: '4px 8px' }}><Icons.Minus /></button>
                      <span style={{ fontWeight: 900, fontSize: 20, minWidth: 40, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{p.score}</span>
                      <button onClick={() => updateScore(originalIndex, 1)} style={{ ...baseStyles.chip, padding: '4px 8px', background: theme.primaryGlow, color: theme.primary }}><Icons.Plus /></button>
                      <button onClick={() => removePlayer(originalIndex)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.textMuted, padding: 2 }}><Icons.X /></button>
                    </div>
                  );
                })}
              </div>
            )}
            {scoreboardPlayers.length > 0 && (
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, flex: 1 }} onClick={() => setScoreboardPlayers(p => p.map(pl => ({ ...pl, score: 0 })))}>Reset Scores</button>
                <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, flex: 1, color: theme.accent }} onClick={() => setScoreboardPlayers([])}>Clear All</button>
              </div>
            )}
          </div>
        )}

        {/* Spinner Tool */}
        {activeTool === 'spinner' && (
          <div style={{ ...baseStyles.card, textAlign: 'center', padding: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>🎡 Random Selector</h3>
            {scoreboardPlayers.length < 2 ? (
              <p style={{ color: theme.textMuted }}>Add at least 2 players in the Scoreboard first!</p>
            ) : (
              <>
                <div style={{
                  width: 160, height: 160, borderRadius: '50%', margin: '0 auto 24px',
                  background: theme.gradient1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: spinnerResult ? 20 : 40, fontWeight: 700, color: '#fff',
                  animation: spinnerSpinning ? 'spin 0.3s linear infinite' : 'none',
                  boxShadow: `0 0 40px ${theme.primaryGlow}`,
                }}>
                  {spinnerSpinning ? '🎡' : spinnerResult || '?'}
                </div>
                <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn }} onClick={spin}>
                  {spinnerSpinning ? 'Spinning...' : 'Spin!'}
                </button>
              </>
            )}
          </div>
        )}

        {/* Card Drawer Tool */}
        {activeTool === 'cards' && (
          <div style={{ ...baseStyles.card, textAlign: 'center', padding: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>🃏 Card Drawer</h3>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
              {['truth', 'dare', 'challenge'].map(t => (
                <button key={t} style={{ ...baseStyles.chip, background: cardType === t ? theme.primary : theme.bgInput, color: cardType === t ? '#fff' : theme.text, textTransform: 'capitalize' }}
                  onClick={() => { setCardType(t); setDrawnCard(null); }}>{t}</button>
              ))}
            </div>
            {drawnCard ? (
              <div style={{ ...baseStyles.card, padding: 24, marginBottom: 24, background: `linear-gradient(135deg, ${theme.primaryGlow}, ${theme.accentGlow})`, border: `2px solid ${theme.primary}40`, minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.5 }}>{drawnCard}</p>
              </div>
            ) : (
              <div style={{ padding: 40, color: theme.textMuted }}>
                <div style={{ fontSize: 48 }}>🃏</div>
                <p>Tap draw to get a card!</p>
              </div>
            )}
            <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn }} onClick={drawCard}>
              Draw Card
            </button>
            <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 12 }}>
              ✋ Remember: you can always skip!
            </p>
          </div>
        )}

        {/* Teams Tool */}
        {activeTool === 'teams' && (
          <div style={{ ...baseStyles.card, padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>👥 Team Creator</h3>
            {scoreboardPlayers.length < 2 ? (
              <p style={{ color: theme.textMuted }}>Add players in the Scoreboard first!</p>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
                  <span style={{ color: theme.textMuted }}>Number of teams:</span>
                  {[2, 3, 4].map(n => (
                    <button key={n} style={{ ...baseStyles.chip, background: teamCount === n ? theme.primary : theme.bgInput, color: teamCount === n ? '#fff' : theme.text }}
                      onClick={() => setTeamCount(n)}>{n}</button>
                  ))}
                </div>
                <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn, width: '100%', marginBottom: 16 }}
                  onClick={() => setGeneratedTeams(createTeams())}>
                  <Icons.Shuffle /> Generate Teams
                </button>
                {generatedTeams.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(teamCount, 3)}, 1fr)`, gap: 12 }}>
                    {generatedTeams.map((team, i) => (
                      <div key={i} style={{ ...baseStyles.card, padding: 16, background: theme.bgInput }}>
                        <h4 style={{ fontWeight: 700, marginBottom: 8, color: [theme.primary, theme.accent, theme.secondary, theme.warning][i] }}>Team {i + 1}</h4>
                        {team.map(p => <div key={p.name} style={{ padding: '4px 0', fontSize: 14 }}>{p.name}</div>)}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Notepad Tool */}
        {activeTool === 'notepad' && (
          <div style={{ ...baseStyles.card, padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>📝 Party Notepad</h3>
            <textarea
              style={{ ...baseStyles.input, minHeight: 200, resize: 'vertical', lineHeight: 1.8 }}
              placeholder="Jot down rules, scores, ideas, whatever you need..."
              value={notepadText}
              onChange={e => setNotepadText(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, flex: 1 }} onClick={() => { if (confirm('Clear all notes?')) setNotepadText(''); }}>Clear</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );


  // ============================================================
  // PAGE: PARTY HACKS
  // ============================================================

  const PartyHacksPage = () => {
    const [hackFilter, setHackFilter] = useState('all');
    const filtered = hackFilter === 'all' ? PARTY_HACKS : PARTY_HACKS.filter(h => h.phase === hackFilter);
    return (
      <div style={baseStyles.page}>
        <div style={{ padding: '16px 0' }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>💡 Party Hacks</h2>
          <p style={{ color: theme.textMuted, marginBottom: 16 }}>Pro tips to host unforgettable parties.</p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto' }}>
            {[{val:'all',label:'All'},{val:'before',label:'🔧 Before'},{val:'during',label:'🎉 During'},{val:'after',label:'🧹 After'}].map(f => (
              <button key={f.val} style={{ ...baseStyles.chip, background: hackFilter === f.val ? theme.primary : theme.bgInput, color: hackFilter === f.val ? '#fff' : theme.text, whiteSpace: 'nowrap' }}
                onClick={() => setHackFilter(f.val)}>{f.label}</button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(h => (
              <details key={h.id} style={{ ...baseStyles.card }}>
                <summary style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 16 }}>
                  <span style={{ fontSize: 24 }}>{h.icon}</span>
                  {h.title}
                  <span style={{ ...baseStyles.chip, marginLeft: 'auto', fontSize: 11, padding: '2px 8px' }}>{h.phase}</span>
                </summary>
                <p style={{ color: theme.textMuted, lineHeight: 1.7, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${theme.border}` }}>
                  {h.content}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    );
  };


  // ============================================================
  // AGE GATE MODAL
  // ============================================================

  const AgeGateModal = () => (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}
      onClick={() => setShowAgeGate(false)}>
      <div style={{ ...baseStyles.card, maxWidth: 420, padding: 32, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔞</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Age Verification</h2>
        <p style={{ color: theme.textMuted, lineHeight: 1.6, marginBottom: 8 }}>
          The 18+ Party section contains bold, cheeky, and flirty party content designed for adults.
        </p>
        <p style={{ color: theme.textMuted, lineHeight: 1.6, marginBottom: 24, fontSize: 13 }}>
          All content is non-explicit, consent-based, and safe. No graphic or harmful content is included.
        </p>
        <button style={{ ...baseStyles.button, ...baseStyles.primaryBtn, width: '100%', marginBottom: 10 }}
          onClick={() => { setAgeVerified(true); setShowAgeGate(false); setSelectedPanel('adult'); navigate('choosePanel'); }}>
          I confirm I am 18+
        </button>
        <button style={{ ...baseStyles.button, ...baseStyles.secondaryBtn, width: '100%' }}
          onClick={() => setShowAgeGate(false)}>
          Go Back
        </button>
      </div>
    </div>
  );


  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { overflow-x: hidden; }
        ::selection { background: ${theme.primary}40; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 3px; }
        details summary { list-style: none; }
        details summary::-webkit-details-marker { display: none; }
        details[open] summary { margin-bottom: 0; }
        @keyframes confettiFall { 0% { transform: translateY(0) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @media (max-width: 480px) {
          h1 { font-size: 28px !important; }
        }
      `}</style>

      <Confetti active={showConfetti} />
      {showAgeGate && <AgeGateModal />}

      <div style={baseStyles.container}>
        {/* HEADER */}
        <div style={baseStyles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {page !== 'home' && (
              <button onClick={goBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.text, padding: 4 }}>
                <Icons.ArrowLeft />
              </button>
            )}
            <span style={{ fontWeight: 800, fontSize: 18, cursor: 'pointer', background: theme.gradient1, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              onClick={() => { setPage('home'); setPrevPages([]); }}>
              🎉 HPF
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {partyPlan.length > 0 && (
              <button style={{ ...baseStyles.chip, background: theme.primaryGlow, color: theme.primary, fontSize: 12, padding: '4px 10px' }}
                onClick={() => navigate('partyPlan')}>
                📋 {partyPlan.length}
              </button>
            )}
            <button onClick={() => setDarkMode(!darkMode)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.text, padding: 4 }}>
              {darkMode ? <Icons.Sun /> : <Icons.Moon />}
            </button>
          </div>
        </div>

        {/* PAGE CONTENT */}
        {page === 'home' && <HomePage />}
        {page === 'choosePanel' && <ChoosePanelPage />}
        {page === 'games' && <GamesPage />}
        {page === 'gameDetail' && <GameDetailPage />}
        {page === 'partyPlan' && <PartyPlanPage />}
        {page === 'favorites' && <FavoritesPage />}
        {page === 'toolkit' && <ToolkitPage />}
        {page === 'partyHacks' && <PartyHacksPage />}

        {/* BOTTOM NAV */}
        <div style={baseStyles.bottomBar}>
          {[
            { icon: '🏠', label: 'Home', pg: 'home' },
            { icon: '🎮', label: 'Games', pg: 'games' },
            { icon: '🧰', label: 'Toolkit', pg: 'toolkit' },
            { icon: '❤️', label: 'Favorites', pg: 'favorites' },
            { icon: '💡', label: 'Hacks', pg: 'partyHacks' },
          ].map(n => (
            <button key={n.pg} style={baseStyles.navBtn(page === n.pg)} onClick={() => { navigate(n.pg); if (n.pg === 'toolkit' && !activeTool) setActiveTool('timer'); }}>
              <span style={{ fontSize: 20 }}>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
