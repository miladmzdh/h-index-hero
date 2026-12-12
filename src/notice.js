const link=(url,caption)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${caption}</a>`
const contact=link('https://miladmalekzadeh.com/contact','Contact Milad Malekzadeh')
export const noticeVersion='family-2026-12-12-1'
export const effective='12 December 2026'

export const terms=`<h3>1. About this game</h3>
<p>Milad Malekzadeh provides H-Index Hero as a free, fictional game for personal, family and classroom use. Its characters, research, currency and rewards have no real-world academic or monetary value. The game offers no purchases.</p>
<h3>2. Player profile</h3>
<p>To play, create or continue a profile on this device using a fictional nickname. Play as a real person. Do not impersonate others, submit automated results or interfere with the service. No real name, email, password, sign-in or installation is required in this version.</p>
<p>Children should read these terms and the privacy notice with a parent or guardian. A parent or guardian must agree on a child’s behalf where required. Adults should use a made-up name when setting up a child’s game.</p>
<h3>3. Progress and availability</h3>
<p>Progress is stored locally. It may be lost if you remove the game, change browsers, clear site data or use a shared device. There is no cloud backup. Play and share the public link freely. Third-party components retain their own licences.</p>
<h3>4. Changes and discontinuation</h3>
<p>We may update, suspend or discontinue the game at any time. A future version may require registration, sign-in or installation. We will explain any new requirements before they apply. Your agreement today does not authorise future data collection.</p>
<p>Material changes will be brought to your attention when you next open the updated game. Nothing in these terms limits your statutory rights. ${contact}.</p>`

export function privacy(connected){
  return `<h3>In plain language</h3>
  <p>Pick a pretend name. Your hero and story stay here. ${connected?'When you play online, we count how far people get without attaching names to the counts.':''} If you’re a child, read this with a grown-up.</p>
  <h3>Controller and purpose</h3>
  <p>Milad Malekzadeh, Finland, operates H-Index Hero. ${contact} about privacy or your rights. Please do not send private information in a public issue.</p>
  <h3>What stays on the device</h3>
  <p>Your local profile includes your nickname, avatar, research field, choices, achievements and progress. This browser also stores your settings, your acknowledgement of this version and game files for offline play. These support the game and your requested save. They are not synchronised to a server. We do not request an email, date of birth or real name.</p>
  <p>Anyone using this browser profile may see the save. Other sites on the same GitHub Pages domain may share its browser storage. Settings → Terms &amp; privacy → Clear my data removes the local profile, settings and acknowledgements. Clear site data in your browser to remove cached files too. Otherwise they remain until replaced, removed or evicted.</p>
  ${connected?`<h3>What we count online</h3>
  <p>Online play automatically reports a new career, first published paper, completed defence and career ending as they occur. Each request carries just one event label. Returning to an old save does not report past achievements. Missed events are not queued. A separate replay vote is voluntary and sends only the answer.</p>
  <p>The private game table at Supabase in Stockholm holds a UTC day, event type and total. It has no names, individual histories, account numbers, device IDs or precise event times. Authorised project administrators can view these totals to see how far players progress and improve the game. Totals remain until the project deletes them. We cannot identify or remove one player’s contribution from a total.</p>`:'<p>This local build does not report events. If you choose to send a summary, you can review it first. Your selected app and recipient may retain a copy.</p>'}
  <h3>Service providers and legal grounds</h3>
  <p>GitHub Pages hosts the public game and logs IP addresses for security. ${connected?'Supabase receives the network requests for counts and votes. ':''}Providers may process technical details such as IP addresses, request times and browser headers in service logs. Their log retention and international processing are separate from the totals described here.</p>
  <p>Where personal information is processed, we rely on our legitimate interests in delivering and protecting the service${connected?' and measuring whether the game can be completed without building profiles of players':''}. The two acknowledgements are not advertising or tracking consent. We do not use advertising, analytics cookies, fingerprinting, cross-site tracking or automated decisions about players.</p>
  <p>Providers may process data outside the European Economic Area. For details of processing, retention and safeguards, see ${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement','GitHub privacy')}${connected?', '+link('https://supabase.com/privacy','Supabase privacy')+' and the '+link('https://supabase.com/legal/dpa','data processing terms'):''}.</p>
  <h3>Rights and changes</h3>
  <p>You may contact the controller to object to processing, request access, correction, erasure or restriction and, where applicable, portability. You may complain to your local supervisory authority or ${link('https://tietosuoja.fi/en/home','Finland’s Data Protection Ombudsman')}. We may be unable to locate personal records when no identifier is held.</p>
  <p>We may update this notice at any time. We will date revisions, highlight material changes before further play, and request any legally required new permissions before using information for a new purpose.</p>`
}
