/* Business World - a second problem for every level. Each new game picks one of the two at random (and keeps it), so no two careers face the same cards.
   CR cards: [choice, cash change as a share of your worth, honesty, result, lesson, optional [chance, share if it goes wrong, result if it goes wrong]]
   TR cards: offers from people who may be honest or not: tg / tb = true signs of the honest or the dishonest world, t = trust, v = verify, r = refuse. */
(function (BW) {
  'use strict';
  BW.STORY2 = {
    CR: {
      2: { who: 'mia', title: 'The weekend sale', text: 'Sales are slow. A friend says: run a 40 percent off sale all weekend. Your product has a 50 percent margin.', ch: [
        ['Run the 40 percent sale.', -.1, 0, 'Orders jump, but at 40 percent off your profit per order falls from 50 to 10. You ship five times the work for the same money.', 'A discount must be paid for by volume. At a 50 percent margin, a 40 percent discount needs about five times the orders to earn the same profit.'],
        ['Give 10 percent only to people who joined your email list.', .04, 0, 'You reward loyal customers, grow your list, and the cost is small.', 'Small, targeted discounts protect margin.'],
        ['Keep the price and fix the product page.', .03, 0, 'Better photos and real reviews lift conversions slowly but surely.', 'Fix the offer before cutting the price.']] },
      3: { who: 'mia', title: 'The late shipment', text: 'Your supplier says a shipment will be three weeks late. You have six days of stock and have promised five-day delivery.', ch: [
        ['Keep selling and promise delivery anyway.', -.12, -1, 'Customers wait, refunds and angry reviews follow.', 'Do not sell what you cannot deliver.'],
        ['Pause ads, email waiting customers with a real date and a 10 percent credit.', -.03, 1, 'A few cancel, but most stay and your reviews stay healthy.', 'Honesty about a delay builds more trust than a perfect record.'],
        ['Buy a small backup batch from a second supplier at a higher price.', .01, 0, 'It costs more per unit, but you keep selling.', 'A backup supplier is cheap insurance.']] },
      4: { who: 'uday', title: 'The viral spike', text: 'A video about your product reaches two million people. Orders triple tomorrow. You have 300 units and your supplier needs three weeks.', ch: [
        ['Accept every order.', -.15, 0, 'You oversell. Weeks of delays, refunds and bad reviews follow.', 'Growth you cannot deliver turns attention into anger.'],
        ['Close checkout at your stock, take pre-orders with an honest date, and ask your supplier for a rush.', .08, 0, 'You keep the buyers who wait, and your reputation grows with the buzz.', 'A waiting list is a sign of demand, not of failure.'],
        ['Raise the price 20 percent and ship what you have.', .03, 0, 'You earn more per sale, but some fans feel cheated.', 'Pricing for scarcity works, but only with honest limits.']] },
      5: { who: 'mia', title: 'The star employee wants a raise', text: 'Your best employee asks for a 25 percent raise. Your margins are thin, and a replacement would take two months to train.', ch: [
        ['Say no.', -.08, 0, 'She leaves. Hiring and training her replacement costs about two months of her pay and lost work.', 'The cost of losing a good person is often larger than the cost of paying them.'],
        ['Offer a smaller raise tied to results she can measure.', .04, 0, 'She agrees. The raise is paid for by the results she brings.', 'Pay for results, not for pressure.'],
        ['Give everything she asks for.', -.05, 0, 'Others hear and ask too. Your margin tightens.', 'A raise needs a reason that other people can understand.']] },
      8: { who: 'uday', title: 'The rush order', text: 'A big customer asks for 30 percent more output in two weeks. Your machines already run at 90 percent.', ch: [
        ['Accept it all and push overtime.', .05, 0, 'The order ships.', 'Overtime hides quality problems.', [.5, -.3, 'Quality slips under pressure. Rejects and returns eat the profit.']],
        ['Accept half now and the rest in four weeks.', .06, 0, 'The customer is happy with a clear plan.', 'A smaller promise kept beats a bigger one broken.'],
        ['Decline politely.', 0, 0, 'You keep your quality, and lose the order.', 'Saying no protects what you already do well.']] },
      9: { who: 'mia', title: 'The machine breaks', text: 'Your main machine stops. The standard repair part takes 5 days. Each day without it costs you orders.', ch: [
        ['Pay for a rush repair.', -.06, 0, 'It costs extra, but you are back in two days.', 'When downtime costs more than the rush fee, pay the fee.'],
        ['Outsource production for a week.', -.03, 0, 'Cost per unit is higher, but customers get their goods.', 'A backup option beats a blocked line.'],
        ['Wait for the standard part.', -.12, 0, 'You miss five days of orders and a big customer is annoyed.', 'Waiting is a decision, and it has a price.']] },
      10: { who: 'vince_harlan', title: 'The surprise error', text: 'Before your listing, your accountant finds that last year you under-reported some costs. Correcting it would lower profit by 8 percent.', ch: [
        ['Correct it and tell the investors.', -.05, 1, 'Your numbers are lower but clean. Investors trust the team that finds its own mistakes.', 'A small honest correction is cheaper than a big discovered lie.'],
        ['Keep quiet. It is not a big difference.', .05, -1, 'The listing proceeds.', 'Known errors do not stay hidden.', [.5, -.4, 'An auditor finds it. The listing is delayed, fines follow, and trust is damaged.']],
        ['Delay the listing a quarter and fix the books.', 0, 0, 'You lose a quarter, but you list with confidence.', 'Time is cheaper than trust.']] },
      12: { who: 'mia', title: 'The flooded unit', text: 'A pipe bursts in one of your rentals and water damages the flat. The tenant is upset.', ch: [
        ['Call a licensed plumber, file the insurance claim and arrange temporary housing for the tenant.', -.05, 1, 'The claim covers most of it. The tenant stays and thanks you.', 'Fast, honest action keeps tenants and reduces damage.'],
        ['Patch it cheaply and re-rent.', -.08, -1, 'You save money for now.', 'Cheap patches on water damage come back.', [.6, -.25, 'Mould grows. The next tenant sues and the repair costs more.']],
        ['Wait until the tenant complains again.', -.12, 0, 'The damage spreads. Repairs cost double.', 'Delay turns small repairs into big ones.']] },
      15: { who: 'uday', title: 'The great company at a high price', text: 'A famous company is excellent, but its price is 60 times its earnings. Everyone says it is the future.', ch: [
        ['Buy a lot. It is a great company.', -.08, 0, 'The business does well, but the price already included all of that. Your return is poor.', 'A great company can be a poor investment at the wrong price.'],
        ['Wait for a lower price and keep cash.', .03, 0, 'You miss a rise, but you stay safe and ready.', 'Patience is a position.'],
        ['Buy a small amount, and add if the price falls.', .02, 0, 'You own it without betting too much.', 'Start small when you are unsure of the price.']] },
      16: { who: 'selene_voss', title: 'The crash arrives', text: 'The market has fallen 35 percent in a month. You have cash. Everyone on your feed is panicking, and Selene is telling people to sell everything.', ch: [
        ['Buy gradually, a fixed amount each week, in businesses you understand.', .1, 0, 'You buy at low prices without trying to catch the exact bottom.', 'A plan made in calm times beats a decision made in panic.'],
        ['Wait until it feels safe.', .01, 0, 'By then the price has recovered a lot.', 'It rarely feels safe at the bottom.'],
        ['Sell everything.', -.1, 0, 'You lock in the loss.', 'Selling in panic turns a drop into a permanent loss.'],
        ['Borrow money to buy more.', .15, 0, 'If it rebounds quickly, you gain a lot.', 'Borrowing in a crash can end the game.', [.5, -.5, 'The market falls further. A margin call forces you to sell near the bottom.']]] }
    },
    TR: {
      1: { who: 'dex_marlow', title: 'The influencer deal', text: 'An influencer with a large following offers to promote your product for a flat $300. Dex Marlow introduced you.',
        tg: ['Comments are long and from real accounts in your market.', 'The influencer shares platform analytics on request.', 'Agrees to a small trial post first.'],
        tb: ['Most followers joined in the last month.', 'The comments are emojis and one-word replies.', 'Refuses to show analytics.'],
        t: ['Pay $300 for the post.', [.1, 'The post brings real buyers and a good return on $300.'], [-.15, 'The audience is bought. No sales arrive, and the $300 is gone.']],
        v: ['Ask for analytics and a small trial post first.', [.06, 'The numbers are real. You start small and grow.'], [-.01, 'The analytics do not add up. You walk away, losing little.']],
        r: ['Say no.', [0, 'You skip a decent channel.'], [0, 'You skip a fake audience.']],
        lesson: 'Follower counts can be bought. Engagement from real people cannot.' },
      6: { who: 'vince_harlan', title: 'The big client', text: 'A large client offers a $60,000 yearly contract. They want you to start now, with 90-day payment terms and exclusivity.',
        tg: ['Their finance team sends a vendor form and payment details.', 'They appear in a business registry with years of history.', 'They agree to a 25 percent deposit.'],
        tb: ['The contact uses only a personal email.', 'They want you to start before the contract is signed.', 'They have no registry record and refuse a deposit.'],
        t: ['Start work immediately.', [.2, 'The client pays on time. The contract grows your agency.'], [-.3, 'The client never pays. You carry the cost of months of work.']],
        v: ['Check the registry and ask for a deposit before starting.', [.15, 'The client passes the check and agrees to a deposit.'], [-.01, 'The check fails. You decline and lose nothing but a little time.']],
        r: ['Decline the offer.', [0, 'You miss a good client.'], [0, 'You avoid a client who would not pay.']],
        lesson: 'A big name is not a payment guarantee. Check the company and take a deposit.' },
      7: { who: 'rocket_faller', title: 'Selling on Faller Mart', text: 'Rocket Faller offers to list your products on Faller Mart for a fee of 18 percent, with a 12-month contract.',
        tg: ['The fee schedule is fixed in writing for 12 months.', 'You may keep selling elsewhere.', 'Payments arrive in 7 days.'],
        tb: ['The fee "may change with notice".', 'The contract demands exclusivity.', 'Payments arrive after 60 days.'],
        t: ['Accept the offer as written.', [.1, 'Sales grow and the fee stays as promised. Rocket is greedy, but fair.'], [-.05, 'Fees creep up after a few months and you cannot sell elsewhere.']],
        v: ['Negotiate a fixed fee and a non-exclusive contract.', [.08, 'Rocket agrees. You grow and stay free.'], [.06, 'Rocket keeps the fee but drops exclusivity. A fair deal at a clear price.']],
        r: ['Stay independent.', [.02, 'You grow slowly on your own.'], [.02, 'You grow slowly on your own.']],
        lesson: 'Fees that can change and clauses that stop you leaving are the real price of a deal.' },
      11: { who: 'gordon_vale', title: 'The property manager', text: 'Gordon Vale recommends a property manager who will run your rentals for 8 percent of the rent.',
        tg: ['The quote lists every fee in writing.', 'The manager gives you landlord references.', 'You receive monthly statements with receipts.'],
        tb: ['Repairs are marked up by 25 percent.', 'The manager cannot show any references.', 'He wants to approve repairs without telling you.'],
        t: ['Hire the manager.', [.08, 'The manager keeps the buildings full and the books clean.'], [-.12, 'Hidden markups on repairs cost you far more than the 8 percent.']],
        v: ['Check references and require receipts in the contract.', [.05, 'The checks are clean. You sign with confidence.'], [0, 'The manager declines the receipt clause. You walk away.']],
        r: ['Manage the properties yourself.', [0, 'You save the fee and spend your weekends on it.'], [.02, 'You avoid a bad manager, at the cost of your time.']],
        lesson: 'People who handle your money should accept being checked. Honest ones are happy to be.' },
      13: { who: 'gordon_vale', title: 'The co-investment', text: 'Gordon Vale invites you to co-invest in a 12-unit building. He says it is a rare opportunity.',
        tg: ['An independent firm did the appraisal and you may read it.', 'The rent roll matches bank statements.', 'Gordon invests his own money alongside you.'],
        tb: ['The appraisal came from his friend.', 'The rent roll cannot be verified.', 'Only your money goes in.'],
        t: ['Invest as he suggests.', [.15, 'The building performs as promised. A strong return.'], [-.4, 'The appraisal was inflated. The building is worth far less than you paid.']],
        v: ['Pay for an independent appraisal and check the rent roll.', [.1, 'The numbers hold. You invest with confidence.'], [-.03, 'The appraisal is far lower. You walk away, down the appraisal fee.']],
        r: ['Say no.', [0, 'You miss a good deal.'], [0, 'You avoid a bad deal.']],
        lesson: 'Check the independent value and the real income. Never rely on the seller\'s own paper.' },
      14: { who: 'selene_voss', title: 'The paid newsletter', text: 'Selene Voss sells a paid investing newsletter that promises steady returns. A yearly plan costs a lot.',
        tg: ['It publishes its full track record, including losses.', 'It explains the reasons for each idea.', 'It makes no promises of returns.'],
        tb: ['It shows only the winning ideas.', 'It promises 5 percent every month.', 'It pressures you to sign up for a year today.'],
        t: ['Buy the yearly plan.', [.04, 'The ideas are sensible and teach you a lot.'], [-.1, 'The returns never come. You are stuck paying for the whole year.']],
        v: ['Read the free sample and check the record first.', [.02, 'The record is honest. You subscribe for a month.'], [0, 'The record does not exist. You skip it.']],
        r: ['Skip it.', [0, 'You miss a decent teacher.'], [0, 'You avoid a pitch dressed as advice.']],
        lesson: 'No honest adviser promises steady returns. Check the record, including the losses.' }
    }
  };
})(window.BW);
