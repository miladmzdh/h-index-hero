export const noticeVersion='arcade-2026-12-12-2'
export const effective='12 December 2026'

export const terms=`<h3>1. About this game</h3>
<p>Milad Malekzadeh provides H-Index Hero as a free, fictional game for personal, family and classroom use. Its research, rewards, funding and qualifications are imaginary. There are no purchases, adverts or paid upgrades.</p>
<h3>2. Playing together</h3>
<p>Read these rules with a grown-up. A parent or guardian should handle setup for a child and agree on the child’s behalf where needed. For players under 13, an adult should download the offline edition and open it locally. The hosted edition is for adults and players aged 13 and over who are permitted to use the hosting service.</p>
<p>Choose one of the fictional heroes. Do not send us children’s personal details. Respect others’ devices and saves. Do not disrupt the website. Third-party components retain their own licences.</p>
<h3>3. Progress and availability</h3>
<p>Progress is stored locally where your browser allows it. Anyone using the same browser may see or replace your save. Clearing site data, moving an offline file or changing browsers may remove access to progress. There is no cloud backup.</p>
<h3>4. Changes</h3>
<p>We may update, suspend or discontinue the game at any time. A later edition may require installation, registration or sign-in. We will explain material changes before further play in an updated edition. Accepting these terms does not authorise future data collection. Your statutory rights remain unaffected.</p>
<p>Adult enquiries may be made via miladmalekzadeh.com/contact.</p>`

export function privacy(offline){
  return `<h3>What you need to know</h3>
  <p>Pick a character. We don’t ask who you are. Your progress stays on this device. No one gets your score from the game. There is no chat or advertising. ${offline?'This offline copy works without connecting to a website.':'GitHub logs internet addresses to deliver the site securely. Children and families should play privately. For children under 13, a grown-up should provide the offline copy. Adults playing alone may separately volunteer to share counts.'}</p>
  <h3>Who is responsible</h3>
  <p>Milad Malekzadeh, Finland, operates H-Index Hero. Parents and guardians can contact the operator at miladmalekzadeh.com/contact about privacy or rights. Do not send a child’s name, contact details, school, photos or saved game. A separate adult enquiry may include contact details you provide so the operator can respond.</p>
  <h3>What stays here</h3>
  <p>When you choose to play and save, the game uses this browser’s storage for your fictional hero, story decisions, achievements, best arcade stars and acknowledgement of this version. We store settings you change. ${offline?'Local saving depends on your browser.':'Your browser may cache the game files for offline play and updates. Other pages on the same GitHub Pages origin may share browser storage.'} There are no analytics cookies, unique player IDs or advertising trackers.</p>
  <p>Local saves remain until you replace or clear them, or the browser removes them. To erase them choose Settings → Terms &amp; privacy → Clear my data. To clear cached files as well, use the browser’s site data controls. ${offline?'You may also delete the downloaded file.':''}</p>
  <h3>Internet connections</h3>
  <p>${offline?'When opened from a local file, this edition makes no network requests. Obtaining the file from a website is a separate visit.':'The game loads its files and checks for updates on GitHub Pages. Standard play sends no gameplay data. The adult share button shares only the public link and a fixed invitation, using an app you choose.'}</p>
  <p>GitHub Pages logs visitor IP addresses for security. GitHub also hosts the download and reports a public total for each release file. A download does not reveal whether the file was opened or played. GitHub controls its own service logs, retention and possible international processing, including outside the European Economic Area. For details and safeguards see docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement.</p>
  ${offline||!__HIH_ENDPOINT__?'':`<h3>Optional adult playtest</h3>
  <p>Adults aged 18 or over playing alone can consent to improve the game by sharing counts. Choosing private play gives you the full game. The audience choice stays in memory. Selecting an adult option or accepting the rules does not activate sharing. Only “Share for this session” starts it.</p>
  <p>With consent, each request sends a fixed label for session start, a new or resumed career, a chapter completed, first publication, doctorate, ending, or one of eight arcade games opened or finished. We send no age, name, contact details, account, score, individual choices, device ID or saved game.</p>
  <p>Supabase hosts the project in Stockholm, Sweden. The operator’s reporting table holds daily totals only. Network requests expose technical details such as IP addresses and browser headers. Supabase may retain these in service logs accessible to project administrators for a limited time under its plan. Processing may occur outside the EEA. See supabase.com/privacy for safeguards. The operator keeps totals for comparing game versions and cannot identify or remove one contribution from them.</p>
  <p>Stop before handing over the device. Select Stop sharing on the pause menu or arcade shelf, or use Settings → Terms &amp; privacy. Leaving the tab, losing the connection, reloading or returning from play to the title ends sharing. No offline events are queued. Withdrawal does not affect prior lawful processing.</p>`}
  <p>The previous playtest sent event labels and optional replay votes to a separate database. Its public counter is now closed. Previously recorded daily totals have no player identifiers and remain separate. Earlier installed copies may still attempt requests until updated.</p>
  <h3>Purposes, rights and changes</h3>
  <p>To the extent that personal data is processed by the operator to provide and protect the site and downloads or answer adult enquiries, the basis is the operator’s legitimate interest in these limited functions. No player profiles are built on a server. We do not use automated decisions about players. The two checkboxes concern the rules and notice. They do not provide tracking consent or verify a parent’s identity.</p>
  <p>Players or their guardians may contact the operator to exercise applicable rights of access, correction, erasure, restriction, portability and objection, or complain to a local supervisory authority such as Finland’s Data Protection Ombudsman at tietosuoja.fi. The operator cannot retrieve local saves or isolate an individual contribution to historical totals.</p>
  <p>We may revise this notice at any time. We will date changes and flag material revisions in updated editions before further play. We will seek any permissions required for new purposes separately.</p>`
}
