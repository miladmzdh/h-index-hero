# H Index Hero — Story & Design Bible

> *"You came here to grow knowledge. Also, there's a form for that."*

This is the world bible and design document for **H Index Hero**, a cozy, top-down, tile-based life sim about an academic career. Instead of planting turnips you plant research ideas. Instead of a shipping bin there is a submission desk. Instead of a harvest festival there is a conference, with free pastries.

Everything in this document is original: the town, the country, the characters, the art direction and the jokes. The structure comes from how academic careers actually work, collected from the shared experience of a lot of tired, hopeful and very funny people. Where real-world numbers are given (acceptance rates, APCs, grant success rates), they are rounded, typical ranges from published sources and common experience across Europe, North America and elsewhere. They then get compressed into game numbers in §4.

Design pillars:

1. **Recognition, not cynicism.** Academics should laugh because it's true, then feel a bit better about it. The game makes fun of *systems*, never of people who care.
2. **Growth you can see.** Projects visibly ripen. Citations trickle in overnight. The h-index ticks up with a fanfare.
3. **Many good endings.** Tenure is one ending. Industry, a startup, science communication and a teaching career are equally celebrated.
4. **Fast and forgiving.** A day takes about 3–4 real minutes. Failure (rejection, scooping) always leaves you with something: reviews to improve the paper, a resubmission, a "Rejection Collection" achievement.

---

## 1. Premise and story arc

### 1.1 The setting

You move to **Lindenhaven**, a small harbour university town in the (fictional) **Republic of Veldmark**, a rainy northern country with excellent bicycles, strong coffee, an alarming love of pickled fish and a language, *Veldish*, that has eleven words for drizzle and none for "small talk". The **University of Lindenhaven** (founded 1611, motto *"Per Aspera ad Deadlines"*) dominates the town. Around it: a café, a library older than most countries, the national Research Council's regional office, a publishing house that is more mailroom than palace, and a conference centre that hosts one big event each season.

The player picks a **home country** (a list of fictional and loosely regional options: "a warm coastal country", "a big busy country", "a mountain country", "an island nation", or typed in freely) and a **field** (Biology, Physics, Computer Science, Psychology, History, Economics, Chemistry, Linguistics). The field changes paper titles, lab furniture, flavour text and some events ("your cell line got contaminated" vs. "your archive closed for renovation" vs. "the cluster is down").

### 1.2 Prologue: Arrival (Day 1–3 of Year 1)

- **The train.** You arrive at Lindenhaven Central with two suitcases, one of which is mostly instant noodles from home. It is raining. It is always raining. A cheerful sign reads *"Velkommen! Please register within 7 days."*
- **Immigration Office.** Officer **Lene Skog** needs your residence permit application, which needs proof of address, which needs a bank account, which needs a residence permit. The tutorial teaches the circle by letting you walk it once, before Greta the department admin breaks the loop with a single stamped letter ("I have done this four hundred times. Sit.").
- **Housing.** Landlord **Aurelio Petrakis** shows you a "cozy" studio (cozy = small). The radiator has opinions. You unlock your Home: bed (save + sleep), desk (home work), a fridge, and a wall where your achievements will hang.
- **Culture shock moments** (short, funny vignettes): everyone takes their shoes off indoors; nobody jaywalks, even at 3 a.m.; the supermarket shuts at 6 p.m. on Saturday and all of Sunday; "Let's get coffee sometime" means *right now*, and it is a whole ritual with cinnamon buns. A small **Homesickness** meter starts mildly high and drops as you make friends, call home (phone at Home) and visit the café.
- **Language.** Signs in town show a mangled Veldish word with a translation that improves as your **Veldish** skill grows (from "Bread-house of Sad Lettuce" to "Café: today's soup").
- **First meeting with the supervisor.** **Prof. Ottilie Brandvold** welcomes you warmly, gives you a list of 40 papers to read "just to get started" and says the most dangerous sentence in academia: *"It should be a quick project."*

### 1.3 Chapters (career stages)

Each chapter has goals, a pressure, a funding source, a judged review and an ending scene. Goals appear in the Journal under **Goals**.

| # | Chapter | Real length | Game length | Funding source | Main pressure | Judged review |
|---|---------|-------------|-------------|----------------|---------------|---------------|
| 1 | PhD Student | 3–5 years | ~2–4 in-game years | Supervisor's grant (keep them happy) | Thesis, first papers, contract end | **The Defence (Viva)** |
| 2 | The Job Hunt | 6–18 months | ~1 season | Savings + short bridging contract | Rejections, interviews, two-body problem | **Interview Day** |
| 3 | Postdoc | 2–6 years, 1–3 contracts | ~1–2 years | PI's grant or personal fellowship | Short contracts, independence | **Faculty Interview** |
| 4 | Assistant Professor | 5–7 years | ~2–3 years | Own start-up package, then own grants | Tenure clock, teaching, service, lab | **Tenure Dossier Review** |
| 5 | Associate / Full Prof | open-ended | open | Own big grants | Leadership, committees, mentoring | **Full Professor promotion**, **Emeritus Legend** |

**Chapter 1 — PhD Student.** Coursework (a few required credits, earned by attending lectures as a *student*), your first literature review, the first project, the first rejection (scripted to be gentle), your first conference (the Autumn Symposium) with a poster, a mid-term evaluation at the end of Year 1, then papers, then the **thesis**. The thesis is a special "mega-project" assembled at your desk once you have ≥3 papers (accepted or submitted counts for 1 of them). The **Defence** is a festival day: three committee members ask questions and you pick answers; your skills and papers shift the odds. You pass (always, eventually: the worst result is "major corrections"), wear a silly hat, and the lab gives you a hand-made cardboard hat with your paper titles on it.

**Chapter 2 — The Job Hunt.** The Funding Agency notice board becomes a jobs board. You send applications (each costs energy and writing time). Rejections arrive as letters, most of them weeks late and some of them for jobs you forgot you applied for. The **two-body problem**: if you have a partner (heart level 8+), an event asks whether you look for jobs near each other, which restricts offers but grants a big wellbeing bonus. Interviews are a dialogue mini-game ("Where do you see yourself in five years?" → "Employed?"). Ending: you accept a postdoc, possibly in **Northport** (a second town map, the "move" happens at the train station) or you stay in Lindenhaven.

