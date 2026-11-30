/* Business World - Knowledge base: FaceBiz posts from Uday and Mia drawn from the book library, and Uday's level notes.
   `kb` = 'story:<id>' | 'mkt:<id>' | 'sum:<id>' opens that page in WikiBiz. Short posts and long posts are mixed on purpose. */
(function (BW) {
  'use strict';
  BW.KB = BW.KB || {};
  BW.KB.feed = {
    uday: [
      { t: 'Feeling broke? Read about a janitor who left more than $8 million. He saved a little and then waited decades. No lottery, no inheritance.', kb: 'story:read-fuscone' },
      { t: 'A banker with an MBA lost his mansions because of debt. A janitor with no degree ended rich. Behavior beats intelligence in money. Read both stories.', kb: 'story:read-fuscone' },
      { t: 'Stuck with ten problems at once? Paul O\'Neill picked one habit, safety, and it pulled a whole company up. Which one is yours?', kb: 'story:oneill-alcoa' },
      { t: 'Do not wait for a big day. British cycling went from one Olympic gold in a century to dominating, by finding 1 percent gains in everything, even how riders washed their hands.', kb: 'story:brailsford-gains' },
      { t: 'No energy today? Do the two-minute version. A habit shrunk to two minutes still counts as a vote for who you are becoming.', kb: 'sum:s-atomic' },
      { t: 'Two teams wanted to fly. One had money, experts and a famous name. The other had a cause. The other flew first. Do you know your why?', kb: 'story:wrights-langley' },
      { t: 'Failed? Netflix made a famous mistake with Qwikster and the bigger problem was that people stayed silent. Ask for disagreement before you launch.', kb: 'story:netflix-qwikster' },
      { t: 'Never say "I will save what is left". Nothing is ever left. Pay yourself first: one tenth, the moment you are paid.', kb: 'story:algamish-tenth' },
      { t: 'Feeling lost? Frankl wrote that even when everything else is taken, you keep one freedom: choosing your response. That is where the next step starts.', kb: 'story:frankl-choice' },
      { t: 'Phil Knight stood seven hours on a crowded train to ask a shoe maker for a deal. Going in person says you are serious. Who can you visit this week?', kb: 'story:knight-japan' },
      { t: 'A teenage Bill Gates got a real job because he could show proof of his skill. Do not say you are good. Show three things you made.', kb: 'story:gates-bpa' },
      { t: 'Apple began with two friends: one built, one sold. If you only build, find a seller. If you only sell, find a builder.', kb: 'story:apple-start' },
      { t: 'Start with the customer: who exactly, and where do they spend time? Narrow the group until you can name five real people.', kb: 'mkt:m-process' },
      { t: 'Only four ways exist to tell people you exist: warm outreach, free content, cold outreach, paid ads. Pick one and do it every day.', kb: 'mkt:m-core4' },
      { t: 'Marketing check: does the first line of your website say what the customer wants, or does it say who you are?', kb: 'mkt:m-story' },
      { t: 'Why do some things spread? Social currency, triggers, emotion, public, practical value, stories. Which two does your product have?', kb: 'mkt:m-wom' },
      { t: 'Give three useful posts before one sales post. Jab, jab, jab, right hook.', kb: 'mkt:m-jab' },
      { t: 'Ask your customer what they did the last time they had the problem. Do not ask if they would buy. Friends lie to be nice. Read The Mom Test summary.', kb: 'sum:s-momtest' },
      { t: 'In a negotiation, aim for the words "that\'s right". It means the other side feels understood. Then make your offer.', kb: 'sum:s-voss' },
      { t: 'Value = dream outcome and belief it will work, divided by time and effort. Raise the top, cut the bottom, and the offer sells itself.', kb: 'mkt:m-offer' },
      { t: 'The Lean Startup in one line: do not build to impress, build the smallest thing that tests your biggest guess. Then pivot or persevere.', kb: 'sum:s-lean' },
      { t: 'Competition destroys profit. Zero to One asks: can you be the best at something small first, then grow? Read the seven questions.', kb: 'sum:s-zero' },
      { t: 'In Rich Dad Poor Dad the first test is simple: does it put money in your pocket, or take it out? Asset or liability.', kb: 'sum:s-richdad' },
      { t: 'Test: after one bad year, would you still be in the game? Survival first. That is the lesson from both the janitor and the banker.', kb: 'sum:s-psychmoney' },
      { t: 'A reason to keep going makes bad months easier to carry. Why are you doing this? Write it in one sentence.', kb: 'sum:s-why' },
      { t: 'A coach ruined one waffle iron, failed twice more, and still invented a famous shoe sole. Each failure told him what to change next.', kb: 'story:bowerman-waffle' },
      { t: 'A nine-year-old worked for ten cents an hour and got angry. His rich dad said the anger was the start of learning. Read why.', kb: 'story:ten-cents' },
      { t: 'Seven steps from idea to repeat customer: group, need, offer, story, channel, measure, keep. Most people skip to step five.', kb: 'mkt:m-process' }
    ],
    mia: [
      'Cost to win a customer divided into their lifetime profit. If it is above 1 to 3, stop and fix the offer before you spend more on ads.',
      'Warm outreach costs only time. Message 10 people you know each day for a month and count what comes back.',
      'Vanity numbers: followers, page views, sign-ups. Real numbers: paid customers, repeat customers, profit per customer.',
      'One test per week. One change, one number, one decision. Ten weeks later you know more than a year of guessing.',
      'A free sample that three people buy from and seventeen criticise is a bargain. Collect the criticism.',
      'Reply to every customer inside an hour for a month. It costs nothing and most competitors will not do it.',
      'Price too low and customers doubt you. Price too high without proof and they leave. Add proof, then raise the price.',
      'Ask one question after every sale: "What nearly stopped you from buying?" The answers write your next ad.',
      'Referrals are free marketing. Ask happy customers for one name, in person, within a week of delivery.',
      'Write your offer on one page. If a stranger cannot say back what they get, rewrite it.',
      'Save first, spend second. Move a tenth on payday before the month gets a chance to eat it.',
      'The 1 percent rule: improve one overlooked detail a week, such as packaging or the first reply. Thirty-seven times better in a year, if it is daily.'
    ]
  };
  /* Uday's note for a level: shown before the lesson and after the pass screen. Keys are level ids. */
  BW.KB.levelNotes = {
    1: { kb: 'sum:s-momtest', line: 'Before your first sale, learn how to ask customers the right questions.' },
    2: { kb: 'mkt:m-core4', line: 'Paid growth only works once you know the four ways to get leads.' },
    3: { kb: 'story:read-fuscone', line: 'Cash and patience beat cleverness. Read how a janitor won.' },
    4: { kb: 'mkt:m-wom', line: 'Retention and word of mouth: why people talk about products.' },
    5: { kb: 'mkt:m-offer', line: 'An agency lives or dies on its offer. Learn the value equation.' },
    6: { kb: 'sum:s-atomic', line: 'Systems beat heroics. Small habits make a team run.' },
    7: { kb: 'sum:s-voss', line: 'Investor talks are negotiations. Learn to listen first.' },
    8: { kb: 'sum:s-lean', line: 'Test small before you build a big factory.' },
    9: { kb: 'story:oneill-alcoa', line: 'When many things go wrong, find the keystone habit.' },
    10: { kb: 'sum:s-why', line: 'Public markets reward a clear story and honest numbers.' },
    11: { kb: 'sum:s-richdad', line: 'Cash flow is the number. Asset or liability?' },
    12: { kb: 'sum:s-psychmoney', line: 'Leave room for error. The landlord who survives wins.' },
    13: { kb: 'story:read-fuscone', line: 'Leverage and the cycle: the banker lost to the janitor for a reason.' },
    14: { kb: 'story:algamish-tenth', line: 'Start investing by paying yourself first.' },
    15: { kb: 'sum:s-babylon', line: 'Five laws of gold: caution, advice and knowing what you own.' },
    16: { kb: 'story:frankl-choice', line: 'Markets will test your nerves. You choose your response.' }
  };
})(window.BW);
