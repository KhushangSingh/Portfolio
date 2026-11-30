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

const objects = [
  {
    id: 'plant', title: 'Potted shelf plant', day: [1228, 302, 290, 284], night: [1225, 292, 325, 296],
    mask: '1% 33%, 7% 25%, 18% 23%, 13% 12%, 24% 18%, 36% 14%, 40% 1%, 50% 9%, 57% 0, 64% 13%, 73% 6%, 73% 19%, 91% 17%, 99% 23%, 91% 35%, 100% 40%, 86% 47%, 93% 56%, 77% 60%, 74% 91%, 68% 100%, 40% 100%, 34% 91%, 29% 63%, 14% 66%, 16% 56%, 2% 53%, 11% 44%, 0 43%',
  },
  {
    id: 'clock', title: 'Seiko wall clock', day: [740, 0, 318, 298], night: [737, 0, 326, 303],
    mask: '21% 0, 81% 0, 92% 13%, 98% 29%, 100% 49%, 97% 68%, 87% 81%, 71% 94%, 52% 100%, 34% 97%, 18% 88%, 7% 75%, 1% 56%, 0 41%, 4% 25%, 12% 10%',
  },
  {
    id: 'black-cat', title: 'Black cat figure', day: [558, 61, 86, 89], night: [556, 45, 87, 108],
    mask: '8% 30%, 15% 1%, 34% 20%, 67% 18%, 89% 0, 98% 33%, 97% 69%, 85% 82%, 96% 96%, 62% 100%, 31% 99%, 2% 94%, 17% 76%, 3% 63%',
  },
  {
    id: 'miku', title: 'Hatsune Miku figure', day: [638, 54, 90, 101], night: [638, 57, 88, 98],
    mask: '7% 31%, 21% 14%, 35% 4%, 58% 0, 75% 7%, 91% 15%, 98% 40%, 100% 82%, 91% 96%, 73% 100%, 31% 100%, 8% 91%, 0 76%',
  },
  {
    id: 'small-upper', title: 'Upper shelf figure', day: [488, 59, 49, 91], night: [488, 57, 46, 97],
    mask: '23% 7%, 44% 0, 65% 3%, 79% 12%, 89% 34%, 76% 57%, 69% 62%, 76% 77%, 89% 97%, 7% 100%, 13% 84%, 29% 65%, 11% 58%, 9% 26%',
  },
  {
    id: 'bottle', title: 'Brass shelf bottle', day: [423, 283, 42, 38], night: [420, 266, 46, 56],
    mask: '27% 0, 73% 0, 79% 31%, 91% 51%, 94% 95%, 10% 98%, 4% 60%, 21% 36%',
  },
  {
    id: 'camera', title: 'Miniature camera', day: [541, 283, 48, 39], night: [594, 278, 37, 48],
    mask: '8% 20%, 28% 17%, 34% 0, 66% 0, 73% 18%, 92% 19%, 96% 46%, 100% 97%, 1% 100%, 0 40%',
  },
  {
    id: 'green-figure', title: 'Green-haired figure', day: [272, 508, 67, 82], night: [216, 514, 58, 78],
    mask: '7% 26%, 17% 11%, 39% 0, 65% 4%, 88% 13%, 97% 31%, 94% 51%, 76% 64%, 76% 77%, 87% 96%, 16% 100%, 13% 91%, 23% 72%, 20% 64%, 5% 51%',
  },
  {
    id: 'extra-figure', title: 'Purple-haired figure', night: [272, 511, 61, 78],
    mask: '5% 27%, 17% 12%, 38% 1%, 65% 2%, 86% 13%, 98% 32%, 92% 55%, 77% 66%, 80% 79%, 90% 98%, 12% 100%, 14% 84%, 26% 67%, 8% 53%',
  },
  {
    id: 'orange-figure', title: 'Orange figure', day: [343, 508, 69, 80], night: [348, 510, 64, 79],
    mask: '8% 21%, 29% 4%, 50% 0, 79% 7%, 93% 22%, 100% 42%, 90% 56%, 79% 59%, 84% 77%, 92% 98%, 7% 100%, 7% 87%, 18% 61%, 4% 53%',
  },
  {
    id: 'soot', title: 'Soot sprite', day: [804, 487, 90, 103], night: [802, 478, 92, 112],
    mask: '7% 29%, 17% 16%, 33% 7%, 48% 0, 66% 4%, 83% 13%, 91% 31%, 98% 54%, 93% 76%, 82% 90%, 83% 100%, 59% 99%, 47% 93%, 35% 100%, 16% 99%, 14% 85%, 3% 68%, 0 47%',
  },
  {
    id: 'jar', title: 'Glass display jar', day: [883, 469, 79, 118], night: [886, 465, 83, 123],
    mask: '20% 0, 79% 0, 85% 15%, 85% 25%, 100% 38%, 98% 88%, 90% 100%, 11% 100%, 3% 92%, 0 40%, 14% 25%, 14% 10%',
  },
  {
    id: 'pirate', title: 'Straw hat figure', day: [963, 410, 103, 174], night: [964, 425, 109, 159],
    mask: '1% 9%, 16% 5%, 31% 22%, 30% 9%, 40% 1%, 63% 1%, 71% 11%, 72% 20%, 86% 7%, 98% 9%, 94% 23%, 78% 40%, 74% 52%, 86% 59%, 89% 69%, 75% 88%, 86% 100%, 13% 100%, 21% 87%, 10% 69%, 18% 55%, 26% 48%, 20% 36%, 5% 20%',
  },
  {
    id: 'camper', title: 'Red camper van', day: [1062, 493, 179, 94], night: [1066, 506, 174, 83],
    mask: '5% 36%, 13% 23%, 14% 9%, 27% 5%, 38% 4%, 43% 0, 73% 4%, 83% 5%, 89% 13%, 89% 24%, 98% 43%, 100% 86%, 86% 93%, 78% 100%, 68% 94%, 29% 94%, 24% 100%, 16% 99%, 11% 92%, 1% 89%, 0 60%',
  },
  {
    id: 'blue-figure', title: 'Blue-haired figure', day: [1247, 500, 63, 87], night: [1251, 501, 68, 87],
    mask: '6% 20%, 22% 6%, 49% 0, 73% 6%, 90% 20%, 100% 43%, 86% 64%, 72% 70%, 84% 91%, 97% 100%, 9% 100%, 10% 93%, 24% 70%, 11% 62%, 2% 47%',
  },
  {
    id: 'lucky-cat', title: 'Lucky cat', day: [1489, 475, 84, 114], night: [1480, 464, 91, 126],
    mask: '9% 34%, 13% 13%, 25% 0, 35% 13%, 65% 13%, 81% 0, 91% 12%, 91% 35%, 98% 53%, 100% 74%, 90% 94%, 64% 100%, 30% 100%, 14% 94%, 2% 76%, 3% 55%',
  },
];

function shelfScene(photo, height, light) {
  const items = [
    ...volumes.map(({ id, title, color, book, [light]: bounds }) => ({ id, title, bounds, color, book, type: 'book' })),
    ...objects.flatMap(({ id, title, mask, [light]: bounds }) => bounds ? [{ id, title, bounds, mask, type: 'object' }] : []),
  ];
  return { photo, width: 1672, height, items, initialPan: .28 };
}

export const photoShelfScenes = {
  day: shelfScene('/images/studio/collector-shelf-day.webp', 940, 'day'),
  night: shelfScene('/images/studio/collector-shelf-night.webp', 941, 'night'),
};
