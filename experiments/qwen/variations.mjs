// Additional descriptions fixed before looking at the second trial's output.
// These use unseen numbers/names but related tactics; they are not a broad independent benchmark.
export const cases = [
  {
    id:'wing-response-six',
    description:'We have six on each side. Ours 1, 3 and 6 have balls, theirs 2 and 4 have balls. Bring their two loaded players up to the line first. Then their 2 takes a shot at our 6 and misses because 6 dodges. After that shot, both attackers backpedal to deep. During that backpedal our three loaded players move to deep and our 1, not our 3 or 6, hits their 2. Everything else stays put. Call it Wing response.',
    players:6,balls:{us:[1,3,6],them:[2,4]},throws:['them2>us6:dodge','us1>them2:hit'],
    simultaneous:{shot:'us1>them2:hit',us:[1,3,6],them:[2,4],depth:'deep'},after:['them2>us6:dodge','us1>them2:hit'],onlyMovers:{us:[1,3,6],them:[2,4]},
  },
  {
    id:'left-right-volley',
    description:'Eight players a side. Our 2, 5 and 7 hold the balls. Their 1 and 8 have balls and stay put throughout. Our three holders meet in a huddle, then spread to the line, then each makes one pump fake at the same time. On the next beat only our 2 and 7 throw at their 6 together and both shots are dodged. Our 5 keeps the ball. Nobody else moves or throws. Name it Left-right volley.',
    players:8,balls:{us:[2,5,7],them:[1,8]},throws:['us2>them6:dodge','us7>them6:dodge'],volley:true,fakeBefore:[2,5,7],fakeCounts:{us2:[1,1],us5:[1,1],us7:[1,1]},onlyMovers:{us:[2,5,7],them:[]},
  },
  {
    id:'short-clock-cover',
    description:'Six players a side, called Short clock cover. We hold balls at 1,2,6; they hold 4,5. Conditions: at least 3 live players on our side, exactly 3 balls held by us, burden on us, 2-4 seconds left on the clock, no blocking. Our 1,2,6 come up to the line. On the next beat our 1 and 6 throw together at their 4, who dodges; our 2 fakes but keeps the ball. Then 1 and 6 go back while 2 stays loaded at the line. Only in a later beat does 2 go back. Their players never move or attack. Do not claim a tournament ruleset.',
    players:6,balls:{us:[1,2,6],them:[4,5]},throws:['us1>them4:dodge','us6>them4:dodge'],volley:true,onlyMovers:{us:[1,2,6],them:[]},retreatOrder:[[1,6],[2]],noBlocks:true,fakeCounts:{us2:[1,1]},
    conditions:{livePlayers:{us:{min:3,max:null}},balls:{us:{min:3,max:3}},burden:'us',throwClock:{min:2,max:4},blocking:'no-blocking'},
  },
];
