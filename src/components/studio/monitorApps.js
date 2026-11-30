export const workshopApps = [
  { id: 'finder', name: 'Finder' },
  { id: 'figma', name: 'Figma' },
  { id: 'antigravity', name: 'Antigravity' },
  { id: 'spotify', name: 'Spotify' },
  { id: 'terminal', name: 'Terminal' },
  { id: 'notes', name: 'Notes' },
  { id: 'trash', name: 'Trash' },
];

export const studioPlaylists = [
  {
    name: 'Window Seat Anthems', genre: 'English pop', color: '#9671dd',
    tracks: [
      ['Style', 'Taylor Swift'], ['Blinding Lights', 'The Weeknd'], ['Levitating', 'Dua Lipa'],
      ['good 4 u', 'Olivia Rodrigo'], ['Watermelon Sugar', 'Harry Styles'],
    ],
  },
  {
    name: 'Cassette Rewind', genre: '90s Bollywood', color: '#ee9d5e',
    tracks: [
      ['Pehla Nasha', 'Udit Narayan and Sadhana Sargam'], ['Tujhe Dekha To', 'Kumar Sanu and Lata Mangeshkar'],
      ['Chaiyya Chaiyya', 'Sukhwinder Singh and Sapna Awasthi'], ['Ek Ladki Ko Dekha', 'Kumar Sanu'],
      ['Kuch Kuch Hota Hai', 'Udit Narayan and Alka Yagnik'],
    ],
  },
  {
    name: 'Last One Off the Floor', genre: 'Party', color: '#ec7291',
    tracks: [
      ['One More Time', 'Daft Punk'], ['Uptown Funk', 'Mark Ronson feat. Bruno Mars'],
      ['Don’t Start Now', 'Dua Lipa'], ['Titanium', 'David Guetta feat. Sia'], ['Wake Me Up', 'Avicii'],
    ],
  },
  {
    name: 'After the Credits', genre: 'Sad songs', color: '#82b0de',
    tracks: [
      ['The Night We Met', 'Lord Huron'], ['Someone Like You', 'Adele'], ['Skinny Love', 'Bon Iver'],
      ['drivers license', 'Olivia Rodrigo'], ['Let Her Go', 'Passenger'],
    ],
  },
  {
    name: 'Soft Focus', genre: 'Calm', color: '#87bd9a',
    tracks: [
      ['A Walk', 'Tycho'], ['Nuvole Bianche', 'Ludovico Einaudi'], ['River Flows in You', 'Yiruma'],
      ['Weightless', 'Marconi Union'], ['Bloom', 'The Paper Kites'],
    ],
  },
];

export const designBoards = [
  {
    name: 'OtakuCircle', kind: 'Anime discovery and community',
    frames: [
      ['Landing page', '/images/otakucircle/landing.webp'],
      ['Smart Search', '/images/otakucircle/smart-search.webp'],
      ['Watch tracker', '/images/otakucircle/deep-dive-tracker.webp'],
    ],
  },
  {
    name: 'ClanForge', kind: 'Team discovery',
    frames: [
      ['Live product', '/images/clanforge-live.webp'],
      ['Project overview', '/images/clanforge_cover.jpg'],
    ],
  },
  {
    name: 'Ledgerly', kind: 'Personal resource library',
    frames: [['Project overview', '/images/ledgerly_cover.jpg']],
  },
];

export const workspaceFiles = [
  {
    name: 'src/components/studio/StudioCameraEngine.jsx', project: 'Portfolio', language: 'JSX',
    content: `const ZONES = [
  { id: 'bookshelf', x: '81%', y: '27%', scale: 4.6 },
  { id: 'artwall', x: '17%', y: '37%', scale: 4.5 },
  { id: 'window', x: '51%', y: '34%', scale: 4.2 },
];

function cameraTarget(zone, scene) {
  return {
    x: -(parseFloat(zone.x) / 100 - 0.5) * scene.width * zone.scale,
    y: -(parseFloat(zone.y) / 100 - 0.5) * scene.height * zone.scale,
    scale: zone.scale,
  };
}`,
  },
  {
    name: 'src/components/portfolio-guide/guideContent.js', project: 'Portfolio', language: 'JavaScript',
    content: `const tour = [
  { section: '#hero-page', title: 'Meet Khushang' },
  { section: '#process', title: 'Design process' },
  { section: '#project-showcase', title: 'Selected work' },
  { section: '#studio', title: 'The studio' },
];`,
  },
  {
    name: 'design/recommendation-flow.md', project: 'OtakuCircle', language: 'Markdown',
    content: '# Recommendation flow\n\n1. A friend shares a recommendation.\n2. The recipient saves it for later.\n3. Smart Search helps them find it again.\n4. They open the title in their watch tracker.',
  },
  {
    name: 'design/join-request.md', project: 'ClanForge', language: 'Markdown',
    content: '# Join request\n\n1. Filter clans by activity.\n2. Check the event details and roster.\n3. Send a join request.\n4. The host reviews the request.',
  },
  {
    name: 'design/resource-vault.md', project: 'Ledgerly', language: 'Markdown',
    content: '# Resource vault\n\n1. Save a URL with a descriptive title.\n2. Choose a category.\n3. Find the resource in My Vault.',
  },
];

export const sampleDrafts = [
  { name: 'Hero layout v03.fig', type: 'Layout draft', detail: 'An early hero with a smaller title, a centered call to action and room for the studio illustration.' },
  { name: 'Onboarding notes.md', type: 'Research notes', detail: 'Sketch a shorter path from landing on the site to completing the first useful action.' },
  { name: 'Token experiments.css', type: 'Stylesheet draft', detail: 'A few trial values for spacing, border radius and the portfolio orange.' },
  { name: 'Shelf thumbnails.sketch', type: 'Illustration draft', detail: 'Early ideas for the tilted book cover and the arrangement of the spines.' },
];

export const workspaceNotes = [
  { title: 'Studio handoff', text: 'Check the room markers on dark and light backgrounds. Verify the close-up transitions on phone screens.' },
  { title: 'OtakuCircle', text: 'Show the recommendation arriving, the saved state and the moment someone finds it again with Smart Search.' },
  { title: 'Portfolio preview', text: 'Check that cover artwork loads before the shelf turns. Review links and captions before sharing the portfolio.' },
];
