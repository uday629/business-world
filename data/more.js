/* Business World - extra content pools: more FaceBiz voices, more of Mia's tips, more kinds of offers and scams in Messages. */
(function (BW) {
  'use strict';
  BW.MORE = {
    crowd: [
      'A customer tried to pay with a cheque from a bank that does not exist. Always wait for cleared funds.', 'My supplier raised prices 12% with one week of notice. Time to find a second one.',
      'Offered a free sample to 20 people. 3 bought. 17 told me exactly what they did not like. Best $50 I ever spent.', 'Spent the whole weekend on a logo. Sales did not change. Spend that time on customers.',
      'Our busiest day is Saturday, but we only have one person on the till. Guess what every customer complained about.', 'A bank called to offer a loan I never asked for. The fee was in the fine print.',
      'Competitor cut prices by 30%. We kept ours and added free delivery. Three weeks later we are still ahead.', 'My first invoice was paid 75 days late. Now I ask for 30% upfront.',
      'Hired my cousin. Great person, wrong role. Hard conversation ahead.', 'Heard that "guaranteed 20% monthly returns" is back on social media. It was a scam last year too.',
      'The best advice I got this year: do not look at your sales every hour. Look at your numbers every week.', 'Put a "thank you" note in every parcel. Returns fell. Repeat buyers rose.',
      'Learned today that profit and cash are different. My accountant says I am profitable. My bank balance disagrees.', 'Opened a small shop on a street with no foot traffic. The rent was cheap for a reason.',
      'Got my first employee a laptop and a clear job description. He did more in a week than I did in a month.', 'Someone copied my product photo. It is flattering and expensive.',
      'The big supermarket opened nearby. Customers said they would still come for the service. Half did.', 'Asked ten customers one question: what almost stopped you from buying? Rewrote my page that night.',
      'A friend wants me to co-sign his loan. I said no. He is still my friend. I am still debt-free.', 'The tax bill arrived. I had not saved for it. Open a separate account for tax from day one.',
      'Tried selling on three platforms at once. Doing one well beats doing three badly.', 'My landlord offered a lower rent for a 5-year lease. It is cheaper, but it is also a promise I must keep.',
      'Customer shouted at me today. Fixed the problem and sent a coupon. He left a 5-star review.', 'Bookkeeping day. Found $480 of subscriptions I forgot to cancel.',
      'Online course sellers are promising riches. The only person getting rich is the course seller.', 'A good week: three new clients, one late payer, zero emergencies. I will take it.',
      'Warehouse flooded. Insurance paid in full because I had read the policy. Read your policy.', 'Pricing by cost plus 10% almost killed my shop. Price by value.',
      'Heard of a startup that raised millions and closed in 14 months. Money is not the same as a business.', 'Our delivery driver found a shortcut that saves 20 minutes a day. Ask the people doing the job.',
      'Seasonal business. Four months of income must cover twelve months of costs. Plan the cash in April, not December.', 'Asked for a discount from my supplier for paying in 10 days instead of 30. They said yes. Always ask.',
      'Customer reviews are free marketing. Ask politely, reply to every one, and do it every week.', 'Sold my old business last year. The buyer asked for three years of books. Thank goodness I kept them.',
      'Tried to save money by skipping a contract. Cost me ten times the fee in a dispute. Never again.', 'The hardest part of being the boss is saying no to a good idea so you can finish the important one.',
      'People think I am lucky. Luck was the one customer. The other 300 came from 300 phone calls.', 'Inflation is making my ingredients cost more every month. Time to rework the menu.'],
    mia: [
      'Gross margin is not profit. Rent, wages and software come out of it. Know both numbers.', 'Before you take a loan, calculate the monthly payment. Then ask: could I pay it in my worst month last year?',
      'Break-even is fixed costs divided by what each sale contributes. If you do not know it, you are guessing.', 'A discount of 20% on a product with a 40% margin needs 100% more sales to earn the same profit.',
      'Collect payment first, deliver second, whenever the customer allows it. Cash upfront is the best loan.', 'Your best customer is one who pays on time, is easy to serve and sends friends. Find more of them.',
      'Check your numbers weekly: cash, sales, costs, what customers owe you. Fifteen minutes can save a business.', 'A good budget is not a limit. It is a plan for where the money goes before it goes.',
      'If a deal depends on someone trusting you without paperwork, it is a bad deal for both of you.', 'Currency, insurance, tax: the three things beginners forget. Ask a professional once, early.',
      'Return on money: if you can earn 20% on stock, do not pay 24% to borrow it. If you can earn 40%, borrowing at 24% is fine.', 'Seasonality hides in your average. Look at each month, not the yearly total.',
      'When a number looks too good, ask who benefits from you believing it.', 'Stock turnover: how often you sell and replace your stock in a year. Higher turnover means less cash stuck on shelves.',
      'Pay yourself a fixed salary from the business. It shows you the real profit that remains.', 'Inflation means cash loses value while it sits. Keep what you need for bills, put the rest to work.',
      'Always know your cash runway: how many weeks you can survive with no new sales.', 'The cheapest time to fix a mistake is the moment you notice it. The next cheapest is never.',
      'Negotiation tip: whoever has the better alternative has the power. Build your alternative first.', 'A contract is a shared memory. Write it when you are still friends.',
      'Fixed prices on the way in, flexible prices on the way out. That is the dream. Work toward it.', 'Insurance is a cost you hope to waste. Cover the risks that could end the business, not the ones that just annoy you.',
      'A bigger customer is not always a better customer. Check the margin after discounts, delays and demands.', 'If you cannot explain your numbers to a friend in two minutes, you do not know them yet.'],
    flavors: ['a bulk supply deal', 'a joint product launch', 'a stock buy that we resell together', 'a co-marketing push', 'a seasonal pop-up stall', 'a flash restock of a fast seller', 'a shared shipping contract', 'a limited edition run', 'a weekend market stall', 'a wholesale order for a local chain'],
    scams: [
      a => 'Your parcel is held at customs. Pay a release fee of ' + BW.fmt.usd(a) + ' today or it will be destroyed. Click and enter your card details.',
      a => 'Hello partner. I found a way to double crypto in 24 hours. Send ' + BW.fmt.usd(a) + ' to this wallet. Many people already did. No refunds, no questions.',
      a => 'I overpaid you by mistake for your last order. Please refund the extra ' + BW.fmt.usd(a) + ' to a different account right away. I will explain later.',
      a => 'Final notice from a government office: an unpaid fee of ' + BW.fmt.usd(a) + ' must be settled today by gift card or you will face penalties.',
      a => 'Exclusive supplier offer: stock at 80 percent off, but I need ' + BW.fmt.usd(a) + ' as a deposit by tonight. Only three spots left. Do not tell your competitors.'],
    scamNoise: ['The message arrived at 3 a.m. your time.', 'The sender has no profile photo.', 'The message has several spelling mistakes.', 'The sender asks you to keep this private.']
  };
})(window.BW);
