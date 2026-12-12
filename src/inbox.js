// Pip is the hero’s younger cousin back home. Each new chapter brings one
// optional letter. Replies reward curiosity, kindness or taking time to rest.
export function letter(p,chapter){
  return [
    ['Pip · Doodlebrook','“I found a trail of crumbs. It ends at the cat flap. Does your university have a detective?”',
      ['Draw Juno in a detective hat',{joy:6},'Pip pins the portrait to the fridge.'],
      ['Send a map of campus',{bonds:6},'Pip circles every possible hiding place.']],
    ['Pip · A very long book','“I showed Grandpa your reading list. He’s fallen asleep on the first page.”',
      ['Draw the study as a comic',{bonds:6,life:-3},'Grandpa wants to read the next one.'],
      ['Call it a bedtime story',{joy:6},'Five stars from the Doodlebrook Sleep Club.']],
    ['Pip · A fan letter','“Your paper is on the fridge! Why do you keep checking if other people have read it?”',
      ['Explain citations',{rep:4,bonds:5},'Pip cites you in a school report on crumbs.'],
      ['Turn off the alerts',{life:9},'You have time for a long call home.']],
    [p.danced?'Pip · Dance lessons':'Pip · A puzzle',p.danced?'“Mum wants to learn that dance. Is there a paper that shows the steps?”':'“If someone already did the test, why do you have to do it all over again?”',
      [p.danced?'Send a stick-figure dance chart':'Show how a second test can catch a mistake',{rep:5,bonds:6},p.danced?'Mum teaches the whole street.':'Pip tests your biscuit tin twice. For science.'],
      ['Make a date for the weekend',{joy:6,life:8},'A whole afternoon with no work.']],
    ['Pip · The big day','“When you become a doctor, can you fix my loose tooth?”',
      ['Explain what a PhD means',{bonds:8},'“You’re a doctor of finding things out!”'],
      ['Recommend a dentist',{joy:8},'Pip awards you a sticker for honesty.']],
    [p.partner||'Friends at the harbour','“Can we have one evening without discussing the job hunt?”',
      ['Leave the laptop at home',{bonds:9,joy:6},'You talk about everything except work.'],
      ['Send just one more application',{rep:5,life:-6},'A minute becomes an hour. You miss dessert.']],
    [p.town==='Northport'?'Pip · Snow day':'Pip · Family picnic',p.town==='Northport'?'“We miss you! Can you show us the snow? We only have drizzle here.”':'“We saved you a seat at the picnic. Are you still writing that big plan for the lab?”',
      [p.town==='Northport'?'Video call from the park':'Bring the picnic blanket',{life:8,bonds:8},'You end up laughing until sunset.'],
      ['Finish work and call later',{rep:6,life:-5},'The lab is quiet. Everyone at home is asleep.']],
    ['A note from Tobias','“I nearly gave up. Then you told us about the dragon. I sent my paper in today.”',
      ['Write a letter of support',{bonds:9,joy:9},'You remember why you started.'],
      ['Invite the class for cake',{joy:9,life:5},'Reviewer 1 asks for directions.']]
  ][chapter]
}
