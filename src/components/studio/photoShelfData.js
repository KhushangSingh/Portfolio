const bleach = { title: 'Bleach, Vol. 1', author: 'Tite Kubo', cover: '/images/studio/books/bleach.webp' };
const chainsaw = { title: 'Chainsaw Man, Vol. 1', author: 'Tatsuki Fujimoto', cover: '/images/studio/books/chainsaw-man.webp' };
const blueLock = { title: 'Blue Lock, Vol. 1', author: 'Muneyuki Kaneshiro and Yusuke Nomura', cover: '/images/studio/books/blue-lock.webp' };

const volumes = [
  { id: 'illustrated', title: 'Illustrated manga volume', day: [344, 398, 70, 192], night: [344, 402, 67, 187], color: '#852c1d' },
  { id: 'bleach', title: 'Bleach', day: [415, 384, 36, 206], night: [412, 379, 40, 211], book: bleach },
  { id: 'brown-binding', title: 'Brown manga volume', day: [451, 363, 34, 227], night: [452, 377, 31, 213], color: '#48271a' },
  { id: 'dark-binding', title: 'Charcoal manga volume', day: [486, 365, 33, 225], night: [484, 375, 33, 215], color: '#292329' },
  { id: 'orange-binding', title: 'Illustrated orange spine', day: [520, 369, 32, 221], night: [518, 373, 34, 217], color: '#b65631' },
  { id: 'chainsaw', title: 'Chainsaw Man', day: [553, 370, 34, 220], night: [553, 375, 32, 215], book: chainsaw },
  { id: 'cream-binding', title: 'Cream manga volume', day: [588, 370, 25, 220], night: [586, 374, 24, 216], color: '#ae815c' },
  { id: 'ivory-binding', title: 'Ivory manga volume', day: [614, 370, 24, 220], night: [610, 374, 27, 216], color: '#ba8866' },
  { id: 'gold-binding', title: 'Gold-lettered manga volume', day: [639, 370, 32, 220], night: [638, 375, 30, 215], color: '#4d3b27' },
  { id: 'red-binding', title: 'Red manga volume', day: [672, 370, 32, 220], night: [670, 377, 32, 213], color: '#912c23' },
  { id: 'green-binding', title: 'Dark illustrated spine', day: [705, 370, 38, 220], night: [703, 377, 40, 213], color: '#504434' },
  { id: 'blue-lock', title: 'Blue Lock', day: [744, 371, 35, 219], night: [744, 375, 36, 215], book: blueLock },
  { id: 'teal-binding', title: 'Teal manga volume', day: [780, 371, 23, 219], night: [781, 375, 27, 215], color: '#253e37' },
];

function shelfScene(photo, height, light) {
  const books = volumes.map(({ id, title, color, book, [light]: bounds }) => ({ id, title, bounds, color, book }));
  return { photo, width: 1672, height, books, initialPan: .28 };
}

export const photoShelfScenes = {
  day: shelfScene('/images/studio/collector-shelf-day.webp', 940, 'day'),
  night: shelfScene('/images/studio/collector-shelf-night.webp', 941, 'night'),
};
