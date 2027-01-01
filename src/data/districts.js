export const districts = {
  shikshasathi:['Ancient school','#ffd48c'],
  eligibleiq:['Opportunity radar','#76ffcf'],
  zustudy:['Tidal library','#b4abff'],
  spendsense:['Financial vault','#ffe06e'],
  first30ai:['Rescue station','#ff928e'],
  puzzlelogichub:['Puzzle temple','#e3a4ff'],
  civiclens:['Observation tower','#83dfff'],
  codementor:['Robotics lab','#67f3f4'],
}

export function question(random=Math.random) {
  const a=3+Math.floor(random()*9), b=2+Math.floor(random()*8)
  const answer=a*b
  const choices=[answer,answer+1,answer-2,answer+b]
  const offset=Math.floor(random()*4)
  return {a,b,answer,choices:choices.slice(offset).concat(choices.slice(0,offset))}
}

export function score(game,choice,now) {
  if(now>=game.end) return 'Time’s up. '+game.a+' × '+game.b+' = '+game.answer+'.'
  return (choice===game.answer?'Correct! ':'Almost. ')+game.a+' × '+game.b+' = '+game.answer+'.'
}

export function spending(food,travel,study) {
  const total=food+travel+study
  return {total,shares:[food,travel,study].map(v=>total?100*v/total:0)}
}

export const reports=[
  ['Broken streetlight','Pier Street','Assigned',24,29],
  ['Blocked drain','Market Road','Reported',70,37],
  ['Pothole','Harbour Lane','Repaired',47,77],
]
