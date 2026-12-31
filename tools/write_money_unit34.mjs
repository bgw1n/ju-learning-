import { writeFileSync } from 'node:fs'

function lesson(id, title, sticker, screens, talk, soloJ, soloD, extra = {}) {
  return { id, title, sticker, screens, talk, solo: { julianna: soloJ, dorian: soloD }, ...extra }
}

function intro(title, text, alt) {
  return { kind: 'intro', title, text, art: { kind: 'row', items: ['💡'], alt } }
}
function story(text, alt) {
  return { kind: 'story', text, art: { kind: 'row', items: ['📘'], alt } }
}
function ask(prompt, options) {
  return { kind: 'ask', prompt, art: { kind: 'row', items: ['🤔'], alt: prompt }, options }
}

const lessons = [
  lesson(9, 'Businesses (lemonade stand)', '🍋', [
    intro('Lesson 9: Businesses', 'A business makes or sells something people want. Let us run a pretend lemonade stand. Press Start when you are ready.', 'A lemonade pitcher'),
    story('Lena buys lemons, cups, and ice. Those are costs. She sells cups to neighbors. The money from sales is revenue.', 'Lemons, cups, and ice'),
    story('If she sells more than she spent, the leftover is profit. If costs are bigger than sales, the stand loses money.', 'A simple profit picture'),
    ask('Lena spent 8 dollars and sold 12 dollars of lemonade. What happened?', [
      { label: 'She made a profit of 4 dollars.', why: 'Yes. 12 minus 8 is 4. Profit is what is left after costs.', best: true },
      { label: 'She lost money because she sold cups.', why: 'Selling is how a stand earns. The costs were smaller than the sales.' },
      { label: 'Profit is the same as the price of one cup.', why: 'One cup price is not profit. Profit looks at all sales and all costs.' },
    ]),
    story('A wise owner counts costs first, then picks a fair price, then sees if people will buy.', 'A notebook of costs'),
    ask('What should Lena do before she buys a giant bag of lemons?', [
      { label: 'Guess how many cups she can sell, then buy what she needs.', why: 'Yes. Buy for the customers you expect, not for a pile that spoils.', best: true },
      { label: 'Buy as much as the store has.', why: 'Too many lemons can spoil. That turns into a cost with no sale.' },
      { label: 'Skip costs and hope.', why: 'Hope is not a plan. A business needs the numbers.' },
    ]),
  ], [
    { q: 'What costs would our family lemonade stand have?' },
    { q: 'How would we know if the stand made a profit?' },
  ], {
    title: 'Lemonade numbers', intro: 'Help Lena see profit.', sticker: '🍋',
    items: [
      { type: 'choose', id: 'j9-1', prompt: 'Sales 10, costs 6. What is profit?', options: [{ label: '4', right: true }, { label: '10' }, { label: '6' }], why: '10 minus 6 is 4.', hint: 'Profit is sales minus costs.' },
      { type: 'choose', id: 'j9-2', prompt: 'Which is a cost?', options: [{ label: 'Cups and ice', right: true }, { label: 'A smile' }, { label: 'A sunny day' }], why: 'Cups and ice must be bought.', hint: 'A cost is something you pay for.' },
    ],
  }, {
    title: 'Lemonade stand', intro: 'Tap the picture that shows a cost.', sticker: '🍋',
    items: [
      { type: 'choose', id: 'd9-1', prompt: 'Which one is a cost?', options: [{ label: 'Lemons', right: true }, { label: 'Sunshine' }], why: 'Lemons cost money. Sunshine does not.', hint: 'A cost is something we buy.' },
    ],
  }),
  lesson(10, 'Supply and demand', '🃏', [
    intro('Lesson 10: Supply and demand', 'Prices often move when many people want a thing, or when there are only a few left. Press Start when you are ready.', 'Cards on a table'),
    story('If many kids want the same trading card and only a few cards exist, sellers can ask a higher price. That is demand pushing up.', 'Many hands reaching for one card'),
    story('If a store has a huge pile of the same card, the price often falls. That is supply pushing down.', 'A big pile of cards'),
    ask('A popular card is hard to find. What often happens to the price?', [
      { label: 'The price often goes up.', why: 'Yes. High demand and low supply often raise the price.', best: true },
      { label: 'The price always falls to zero.', why: 'A hard-to-find card rarely becomes free.' },
      { label: 'The price never changes.', why: 'Prices can change when wanting and supply change.' },
    ]),
    story('This is about real choices, not tricks. A fair trade still needs both people to agree.', 'Two people trading'),
    ask('The store gets a huge shipment of last year’s cards. What is a common sense guess?', [
      { label: 'The price may drop because there are lots of them.', why: 'Yes. More supply often lowers the price.', best: true },
      { label: 'The price must double.', why: 'A huge pile usually does not make a card rarer.' },
      { label: 'Nobody can ever buy one.', why: 'More cards usually make buying easier, not harder.' },
    ]),
  ], [
    { q: 'Have we seen a toy or card get more expensive when everyone wanted it?' },
    { q: 'When is waiting smarter than paying a spike price?' },
  ], {
    title: 'Wanted or plentiful', intro: 'Think about supply and demand.', sticker: '🃏',
    items: [
      { type: 'choose', id: 'j10-1', prompt: 'Lots of people want one rare card. Price often…', options: [{ label: 'goes up', right: true }, { label: 'goes to zero' }], why: 'High demand and low supply often raise price.', hint: 'Rare plus wanted often costs more.' },
    ],
  }, {
    title: 'Many or few', intro: 'Tap what happens when many kids want one card.', sticker: '🃏',
    items: [
      { type: 'choose', id: 'd10-1', prompt: 'Many kids want one card. The price often…', options: [{ label: 'goes up', right: true }, { label: 'goes away' }], why: 'When many want it, the price often goes up.', hint: 'Wanted things can cost more.' },
    ],
  }),
  lesson(11, 'Why prices change, and scams', '🕵️', [
    intro('Lesson 11: Prices and scams', 'Prices change for real reasons. Some offers are tricks. Let us practice spotting both. Press Start when you are ready.', 'A price tag and a magnifying glass'),
    story('A price can change because ingredients cost more, because a storm hurt a crop, or because a store is clearing old stock.', 'A grocery shelf'),
    story('A scam tries to rush you. It may say you already won, or ask for a secret code, or promise money for nothing.', 'A too-good promise'),
    ask('A message says, “You won a prize. Send your PIN now.” What should you do?', [
      { label: 'Stop and ask a grown-up. Do not send a PIN.', why: 'Yes. Real prizes do not need your secret PIN.', best: true },
      { label: 'Send the PIN quickly before the prize is gone.', why: 'Rushing is how many scams work.' },
      { label: 'Post the PIN so friends can see it.', why: 'A PIN is private. Sharing it is not safe.' },
    ]),
    story('If a deal feels confusing or too perfect, pause. Common sense is a money skill.', 'A pause button'),
    ask('Milk costs more this month because the farm’s feed cost more. What is the clear reason?', [
      { label: 'The cost of making milk went up.', why: 'Yes. Higher costs can raise the store price.', best: true },
      { label: 'The store is giving milk away.', why: 'A higher price is not giving it away.' },
      { label: 'Prices never have reasons.', why: 'Many price changes have a real cause.' },
    ]),
  ], [
    { q: 'What is one sign that an offer might be a scam?' },
    { q: 'Who should a child ask before sending money or a PIN?' },
  ], {
    title: 'Spot the trick', intro: 'Pick the safe choice.', sticker: '🕵️',
    items: [
      { type: 'choose', id: 'j11-1', prompt: 'A stranger asks for your PIN to “unlock a prize.”', options: [{ label: 'Ask a grown-up', right: true }, { label: 'Send the PIN' }], why: 'Never send a PIN for a surprise prize.', hint: 'Secret numbers stay secret.' },
    ],
  }, {
    title: 'Ask a grown-up', intro: 'Tap the safe choice.', sticker: '🕵️',
    items: [
      { type: 'choose', id: 'd11-1', prompt: 'Someone asks for a secret number. What do you do?', options: [{ label: 'Ask a grown-up', right: true }, { label: 'Tell the number' }], why: 'Ask a grown-up. Do not share secret numbers.', hint: 'Grown-ups help with secret numbers.' },
    ],
  }),
  lesson(12, 'Borrowing, interest and credit cards', '💳', [
    intro('Lesson 12: Borrowing', 'Borrowing means using money now and paying it back later. Extra payback is called interest. Press Start when you are ready.', 'A borrowed coin returning with a friend'),
    story('If you borrow 10 dollars and must pay back 11, the extra 1 dollar is interest. Borrowing is not free.', 'Ten coins and one extra'),
    story('A credit card is a borrow tool. A swipe still spends real money. If the bill is not paid, interest can grow.', 'A card and a bill'),
    ask('You borrow 20 dollars and must pay back 23. What is the interest?', [
      { label: '3 dollars', why: 'Yes. 23 minus 20 is 3. That extra is interest.', best: true },
      { label: '23 dollars', why: '23 is the whole payback, not just the interest.' },
      { label: '0 dollars, because borrowing is free', why: 'This borrow is not free. There is extra to pay.' },
    ]),
    story('A swipe on a card is still money leaving. The bill comes later, but the money is still owed.', 'A swipe leaving a wallet'),
    ask('What is the wise habit with a card bill?', [
      { label: 'Know what you spent and pay the bill on time.', why: 'Yes. A card is not extra money. It is a later bill.', best: true },
      { label: 'Swipe first and never look at the bill.', why: 'Ignoring the bill can make interest grow.' },
      { label: 'Treat the card like found treasure.', why: 'Borrowed money still has to be paid back.' },
    ]),
  ], [
    { q: 'Why is interest the cost of borrowing?' },
    { q: 'How is a card swipe like cash leaving, even if the bill comes later?' },
  ], {
    title: 'Payback', intro: 'Work out the extra.', sticker: '💳',
    items: [
      { type: 'choose', id: 'j12-1', prompt: 'Borrow 10, pay back 12. Interest is…', options: [{ label: '2', right: true }, { label: '12' }, { label: '10' }], why: '12 minus 10 is 2.', hint: 'Interest is the extra you pay back.' },
    ],
  }, {
    title: 'Pay it back', intro: 'Tap what borrowing means.', sticker: '💳',
    items: [
      { type: 'choose', id: 'd12-1', prompt: 'If we borrow, we…', options: [{ label: 'pay it back', right: true }, { label: 'keep it forever' }], why: 'Borrowed money is paid back.', hint: 'Borrow means later payback.' },
    ],
  }),
  lesson(13, 'Banks and interest', '🏦', [
    intro('Lesson 13: Banks', 'A bank can keep money safe and sometimes pay you interest for leaving it there. Press Start when you are ready.', 'A bank building'),
    story('Saving in a bank is different from hiding cash in a sock. The bank keeps a record, and some accounts add a little interest over time.', 'A savings jar and a bank book'),
    story('Interest on savings is the bank paying you for letting them use the money. It grows slowly. Patience helps.', 'A little extra over time'),
    ask('You leave 100 dollars in savings and the bank adds 2 dollars of interest. How much is there now?', [
      { label: '102 dollars', why: 'Yes. 100 plus 2 is 102.', best: true },
      { label: '98 dollars', why: 'Interest on savings adds money. It does not take 2 away.' },
      { label: '2 dollars', why: '2 is the interest, not the whole balance.' },
    ]),
    story('A bank is a tool. You still decide how much to save and when to spend.', 'A person choosing save or spend'),
    ask('What is a bank good for?', [
      { label: 'Keeping savings safe and recorded.', why: 'Yes. A bank can hold savings and keep a record.', best: true },
      { label: 'Making every toy free.', why: 'A bank does not make toys free.' },
      { label: 'Hiding a PIN on a poster.', why: 'PINs stay private.' },
    ]),
  ], [
    { q: 'How is bank interest different from credit card interest?' },
    { q: 'Why might a family keep some money in a bank?' },
  ], {
    title: 'Savings grow', intro: 'Add the interest.', sticker: '🏦',
    items: [
      { type: 'choose', id: 'j13-1', prompt: '50 in savings plus 1 interest is…', options: [{ label: '51', right: true }, { label: '49' }], why: '50 plus 1 is 51.', hint: 'Savings interest adds on.' },
    ],
  }, {
    title: 'Safe savings', intro: 'Tap where savings can stay safe.', sticker: '🏦',
    items: [
      { type: 'choose', id: 'd13-1', prompt: 'Where can savings stay safe?', options: [{ label: 'A bank', right: true }, { label: 'A puddle' }], why: 'A bank can keep savings safe.', hint: 'Banks hold money.' },
    ],
  }),
  lesson(14, 'Inflation', '📈', [
    intro('Lesson 14: Inflation', 'Inflation means many prices rise over time, so the same money buys a little less. Press Start when you are ready.', 'A price tag climbing'),
    story('If a loaf of bread cost 2 dollars and later costs 3, that is one price rising. When many prices rise, people call it inflation.', 'Two price tags'),
    story('Inflation is why waiting forever to spend, or hiding cash with no plan, can quietly shrink what money can buy.', 'A shrinking shopping bag'),
    ask('The same snack costs more this year than last year. What is a clear way to say that?', [
      { label: 'The price went up, so the same money buys less of it.', why: 'Yes. That is the everyday feel of inflation.', best: true },
      { label: 'Money grew stronger for that snack.', why: 'If the price rose, each dollar buys less of that snack.' },
      { label: 'Prices never change.', why: 'This snack’s price did change.' },
    ]),
    story('Families plan with today’s prices and remember that later prices may be different.', 'A family list'),
    ask('What is a wise response to rising prices?', [
      { label: 'Compare prices, buy what we need, and keep a savings plan.', why: 'Yes. Common sense still works when prices move.', best: true },
      { label: 'Spend everything today with no plan.', why: 'A plan still matters when prices rise.' },
      { label: 'Ignore prices completely.', why: 'Prices tell us what a swipe will cost.' },
    ]),
  ], [
    { q: 'Have we noticed a grocery price change?' },
    { q: 'How can saving still help when prices rise?' },
  ], {
    title: 'Then and now', intro: 'Compare two prices.', sticker: '📈',
    items: [
      { type: 'choose', id: 'j14-1', prompt: 'A book was 5 and is now 6. The price…', options: [{ label: 'went up', right: true }, { label: 'went down' }], why: '6 is more than 5.', hint: 'Look at which number is bigger.' },
    ],
  }, {
    title: 'Price up', intro: 'Tap what happened.', sticker: '📈',
    items: [
      { type: 'choose', id: 'd14-1', prompt: 'A snack costs more now. The price…', options: [{ label: 'went up', right: true }, { label: 'went down' }], why: 'More means the price went up.', hint: 'Up means more.' },
    ],
  }),
  lesson(15, 'Investing: owning a piece of a business', '🏢', [
    intro('Lesson 15: Investing', 'Investing means using money to own a piece of a business, hoping it grows over a long time. Press Start when you are ready.', 'A small slice of a company'),
    story('If you buy a share, you own a tiny piece of that company. You are not buying a toy. You are becoming a part owner.', 'One share as a tiny slice'),
    story('Owners can gain if the business does well. They can also lose if it does poorly. Investing is not a promise.', 'A path that can rise or dip'),
    ask('What does buying a share mean?', [
      { label: 'You own a tiny piece of that business.', why: 'Yes. A share is ownership, not a prize ticket.', best: true },
      { label: 'The company must pay you tomorrow.', why: 'Ownership is not a next-day paycheck.' },
      { label: 'You work every shift at the store.', why: 'A share is ownership. It is not the same as a job.' },
    ]),
    story('Long-term patience matters. Checking every hour can make the ups and downs feel bigger than they are.', 'A calendar, not a stopwatch'),
    ask('Which idea matches investing?', [
      { label: 'Own a piece, wait, and accept that prices move.', why: 'Yes. Investing is ownership plus time, with ups and downs.', best: true },
      { label: 'A sure way to double money by Friday.', why: 'Investing is not a sure Friday double.' },
      { label: 'The same as hiding cash in a drawer.', why: 'Owning a business piece is different from hiding cash.' },
    ]),
  ], [
    { q: 'What does it mean to own a piece of a company we know?' },
    { q: 'Why is patience part of investing?' },
  ], {
    title: 'Part owner', intro: 'Pick what a share is.', sticker: '🏢',
    items: [
      { type: 'choose', id: 'j15-1', prompt: 'A share means…', options: [{ label: 'owning a tiny piece', right: true }, { label: 'a free toy' }], why: 'A share is ownership.', hint: 'Share means a piece.' },
    ],
  }, {
    title: 'A tiny piece', intro: 'Tap what owning a share means.', sticker: '🏢',
    items: [
      { type: 'choose', id: 'd15-1', prompt: 'A share is…', options: [{ label: 'a tiny piece of a company', right: true }, { label: 'a snack' }], why: 'A share is a tiny piece of a company.', hint: 'Share means a piece.' },
    ],
  }),
  lesson(16, 'Pretend stock market', '📊', [
    intro('Lesson 16: Pretend stock market', 'Now we try a pretend market with well-known companies. The money is pretend. The ideas are real. Press Start when you are ready.', 'A market board'),
    story('You will see Apple, Disney, Nintendo, Nike, McDonald’s, and Costco. Buying a share means owning a tiny piece. Prices can go up or down the next day.', 'Six company names'),
    story('Watch cash, shares, and the day counter. Selling turns a share back into cash. Waiting is allowed. Panic is optional.', 'Cash and shares'),
    ask('If a pretend price drops for one day, what is a patient owner allowed to do?', [
      { label: 'Wait and watch, because one day is not the whole story.', why: 'Yes. Long-term owners do not have to sell on the first dip.', best: true },
      { label: 'Assume the company vanished.', why: 'A one-day dip is not the same as the company vanishing.' },
      { label: 'Spend real family tokens to fix the pretend price.', why: 'This market is pretend. Real tokens stay for real family plans.' },
    ]),
    { kind: 'story', text: 'Next you will open the pretend market. Buy, sell, and try Next day. Then come back and talk with a grown-up.', art: { kind: 'row', items: ['📊'], alt: 'A market board' } },
  ], [
    { q: 'Which company did you own a piece of, and why?' },
    { q: 'What happened when you pressed Next day?' },
    { q: 'How is pretend investing different from spending real tokens?' },
  ], {
    title: 'Own a piece', intro: 'Practice the market idea.', sticker: '📊',
    items: [
      { type: 'choose', id: 'j16-1', prompt: 'Buying a share means…', options: [{ label: 'owning a tiny piece', right: true }, { label: 'winning a contest' }], why: 'A share is ownership.', hint: 'Share means own a piece.' },
    ],
  }, {
    title: 'Pretend shares', intro: 'Tap what a share is.', sticker: '📊',
    items: [
      { type: 'choose', id: 'd16-1', prompt: 'A share is…', options: [{ label: 'a tiny piece', right: true }, { label: 'a balloon' }], why: 'A share is a tiny piece of a company.', hint: 'Piece of a company.' },
    ],
  }, { market: true }),
]

