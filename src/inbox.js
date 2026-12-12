// A detour per chapter. Unanswered mail never blocks the story.
export function letter(p,chapter){
  return [
    ['A postcard from Doodlebrook','“How’s your first day? We put your picture on the fridge. The mayor wants one too.”',
      ['Write home about campus',{bonds:6,life:-3},'Your letter makes the Doodlebrook Gazette.'],
      ['Draw a tiny portrait of Juno',{joy:4},'The mayor frames it.']],
    ['A note from Greta','“Our new lab mugs say ‘Proffesor’. All 300 of them. Any ideas?”',
      ['Keep one for my desk',{joy:6},'Congratulations, Proffesor!'],
      ['Start a spelling bee',{rep:4,bonds:3},'The prize is 299 mugs.']],
    ['Extra conference badges','“Felix here. Our printer gave everyone the same name. Can you help at the welcome desk?”',
      ['Rewrite every badge',{funds:200,life:-5},'The conference chips in for your lab.'],
      ['Suggest everyone goes by Pat',{life:6},'The keynote begins with “Dear Pat”.']],
    [p.danced?'Your dance went viral':'The morning after',p.danced?'The dean posted your dance under “knowledge transfer”. A science podcast wants a comment.':'The conference chair wants you to moderate a panel on the shortage of moderators.',
      ['Say yes',{rep:7,life:-5},p.danced?'Your dance gets a six-part audio series.':'Congratulations. You are now a panel.'],
      ['Take the afternoon off',{joy:7,life:8},'The harbour is beautiful today.']],
    ['The one blank page','The printer inserted an empty page in every copy of your thesis.',
      ['Call it a reflection exercise',{joy:6,bonds:4},'The committee takes notes on it.'],
      ['Reprint all night',{rep:5,life:-9},'The printer is now your closest friend.']],
    [p.partner||'The group chat','“Can we have one evening without discussing the job market?”',
      ['Leave the laptop at home',{bonds:8,life:8},'You talk about everything else.'],
      ['Just one quick application',{rep:6,bonds:-5},'The portal ate your CV. You persisted.']],
    [p.town==='Northport'?'Snow day':'Bake-off emergency',p.town==='Northport'?'Campus is closed. Your co-author proposes an emergency video call.':'Rosa needs help judging the departmental bake-off.',
      ['Volunteer',{rep:5,bonds:5,life:-4},'Your work is duly acknowledged in tiny type.'],
      ['Go for a walk',{life:8,joy:6},'The sky has no unread messages.']],
    ['A note from Tobias','“I nearly dropped out. Your class made me stay.”',
      ['Write him a reference',{bonds:9,joy:9},'You remember why you started.'],
      ['Invite him to the lab',{rep:6,joy:4},'He has a very good question.']],
  ][chapter]
}