**Chapter 3 — Postdoc.** You work on your PI's grant (keep the PI happy) or win a **personal fellowship** (more freedom, more prestige). You start co-supervising students, applying for small grants, and deciding whether to stay in academia. **Dr. Kofi Mensah** is the postdoc who shows you the industry door; it is a genuine, respected option. Ending: a faculty interview with a job talk (lecture mini-game with a hard crowd).

**Chapter 4 — Assistant Professor.** You get an **office with a window** (huge), a **start-up package**, a teaching load, committee duties and the **tenure clock** (a little clock icon on the HUD). You hire students and postdocs; they work on projects while you're at meetings. You must win at least one significant grant. Ending: the **Tenure Dossier**, judged by a committee of mysterious senior colleagues in a candle-lit meeting room (scored on papers, citations, h-index, grants, teaching evaluations and service).

**Chapter 5 — Associate / Full Professor.** Bigger grants, an endowed chair, the editor role at a journal, chairing the hiring committee, mentoring. The final goal is the **Emeritus Legend** ending: h-index target, a lifetime achievement award, and students who became professors themselves. Play continues afterwards.

### 1.4 Alternative endings (all celebrated, all with a credits scene)

- **Industry Scientist** — Kofi's friend's company offers a job. Unlocked after the PhD. Ending scene: a real salary, weekends, and you still read papers on the train because you like them.
- **Startup Founder** — needs a Coding or Stats skill ≥5 and a collaboration with Sam (who builds the furniture for your first office). Ending: a tiny office above the café; Rosa invests in exchange for a lifetime coffee discount.
- **Science Communicator** — needs Noor's friendship ≥6 and a viral-thread event. Ending: your podcast "Actually, It's Complicated" hits #1 in Veldmark.
- **Teaching Professor** — needs Teaching ≥6 and great evaluations. Ending: the student-voted Golden Chalk award and a lecture hall packed on a Friday at 9 a.m., which scientists consider a miracle.
- **Tenured Professor** and **Emeritus Legend** — the main path.

Alternative endings are offered at the end of a chapter and through a special letter. Choosing one plays the ending; afterwards you can keep playing in a free-play mode.

---

## 2. Every system of academic life

Format for each system: **Reality** (how it works), **Mechanic** (how the game turns it into play).

### 2.1 Research

**Reality.** An idea comes from reading, a conversation, a failed experiment, or the shower. Then comes a literature review ("surely someone has done this"), then the design, data collection or experiments, analysis, figures, writing, and endless rewriting. Experiments fail. Code breaks. Someone publishes the same thing first (*scooping*). Reproducibility checks catch errors, and good habits (version control, data sharing, preregistration) prevent them.

**Mechanic: Projects are crops.**

- **Plant**: at your desk (office or home), choose *Start Project*. Costs 10 energy and one **Idea** (ideas come from reading at the Library, conversations, conferences and random "shower thought" events; you start with 2). You get a generated title using your field ("On the Unreasonable Robustness of Zebrafish Fin Regeneration").
- **Stages**: 🌱 *Idea* → 📚 *Literature* → 🧪 *Data* → 📊 *Analysis* → ✍️ *Writing* → 📄 *Manuscript*. Each stage needs progress points.
- **Water**: *Work on project* at a desk: spend 1 in-game hour and 8 energy for progress = base 10 + skill bonuses. Literature uses Writing/Reading, Data uses Lab/Coding, Analysis uses Stats, Writing uses Writing.
- **Fertilize**: coffee (+25% progress for the next 2 work sessions), data from a collaborator (+1 stage chunk), a student helper (works overnight), a "good figure" from the Library book *Edward's Charts*.
- **Quality** (0–100) grows when you work with high energy, low stress and good skills, and drops if you rush (working at energy < 20 gives "sloppy" penalties). Quality drives acceptance odds.
- **Wilt**: an untouched project for 7+ days loses quality ("You've forgotten what the variable `df_final_FINAL2` means").
- **Scooped**: a random event can scoop a project in *Data* or *Analysis*: quality −20, but you may "pivot" (keep progress, new title, "A Replication and Extension of…").
- **Ripe**: when Writing completes you hold a **Manuscript** in your bag (📄 item), ready for the submission desk.

### 2.2 Publishing pipeline

**Reality.** You choose a venue by fit, prestige, speed, cost and open-access rules. Journals and conferences differ by field (computer science lives on conference deadlines; most other fields on journals). You format the manuscript (each journal wants a different reference style), write a cover letter, and submit. The editor may **desk-reject** in days. Otherwise 2–3 unpaid reviewers send reports in weeks to months: *accept* (rare first time), *minor revision*, *major revision* or *reject*. You write a rebuttal ("We thank the reviewer for this insightful comment") and revise. On acceptance: proofs, copyright or licence forms, and — for gold open access — an **Article Processing Charge (APC)**, from roughly €0 (diamond OA) through €1,500–3,000 for typical OA journals to €10,000+ at the most prestigious. APCs are paid by grants, institutional or national "transformative agreements", or waived for some countries and individuals. Green OA (posting the accepted version in a repository) costs nothing but may come with an embargo. Preprints (arXiv, bioRxiv, SSRN, etc.) are free and fast. Predatory journals send flattering spam ("Dear Esteemed Professor, your paper on fish is relevant to our Journal of Advanced Everything").

**Mechanic: the Shipping Bin is the Submission Desk at the Publisher's House.**

- Walk the Manuscript to **Pagewright & Daughters, Publishers**. Talk to the desk to submit.
- Choose a **venue** from 5 tiers:

| Tier | Example (fictional) | Accept base | Desk reject | Review time | APC (OA) | Citations/day |
|---|---|---|---|---|---|---|
| 1 | *Transactions on Nearly Everything* (flagship) | 12% | 50% | 6–8 days | 9,500 | high |
| 2 | *Journal of Solid Work* | 30% | 25% | 4–6 days | 3,000 | medium |
| 3 | *Proceedings of the Lindenhaven Symposium* (conference) | 40% | 10% | 3 days (fixed) | 600 reg. | medium-low |
| 4 | *Open Letters in Science* (mega-journal, sound science) | 60% | 5% | 3–4 days | 1,800 | low-medium |
| 5 | *Diamond OA Society Journal* | 45% | 15% | 5–7 days | 0 | low |
| ☠ | *Global Journal of Advanced Everything* (predatory) | 100% | 0% | 1 day | 900 | ~0, reputation −10 |

