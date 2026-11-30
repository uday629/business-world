/* Business World - Knowledge base: true stories and parables from the owner's book library (book_data/).
   Each story is retold in our own words from the book named in `src`. Categories: Life lesson, Biography, Failure, Goal, Achievement, Hard work, True story.
   `mood` tags let Uday suggest a story ("Feeling broke? Read this."). Nothing here is investment advice. */
(function (BW) {
  'use strict';
  BW.KB = BW.KB || {};
  BW.KB.cats = [
    { k: 'life', name: 'Life lessons', icon: 'lightbulb', sub: 'Stories that change how you think about money and choices' },
    { k: 'bio', name: 'Biographies', icon: 'person', sub: 'How famous founders really started' },
    { k: 'fail', name: 'Failures and mistakes', icon: 'warning', sub: 'What went wrong, and what it taught' },
    { k: 'goal', name: 'Goals and dreams', icon: 'target', sub: 'Why some big goals work and others do not' },
    { k: 'win', name: 'Achievements', icon: 'trophy', sub: 'Results that were built step by step' },
    { k: 'work', name: 'Hard work', icon: 'hammer', sub: 'What effort looks like up close' }
  ];
  BW.KB.moods = [
    { k: 'broke', ask: 'Feeling broke?', icon: 'coin' },
    { k: 'dream', ask: 'Want to dream big?', icon: 'rocket' },
    { k: 'failed', ask: 'Did you fail?', icon: 'heart' },
    { k: 'stuck', ask: 'Feeling stuck?', icon: 'key' },
    { k: 'lazy', ask: 'No energy to work?', icon: 'bolt' },
    { k: 'lost', ask: 'Feeling lost?', icon: 'compass' }
  ];
  BW.KB.stories = [
    { id: 'read-fuscone', cat: 'life', t: 'The janitor and the banker', src: 'The Psychology of Money, Morgan Housel', mood: ['broke'], line: 'A janitor left more than $8 million. A Harvard banker lost his mansions. Read why.',
      p: [
        'Ronald Read was born in rural Vermont and was the first person in his family to finish high school. He hitchhiked to school each day. As an adult he fixed cars at a gas station for 25 years and swept floors at a department store for 17 years. At age 38 he bought a two-bedroom house for $12,000 and lived in it for the rest of his life. His wife died when he was 50. His main hobby, a friend said, was chopping firewood.',
        'When Read died in 2014 at age 92, he made the news. In 2014 more than 2.8 million Americans died, and fewer than 4,000 of them had a net worth above $8 million. Ronald Read was one of them. In his will he left $2 million to his stepchildren and more than $6 million to a local hospital and library. People who knew him were baffled. Where did the money come from?',
        'There was no secret. He had no lottery win and no inheritance. He saved what little he could, put it into the shares of big, well-known companies, and then waited for decades. Small savings, left alone for a very long time, grew into millions.',
        'Now meet Richard Fuscone. He was Harvard-educated, had an MBA, worked as an executive at a large investment bank, and retired in his forties. Years later he borrowed heavily to enlarge a huge house in Connecticut that cost more than $90,000 a month to run. Then the 2008 financial crisis came. With large debts and assets that were hard to sell, he went bankrupt. His Palm Beach house was foreclosed, and in 2014 the Connecticut mansion was sold at auction for about 75 percent less than an insurer thought it was worth.',
        'The author does not say "be like Ronald, not Richard" as a slogan. His point is stranger: in almost no other field would a janitor beat a Harvard expert. You will not read about a janitor doing heart surgery better than a trained surgeon. In money, it happens. Why? Because success with money depends less on what you know and more on how you behave: patient or greedy, calm or panicked, living within your means or reaching for more.'],
      lesson: ['Patience and low spending can beat a famous education.', 'Debt turns a bad year into a disaster.', 'Money is a behavior game more than a maths game.'],
      tryit: 'Pick one number this week: the amount you can save without noticing. Then decide a rule you will not break when markets fall, before the fall comes.' },

    { id: 'oneill-alcoa', cat: 'win', t: 'One habit that turned a giant company around', src: 'The Power of Habit, Charles Duhigg', mood: ['stuck'], line: 'Stuck in a mess with many problems? Start with one. See how Paul O\'Neill did it.',
      p: [
        'Paul O\'Neill became the head of Alcoa, a very large aluminum company, at a time when it was in trouble. When Alcoa first approached him about the job he was not sure he wanted it. He had already earned plenty of money, and his family liked the place they lived in.',
        'O\'Neill believed in lists and in simple priorities. When he took over, he did not announce a plan to cut costs or raise prices. He made a speech about one thing: worker safety. His aim was zero injuries. Many investors thought this was an odd focus for a company in a hard business.',
        'The reason was a belief about how people change. He told the author that you cannot order people to change, because that is not how the brain works. So he chose to focus on one thing and start disrupting the habits around it. He called such a thing a keystone habit: a habit that starts a chain reaction and changes many other habits as it moves through an organization.',
        'To reach zero injuries, managers had to talk to workers, find the real causes of accidents, fix machines and procedures, and report problems quickly. Communication, quality and discipline all got better because safety demanded them.',
        'The numbers in the book are striking. Within a year of his first speech, Alcoa\'s profits hit a record. By the time O\'Neill retired in 2000, the company\'s yearly net income was five times larger than before he arrived, and its stock market value had risen by $27 billion. Before he came, almost every Alcoa plant had at least one accident a week. After his plan, some plants went years without a serious one.',
        'The lesson is not that safety is magic. It is that in a messy situation, trying to fix everything at once usually fixes nothing. Look for the one habit that, once changed, makes many other things easier.'],
      lesson: ['Success does not need every single thing to be right. It needs a few key priorities.', 'Find the keystone habit: the one that pulls other habits with it.', 'You cannot order people to change. You can change what the system makes easy.'],
      tryit: 'List your top five problems. Ask which one, if solved, would make two others easier. Start there.' },

    { id: 'brailsford-gains', cat: 'work', t: 'The 1 percent team', src: 'Atomic Habits, James Clear', mood: ['lazy', 'stuck'], line: 'Big change does not need a big leap. See how tiny gains built a champion team.',
      p: [
        'In 2003, British Cycling hired Dave Brailsford as its new performance director. Professional cyclists from Great Britain had endured almost a hundred years of mediocrity. Since 1908, British riders had won just a single gold medal at the Olympic Games, and they had done even worse in the Tour de France. Their results were so poor that one of the top bicycle makers in Europe refused to sell bikes to the team, afraid that other pros seeing the Brits on its gear would hurt sales.',
        'Brailsford had a plan he called the aggregation of marginal gains: look for a 1 percent improvement in everything you do, then add them all together. His team began with the obvious: more comfortable seats and tires with better grip. Then they went further. They tested different massage gels to see which one helped muscles recover fastest. They looked for the pillow and mattress that gave each rider the best sleep. They hired a surgeon to teach riders the best way to wash their hands to lower the chance of catching a cold.',
        'None of these changes looked important alone. But hundreds of them added up. In 2008 at the Beijing Olympics the British team won 60 percent of the available gold medals in cycling. In 2012 they set nine Olympic records and seven world records. That year Bradley Wiggins became the first British rider to win the Tour de France, and his teammate Chris Froome won it the next year and again in 2015, 2016 and 2017. Between 2007 and 2017, British cyclists won 178 world championships and 66 Olympic or Paralympic golds.',
        'The author turns this into a rule about habits. If you get 1 percent better each day for a year, you end up about 37 times better. If you get 1 percent worse each day, you end near zero. Habits, he says, are the compound interest of self-improvement. They make little difference on any given day, and a huge difference over years.'],
      lesson: ['Do not wait for one big moment. Daily small gains compound.', 'Look for improvement in the boring, overlooked corners of your business.', 'A good system beats a good mood.'],
      tryit: 'Choose one tiny improvement you can repeat every day for 30 days, such as 10 minutes of learning or answering every message within one hour.' },

    { id: 'wrights-langley', cat: 'goal', t: 'Same goal, two outcomes', src: 'Start With Why, Simon Sinek', mood: ['dream'], line: 'Two teams wanted to fly. One had money and experts. The other won. Why?',
      p: [
        'In the early 1900s Samuel Pierpont Langley set out to be the first person to pilot a powered flying machine. He had everything that people believe leads to success. The goal was ambitious. Public interest was high. Money was readily available. Experts were eager to help. Langley himself was a highly regarded senior officer at the Smithsonian Institution and a mathematics professor with connections to powerful people.',
        'A few hundred miles away, Wilbur and Orville Wright were working on their own flying machine. They did not have the money, the famous name or the long list of experts. What they had was a passion for flying so intense that it drew in a small, dedicated group of people in their hometown of Dayton, Ohio. The people who worked with them believed in the dream and gave their effort and their time.',
        'The Wright brothers flew first. The author uses this to make a point about leadership. It was not luck. Both Langley and the Wrights were highly motivated, hard-working and scientifically minded. They were pursuing exactly the same goal. The difference is that only the Wrights were able to inspire the people around them. Langley seemed to be chasing the result: fame and wealth, being first. The Wrights were driven by a cause and a belief about what flight could mean.',
        'The author says people do not buy what you do, they buy why you do it, and teams are the same. The same logic applies to a small business: customers, staff and partners give more to a purpose than to a pay slip.'],
      lesson: ['Money, experts and time are not enough on their own.', 'People follow a cause they believe in.', 'Know why your business exists before you explain what it sells.'],
      tryit: 'Write one sentence that starts with "We exist because we believe..." and say it aloud to a friend. If it is boring, keep working on it.' },

    { id: 'apple-start', cat: 'bio', t: 'How a garage computer became Apple', src: 'Start With Why, Simon Sinek', mood: ['dream'], line: 'Two friends and one idea: a computer for everyone. Read how Apple really started.',
      p: [
        'In the mid-1970s, computers were seen as tools for big business. They were large, complicated and priced far beyond what most people could pay. In northern California, where students had been protesting against the war and challenging the status quo, a different idea was brewing: that technology should be in the hands of ordinary people.',
        'Steve Wozniak built the Apple I. He believed that if the computer could be put in the hands of an individual, it could give anyone the power to do many of the same things as a much bigger company. He was a brilliant builder. But the author makes a plain point: however brilliant, a great product is worth little if nobody buys it.',
        'Wozniak\'s best friend at the time, the twenty-one-year-old Steve Jobs, knew what to do. He had experience selling and he believed in the idea strongly. Together they started the company. The book reports that in the first year they had one product and made about a million dollars in revenue. By the second year they sold $10 million. By the fourth year they sold $100 million of computers.',
        'Jobs and Wozniak were not the only smart people in the computer business. In fact, the book says, they did not know much about business at all. What made Apple special was not their ability to build computers. It was the belief they stood for: challenging the way things were done and empowering the individual. People who shared that belief bought the product and told others.',
        'Notice the split of skills. One partner built, the other sold and kept the vision. Many strong companies begin with a pair like this, and many fail when one half is missing.'],
      lesson: ['A good product needs someone who can sell it.', 'A clear belief attracts customers who share it.', 'You do not have to know everything about business to start, but you must find the missing half.'],
      tryit: 'Write down what you are great at and what you avoid. Find a person who is the opposite.' },

    { id: 'netflix-qwikster', cat: 'fail', t: 'The Qwikster mistake', src: 'No Rules Rules, Reed Hastings and Erin Meyer', mood: ['failed'], line: 'Even Netflix made a huge mistake. See what they learned from it.',
      p: [
        'In early 2007 Netflix offered one service for ten dollars that combined mailing DVDs with streaming video. By 2011 it was clear that streaming would become more important and that people would watch fewer and fewer DVDs. The company wanted to split the two services so that each could be run in its own way. The plan was to call the DVD business Qwikster and keep Netflix for streaming. Customers reacted with anger. The people at the company had to apologize publicly, and it is described in the book as the biggest mistake in Netflix history.',
        'The more surprising part of the story comes afterward. Once the crisis had passed, dozens of Netflix managers and vice presidents came forward to say they had not believed in the idea. One said, in effect, that they knew it would be a disaster but kept quiet because the boss seemed so sure. The culture had been sending a message that, despite all the talk about candor, differences of opinion were not always welcome.',
        'The authors explain why this happens. Humans like to conform. They describe a hidden-camera video in which actors in an elevator all face the back wall. A new person enters, looks confused, and slowly turns to face the back too. Add to that a founder-CEO whom everyone is used to following, and it becomes very hard to say, "I disagree."',
        'The fix Netflix chose was to treat silence as a risk. They added an element to the culture: it is disloyal to the company if you disagree with a decision and say nothing. They began to farm for dissent, which means actively asking people to challenge a plan before it is launched. The book calls this the first step of their innovation cycle.',
        'The deeper lesson is about how to read your own failures. The failure was not only a bad decision. It was a system that stopped the right information from reaching the person who needed it.'],
      lesson: ['Great companies also make big mistakes. The system is what matters.', 'Silence in a meeting is not agreement.', 'Ask for disagreement before you launch, not after.'],
      tryit: 'Next time you plan something, ask three people: "What is the strongest reason this could fail?" Thank them for the answer.' },

    { id: 'algamish-tenth', cat: 'life', t: 'Pay yourself first', src: 'The Richest Man in Babylon, George S. Clason (a teaching parable)', mood: ['broke'], line: 'Broke every month? An old parable has a simple first step.',
      p: [
        'This is a parable, a teaching story, not a historical record. In it, a man named Arkad becomes the richest man in the ancient city of Babylon and later teaches others how to do the same. As a young scribe he was good with numbers but could not keep any money. One day he asked a wealthy moneylender, Algamish, to teach him.',
        'Arkad paid Algamish for his time and asked how a man gets rich. Algamish asked him a question: what had he to show for the money he had earned in the last month? Arkad had nothing. Every coin had gone to the clothes-maker, the sandal-maker and the food seller. Algamish told him that he paid everyone else but forgot to pay himself.',
        'The rule that follows is the heart of the book: a part of all you earn is yours to keep. It should be not less than a tenth, no matter how little you earn. Algamish says that every gold piece you save is a slave who works for you, and every coin it earns is a child that also works. If you want to be wealthy, what you save must earn, and its children must also earn.',
        'Arkad tried it. Each time he was paid, he put aside one coin out of ten. Strangely, he says, he was no shorter of funds than before. A year later Algamish asked whether he had kept at least a tenth of everything he had earned. Arkad said proudly that he had. The story then moves on to how to make that saved money work, which becomes the later steps.',
        'The story sounds old, but the advice is modern. Many people plan to save what is left at the end of the month, and nothing is ever left. The parable reverses the order: take your share first, then live on the rest.'],
      lesson: ['Save first, then spend. Not the other way around.', 'Saved money should be put to work, not left asleep.', 'The first coin you save matters more than the amount.'],
      tryit: 'Set an automatic transfer of one tenth of your income on payday. Start with a small amount if one tenth is too much.' },

    { id: 'frankl-choice', cat: 'life', t: 'The last freedom', src: 'Man\'s Search for Meaning, Viktor E. Frankl', mood: ['lost', 'failed'], line: 'When everything feels out of your hands, there is still one thing left. Read this.',
      p: [
        'Viktor Frankl was a psychiatrist who survived a concentration camp during the Second World War. His book describes what he saw and what he concluded about why some people kept going when others gave up. This is a heavy source, and we use only its central idea.',
        'He asks whether a person is simply the product of their conditions: hunger, lack of sleep, cruelty. He answers from experience. In the camps, he writes, there were men who walked through the huts comforting others and giving away their last piece of bread. They may have been few, but they offer proof that everything can be taken from a person except one thing: the last of the human freedoms, which is the freedom to choose your attitude in any given set of circumstances, to choose your own way.',
        'He adds that there were always choices to make. Every day and every hour offered a chance to decide whether you would submit to the forces that threatened to rob you of your inner self. The way a person accepts their fate and all the suffering it brings gives them, even in the most difficult situations, a chance to add a deeper meaning to life.',
        'This is not a business book, and it is wrong to say that suffering is good. But founders meet failure, debt and betrayal, and the book gives a way to think about it. You do not choose every event. You choose what you do next and what meaning you give it. A person with a reason to continue can bear almost any how.',
        'Frankl also writes about the value of work and creation, and of loving something outside yourself. A business built around serving real people can give meaning on the days when profit is low.'],
      lesson: ['You cannot control every event. You can control your response.', 'A reason to continue makes hard times easier to carry.', 'Meaning can come from work that serves others.'],
      tryit: 'Write down one thing that went wrong this month. Then write one choice that is still yours.' },

    { id: 'knight-japan', cat: 'bio', t: 'The long train to Kobe', src: 'Shoe Dog, Phil Knight', mood: ['dream'], line: 'A young man with no money flew to Japan to ask a shoe maker for a deal. Read the story.',
      p: [
        'Phil Knight wrote Shoe Dog as a memoir of how he built the company that became Nike. In the part we use, a young Knight is in Japan with an idea: he wants to import good running shoes from Japan into the United States and sell them. He has little money and he has never done anything like it.',
        'Before his meeting at the Japanese company Onitsuka, he talks to a pair of Americans who loved Japan and had stayed there after the Occupation. They gave him advice that he remembered: do not be pushy. Do not come on like the typical loud, aggressive foreigner who does not take no for an answer. The Japanese do not react well to a hard sell, and negotiation there follows different rules. Knight worried. He did not think of himself as a great negotiator even in the best case.',
        'He then boarded a train south to Kobe. Japan was famous for its cleanliness and order, so he was surprised that the floors were covered in newspaper and cigarette ends and the train was packed. He hung from a strap by a window for seven hours as it crawled past small villages and tiny farms. He reached a cheap inn, lay on a mat, and was too excited to sleep. His appointment at Onitsuka was early the next morning.',
        'There is no dramatic moment in this section, and that is the point. It shows what starting really looks like: advice from strangers, doubt, long uncomfortable travel, and a meeting that could lead nowhere. Knight did it anyway. He prepared by learning how the other side thinks, and he went in person.',
        'For a new business owner the practical lesson is to show up, listen to people who have done it before, and respect the way the other side works.'],
      lesson: ['Going in person shows seriousness.', 'Learn the customs of the person you want a deal with.', 'Start before you feel ready.'],
      tryit: 'Pick one person you want as a supplier or partner. Find out how they like to be approached and write your first message accordingly.' },

    { id: 'musk-zip2', cat: 'work', t: 'Sleeping in the office', src: 'Elon Musk (a summary-style biography in the library)', mood: ['lazy', 'dream'], line: 'Before the rockets and the cars there was a tiny office and a brother.',
      p: [
        'The biography summary in the library covers Elon Musk\'s first company, Zip2. In 1995 Musk and his brother Kimbal started it with a simple idea: put business directories online and add maps so that people could find the businesses near them.',
        'The company began in a small office. The brothers worked long days, and the summary says they often slept in the office. Their mother helped them through tough times. Many people doubted the idea, but they kept going and secured important partnerships. A remarkable presentation helped them win their first major investment.',
        'Musk\'s management style was demanding. He worked relentlessly and expected the same from the people around him. His strong focus on product quality sometimes caused tension, especially with his brother. The summary shows that hard work does not come free: it affects relationships.',
        'In 1999 Zip2 was sold for $307 million. That sale gave Musk the money and the experience that he would use for his next ventures. Note what happened: he did not sell a finished empire. He sold a small company, early, and moved on.',
        'Treat this as one side of the story. The source is a summary, not a deep biography, and a long, intense work style is not advice for everyone. Many successful founders also tell stories about burnout.'],
      lesson: ['Early businesses are often small, messy and exhausting.', 'Quality focus can cause friction. Plan for it.', 'A first sale can fund bigger goals.'],
      tryit: 'Write the smallest version of your idea that you could launch in a month. Then list who can help you build it.' },

    { id: 'gates-bpa', cat: 'win', t: 'Two kids who knew the machine', src: 'Source Code, Bill Gates', mood: ['dream', 'lazy'], line: 'A teenage Bill Gates talked his way into a real job because he knew one machine inside out.',
      p: [
        'In Source Code, Bill Gates tells of his teenage years. With his friend Paul Allen and other classmates he spent every spare hour on computers. They created a small business called Traf-O-Data, which tried to analyze traffic counts. Paul Gilbert had built a rough version of the hardware, a tangle of wires.',
        'One day a contact called with a job. A power agency in the Pacific Northwest, BPA, was computerizing its electricity system, and a large contractor, TRW, was in charge. They needed people who knew how to work with the PDP-10 computer. A manager asked, "Anyone good with the PDP-10?" The answer was: "Gates and Allen." "Who are they?" "A couple of kids."',
        'At the interview the two made clear they knew the machines inside and out. They brought printouts of their work to show. They were hired, and the job meant exposure and payment. Gates had one more hurdle: it was his senior year of high school. His mother was unsure. They met the headmaster together, Gates made a pitch to miss two months and return to finish the year and graduate, and the school agreed.',
        'He describes the job site as a room straight out of one of his favorite science fiction shows: a wall-sized screen tracking the state of the electrical grid and every dam and power facility in the region.',
        'The lesson for a beginner is plain. The two did not win because they were adults. They won because they had spent thousands of hours on one tool, and because they could show proof of it. They also asked permission in a way that gave the adults a plan: a defined time away, a promise to return and finish.'],
      lesson: ['Deep skill in one tool can open a door at any age.', 'Bring proof: show your work, do not just say it.', 'When you ask for a favor, offer a clear plan.'],
      tryit: 'Choose one skill. Collect three pieces of work that prove it. Show them to someone who hires.' }
  ];
})(window.BW);
