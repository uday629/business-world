/* Business World - Knowledge base: marketing course. Ten lessons built from the owner's book library (book_data/).
   Frameworks and names come from the books listed in `src`; the explanations, examples and checklists are written in our own words.
   Where a lesson mixes in general business practice instead of one book, it says so. */
(function (BW) {
  'use strict';
  BW.KB = BW.KB || {};
  BW.KB.marketing = [
    { id: 'm-process', t: 'Marketing in 7 steps', sub: 'The whole process from first idea to repeat customer', src: 'Our own synthesis of $100M Offers, $100M Leads, The Mom Test, StoryBrand and Hacking Growth', icon: 'target',
      intro: 'Marketing is not a poster or a post. It is the full path that takes a stranger and turns them into a customer who comes back. Most small owners jump straight to step five (ads) and wonder why nothing works. Follow the steps in order.',
      steps: [
        { h: 'Step 1. Pick one group of people', p: ['Choose who you serve. "Everyone" is not a market. The more narrow and specific the group, the easier it is to know where they are and what they need. A baker who serves "wedding planners in one city" will find clients faster than a baker who serves "people who like cake".', 'Test: can you name five real people in this group and say where you would meet them? If not, narrow it down.'] },
        { h: 'Step 2. Learn what they really want', p: ['Talk to them, but ask the right way. The Mom Test teaches that you should ask about specific things in the past, not opinions about the future, and that you should talk less and listen more. A friend saying "that sounds great" is a compliment, not data. Ask: "When did you last have this problem? What did you do? What did it cost?"', 'Write down the exact words customers use. You will use them later in your messages.'] },
        { h: 'Step 3. Build an offer they cannot ignore', p: ['An offer is the full package: what they get, how fast, how safe it feels and how much effort it takes. The $100M Offers book describes a value equation with four parts: the dream outcome, the perceived likelihood of achieving it, the time delay, and the effort and sacrifice. You raise value by raising the first two and lowering the last two.', 'Write your offer on one page. Ask a customer to read it and tell you what they think they would get.'] },
        { h: 'Step 4. Tell it as a clear story', p: ['StoryBrand says the customer is the hero and you are the guide. State the problem, show that you understand it, give a simple plan and invite them to act. Cut everything that does not help the customer see how their life gets better.'] },
        { h: 'Step 5. Put it in front of people', p: ['The $100M Leads book says there are only four ways to let people know about you: warm outreach, free content, cold outreach and paid ads. Pick one to start and do it every day. Lesson 2 of this course explains each.'] },
        { h: 'Step 6. Measure and adjust', p: ['Count how many people see your message, how many reply, how many buy and how much each customer costs you. Hacking Growth teaches testing at a fast tempo: try small changes, measure, keep what works, drop what does not. A weekly review beats a yearly one.'] },
        { h: 'Step 7. Keep the customer', p: ['The cheapest sale is to someone who already bought. Follow up after the purchase, ask for feedback, and make it easy to buy again or to tell a friend. Repeat customers and referrals are the base of a business that lasts.'] }
      ],
      check: ['I can describe my customer in one sentence.', 'I have spoken to at least ten of them this month.', 'My offer fits on one page.', 'I use one channel every day.', 'I track four numbers every week: reach, replies, sales, cost per customer.'],
      mistakes: ['Starting with ads before you know the customer.', 'Asking friends if the idea is good.', 'Changing the offer every day so nothing is learned.', 'Ignoring existing customers.'] },

    { id: 'm-core4', t: 'The Core Four: how to get leads', sub: 'Only four ways exist to tell people you exist', src: '$100M Leads by Alex Hormozi', icon: 'megaphone',
      intro: 'A lead is a person who has shown interest in what you sell. The $100M Leads book argues that there are only four ways to let anyone know about anything. It builds them from two questions: is the audience warm (they already know you) or cold (they do not), and is the message sent one to one or one to many?',
      steps: [
        { h: 'Method 1. Warm outreach (one to one, warm audience)', p: ['You message or call people who already know you: friends, past customers, colleagues. It costs nothing but time and it is the fastest way to a first sale. The key is to ask for a specific action, such as a short call, instead of a general "tell me if you need anything".', 'Practical routine: write a list of 100 people you know. Message ten each day with a short, honest note. Keep track of replies in a sheet.'] },
        { h: 'Method 2. Post free content (one to many, warm audience)', p: ['You publish useful posts, videos or articles so that people who follow you learn to trust you. The book calls the extra value you give away free goodwill. The goal is not to go viral. The goal is to be consistently useful in the place your customers already spend time.', 'Practical routine: choose one platform, one topic and one day-by-day schedule. A short useful post each day is better than a long one each month.'] },
        { h: 'Method 3. Cold outreach (one to one, cold audience)', p: ['You contact strangers directly: emails, messages, calls, visits. It scales with effort, not money. It also fails when it is lazy. A good cold message names something specific about the person, makes a clear and relevant offer, and asks one easy question.', 'Practical routine: send 20 personal messages a day, not 200 copied ones. Track your reply rate and rewrite until it improves.'] },
        { h: 'Method 4. Paid ads (one to many, cold audience)', p: ['You pay a platform to show your message to people who do not know you. It is the fastest way to scale once you know that your offer sells, and the fastest way to lose money before that. The book suggests proving that a message works with free methods first, then paying to give it more reach.', 'Practical routine: start with a small daily budget, one clear offer and one metric: cost to get a customer. If this is higher than the profit a customer brings, stop and fix the offer.'] }
      ],
      check: ['I know which of the four methods I use today.', 'I do it every day, even when results are small.', 'I can say how many leads each method gave me this month.', 'I only pay for ads after the offer has sold without ads.'],
      mistakes: ['Doing all four poorly instead of one well.', 'Quitting after a week.', 'Judging a method without counting results.', 'Buying ads to fix a weak offer.'] },

    { id: 'm-types', t: 'The main types of marketing', sub: 'What each one is good for, with a simple starter plan', src: 'General business practice, with ideas from $100M Leads and Jab, Jab, Jab, Right Hook', icon: 'compass',
      intro: 'There are many types of marketing. This lesson is a map, not a rule book. Each type has strengths and weaknesses, and a small business should master one or two before adding more.',
      steps: [
        { h: 'Content marketing', p: ['Useful posts, videos, guides or podcasts that attract the right people. Strength: builds trust and lasts a long time. Weakness: slow to start. Best for businesses where the customer needs to learn before buying.'] },
        { h: 'Social media marketing', p: ['Using social platforms to reach and talk with customers. Strength: cheap and quick to test. Weakness: you do not own the audience, and rules and reach change. Gary Vaynerchuk\'s idea of "jabs" (giving value) before "right hooks" (asking for the sale) fits this type well.'] },
        { h: 'Email and message marketing', p: ['Writing to people who agreed to hear from you. Strength: you own the list, it costs little and it has a strong return. Weakness: you must earn the list first and keep messages useful.'] },
        { h: 'Search marketing', p: ['Being found when someone searches for what you sell. Strength: you reach people who already want the thing. Weakness: takes time or money, and competition is high.'] },
        { h: 'Paid advertising', p: ['Paying for reach on search, social or other platforms. Strength: speed and scale. Weakness: costs rise as you grow and it stops when you stop paying.'] },
        { h: 'Referral and word of mouth', p: ['Customers telling other people. Strength: the most trusted and cheapest source. Weakness: you cannot force it. You can make it likely by giving a great result and by asking.'] },
        { h: 'Partnerships', p: ['Working with a business that already has your customers, such as a wedding planner partnering with a florist. Strength: borrowed trust. Weakness: needs a fair deal for both sides.'] },
        { h: 'Events and direct sales', p: ['Meeting people in person at markets, fairs or visits. Strength: strong relationships and quick feedback. Weakness: it takes your time and has limited reach.'] },
        { h: 'Public relations', p: ['Getting stories about you in news or on respected sites. Strength: credibility. Weakness: you cannot control it and it is hard to repeat.'] }
      ],
      check: ['I chose one type as my main one.', 'I chose one more as my second.', 'I can say why each fits my customers.'],
      mistakes: ['Copying a big brand\'s method without their budget.', 'Spreading time across six platforms.', 'Choosing a type because it looks exciting, not because customers use it.'] },

    { id: 'm-story', t: 'StoryBrand: a message people understand', sub: 'Seven parts that make your message clear', src: 'Building a StoryBrand, Donald Miller (chapters 1 to 3 in the library)', icon: 'book',
      intro: 'The book says a confused customer will not buy. Its fix is to use the structure of a story. A character who wants something meets a problem. A guide steps in, gives a plan and calls them to action. The action helps them avoid failure and end in success. Your brand plays the guide, not the hero.',
      steps: [
        { h: '1. A character', p: ['The customer is the hero of the story, not your brand. Name what your customer wants in one short phrase, such as "a website that brings customers" or "a safe place to park". If you do not state what they want, they are not invited into the story.'] },
        { h: '2. Has a problem', p: ['Companies often sell solutions to external problems, but customers buy solutions to internal ones. The external problem is a slow website. The internal one is feeling embarrassed in front of clients. Speak to both.'] },
        { h: '3. And meets a guide', p: ['You are the guide. A guide shows two things: empathy ("we understand how this feels") and authority ("here is why you can trust us": results, numbers, reviews).'] },
        { h: '4. Who gives them a plan', p: ['Customers trust a guide who has a plan. Give three simple steps: for example, book a call, get a quote, we start. A plan removes the fear of the unknown.'] },
        { h: '5. And calls them to action', p: ['Say clearly what to do next: "Buy now", "Book a call". A direct call to action is repeated. A soft one (learn more, watch a video) can come after, for people not ready.'] },
        { h: '6. That helps them avoid failure', p: ['Show what happens if nothing changes. Use it lightly: stories need stakes, but fear used too hard feels cheap.'] },
        { h: '7. And ends in success', p: ['Describe the life after the purchase. Be concrete: "Your phone rings with new customers" works better than "grow your business".'] }
      ],
      check: ['The first sentence on my site names what the customer wants.', 'I mention one external and one internal problem.', 'I show a three-step plan.', 'There is one clear button.'],
      mistakes: ['Talking about your history first.', 'Using clever phrases instead of clear ones.', 'Offering five different actions.'] },

    { id: 'm-wom', t: 'Word of mouth: why things spread', sub: 'Six reasons people share (STEPPS)', src: 'Contagious, Jonah Berger (the six chapter names are from the library copy)', icon: 'chat',
      intro: 'Contagious explains why some products and ideas spread. The six chapters are: social currency, triggers, emotion, public, practical value and stories. They are often called STEPPS. Use them as a checklist when you plan a campaign or a product.',
      steps: [
        { h: 'Social currency', p: ['People share what makes them look good: clever, insider, in the know. Make people feel they have something remarkable or exclusive to tell. The library summary mentions three ways: be remarkable, use game-like mechanics such as ranks and rewards, and create a feeling of exclusivity.'] },
        { h: 'Triggers', p: ['People talk about what they are reminded of often. A trigger is a cue in daily life that brings your product to mind. Link your brand to something common, such as a time of day, a place or an event.'] },
        { h: 'Emotion', p: ['When we care, we share. Strong feelings, such as awe, excitement or humor, make people pass things on. Sad or calm feelings spread less.'] },
        { h: 'Public', p: ['Things that are visible are copied. If people can see others using your product, it advertises itself. Make good use of a logo, a design or a ritual people can see.'] },
        { h: 'Practical value', p: ['People like to help others by passing on useful tips: saving money, saving time. Make your offer or your tips easy to share, with clear numbers.'] },
        { h: 'Stories', p: ['People tell stories, not information. Wrap your message in a story that people want to repeat, and make sure the story contains your product so it travels with it.'] }
      ],
      check: ['Which of the six does my product already use?', 'Which one can I add this month?', 'What would a customer say to a friend about us in one sentence?'],
      mistakes: ['Expecting a post to go viral without a reason to share.', 'Using emotion that does not match the brand.', 'Forgetting to ask customers to tell friends.'] },

    { id: 'm-jab', t: 'Social media: give, give, give, then ask', sub: 'The jab and right hook idea', src: 'Jab, Jab, Jab, Right Hook, Gary Vaynerchuk (library summary)', icon: 'phone',
      intro: 'The core idea in the library summary is simple: successful marketing delivers value through entertaining or useful content (the jabs) before selling (the right hook). Each platform has its own style, so the same message must be told in a way that suits where you are.',
      steps: [
        { h: 'Step 1. Learn the platform first', p: ['Spend time as a user. What do people like on this platform? What do they ignore? The summary says that quality content requires understanding what users find interesting on that platform.'] },
        { h: 'Step 2. Jab: give value', p: ['Share stories, tips, behind-the-scenes content and useful answers. The summary gives an example: a new coffee shop shares the story of sourcing beans from a local farmer instead of posting a plain advertisement.'] },
        { h: 'Step 3. Keep jabbing', p: ['Do this many times before you ask for anything. Engagement helps your later sales posts get seen.'] },
        { h: 'Step 4. The right hook: a clear ask', p: ['Once people know and like you, ask for the sale, with a simple offer and one action. Make the ask native to the platform. For example, on a platform that favors stories and identity, the ask may be a link in a profile instead of a long sales pitch.'] },
        { h: 'Step 5. Listen and reply', p: ['Answer comments and messages. Social media is two-way. The best content ideas come from questions customers ask.'] }
      ],
      check: ['I posted useful content three times for every sales post.', 'I replied to every comment this week.', 'My sales post had one action.'],
      mistakes: ['Only posting ads.', 'Copying a post from one platform to another without changing it.', 'Never replying.'] },

    { id: 'm-influence', t: 'The six levers of persuasion', sub: 'Why people say yes, and how to use that honestly', src: 'Influence, Robert Cialdini (names verified in the library copy)', icon: 'handshake',
      intro: 'Influence names six principles: reciprocation, commitment and consistency, social proof, liking, authority and scarcity. They explain why people say yes. Used honestly, they help a good product get a fair chance. Used to trick people, they destroy trust and can be illegal.',
      steps: [
        { h: 'Reciprocation', p: ['People want to repay a favor. Give something genuinely useful first, such as a free guide or sample. Do not give with a hidden trap.'] },
        { h: 'Commitment and consistency', p: ['People like to act consistently with what they have said. Ask for a small step first, then the next. A trial or a small first order is easier to say yes to than a big contract.'] },
        { h: 'Social proof', p: ['People look at what others do. Real reviews, numbers of customers and case studies reduce doubt. Never fake them.'] },
        { h: 'Liking', p: ['We say yes to people we like. Be warm, find common ground, praise honestly and be reliable.'] },
        { h: 'Authority', p: ['People trust experts. Show real credentials, results and clear knowledge. Do not claim what you do not have.'] },
        { h: 'Scarcity', p: ['Things that are rare or ending soon look more valuable. Use it only when it is true: a real deadline or limited stock.'] }
      ],
      check: ['Which lever does my current message use?', 'Is each claim I make true and provable?', 'Would I be happy if the customer knew exactly why I wrote it this way?'],
      mistakes: ['False scarcity.', 'Fake reviews.', 'Pressure that makes people regret the purchase.'] },

    { id: 'm-growth', t: 'Growth by testing', sub: 'How fast-growing teams find what works', src: 'Hacking Growth, Sean Ellis and Morgan Brown (contents verified in the library copy)', icon: 'growth_chart',
      intro: 'Hacking Growth describes how fast-growing companies build a growth team, check that their product is something people must have, identify their growth levers and test at high tempo. The book comes from experience at companies like Dropbox. The principle works at small scale too.',
      steps: [
        { h: 'Step 1. One team, one goal', p: ['Put marketing, product and data thinking together around one number, such as new active customers each week. In a small business this may be you and one helper.'] },
        { h: 'Step 2. Is the product a must-have?', p: ['Before spending on growth, check whether customers really need it. Ask: "How would you feel if you could no longer use this?" If most say "not bothered", fix the product first.'] },
        { h: 'Step 3. Find your growth levers', p: ['Look at the path a customer takes: find out, try, buy, return, recommend. Find the step where most people drop out. That step is your lever.'] },
        { h: 'Step 4. Test at high tempo', p: ['Make a list of ideas, rank them by likely impact and effort, run a small test on the top idea, measure the result, and repeat each week. The book gives the example of testing different versions of copy and calls to action to find the strongest combination.'] },
        { h: 'Step 5. Learn from people who left', p: ['The book mentions emailing users who had signed up and left to ask why. A short email can reveal a problem you did not know about.'] }
      ],
      check: ['I have one growth number.', 'I run one test every week.', 'I record what I learned from each test.'],
      mistakes: ['Testing many things at once so nothing is clear.', 'Stopping a test too soon.', 'Growing a product nobody needs.'] },

    { id: 'm-offer', t: 'Offers and pricing', sub: 'Why a strong offer makes marketing easy', src: '$100M Offers, Alex Hormozi (value equation and steps verified in the library copy)', icon: 'tag',
      intro: 'The book says that a strong offer is so good that people feel foolish saying no. It uses a value equation. Raise the dream outcome and the perceived likelihood of achieving it. Lower the time delay and the effort and sacrifice.',
      steps: [
        { h: 'Step 1. Find the dream outcome', p: ['Write what your customer ultimately wants, in their own words. In the book\'s example for a nutrition coach, the goal is not "healthy food" but the result people want from it.'] },
        { h: 'Step 2. List the problems', p: ['Write everything that stops people from reaching that outcome: it is hard, confusing, takes time, they do not trust it will work.'] },
        { h: 'Step 3. Turn problems into solutions', p: ['For each problem, list several ways to solve it. The book\'s example lists in-person shopping trips, a recorded grocery tour, a calculator, preset lists and a buddy system for the same grocery problem.'] },
        { h: 'Step 4. Trim and stack', p: ['Keep the solutions that give high value at low cost to you, and bundle them into one package. Remove those that cost you a lot and add little.'] },
        { h: 'Step 5. Check the equation', p: ['Does the offer raise the dream outcome and the belief that it will work? Does it cut the time and effort? Add proof, guarantees and easy steps where it does not.'] }
      ],
      check: ['The dream outcome is written in the customer\'s words.', 'I have a guarantee that I can honor.', 'My price is clear.'],
      mistakes: ['Competing only on price.', 'Giving a guarantee you cannot afford.', 'Adding extras that cost you more than they are worth to the customer.'] },

    { id: 'm-cases', t: 'Campaign library: three ideas that worked', sub: 'Share a Coke, Dumb Ways to Die, Ice Bucket Challenge', src: '50+ Marketing Case Studies, Learning Bangladesh (Bengali ebook in the library). Figures are quoted only where we could read them.', icon: 'trophy',
      intro: 'The library holds a collection of well-known campaigns. Here are three, with what to copy and what to question. We could not read every figure in the source, so we describe ideas, not exact numbers.',
      steps: [
        { h: 'Share a Coke (Coca-Cola)', p: ['Launched in Australia in 2011. The idea was personalization: bottles carried popular first names, so people looked for their own name and the names of friends. The campaign used the hashtag #ShareACoke, local name lists for each country, pop-up booths in shopping areas and campuses, and online custom bottles. The source reports that sales rose about 7 percent in the first year in Australia.', 'Lesson: make the customer the star of the product. Personal things get shared.'] },
        { h: 'Dumb Ways to Die (Metro Trains Melbourne)', p: ['The goal was safety around trains, a serious subject. The team used cartoon characters, humor and a catchy song instead of fear. The campaign spread as a video and then through posters, school activities and mobile games. The source says it became one of the most successful public service campaigns and that it was linked to a fall in train accidents.', 'Lesson: a serious message can travel on a fun format. A song people repeat does the marketing for you.'] },
        { h: 'Ice Bucket Challenge (ALS Association)', p: ['The rule was simple: pour a bucket of ice water on your head, then challenge three friends, and donate to ALS research. It started small and became an international trend. Celebrities and business leaders took part and the media covered it. It raised large sums for research and made the disease widely known.', 'Lesson: a simple challenge with a social rule spreads itself. It also shows the risk: you cannot control a viral trend, and the next year is harder.'] },
        { h: 'How to use these in a small business', p: ['Ask: can the customer be the star? Can a serious message be made fun? Is there a simple action people can pass to three friends? Start small, in your own area, and measure what happens.'] }
      ],
      check: ['I can describe my idea in one line.', 'There is a reason for people to share it.', 'I can measure the result.'],
      mistakes: ['Copying a campaign without understanding why it worked.', 'Forgetting that big brands had big budgets.', 'Making something fun with no link to the product.'] }
  ];
})(window.BW);