- Choose **Open Access** or **Subscription**. OA: pay the APC from Funding (or request a waiver letter from Greta, 30% chance), +30% citations. Subscription: free, fewer citations. A **preprint** option (Library computer) gives +1 citation per day while under review and protects against scooping.
- The quality of the manuscript, your reputation, the fit and luck decide the outcome. Probability of acceptance after a round: `base + (quality-50)*0.6% + reputation bonus`, clamped 2–95%.
- **Review letters** arrive in your **mailbox** (outside Home) after the review time: Accept / Minor / Major / Reject / Desk Reject, each with 1–3 reviewer comments drawn from a large pool. **Reviewer #2** comments are marked with a tiny ominous 🎭.
- **Revise**: Minor = 2 work hours, Major = 5 work hours, then resubmit for a short round (high acceptance). A **Rebuttal mini-dialogue** picks a tone: *Grateful* (safe), *Firm* (good if quality is high), *Passive-aggressive* (funny, risky).
- **Reject**: your manuscript comes back with +5 quality ("the reviews were actually useful, ugh") and you can submit elsewhere.
- **Accepted**: the paper goes on your CV. **Citations** accrue nightly (see §4). **Proofs** event: "Please check that 'Fig. 3' is indeed a figure and not a photo of the author's cat."

### 2.3 Being a reviewer and editor

**Reality.** Peer review is unpaid, invisible and essential. Invitations arrive constantly; good reviewers get more. Deadlines slide. Ethics: declare conflicts of interest, be constructive, don't steal ideas, don't demand citations of your own work. Guest editors handle special issues; editors-in-chief chase reviewers.

**Mechanic.** Review invitations arrive as letters (frequency grows with reputation). Accept → a **Review Task** in your Journal; complete it at a desk (1 hour, 10 energy) before its deadline. Rewards: Editor relationship +, reputation +1, a "Reviewer Gratitude Certificate" (worth nothing, displayed proudly). Missing the deadline: editor relationship −. A review-writing choice: *Constructive* (+rep), *Brief* (fast), *Demand citations of your own work* (+2 citations, −reputation, Dr. Quist frowns). Later you can become **Guest Editor** of a special issue and finally **Editor** (Chapter 5).

### 2.4 Funding

**Reality.** A PhD student is usually paid from their supervisor's grant, a university position or a scholarship. A postdoc is paid from a PI's grant or a personal fellowship (often 2–3 years). Faculty must apply for grants from national agencies and international bodies: calls with fixed deadlines, proposals with aims, work plans, budgets (salaries, equipment, travel, publication costs) plus **overheads** (the university's cut, often 20–60%). Panels score proposals; success rates are commonly 10–25%. Most are resubmitted. Winning means reports, audits and receipts. Between contracts there may be a **funding gap**.

**Mechanic: Funding is currency #1.**

- **PhD**: salary is paid by Prof. Brandvold's grant every 10 days. Your **Supervisor Satisfaction** meter (0–100) rises with progress, papers and showing up to lab meeting, and drops with absence. If it falls under 20 you get a worried talk, not a firing; under 5 for a week, a "funding scare" event cuts a payday until you recover. Your own spending money pays for café food, books, travel and APCs (with a supervisor's "publication budget" that covers APCs ≤ 3,000 if Satisfaction ≥ 60).
- **Postdoc**: same, but with your PI; or apply for a **Fellowship** (one call per year).
- **Faculty**: your salary is paid by the university, but your **Lab Budget** pays students, postdocs, equipment, travel and APCs. Refill it with **grants** at the **Funding Agency** (Veldmark Research Council).
- **Grant calls** (posted on the agency board with deadlines): *Seed Grant* (small, 35%), *Project Grant* (medium, 18%), *Consolidator* (large, 12%), *Synergy* (huge, collaborative, 10%), and an international call *Horizon-ish Frontier* (huge, 8%). Writing a proposal = a project-like object (3–8 work sessions). Score = writing skill + grant-writing skill + papers + reputation + preliminary data (a project in Analysis or later) + collaborators. Results arrive ~5 days after the deadline. Rejected proposals carry over 50% of their progress for **resubmission** and get panel comments ("The panel found the proposal ambitious. That is not a compliment.").
- **Overheads**: 25% of each grant goes to the university. Dean Fanshaw thanks you personally.
- **Reporting**: 10 days after award, a report task appears; ignoring it triggers an "audit" event (lose a day to receipts).

### 2.5 Teaching

**Reality.** Prepare slides, give lectures, hold office hours, answer emails ("Is the exam on the exam?"), write and grade exams, read evaluations, supervise bachelor and master theses. Good teaching is deeply rewarding and rarely counted.

**Mechanic.**

- PhD students are **Teaching Assistants** (1 slot/week: grading). Faculty teach a course (2 lecture slots/week on the weekly schedule).
- **Lecture mini-game**: in the Lecture Hall, questions and "attention bubbles" appear above students; press the matching key (or tap the student) to answer, wake sleepers with a joke, and keep the Attention bar up for 30 seconds. Good result: +Teaching XP, +Evaluations.
- **Grading pile**: a stack on your desk; each *Grade* action clears 10 scripts (30 min, 5 energy). Leaving it until exam week stresses you.
- **Emails**: an inbox counter. *Answer emails* at any desk: 30 min, clears up to 8. Over 30 unread raises Stress daily.
- **Student evaluations** at the end of each semester: average 1–5 stars, shown in the CV, matters for tenure and the Teaching ending.
- **Thesis supervision** (faculty): your students are "helpers" (§3).

### 2.6 Admin and service

**Reality.** Committees, faculty meetings, reimbursement forms, ethics approval, data-management plans, hiring committees, accreditation, "mandatory training" on topics you trained on last year, and meetings that could have been an email.

**Mechanic.**

- **Meetings** are fixed on the weekly schedule. The **Stay-Awake mini-game**: a slowly drifting eyelid meter; press Space to sip coffee when it gets low, but not too often (jitters!). Survive to the end and you get a *Service point*. Or a dialogue variant: choose responses ("Could this be an email?" — risky, +2 stress for the Dean, +5 love from Priya).
- **Forms**: travel reimbursement (needs the original receipt you lost), ethics applications (a project in the *Data* stage with human/animal subjects is paused until approved: 2 days), the **Form Fortress** quest with Greta.
- **Service points** matter for tenure. Chapter 4+ assigns you to committees.

