// A detour per chapter. Unanswered mail never blocks the story.
export function letter(p,chapter){
  return [
    ['Your first 78 emails','IT sent instructions for opening your email. By email.',
      ['Help the next recruit',{bonds:6,life:-3},'Somebody finally wrote it down.'],
      ['Mark all as read',{joy:4},'Inbox zero. For 11 seconds.']],
    ['Dear esteemed professor','An invitation to keynote the World Congress of Literally Everything. Your title is misspelled three different ways.',
      ['Frame it above your desk',{joy:6},'Congratulations, Proffesor!'],
      ['Warn the lab',{rep:4,bonds:3},'Three people quietly cancel flights.']],
    ['Travel reimbursement','Greta needs proof that the train went where your ticket says it went.',
      ['Find the conductor on LinkedIn',{funds:200,life:-5},'Approved. They remember you.'],
      ['Let it go',{life:6},'The receipt becomes a bookmark.']],
    [p.danced?'Video attached':'The morning after',p.danced?'The dean posted your dance under “knowledge transfer”. A science podcast wants a comment.':'The conference chair wants you to moderate a panel on the shortage of moderators.',
      ['Say yes',{rep:7,life:-5},'Congratulations. You are now a panel.'],
      ['Take the afternoon off',{joy:7,life:8},'The harbour is beautiful today.']],
    ['The one blank page','The printer inserted an empty page in every copy of your thesis.',
      ['Call it a reflection exercise',{joy:6,bonds:4},'The committee takes notes on it.'],
      ['Reprint all night',{rep:5,life:-9},'The printer is now your closest friend.']],
    [p.partner||'The group chat','“Can we have one evening without discussing the job market?”',
      ['Leave the laptop at home',{bonds:8,life:8},'You talk about everything else.'],
      ['Just one quick application',{rep:6,bonds:-5},'The portal ate your CV. You persisted.']],
    [p.town==='Northport'?'Snow day':'The café is hiring',p.town==='Northport'?'Campus is closed. Your co-author proposes an emergency video call.':'Rosa needs help judging the departmental bake-off.',
      ['Volunteer',{rep:5,bonds:5,life:-4},'Your work is duly acknowledged in tiny type.'],
      ['Go for a walk',{life:8,joy:6},'The sky has no unread messages.']],
    ['A note from Tobias','“I nearly dropped out. Your class made me stay.”',
      ['Write him a reference',{bonds:9,joy:9},'You remember why you started.'],
      ['Invite him to the lab',{rep:6,joy:4},'He has a very good question.']],
  ][chapter]
}