for (const L of lessons) {
  writeFileSync(new URL('../data/money/lesson-' + L.id + '.json', import.meta.url), JSON.stringify(L, null, 1) + '\n')
}

const index = [
  { id: 1, unit: 1, unitTitle: 'What money is', title: 'Why money? (vs swapping)', icon: '🤝', status: 'ready' },
  { id: 2, unit: 1, unitTitle: 'What money is', title: 'Needs vs wants', icon: '❤️', status: 'ready' },
  { id: 3, unit: 1, unitTitle: 'What money is', title: 'Earning and value', icon: '💪', status: 'ready' },
  { id: 4, unit: 1, unitTitle: 'What money is', title: 'Cash vs cards', icon: '💳', status: 'ready' },
  { id: 5, unit: 2, unitTitle: 'Using money', title: 'Prices and trade-offs', status: 'ready', icon: '🏷️' },
  { id: 6, unit: 2, unitTitle: 'Using money', title: 'Saving for a goal', status: 'ready', icon: '🎯' },
  { id: 7, unit: 2, unitTitle: 'Using money', title: 'Giving', status: 'ready', icon: '💝' },
  { id: 8, unit: 2, unitTitle: 'Using money', title: 'Spending wisely (budgeting)', status: 'ready', icon: '📋' },
  { id: 9, unit: 3, unitTitle: 'The economy', title: 'Businesses (lemonade stand)', status: 'ready', icon: '🍋' },
  { id: 10, unit: 3, unitTitle: 'The economy', title: 'Supply and demand (Pokemon cards)', status: 'ready', icon: '🃏' },
  { id: 11, unit: 3, unitTitle: 'The economy', title: 'Why prices change, and scams', status: 'ready', icon: '🕵️' },
  { id: 12, unit: 3, unitTitle: 'The economy', title: 'Borrowing, interest and credit cards', status: 'ready', icon: '💳' },
  { id: 13, unit: 4, unitTitle: 'Growing money', title: 'Banks and interest', status: 'ready', icon: '🏦' },
  { id: 14, unit: 4, unitTitle: 'Growing money', title: 'Inflation', status: 'ready', icon: '📈' },
  { id: 15, unit: 4, unitTitle: 'Growing money', title: 'Investing: owning a piece of a business', status: 'ready', icon: '🏢' },
  { id: 16, unit: 4, unitTitle: 'Growing money', title: 'Pretend stock market', status: 'ready', icon: '📊' },
]
writeFileSync(new URL('../data/money/lessons.json', import.meta.url), JSON.stringify(index, null, 1) + '\n')
console.log('wrote lessons 9-16')