### 2.7 Conferences and networking

**Reality.** Posters, short talks, keynotes; travel with jet lag; coffee-break networking where real collaborations begin; the conference dinner; invited talks later in the career.

**Mechanic: conferences are festivals.** One per season at the **Conference Centre**:

| Season | Event | What you can do |
|---|---|---|
| Autumn (day 8) | **Lindenhaven Symposium** (local, friendly) | Poster, chat, first networking |
| Winter (day 7) | **Winter Methods Workshop** | Learn a skill quickly (+Stats or +Coding) |
| Spring (day 8) | **International Congress** (big) | Talk (mini-game), meet editors, collaboration offers |
| Summer (day 6) | **Summer School & Banquet** | Networking dinner, awards ceremony |

Attending costs registration (from your funding) and the whole day. Talks are the lecture mini-game against a tougher audience. **Networking**: the conference hall has extra NPCs; each conversation can produce a **Collaboration** (an extra bonus to one project), an **Idea**, a job lead, or nothing but a business card and a pleasant feeling.

### 2.8 Metrics

**Reality.** Citations count how often your work is referenced. The **h-index** is the largest *h* such that you have *h* papers with at least *h* citations each. Metrics are useful and widely criticized (declarations like DORA argue against using journal impact factors for evaluating people); they can be gamed via self-citation, citation rings and salami-slicing.

**Mechanic: Reputation & Citations are currency #2.** The HUD shows **h-index**, total citations and reputation. Citations accrue overnight (§4) with a satisfying tally in the morning letter. Gaming options exist and are funny but cost reputation: self-citation event, the citation-ring invitation from "Prof. X", salami-slicing a project into three tiny papers. The **h-index ding** (a little bell and confetti) is the game's signature reward. In-game the tenure committee explicitly also values teaching, service and mentoring: the game is on the side of balance.

### 2.9 Wellbeing

**Reality.** Long hours, uncertainty, isolation, impostor syndrome, burnout, and also friendships, joy of discovery, travel, autonomy.

**Mechanic.**

- **Energy** (0–100): spent on actions, restored by sleep, food and coffee. At 0 you faint and wake at home next morning with a gentle note from a friend.
- **Stress** (0–100): rises with deadlines, meetings, rejections, unanswered emails, working late; falls with friends, hobbies (park walks, fishing for "red herrings" at the harbour), café visits, weekends. Stress ≥ 80 reduces work progress by 30% and triggers the **Impostor Syndrome** thought bubble ("Everybody here is smarter than me." Priya: "Everyone thinks that. That's the trick. Nobody's driving."). Stress 100 → a forced **rest day**.
- **Sleeping before midnight** gives a small bonus; working after midnight is allowed for one hour with a big stress cost.
- **Weekends** are not enforced; resting on them gives double stress relief.
- **Holidays**: Winter Break and Summer have fewer obligations.

### 2.10 People (cast of 21)

Each character: name, role, personality, quirks, likes (♥), dislikes (✗), arc, sample lines. Hearts 0–10 (100 points per heart). Gifts: one per day per person. Birthdays double gift effects.

1. **Prof. Ottilie Brandvold** — Your PhD supervisor. Warm, brilliant, overbooked; types emails on her phone while cycling. Quirk: color-coded sticky notes on everything, including people. ♥ fountain pens, dark chocolate, a finished draft. ✗ Comic Sans, "per my last email". *Arc*: she is up for a huge grant at the same time as you're writing your thesis; at 6 hearts she admits she also felt like a fraud for her first ten years. Her final event: she gives you her old fountain pen at your defence. *Lines*: "It should be a quick project." / "This is great! Minor comments." (attaches 47 pages of tracked changes) / "I'm proud of you. Don't tell anyone, they'll expect me to say it to them too."

2. **Prof. Hector Vane** — Co-supervisor, almost never seen. Appears in airport lounges via video call and once, legendary, in person. ♥ frequent-flyer upgrades, espresso. ✗ time zones. *Arc*: a running joke; when you finally meet him at the Spring Congress he's genuinely kind and remembers every detail of your work. *Lines*: "Hi! Can you hear me? I'm in — where am I? — I'm in a lounge."

3. **Mika Okonkwo-Sørlie** — Senior PhD student in your lab, chaotic and generous; knows where the good pipettes are hidden. Romance option. ♥ vinyl records, spicy noodles, broken things to fix. ✗ mornings, formal dress. *Arc*: struggling to finish their own thesis; you help them through the last month (heart event: 3 a.m. printing crisis). *Lines*: "Rule one: never trust the shared fridge." / "I've been writing the discussion for nine months. It is discussing *me* now."

4. **Priya Raman** — Lab mate, statistics wizard, dry wit, best friend material. ♥ spreadsheets, mango, true crime podcasts. ✗ p-hacking, the word "trending". *Arc*: torn between academia and a data-science job; you can support either choice (both are happy endings for her). *Lines*: "Your p-value is 0.049. I'm not angry, I'm just disappointed."

5. **Julian Thorne** — Your rival: postdoc in the lab next door, immaculate, publishes in Tier 1, says "my h-index" casually. ♥ compliments, sparkling water, fancy notebooks. ✗ being second, the café's oat milk shortage. *Arc*: at 5 hearts you find him crying in the stairwell after a brutal rejection; he becomes a real friend and collaborator. *Lines*: "Oh, you're *still* on that project? Cute." / later: "Honestly? I've never had a paper accepted on the first try either."

6. **Greta Halvorsen** — Department administrator. Holds the true power in the university. Tired, fair, legendary. ♥ houseplants, being thanked, forms filled in correctly. ✗ "quick question", receipts photographed at an angle. *Arc*: she's been doing the jobs of three people since a restructure; in her heart event you rally the department to demand she gets help. *Lines*: "Is this the right form? No. Is there a right form? Also no. Sit, I'll make one."

