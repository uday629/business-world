/* Business World - personal profiles of the power layer (all fictional). Public facts only: nothing here says who is honest.
   Shown on the Boogle profile page (js/power_ui.js). Fee, skill, greed and honesty stay hidden and drift during play. */
(function (BW) {
  'use strict';
  const B = BW.POWER.bios = {};
  const add = (id, o) => { B[id] = o; };
  /* ---- government and court ---- */
  add('president', { age: 63, from: 'Dayton, Ohio', school: 'Public law degree, state university', career: ['County prosecutor', 'Two terms as governor', 'President since the last election'], family: 'Married, three grown children', habit: 'Walks alone at five every morning and reads the budget at breakfast', quote: 'A law is a promise. Do not make one you cannot keep.',
    bio: ['Thomas Ashford grew up above his father\'s hardware store and learned early that a customer who is cheated once never returns. He became a prosecutor because he disliked the idea that rich people got better outcomes than poor ones, and the habit of reading every document himself followed him into politics.', 'As President he signs the laws on taxes, tariffs and small business grants, but he listens to three senators and governors who each bring a list. Business owners say he is polite to everyone and hard to predict. His largest campaign donors include the Faller group, a fact he describes as "public record and no secret".'] });
  add('politician_01', { age: 58, from: 'Atlanta, Georgia', school: 'Economics degree, then a law degree', career: ['Bank regulator', 'City council', 'Senator, Finance Committee'], family: 'Widower, two daughters', habit: 'Keeps a notebook of every promise he made and checks it each January', quote: 'Tax is the price of a country that works. Make it fair, make it simple.',
    bio: ['Marcus Reed spent twelve years inside a bank regulator before he ran for office, and he still talks like someone who has read thousands of balance sheets. He pushes for clear tax rules and distrusts clever structures that exist only to avoid paying.', 'Supporters call him principled. Critics point out that his campaigns are well funded by finance firms, and that principled people also have to pay for television time. He answers messages from business owners who have grown large enough to matter.'] });
  add('politician_02', { age: 52, from: 'Phoenix, Arizona', school: 'Business degree, state university', career: ['Restaurant owner', 'Mayor', 'State governor'], family: 'Married, two sons', habit: 'Eats lunch at a different small business every Friday, with cameras', quote: 'Show me a bakery that closed for lack of a grant, and I will show you a vote.',
    bio: ['Daniel Hart ran three restaurants before politics, and he tells that story at every speech. He argues for small business grants and fewer permits, and he is liked in towns where owners remember him doing their dishes.', 'He is also a skilled negotiator who changes his public position when the room changes. People who know him say the surest way to hear him is to bring a number. He has been on the cover of business magazines more often than his record on any single law would explain.'] });
  add('politician_03', { age: 67, from: 'Portland, Maine', school: 'History degree, then trade law', career: ['Trade lawyer', 'Congressman', 'Senator, Trade Committee'], family: 'Married, grandfather of five', habit: 'Collects old maps of shipping routes and quotes them in debates', quote: 'Trade is a tool, not a religion.',
    bio: ['Roland Quill began as a trade lawyer for factories that were losing to cheaper imports. He believes in tariffs as a shield for young industries and in free trade once they have grown. Which of the two he supports in a given year depends on who spoke to him last.', 'He chairs the committee that writes the tariff schedule, which makes importers, farmers and steel makers all very polite to him. His old friends joke that he has never lost an argument and never won an election by more than a few points.'] });
  add('judge', { age: 61, from: 'Boston, Massachusetts', school: 'Law degree, top of his year', career: ['Court clerk', 'Defense lawyer for ten years', 'District court judge for nineteen years'], family: 'Married, no children', habit: 'Writes every ruling by hand first, then types it', quote: 'Bring me facts. I cannot use anything else.',
    bio: ['Arthur Whitcombe sat in the back of a courtroom as a clerk and decided that the only thing worth defending was a process people could trust. He wears the old wig because he thinks a ritual reminds everyone that the room is bigger than the people in it.', 'Lawyers say he reads every page of every file and gets visibly bored by speeches. He has refused gifts, interviews and one dinner invitation from a senator. His rulings are published with the reasoning, so anyone can check whether the facts or something else decided.'] });
  /* ---- police ---- */
  add('police_01', { age: 56, from: 'Pittsburgh, Pennsylvania', school: 'Police academy, then evening accounting classes', career: ['Patrol officer', 'Fraud detective', 'Chief Inspector, business crimes unit'], family: 'Married, one son in the army', habit: 'Never takes the elevator, only the stairs', quote: 'Everyone is honest until the paperwork says otherwise.',
    bio: ['Walter Brandt cleared his first fraud case with nothing but a shoebox of receipts, and he has trusted paper over people ever since. He heads the unit that handles tax games, self-dealing and bribery, and he opens each interview with the same line: "Tell me the truth, and bring your records."', 'He lives in a house that is larger than a Chief Inspector\'s pay would suggest. He says it was his wife\'s family home. Nobody has ever proved otherwise, and nobody has proved the opposite.'] });
  add('police_02', { age: 41, from: 'San Antonio, Texas', school: 'Criminal justice degree, forensic accounting certificate', career: ['Patrol officer', 'Financial crimes detective', 'Lead detective, financial investigations'], family: 'Single, shares a flat with her sister', habit: 'Solves crosswords in pen during interviews', quote: 'Money always leaves a trail. People just hope nobody walks it.',
    bio: ['Maya Torres joined the police to find the people who took her uncle\'s savings in a fake investment, and she is blunt with anyone who looks like them. She handles complaints about customers, workers and false advertising, and she follows the facts even when they are inconvenient for the complainant.', 'Colleagues describe her as fair, tough and tired. She works long hours, drives an old car, and spends her days off teaching seniors how to spot a scam.'] });
  add('police_03', { age: 29, from: 'Columbus, Ohio', school: 'Police academy', career: ['Patrol officer', 'Licensing and inspection officer'], family: 'Engaged, saving for a house', habit: 'Studies for the sergeant exam on his lunch break', quote: 'It is the rule. I did not write it, I only check it.',
    bio: ['Kevin Doyle checks permits, safety rules and shop licenses, the routine part of policing that rarely makes headlines. He is young, polite and by the book, and he has told more than one owner that he feels bad about the fine but will not change it.', 'He dreams of a bigger house and an earlier promotion. Older officers say he is learning fast how the job really works, and the learning is not finished.'] });
  /* ---- lawyers ---- */
  add('lawyer_01', { age: 33, from: 'Miami, Florida', school: 'Law degree, night school while working in a mailroom', career: ['Paralegal', 'Associate at a large firm', 'Own small practice'], family: 'Single', habit: 'Answers messages at midnight and apologizes for it', quote: 'Every case is a story. I tell yours better than the other side tells theirs.',
    bio: ['Adam Cole is the youngest of the three and the most eager. He works fast, takes many small cases, and has a good record on permits and consumer complaints. He is still building his name and is more likely to take a case he can win quickly than a long fight.'] });
  add('lawyer_02', { age: 64, from: 'Chicago, Illinois', school: 'Law degree, then a master in taxation', career: ['IRS attorney for fifteen years', 'Partner at a tax firm', 'Own practice, business and tax'], family: 'Married, retired wife, three grandchildren', habit: 'Reads the tax code for fun and annotates it in green ink', quote: 'Tax planning is legal. Tax games are not. I know exactly where the line is.',
    bio: ['Harold Pike spent his early years on the government side of tax disputes, so he knows what an auditor looks for. He now helps owners plan around charity, foundations and credit lines, and he reviews plans before they turn into cases.', 'He has a reputation for turning down clients who want tricks. He also has a reputation for being expensive, and for being busy in the weeks when everyone files at once.'] });
  add('lawyer_03', { age: 45, from: 'Seattle, Washington', school: 'Law degree, clerked for a federal judge', career: ['Public defender', 'Litigation partner', 'Own practice, litigation'], family: 'Divorced, one daughter', habit: 'Runs marathons and plans cross-examinations on long runs', quote: 'A trial is a place where facts are tested. Mine hold up.',
    bio: ['Sophia Grant is the one you call when a case is going to court. She was a public defender before she was a partner, and she is known for dismantling thin evidence on cross-examination. She does not take every case, and she says no to clients she cannot believe.', 'Her fees follow the weight of the case. Her calendar follows the weight of her last one.'] });
  /* ---- reporters ---- */
  add('reporter_01', { age: 34, from: 'Dearborn, Michigan', school: 'Journalism degree, minor in finance', career: ['Local business reporter', 'GNN markets reporter'], family: 'Married, one baby daughter', habit: 'Checks the opening bell on his phone before he brushes his teeth', quote: 'A number without a source is a rumor in a suit.',
    bio: ['Samir Haddad covers stocks for GNN and files three stories on a busy day. He is quick, ambitious and tired in equal parts. He likes being first, and he will sometimes be first before he has been sure.', 'Sources say he is generous with readers who send him a good tip, and impatient with press releases.'] });
  add('reporter_02', { age: 62, from: 'Philadelphia, Pennsylvania', school: 'English degree, journalism school', career: ['Cub reporter in 1988', 'Foreign correspondent', 'Senior correspondent, GNN'], family: 'Widow, two cats', habit: 'Writes her first draft with a pencil', quote: 'If two sources say it, I check a third. If three say it, I check the first one again.',
    bio: ['Margaret Ellison has covered recessions, bank runs and two presidents. She wears thick glasses and a calm expression and has a reputation for not repeating what she cannot verify. Younger colleagues call her the last editor in the building who still reads everything twice.', 'She has also been wrong in public, and mentions it when she lectures on checking facts.'] });
  add('reporter_07', { age: 38, from: 'Baltimore, Maryland', school: 'Economics degree, then a master in journalism', career: ['Newspaper business desk', 'GNN business correspondent'], family: 'Married, two sons', habit: 'Wears the same navy suit on every big day, "for luck"', quote: 'The best stories are the ones people did not want me to find.',
    bio: ['Marcus Bell is the beard and the press badge you see outside courthouses and bank headquarters. He is hardworking and charming, and he has built a thick book of contacts. Colleagues say he is excellent when he is curious and less excellent when he is in a hurry.'] });
  add('reporter_03', { age: 31, from: 'Cleveland, Ohio', school: 'Journalism degree', career: ['Local TV intern', 'City desk reporter, Metro 24'], family: 'Single', habit: 'Arrives early at every scene and talks to the bartender first', quote: 'The city tells you everything, if you stand still long enough.',
    bio: ['Chloe Brennan covers neighborhoods: rents, shop closures, small business wins. She is the one who is there before the cameras, and her stories have a human voice. Her channel likes her warmth and her ratings, and sometimes pushes her for faster, bolder headlines than she would write herself.'] });
  add('reporter_04', { age: 29, from: 'Houston, Texas', school: 'Media studies degree', career: ['Radio traffic reporter', 'Breaking news reporter, Metro 24'], family: 'Engaged', habit: 'Keeps three phones charged at all times', quote: 'Breaking means before everyone else. Right means after. I try to get both.',
    bio: ['Priya Raman is the first to appear when something happens on Metro 24. She talks fast, thinks fast, and sometimes posts first and checks later. Viewers love her energy. Her editor loves her numbers. Neither of them loves the corrections.'] });
  add('reporter_05', { age: 36, from: 'Minneapolis, Minnesota', school: 'Broadcast journalism degree', career: ['Morning show host', 'Business anchor, Apex News'], family: 'Married, no children', habit: 'Never goes on air without her lucky red mic flag', quote: 'My job is to make money news sound like it matters. It does.',
    bio: ['Lena Fischer reads the Apex business bulletin and hosts the Friday market show. She has a sharp, smiling presence on camera and is trusted by many viewers. Apex News is owned by investors who like markets, and Lena sometimes reads what the channel hands her.'] });
  add('reporter_06', { age: 40, from: 'Boston, Massachusetts', school: 'Law degree, then journalism', career: ['Court reporter', 'Investigative reporter, Apex News'], family: 'Married, a son in college', habit: 'Keeps old documents in labeled shoeboxes under her bed', quote: 'Every secret is a paper trail somebody has not found yet.',
    bio: ['Fiona Walsh digs for the stories other people want buried: bribes, self-dealing, rumors with a paying author. She is stubborn and often right. Because her work earns the channel attention, her editors give her room, and occasionally she gives a source more trust than the evidence supports.'] });

  /* ---- professional summary: what the job is and what this person handles (plain facts) ---- */
  const PRO = {
 "president": {
  "sum": "The President is the head of the government. The President signs or vetoes laws, sets the direction of the economy and appoints officials. In Business World the President decides three laws that touch every owner: the income tax rate, the import tariff and the small business grant.",
  "does": [
   "Signs, changes or keeps the three business laws",
   "Hears the senators and governors who each push a position",
   "Speaks to the country about the economy"
  ],
  "day": "Morning briefings on the budget, meetings with Congress, and an evening statement or signing."
 },
 "politician_01": {
  "sum": "A senator on the Finance Committee writes and votes on tax and banking law. The committee decides how the government raises and spends money, so it hears from banks, owners and lobbyists constantly.",
  "does": [
   "Writes and votes on tax law",
   "Questions regulators and bank chiefs in hearings",
   "Pushes the President toward his preferred tax rate"
  ],
  "day": "Committee hearings in the morning, meetings with donors and voters, a vote in the evening."
 },
 "politician_02": {
  "sum": "A state governor runs the state: its budget, permits, roads and emergency response. Governors are closest to small business owners and shape local rules such as permits and grants.",
  "does": [
   "Runs the state budget and permits",
   "Supports or opposes small business grants",
   "Lobbies the President for his state"
  ],
  "day": "Meetings with mayors and owners, a business visit with the press, and phone calls to the capital."
 },
 "politician_03": {
  "sum": "A senator on the Trade Committee writes the rules for imports, exports and tariffs. Importers, farmers and factories all want something different from this committee.",
  "does": [
   "Sets the tariff schedule with his committee",
   "Meets importers, farmers and factory owners",
   "Pushes the President on trade policy"
  ],
  "day": "Trade hearings, meetings with industry groups, and speeches about jobs."
 },
 "judge": {
  "sum": "A district court judge hears civil and criminal cases, decides what the facts show and applies the law. A judge must stay neutral, listen to both sides and explain the ruling in writing. Judges do not take gifts or private messages about a case.",
  "does": [
   "Hears the cases that go to court",
   "Weighs evidence from both sides",
   "Writes the ruling with its reasons"
  ],
  "day": "A morning of hearings, an afternoon reading files, and an evening writing decisions."
 },
 "police_01": {
  "sum": "The business crimes unit investigates tax cheating, self-dealing, fraud and bribery. Its inspectors read financial records, interview owners and send findings to the prosecutor and the court.",
  "does": [
   "Tax reviews and self-dealing cases",
   "Bribery and fraud investigations",
   "Cases that can end in court"
  ],
  "day": "Reading records, interviewing owners, and writing case reports."
 },
 "police_02": {
  "sum": "A financial investigations detective follows the money in complaints: unpaid wages, refund disputes, false advertising and investment scams. She collects documents, talks to complainants and decides whether a case is real.",
  "does": [
   "Consumer and refund complaints",
   "Overtime and wage disputes",
   "False advertising and scam reports"
  ],
  "day": "Calls with complainants, record requests, and interviews with shop owners."
 },
 "police_03": {
  "sum": "A licensing and inspection officer checks that businesses have the right permits and follow safety rules. Most visits are routine, and most end with advice or a small fine.",
  "does": [
   "Business permit checks",
   "Workplace safety inspections",
   "Fines for missing licenses"
  ],
  "day": "Visits to shops and workplaces, a checklist, and paperwork in the afternoon."
 },
 "lawyer_01": {
  "sum": "A business lawyer advises on contracts, permits and disputes, and represents clients before officials. A good one reads the file first, tells the client honestly how strong the case is and lowers the cost of a mistake.",
  "does": [
   "Permits and licensing cases",
   "Consumer and wage complaints",
   "Contracts and small disputes"
  ],
  "day": "Client calls, document reviews and visits to the permit office."
 },
 "lawyer_02": {
  "sum": "A business and tax attorney helps owners plan tax legally: charity, foundations, credit lines and depreciation. A tax lawyer also defends clients during a review and explains where planning ends and a crime begins.",
  "does": [
   "Legal tax planning reviews",
   "Tax reviews and filing disputes",
   "Foundations and charity structure"
  ],
  "day": "Reading rules, meeting clients about filings and preparing answers for auditors."
 },
 "lawyer_03": {
  "sum": "A litigation attorney takes cases to court. She builds the argument, questions witnesses and challenges the other side's evidence. Litigators charge by the weight of the case and take only cases they think they can argue honestly.",
  "does": [
   "Court defense",
   "Cross-examination of weak evidence",
   "Settlement talks before trial"
  ],
  "day": "Case preparation, court hearings and negotiations with the other side."
 },
 "reporter_01": {
  "sum": "A markets reporter follows share prices, company news and earnings, and explains why prices move. The job is speed with accuracy: the story is worth the most in the first hour.",
  "does": [
   "Daily market stories",
   "Company results and deals",
   "Tips from traders and analysts"
  ],
  "day": "Early market open, a story every few hours, and a market wrap in the evening."
 },
 "reporter_02": {
  "sum": "A senior correspondent covers the biggest stories and checks facts others rush past. Senior reporters often have long-standing sources and edit younger colleagues.",
  "does": [
   "Major economic stories",
   "Fact checking and background",
   "Interviews with officials"
  ],
  "day": "Calls to sources, writing, and a review of the day's reports."
 },
 "reporter_07": {
  "sum": "A business correspondent covers companies, regulators and courts, and reports from the places where the news happens: press conferences, bank headquarters and courthouses.",
  "does": [
   "Company and regulator news",
   "Court and bank reports",
   "Live reports on location"
  ],
  "day": "Travel to a scene, a live report and a written follow-up."
 },
 "reporter_03": {
  "sum": "A city desk reporter covers local business life: rents, shop openings and closings, jobs and neighborhood stories. City reporters earn their stories by being present.",
  "does": [
   "Local business stories",
   "Rents, jobs and permits",
   "Neighborhood interviews"
  ],
  "day": "Early scene visits, interviews on the street and a short evening report."
 },
 "reporter_04": {
  "sum": "A breaking news reporter reports events as they happen. The challenge is speed: information changes while you are speaking, and the first version is often corrected later.",
  "does": [
   "Breaking market and city news",
   "Short alerts for the channel",
   "Corrections when facts change"
  ],
  "day": "Alerts on the phone all day, live reports and corrections."
 },
 "reporter_05": {
  "sum": "A business anchor presents the market bulletin and hosts the market show. Anchors choose how stories are framed and interview guests live.",
  "does": [
   "Market bulletin and show",
   "Studio interviews",
   "Channel business coverage"
  ],
  "day": "Prep in the morning, live bulletins and a market show on Friday."
 },
 "reporter_06": {
  "sum": "An investigative reporter spends weeks on one story: records, tips and interviews that reveal hidden dealings such as bribes or self-dealing. Investigations need proof, and a mistake is costly.",
  "does": [
   "Bribery and self-dealing stories",
   "Document research",
   "Long-form investigations"
  ],
  "day": "Records requests, source meetings and careful checking before publication."
 }
};
  Object.keys(PRO).forEach(k => { B[k].pro = PRO[k]; });
})(window.BW);
