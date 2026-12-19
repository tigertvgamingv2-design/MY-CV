// A made-up menu for the live demo. Photos are stock photos from Pexels; `photo` is the file name
// in kitchen-display/public/images, and scripts/build-demo.mjs copies each one under the item's name.
const item = (name, station, price, desc, photo, extra = {}) => ({
  name, station, price, desc, photo, choices: [], lists: [], diet: '', on: true, kidsMeal: false, ...extra,
});
const drink = (name, price, photo, lists = ['milk']) => item(name, 'foh', price, '', photo, { lists });

export const MENU = {
  version: 1,
  items: [
    item('Fried Egg on Toast', 'boh', 4.5, 'Two fried eggs on thick white toast', 'eggs-on-toast', { diet: 'v' }),
    item('Egg and Bacon Bun', 'boh', 5.25, 'Fried egg and bacon in a soft bun', 'breakfast-bap', { choices: ['Red sauce|Brown sauce|No sauce'] }),
    item('Pancake Stack', 'boh', 6, 'Fluffy pancakes with berries', 'kids-pancakes', { diet: 'v', choices: ['Maple syrup|Honey'] }),
    item('Granola and Berries', 'boh', 4.75, 'Crunchy granola, yogurt and fruit', 'berry-and-granola-bowl', { diet: 'v' }),
    item('Toasted Ham Sandwich', 'boh', 5.5, 'Ham and melted cheese', 'honey-roast-ham-and-cheddar-toastie'),
    item('Tomato and Basil Soup', 'boh', 4.95, 'Served with crusty bread', 'cream-of-tomato-soup', { diet: 'v' }),
    item('Crispy Chicken Burger', 'boh', 8.5, 'With cheese and slaw', 'korean-crispy-chicken-burger', { choices: ['Fries|Side salad'] }),
    item('Macaroni Cheese', 'boh', 7.25, 'Baked until golden', 'signature-mac-and-cheese', { diet: 'v' }),
    item('Halloumi Salad', 'boh', 7.5, 'Grilled halloumi, leaves and olives', 'halloumi-and-grain-bowl', { diet: 'v' }),
    item('Club Sandwich', 'boh', 7.95, 'Chicken, bacon and salad with fries', 'chicken-and-bacon-club'),
    drink('Latte', 3.2, 'latte'),
    drink('Cappuccino', 3.2, 'cappuccino'),
    drink('Flat White', 3.1, 'flat-white'),
    drink('Hot Chocolate', 3.5, 'hot-chocolate'),
    drink('Pot of Tea', 2.4, 'pot-of-tea', []),
  ],
  optionLists: [{
    id: 'milk', name: 'Milk', question: 'Which milk would you like?',
    options: ['Standard milk', 'Oat', 'Soya'], prices: { Oat: 0.4 }, defaultFirst: true,
  }],
  sections: [
    { group: 'Food', name: 'Breakfast', colour: '#e0892a', icon: 'sun', sub: 'Served all day', items: ['Pancake Stack', 'Egg and Bacon Bun', 'Fried Egg on Toast', 'Granola and Berries'] },
    { group: 'Food', name: 'Lunch', colour: '#b4442e', icon: 'burger', sub: 'Made to order', items: ['Crispy Chicken Burger', 'Macaroni Cheese', 'Club Sandwich', 'Halloumi Salad', 'Toasted Ham Sandwich', 'Tomato and Basil Soup'] },
    { group: 'Drinks', name: 'Hot drinks', colour: '#7a5236', icon: 'cup', sub: 'Freshly made', items: ['Latte', 'Cappuccino', 'Flat White', 'Hot Chocolate', 'Pot of Tea'] },
  ],
  kidsDeal: { sides: [], veg: [], drinks: [] },
  upsell: { on: true, title: 'Would you like a drink with that?' },
};

/** Orders already on the kitchen screen when the demo opens. */
export function startingOrders(now = Date.now()) {
  const order = (id, num, tracker, minutes, allergies, lines) => {
    const items = Object.fromEntries(lines.map(([n, s, q, m = []], i) => [`i${i}`, { n, s, q, m, done: false, ran: false, x: false }]));
    return {
      id, num: `#${num}`, tt: `TT#${tracker}`, dest: tracker ? 'Eat in' : 'Takeaway', srv: 'Kiosk', at: now - minutes * 60000,
      prio: false, note: '', allergies, hold: false, holdAt: null, heldMs: 0,
      ts: { boh: null, foh: null, fx: null, dx: null }, complete: false, doneAt: null, ord: Object.keys(items), items,
    };
  };
  return [
    order('demo1', 1001, 14, 3.4, ['Nuts'], [['Pancake Stack', 'boh', 2, ['Maple syrup']], ['Granola and Berries', 'boh', 1], ['Flat White', 'foh', 2]]),
    order('demo2', 1002, 7, 1.2, [], [['Crispy Chicken Burger', 'boh', 1, ['Fries']], ['Macaroni Cheese', 'boh', 1], ['Pot of Tea', 'foh', 1]]),
  ];
}