7. **Dr. Basil Okafor** — Grant officer at the Veldmark Research Council. Precise, kind, a secret fan of your field. ♥ on-time submissions, jazz, gingerbread. ✗ budgets in the wrong currency, "visionary" without a work plan. *Lines*: "The portal closes at 14:00. Not 14:01. The portal has no mercy. I do, but the portal doesn't."

8. **Dr. Imelda Quist** — Editor-in-chief at Pagewright & Daughters. Terse, funny, has read 30,000 manuscripts. ♥ well-formatted references, crime novels, reviewers who say yes. ✗ cover letters that begin "Dear Sir". *Lines*: "Your paper was reviewed by three experts. One of them liked it."

9. **Reviewer #2** — A hooded, mysterious figure seen only at night near the Conference Centre or the Publisher's House. Cannot be gifted (it returns the gift with comments). Every review it writes asks for "additional experiments". *Arc* (secret): at the very end, Reviewer #2 is revealed as… a tired senior academic who just wants the science to be good, and who wrote the review that made your best paper great. *Lines*: "The authors should consider doing everything again, but better." / "I have read the paper. I have notes."

10. **Dean Rupert Fanshaw** — Dean of the faculty. Loves strategic plans, synergies and ribbon-cutting. Not evil, just very excited about KPIs. ♥ ribbons, brochures, the word "excellence". ✗ unplanned conversations. *Lines*: "Let's take this offline and circle back to align our excellence."

11. **Rosa Esteves** — Owner of **The Steady State** café. Former chemistry PhD who left to make coffee and is extremely happy. Friend and quiet mentor; the industry/startup ending runs through her. ♥ new coffee beans, board games, stories. ✗ people who camp for 6 hours on one tea. *Lines*: "I titrate my espresso. Old habits."

12. **Aurelio Petrakis** — Your landlord. Fixes everything "next Tuesday". Grows tomatoes on the roof. ♥ olive oil, compliments on tomatoes. ✗ complaints before 10 a.m. *Lines*: "The radiator is not broken. It is *thinking*."

13. **Officer Lene Skog** — Immigration officer. Stern; secretly writes poetry about bureaucracy. ♥ complete applications, poetry books. ✗ missing stamps, small talk. *Arc*: at 4 hearts she shows you her poetry ("Ode to Form 7B"). *Lines*: "Next. … Next. … You. Yes. You are next."

14. **Sam Achterberg** — Carpenter, friend from outside academia (meets you at the park). Grounded, curious, thinks your job is fascinating and slightly insane. Romance option. ♥ wood, soup, questions about how things work. ✗ jargon. *Lines*: "So you work for free for the journals, and then pay them to read it? And this is… normal?"

15. **Noor Haddad** — Science journalist and podcaster. Energetic, sharp, wants scientists to talk like humans. Romance option; leads to the science communication ending. ♥ good quotes, pastries, a scoop. ✗ "it's complicated" with no follow-up. *Lines*: "Explain your paper to me like I'm a clever golden retriever."

16. **Tobias Lind** — Anxious undergraduate in your tutorial group, later a master's student. ♥ reassurance, energy drinks, dinosaurs. ✗ exams, oral presentations. *Arc*: from panicking before his presentation to giving a great talk at the Summer School (if you mentor him).

17. **Wen Zhao** — Ambitious master's student who becomes your first PhD student (Chapter 4). Methodical, quietly funny. ♥ tea, clean code, praise in public. ✗ vague feedback. *Lines*: "I have a quick project idea." (You shudder.)

18. **Dr. Kofi Mensah** — Postdoc mentor; thoughtful, plays the guitar badly. Decides to leave for industry and is very happy. ♥ guitar strings, spicy food, honest conversations. ✗ "leaving academia is failing". *Lines*: "I didn't leave science. I left a contract that ended every 18 months."

19. **Agnes Moll** — Head librarian. Knows where everything is, including your lost thesis draft. ♥ returned books, old maps, silence (in a friendly way). ✗ "can't you just Google it". *Lines*: "Shh. … I mean, hello. Shh."

20. **Dr. Felix Hartmann** — Conference organizer, eternally running late with a lanyard bundle. ♥ volunteers, name badges, clicker batteries. ✗ speakers who go over time. *Lines*: "You have twelve minutes. Twelve. I have a gong."

21. **Juno** — The department cat. Sits on keyboards. Gives no hearts, but petting her lowers stress by 5 once per day. Occasionally deletes a paragraph. ♥ warm laptops. ✗ vacuum cleaners.

**Romance and partnership**: Mika, Sam and Noor have romance arcs (heart events at 2, 4, 6, 8; a "partner" event at 10). A partner lowers daily stress and triggers the two-body problem event. Friendship-only arcs are equally rich for all others.

**Daily schedules (example)**: Brandvold: 9–12 office, 12–13 café, 13–17 lab/meeting room, Friday afternoons at the Funding Agency. Rosa: café 7–19. Agnes: library 9–18. Sam: park 16–20. Reviewer #2: 22–24 near the Conference Centre.

### 2.11 Places

- **Home (Tenement Flat)** — bed (sleep/save), desk (work on projects, answer emails), phone (call home: −Homesickness), mailbox outside the door (letters, reviews). Upgradable: bigger desk (+10% work at home), plant, cat calendar.
- **University of Lindenhaven** — the biggest building, with interior areas:
  - **Your Office** (desk, bookshelf, grading pile). In Chapter 4: an office *with a window*.
  - **Lab** (bench/computer, Juno the cat; Data-stage work here gets +25%).
  - **Lecture Hall** (lecture mini-game on teaching days).
  - **Meeting Room** (faculty/lab meetings; stay-awake mini-game).
- **The Library (Bibliotheca Lindenia)** — read books to gain skills (2 hours, +XP), browse journals for **Ideas** (1 hour, chance for an Idea), buy skill books, post a **preprint** on the public computer.
- **Pagewright & Daughters, Publishers** — submission desk (submit, revise, pay APCs), the editor's office (Dr. Quist), the *Proofs* window.
- **Veldmark Research Council (Funding Agency)** — calls board, proposal writing desk, result announcements; grant officer Dr. Okafor; later a jobs board.
- **The Steady State Café** — food and coffee (energy), Rosa, a board-game shelf (stress relief with friends).
- **Lindenhaven Conference Centre** — seasonal events (see §2.7). Locked when no event is on, except for nightly Reviewer #2 sightings.
- **Immigration Office** — permit renewals (yearly), Officer Skog. Missing the renewal deadline triggers stress, not deportation (the game is kind).
- **Harbour Park** — a pond, benches, a fishing spot ("catch" red herrings, old boots and, once a year, a Golden Pipette); walking restores stress. Sam is here in the evenings.
- **Lindenhaven Central Station** — where chapters move; also where you go to conferences abroad and on holiday (Summer: visit home, big Homesickness relief).

### 2.12 Calendar and events

The year has four seasons of **10 days** each (one week = 5 days in game, to keep things fast: Mon–Fri, with *Sat* and *Sun* folded into a "Weekend" day every 5th day):

| Season | Days | Academic meaning | Highlights |
|---|---|---|---|
| **Autumn Semester** | 1–10 | Term starts, lectures | Day 1 orientation, Day 8 Lindenhaven Symposium, Day 10 evaluations |
| **Winter Break** | 1–10 | Exams, then holidays | Day 2 exam week grading, Day 5 department party, Day 7 Methods Workshop, Day 9 grant call deadline (Project Grant) |
| **Spring Semester** | 1–10 | Lectures, conference season | Day 3 annual review, Day 8 International Congress, Day 10 evaluations |
| **Summer** | 1–10 | Research time, holidays | Day 4 Fellowship/Consolidator deadline, Day 6 Summer School & Banquet, Day 10 "the year ends" |

Weekly schedule (Mon–Fri): **Mon** lab meeting 10:00; **Tue/Thu** teaching (lecture 10:00 for faculty, grading for TAs); **Wed** faculty meeting 14:00 (faculty only); **Fri** free (Friday seminar 15:00 with free cake). Birthdays are distributed across the year.

### 2.13 Random events (48)

Rolled each morning (~35% chance of one), weighted by stage and situation.

1. **Scooped!** A preprint appears with your exact idea. Project −20 quality; pivot available.
2. **Server crash.** The cluster goes down; data-stage work at the Lab is −50% today.
3. **Surprise citation.** A famous paper cites yours. +5 citations.
4. **Grant extension.** The PI's grant is extended by 6 months. Supervisor +10, relief.
5. **Student crisis.** Tobias emails at 2 a.m. Talk to him today: +hearts, −energy.
6. **Viral thread.** Your figure goes viral on social media. +reputation, +10 emails.
7. **Remote term.** A "mysterious respiratory situation" moves teaching online for 3 days; meetings become video calls ("You're on mute").
8. **Fire alarm drill** during your lecture. The lecture auto-succeeds; everybody loves you.
9. **Coffee machine broken** in the department. Café visits are the only coffee today.
10. **Predatory invitation.** "Dear Esteemed Professor of Fish…" (choose: ignore, laugh, or frame it).
11. **Conference spam.** "World Congress on Everything, Las Vegas, keynote invite!" (ignore).
12. **Reviewer request** from Dr. Quist (normal flow, also counts as event).
13. **Equipment arrives**, 8 months late. +25% lab work this week.
14. **Equipment breaks** two days after the warranty expires.
15. **The good pipettes are missing.** Find them (Mika knows).
16. **Contaminated samples** (Biology/Chemistry) / **Corrupted dataset** (CS) / **Archive closed** (History) — a project loses a chunk of progress.
17. **Lost receipt.** Reimbursement denied unless you search the bag (it's in the novel you're reading).
18. **The rain stops.** Everyone is outside. Park visits restore double stress today.
19. **Juno sits on your keyboard.** A paragraph is deleted (or, 10% of the time, improved).
20. **Free cake** in the department kitchen. +15 energy if you get there before 11:00.
21. **Mandatory training**: "Using the New Online Portal (Which Replaces the Old Online Portal)". Lose 1 hour.
22. **Daylight saving**: lose an hour, gain a grudge.
23. **Shower thought.** +1 Idea.
24. **Collaboration email** from someone met at a conference. +1 collaboration.
25. **Homesick day.** Homesickness +15; call home for a big relief.
26. **Care package** from home: favourite snacks (+energy items).
27. **Visa renewal letter.** Go to Immigration within 5 days.
28. **Landlord visit**: the radiator is fixed. Better sleep (+10 morning energy) for a season.
29. **Reproducibility check**: a student re-ran your code. If quality > 60: reputation +3; else a correction (minor, honest; +1 rep for integrity).
30. **Retraction Watch** reports someone else's paper — your field is buzzing; +citations for careful work.
31. **The Dean's strategic plan** consultation (mandatory meeting).
32. **A student says thank you**, years later. Stress −20. (Very rare, very wholesome.)
33. **Wrong reviewer comments**: reviews for someone else's paper arrive by mistake. Return them (+editor hearts).
34. **Rejection-collection milestone**: your 5th rejection unlocks the "Thick Skin" achievement and +1 resilience (stress gains −5%).
35. **Award nomination** for best poster/paper.
36. **Internet outage** at home; working from the café is +20% today.
37. **Office move**: your office is relocated to the basement for "renovations" (3 days).
38. **Budget cut**: travel funding −30% this season.
39. **Surprise bonus**: the university discovers unspent funds that must be spent by Friday. +funding for equipment.
40. **Citation typo**: a paper cites you as "Hreo et al." — citations count anyway.
41. **Paper rejected… then the editor reconsiders.** Overturned decision!
42. **Language milestone**: you understood a joke in Veldish. +Veldish skill, −Homesickness.
43. **Friend's wedding back home**: travel costs money but gives huge stress relief.
44. **Cat video break**: −5 stress, −30 minutes.
45. **Ethics board query**: answer a question about your consent form (1 hour).
46. **Media interview** with Noor: reputation +, stress +.
47. **Rival congratulates you** (Julian, if hearts ≥ 3): +stress relief, +friendship.
48. **Lab party**: everyone's hearts +1, energy −10, stress −20.
49. **Snow day**: the university closes; free day.
50. **Mysterious note** "Your methods section is lovely. — R2". Nobody knows.

### 2.14 Humour: running jokes, items and achievements

**Running jokes**: "It should be a quick project"; Prof. Vane is always in an airport; the radiator is thinking; "per my last email"; the eleven Veldish words for drizzle; Reviewer #2 is everywhere; Greta's forms that need another form; the shared fridge's "Do NOT eat — PhD tears inside" yoghurt; the free-cake alarm.

**Item descriptions**:
- ☕ *Filter Coffee* — "A legal stimulant and a personality."
- 🥐 *Cinnamon Bun* — "Veldmark's national pastry and unofficial currency."
- 🍜 *Emergency Noodles* — "Imported. Sacred. Do not share."
- 📄 *Manuscript* — "Final_v7_REAL_final.docx"
- 🖋️ *Fountain Pen* — "For signing things you didn't read, elegantly."
- 📘 *Statistics for the Terrified* — "+Stats. Chapter 1: Don't Panic. Chapter 2: Panic Appropriately."
- 🧾 *Lost Receipt* — "Found it. It's for a sandwich from 2019."
- 🪴 *Office Plant* — "Thriving, unlike some of us."
- 🎓 *Cardboard Hat* — "Made with love by your lab. Pages of your papers glued on."

**Achievements** (with trophies on your Home wall):
- *First Blood (Red Ink)* — get your first review.
- *Thick Skin* — 5 rejections. *Teflon* — 15.
- *h = 1: It Begins* / *h = 5: Respectable* / *h = 10: Is That a Lot?* / *h = 20: Legend at the Coffee Machine*.
- *Desk Rejected in Record Time* — a rejection within one day.
- *We Thank the Reviewer* — write 5 rebuttals.
- *Diamond Hands* — publish in a diamond OA journal.
- *Unpaid and Proud* — review 10 papers.
- *Meeting Survivor* — stay awake in 10 meetings.
- *Could Have Been an Email* — say it out loud in a meeting.
- *Grant Lottery Winner* — win your first grant.
- *Fluent-ish* — Veldish skill 5.
- *Touch Grass* — visit the park 10 times.
- *Cat Whisperer* — pet Juno 20 times.
- *Dr. Hero* — pass the defence.
- *Tenured!* / *Emeritus Legend*.

---

## 3. Game design mapped from the farming genre

| Farming sim | H Index Hero | Notes |
|---|---|---|
| Seeds | **Ideas** 💡 | From the library, conversations, conferences, shower thoughts |
| Planting a crop | **Start Project** at a desk | Pick a seed type: *Empirical*, *Theoretical*, *Review*, *Replication* (different lengths and acceptance profiles) |
| Watering | **Work on project** | 1 hour, 8 energy, progress by skill and stage |
| Fertilizer | Coffee buff, collaborator data, lab equipment, books | Stack modestly |
| Crop growth stages | Idea → Literature → Data → Analysis → Writing → Manuscript | Each with a little sprite on the desk |
| Withering | Neglected projects lose quality | 7 days untouched |
| Crows/storms | Scooping, server crashes, contamination | Random events |
| Shipping bin | **Submission desk** at Pagewright & Daughters | Pay APC for OA |
| Overnight sale | Review letters in the mailbox | After N days |
| Gold | **Funding** 💶 and **Reputation/Citations** ⭐ | Two currencies |
| Seasons | Semesters | Calendar §2.12 |
| Festivals | Conferences, defence, graduation, awards | §2.7 |
| Shops | Café (food), Library (books, skills), Conference (network), Station (travel) | |
| Tool upgrades | **Skills**: Writing, Stats, Coding/Lab, Teaching, Grant-writing, Veldish | Levels 1–10; XP by practice and books |
| Barn animals | **Students & postdocs** (helpers) | Each hired helper adds overnight progress to an assigned project |
| Relationships | Hearts with 21 NPCs | Gifts, birthdays, heart events |
| Marriage | Partnership with Mika, Sam or Noor | Two-body problem! |
| Farm expansion | Office → office with window → lab | Chapter 4 |
| Story goals | Career-stage goals + judged reviews | §1.3, §4.5 |

**Helpers (Chapter 3+)**: hire a master's student (cheap, +6 progress/night), a PhD student (+10/night, costs a stipend every payday from your lab budget), or a postdoc (+16/night, more expensive). Assign them to projects at your office desk. They also have hearts and occasionally need mentoring (a talk).

---

## 4. Balancing and pacing

### 4.1 Time

- Day runs **06:00 → 02:00** (forced sleep at 02:00). One in-game minute = **0.18 real seconds** at normal speed → a full day ≈ 3.6 real minutes; most players sleep around 23:00 (≈ 3 minutes).
- Indoor menus and dialogues **pause time**. Mini-games run on their own timers but take fixed in-game time.
- **Season = 10 days, year = 40 days.** A year ≈ 2.5 real hours.

### 4.2 Energy and stress costs

| Action | Time | Energy | Stress |
|---|---|---|---|
| Walk | — | 0 | 0 |
| Start project | 30 min | 10 | +2 |
| Work on project | 60 min | 8 | +2 (+4 after 22:00) |
| Revise manuscript (per session) | 60 min | 8 | +3 |
| Write proposal (per session) | 60 min | 10 | +4 |
| Review a paper | 60 min | 10 | +2 |
| Answer emails | 30 min | 4 | −1 per 4 emails cleared (min 0 change) |
| Grade (10 scripts) | 30 min | 5 | +2 |
| Lecture (mini-game) | 90 min | 15 | +5, −5 on great result |
| Meeting (mini-game) | 60 min | 8 | +4 (+0 if survived well) |
| Read at Library | 120 min | 6 | −2 |
| Browse for ideas | 60 min | 4 | 0 |
| Conference day | all day | 25 | −5 networking |
| Coffee ☕ (café 4 €) | 10 min | +20 | +1 |
| Bun 🥐 (3 €) | 10 min | +15 | −3 |
| Lunch special 🍲 (9 €) | 30 min | +35 | −5 |
| Park walk | 60 min | +5 | −12 |
| Talk to friend | 10 min | 0 | −2 (first talk/day) |
| Pet Juno | — | 0 | −5 (once/day) |
| Sleep | — | to 100 (−20 if after 01:00) | −15 (−5 if after 01:00) |

### 4.3 Projects

| Project type | Stages (progress points per stage) | Total | Base quality | Notes |
|---|---|---|---|---|
| Empirical | 20 / 40 / 30 / 30 | 120 | 50 | Data stage +25% at Lab |
| Theoretical | 30 / 10 / 40 / 30 | 110 | 50 | Needs Stats ≥ 3 for full speed |
| Review article | 50 / 0 / 10 / 30 | 90 | 45 | Fewer citations… until it's the only review in the field (+50% citations) |
| Replication | 15 / 30 / 25 / 20 | 90 | 55 | +3 reputation on acceptance (integrity!) |

Progress per work session = `10 + 2 × relevant skill level`, ×1.25 with coffee buff, ×0.7 at stress ≥ 80, ×0.6 when energy < 20. A new PhD student (skills ~1–2) finishes an Empirical project in ~9–10 work sessions ≈ 2–3 in-game days of focused work, spread over a week with other duties. Quality gains +1.5 per session with energy ≥ 50 and stress < 60, and +skill/2; capped at 100.

### 4.4 Publishing numbers

- Acceptance per round: `p = base_tier + (quality − 50) × 0.006 + min(reputation, 100) × 0.001`, clamped 0.02–0.95. If not accepted: desk rejection with tier's desk-reject chance (only on the first round); else the remaining outcomes split Reject 40% / Major 35% / Minor 25%. After a revision: `p += 0.35`.
- Revision effort: Minor 1 session, Major 3 sessions (each +4 quality).
- APCs: Tier 1 €9,500, Tier 2 €3,000, Tier 3 €600 (registration), Tier 4 €1,800, Tier 5 €0, predatory €900. **Waivers**: 30% chance via Greta's letter for Tier 2/4. In the PhD, the supervisor's publication budget covers APCs up to €3,000 when Satisfaction ≥ 60.
- **Citations per night** for a paper of age *a* days: `rate = tierFactor × (quality/50) × OAmult × (1 + reputation/200)`, with a random Poisson-ish draw. tierFactor: T1 1.0, T2 0.55, T3 0.4, T4 0.3, T5 0.25, predatory 0.02. OA ×1.3; preprint +0.1/night while under review. Rate decays slightly after 40 days (×0.8) — the long tail.

### 4.5 Funding numbers

| Stage | Salary (every 10 days) | Who pays | Other money |
|---|---|---|---|
| PhD | €1,400 | Supervisor's grant | Publication budget (APC ≤ €3,000) |
| Postdoc | €2,200 | PI grant / fellowship (€2,600) | Travel budget €1,000/year |
| Assistant Prof | €3,200 | University | Start-up package €40,000 lab budget |
| Assoc./Full Prof | €4,200 / €5,200 | University | Grants |

Living costs: rent €600 every 10 days (deducted on payday), food as bought.

| Grant | Amount (lab budget) | Base success | Sessions | Unlocked |
|---|---|---|---|---|
| Seed Grant | €15,000 | 35% | 3 | Postdoc+ |
| Personal Fellowship | €60,000 (+ salary bump) | 18% | 5 | Postdoc |
| Project Grant | €120,000 | 18% | 5 | Assistant Prof+ |
| Consolidator | €400,000 | 12% | 7 | Assoc+ or h ≥ 8 |
| Frontier (international) | €1,500,000 | 8% | 8 | Full Prof or h ≥ 12 |

Success probability: `base + 0.02 × (grantSkill + writingSkill) + 0.015 × papers + 0.01 × h + 0.05 if preliminary data + 0.05 per collaborator (max 0.15) + 0.1 if resubmission`, clamped 0.03–0.8. 25% overhead is deducted on award. Helpers cost: Master €200, PhD €1,400, Postdoc €2,400 per payday from the lab budget.

### 4.6 Promotion requirements (judged reviews)

| Transition | Requirements to request the review | Judging |
|---|---|---|
| PhD → Defence | ≥ 3 papers accepted (or 2 accepted + 1 under review), thesis assembled (5 sessions), at least 1 conference attended | Q&A mini-game: 3 questions, answers scored by skills; always pass, the quality of the result affects starting reputation |
| Job hunt → Postdoc | ≥ 3 applications sent | Interview dialogue: offers depend on papers and h |
| Postdoc → Assistant Prof | ≥ 6 papers total, h ≥ 3, ≥ 1 grant or fellowship *or* 2 collaborations, a job talk | Faculty interview (lecture mini-game + Q&A) |
| Assistant → Associate (Tenure) | ≥ 12 papers, h ≥ 6, ≥ €100,000 won in grants, teaching avg ≥ 3.5, ≥ 6 service points, ≥ 1 student graduated (helper 20 days) | Dossier score ≥ 70/100 |
| Associate → Full | ≥ 20 papers, h ≥ 10, ≥ €500,000 grants | Committee |
| Emeritus Legend | h ≥ 20 and a Tier-1 paper and 3 graduated students | Lifetime award ceremony |

**Game-time compression note**: the PhD can technically be finished in one in-game year by a determined player; the contract runs for 3 years, with a gentle "extension" option. Most players will defend in Year 2.

### 4.7 Reward cadence

Something good happens at least every 2–3 real minutes: a project stage completes (sparkle + chime), a letter arrives, citations tick up overnight, a heart level, an achievement, a skill level-up. Each morning starts with a **Morning Letter** summarising citations, emails and today's schedule.

---

## 5. Art, sound and UI direction

- **Art**: procedural pixel art drawn in code on a 16×16 tile grid scaled ×3: cobblestone streets, red-brick university with a clock tower, a teal-roofed café, a stern grey immigration office, a glass conference centre, the harbour park with a pond. Characters are small chibi sprites with 4-direction walk cycles, varied hair, skin and clothing colours. Night tints the scene blue; lamps glow.
- **Sound**: WebAudio-generated: soft footsteps, a page-flip for letters, a coin chime for funding, a bright arpeggio for acceptance, a sad trombone (gentle!) for rejection, a ding-and-confetti for h-index. Music: a gentle generated pentatonic loop that changes key by season. Toggles for SFX and music.
- **UI**: a warm parchment theme, rounded panels, big readable fonts, a HUD with time, day, season, energy, stress, funding and h-index; a hotbar of 10 slots; a Journal with tabs: CV, Projects, Goals, People, Calendar, Settings.

---

## 6. Accessibility and kindness

- Text speed and pause anytime; no time pressure in menus.
- The game never deletes progress for failure: no deportation, no firing, no death. Worst cases are slower progress and supportive friends.
- Mental-health topics are handled with care: burnout events always point to rest and to people, and the game gives an in-world reminder that real universities have support services.
