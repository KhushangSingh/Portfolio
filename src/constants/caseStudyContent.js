const capture = (file, alt, caption) => ({ src: `/images/case-studies/${file}.webp`, alt, caption });
const existingCapture = (src, alt, caption) => ({ src, alt, caption });

const deliveryMenu = capture('mcdelivery/menu-redesign', 'Proposed McDelivery menu with a category rail on the left and an expanded cart on the right', 'Proposed menu and populated cart');
const deliveryReport = { href: '/images/McDelivery UI UX Analysis - Khushang Singh.pdf', label: 'Read the McDelivery audit (PDF)' };
const hitwicketOverview = capture('hitwicket/overview', 'Redesigned Hitwicket player overview showing a cricketer, player power, traits and performance summary', 'Proposed Overview tab');
const ledgerlyLinkHub = capture('ledgerly/link-hub', 'Ledgerly link library with a grid of resource cards', 'LinkHub grid');
const ledgerlyVault = capture('ledgerly/vault', 'Ledgerly My Vault with personal resource cards', 'My Vault');
const ledgerlyCategories = capture('ledgerly/categories', 'Ledgerly category grid', 'Category view');

export const caseStudyContent = {
  '/work/clanforge': {
    lead: 'Finding a team should start with what you can contribute.',
    intro: 'I designed ClanForge around a common campus problem. Students who lack an established network can miss team opportunities, while hosts struggle to see who might fit an open role.',
    cover: existingCapture('/images/clanforge-live.webp', 'ClanForge Find your Clan page with activity filters and cards for groups accepting applications', 'Clan discovery in the live prototype'),
    chapters: [
      {
        id: 'problem', label: 'Problem', title: 'The team is often formed before the work begins',
        paragraphs: [
          'The brief started with students who build skills independently and need teammates for hackathons, coursework or clubs. Informal introductions and last-minute assignments make it hard to find people with the right interests, skills and availability.',
          'Team leaders face the other side of the problem. They need to describe what help they want and decide who to bring in with enough context to make that decision.',
        ],
      },
      {
        id: 'walkthrough', label: 'Walkthrough', title: 'Find an opening and send an introduction',
        intro: 'The prototype gives applicants a way to discover teams and gives hosts a way to review requests.',
        flow: true,
        preview: true,
      },
      {
        id: 'design', label: 'Design', title: 'Give applicants context and hosts control',
        cards: [
          ['Browse by activity', 'Use categories to narrow the list to hackathons, sports or other activities. If a category has no openings, All Clans returns to the full list.'],
          ['Review an introduction', 'The request form gives applicants a place to explain their interest. Hosts can review incoming requests and manage the roster.'],
          ['Show evidence of skills', 'The broader proposal calls for campus profiles with links to work, repositories or portfolios. Verified skills, matching recommendations and a national hackathon toggle are proposed extensions.'],
        ],
      },
      {
        id: 'validation', label: 'Validation', title: 'Test both sides of the request',
        paragraphs: [
          'I would pilot the flow with a campus club. Ask a participant to find a suitable team and apply, then ask a host to locate and respond to the request. Record where they need help and what information they wish they had.',
          'A later pilot could check whether work samples improve a host’s confidence. Measure that before extending matching across campuses.',
        ],
      },
    ],
  },
  '/work/mcdelivery': {
    lead: 'Make it easier to browse the menu and keep track of an order.',
    intro: 'I audited the McDelivery India desktop ordering experience and explored seven changes in Figma, from keeping the menu categories within reach to making nutrition and cart quantities easier to review.',
    cover: deliveryMenu,
    links: [deliveryReport],
    chapters: [
      {
        id: 'evaluation', label: 'Audit', title: 'Where the order journey slowed down',
        narration: 'deliveryAudit',
        paragraphs: [
          'I walked through four common tasks on the desktop site. I switched categories after scrolling, searched for a menu item, checked its ingredients and nutrition and reviewed a basket with multiple items.',
          'I annotated where controls disappeared or competed for attention. The redesign focuses on the menu and cart preview through the handoff to checkout. The audit records interface observations from an independent walkthrough.',
        ],
        screens: [
          capture('mcdelivery/menu-audit', 'Original McDelivery menu showing audit annotations 1, 2 and 3 for the menu header, search placement and the spacing beside the cart', 'Original menu with audit annotations 1–3'),
          capture('mcdelivery/cart-audit', 'Original McDelivery cart showing audit annotations 4, 5 and 6 for the category list and the cart layout', 'Original menu and cart with audit annotations 4–6'),
        ],
      },
      {
        id: 'findings', label: 'Audit', title: 'Seven observations shaped the redesign',
        narration: 'deliveryFindings',
        cards: [
          ['Category navigation', 'The category list scrolls away with the menu. Changing categories can mean returning to the top before browsing again.'],
          ['Search placement', 'The short, left-aligned field leaves the centre of the menu header underused. I proposed a wider search field placed closer to the centre.'],
          ['Space between the menu and cart', 'A wide gap separates the menu grid from the cart preview. Reducing it makes the two parts of the same task easier to scan together.'],
          ['Cart margins', 'Uneven spacing makes the cart look disconnected from the menu. Matching side padding gives the cart a consistent boundary.'],
          ['Cart heading', 'The global header presses against Your Cart and Clear All. More space above the row gives the title and its action a clear place.'],
          ['Cart height', 'The short cart forces a second scroll even with space available underneath. A taller panel shows more of the order at once.'],
          ['Item details', 'The original square dialog stacks the contents vertically. Ingredients, calories and weight can fall out of view until the visitor scrolls.'],
        ],
      },
      {
        id: 'redesign', label: 'Redesign', title: 'Keep categories and the cart in view',
        narration: 'deliveryMenu',
        intro: 'The category rail stays available while visitors browse a long menu and releases when the menu ends. The cart retains the same position as it changes from empty to filled.',
        screens: [
          capture('mcdelivery/menu-original', 'Original McDelivery desktop ordering screen with the menu between category links and cart', 'Original ordering interface'),
          deliveryMenu,
        ],
        compare: true,
      },
      {
        id: 'item-details', label: 'Redesign', title: 'Make the details visible before adding an item',
        narration: 'deliveryItem',
        intro: 'I used the wider dialog to group the photo, name, price and description together. Nutrition and the Add action occupy their own column so visitors can check details and decide from the same view.',
        screens: [
          capture('mcdelivery/item-original', 'Original compact McDelivery item details dialog', 'Original item details'),
          capture('mcdelivery/item-redesign', 'Proposed McDelivery item details dialog with a wider layout and visible order action', 'Proposed item details'),
        ],
        compare: true,
      },
      {
        id: 'validation', label: 'Validation', title: 'Check whether ordering takes fewer detours',
        narration: 'deliveryValidation',
        cards: [
          ['Find something specific', 'Ask participants to switch categories after scrolling and locate a named product. Record time and how often they return to the top.'],
          ['Review an item and the basket', 'Ask participants to find a nutrition detail, add products and confirm a quantity. Record missed information and cart-check errors.'],
        ],
        paragraphs: ['I would run the same tasks on the original and proposed layouts. The audit identifies the friction points and the prototype proposes fixes. The comparison is still to be run.'],
      },
    ],
  },
  '/work/hitwicket': {
    lead: 'Help players understand a cricketer’s strengths and choose the next upgrade.',
    intro: 'For a Hitwicket design challenge, I walked through the game as a first-time player and redesigned Player Details and Training around three decisions. Understand the cricketer, evaluate performance and choose how to develop the player.',
    cover: hitwicketOverview,
    chapters: [
      {
        id: 'evaluation', label: 'Walkthrough', title: 'What can this player do and what should I upgrade?',
        paragraphs: [
          'I followed the player screen through traits, equipment, shot attributes, Training and Star Up. The 3D player and existing cricket terminology gave the experience a strong identity. The challenge was to make the relationships between those systems visible.',
          'The original screen shows the cost of training, but the benefit and the next milestone are harder to connect. Performance also competes for space with progression controls, so I had to open several views before I could explain the player’s strengths.',
        ],
        screens: [capture('hitwicket/original', 'Original Hitwicket player details with a cricketer, player information and upgrade controls on one screen', 'Player details during the walkthrough')],
      },
      {
        id: 'overview-design', label: 'Redesign', title: 'Show what makes this cricketer worth developing',
        intro: 'The Overview tab connects player class, special ability, traits and visible performance. The 3D player stays central while the panels answer what the player does well and why those strengths matter.',
        cards: [
          ['Identity and playing style', 'Keep the cricketer’s name, class and role together. A short description explains the character’s playing style in cricket terms.'],
          ['Strengths at a glance', 'Give the special ability and traits a clear place near the player. Keep career highlights and player power visible without crowding the training actions.'],
        ],
        screens: [hitwicketOverview],
      },
      {
        id: 'redesign', label: 'Redesign', title: 'Make each training choice easier to predict',
        cards: [
          ['Training preview', 'Put the current and projected level and Power next to the Train action so the player can judge the cost and benefit together.'],
          ['Star Up as a milestone', 'Show where the next level cap sits and how Star Up extends progression. Traits and equipment remain visible as separate ways to improve the player.'],
          ['Career and shot data', 'Give career statistics a full tab and group batting attributes into four-shot and six-shot charts. The display shows a batting profile the player can compare with the career totals.'],
        ],
        screens: [
          capture('hitwicket/training', 'Proposed Training tab showing upgrade modules and projected player progression', 'Proposed Training tab'),
          capture('hitwicket/statistics', 'Proposed Statistics tab with career data and a shot attribute chart', 'Proposed Statistics tab'),
        ],
        compare: true,
      },
      {
        id: 'supporting-decisions', label: 'Redesign', title: 'Make permanent choices visible and cosmetics easy to find',
        intro: 'The equipment dialog surfaces the warning about removing fitted items. Skins move into their own overlay so players can change the player’s appearance without navigating through training.',
        screens: [
          capture('hitwicket/equipment-warning', 'Equipment dialog with an explicit warning below the item controls', 'Equipment warning in the proposed dialog'),
          capture('hitwicket/skins', 'Hitwicket player next to an overlay of available skins', 'Dedicated skins overlay'),
        ],
        compare: true,
      },
      {
        id: 'validation', label: 'Next steps', title: 'Check whether players can predict an upgrade',
        cards: [
          ['Player comprehension', 'Ask a new player to describe a cricketer’s role and strongest attributes. Record how long it takes to explain the player and identify a career highlight.'],
          ['Upgrade prediction', 'Before a player presses Train, ask them to state the cost and expected Power gain. Then ask them to find the next Star Up milestone.'],
          ['Decision confidence', 'Ask the player to choose an upgrade or fit a piece of equipment. Check whether they can explain the consequence and find the next action without help.'],
        ],
        paragraphs: ['These are planned usability tasks. The design proposal comes from a first-play audit and still needs to be evaluated with other players.'],
      },
    ],
  },
  '/work/ledgerly': {
    lead: 'Save a useful link today and find it again when you need it.',
    intro: 'I built Ledgerly to give developers and designers one place to organize reference links scattered across bookmarks, messages and other tools.',
    cover: capture('ledgerly/landing', 'Ledgerly landing screen introducing its link management tools', 'Ledgerly landing page'),
    chapters: [
      { id: 'walkthrough', label: 'Walkthrough', title: 'From a new link to a saved resource', flow: true, screens: [ledgerlyLinkHub] },
      {
        id: 'design', label: 'Design', title: 'Make personal organization easy to scan',
        cards: [
          ['Separate saving from sharing', 'My Vault gives users a place to organize personal resources. Each link can be shared separately.'],
          ['Make duplicate saves recoverable', 'If a URL is already saved, identify the existing entry so the user can find it again.'],
        ],
        screens: [ledgerlyVault, ledgerlyCategories],
        compare: true,
      },
      {
        id: 'build', label: 'Build', title: 'Connect the library to quick save and search',
        paragraphs: ['The React interface connects to an Express API and MongoDB. A quick-save route gives the browser extension and bookmarklet a direct entry point, while the main library supports searching and organizing saved links.'],
      },
      {
        id: 'validation', label: 'Validation', title: 'Check retrieval after a delay',
        paragraphs: ['Ask someone to save a link, then find it later without help. Look for where they search first and whether category names help them narrow the list.'],
      },
    ],
  },
  '/work/glasio-ui': {
    lead: 'Turn a glass UI visual language into reusable components.',
    intro: 'Glasio UI explores a dark React component system with shared Figma tokens, spatial rules and interaction states.',
    cover: capture('glasio-ui/landing', 'Glasio UI homepage with translucent React components over a teal marbled background', 'Glasio UI homepage'),
    chapters: [
      {
        id: 'design', label: 'Design', title: 'Keep hierarchy clear across translucent surfaces',
        cards: [
          ['Canvas and surfaces', 'Define backgrounds, surfaces and emphasis as tokens so the same hierarchy can carry across layouts.'],
          ['Spacing', 'Use an eight-point grid to make related components line up across screens.'],
        ],
        screens: [
          capture('glasio-ui/signup-form', 'GlassSignupForm preview with translucent fields over a teal marbled background', 'Glass signup form preview'),
          capture('glasio-ui/footer', 'Glasio UI footer with a call to action and grouped resources and support links', 'Homepage footer'),
        ],
      },
      {
        id: 'build', label: 'Build', title: 'Document states alongside the components',
        paragraphs: ['The component approach pairs React with Tailwind. Controls need states for focus, hover, input and disabled use across each supported surface.'],
        screens: [
          capture('glasio-ui/documentation', 'Glasio UI introduction with the installation guide and grouped documentation navigation', 'Documentation and installation guide'),
          capture('glasio-ui/signup-form-code', 'GlassSignupForm usage example in the component documentation', 'Signup form code and usage'),
        ],
      },
      {
        id: 'validation', label: 'Next steps', title: 'Check readability where surfaces overlap',
        paragraphs: ['Review keyboard focus and contrast over the darkest and lightest glass surfaces. Check that controls still read clearly with reduced motion enabled.'],
      },
    ],
  },
  '/work/otakucircle-design-system': {
    lead: 'Give catalog, status and notification interactions a shared language.',
    intro: 'This project shows the design-engineering side of OtakuCircle, from reusable surface and color decisions to components for the library and discovery flows.',
    links: [{ href: '/work/otakucircle', label: 'Read the OtakuCircle product case study' }],
    chapters: [
      {
        id: 'design', label: 'Components', title: 'Reuse the same patterns where users make similar decisions',
        cards: [
          ['Watch status', 'Reuse the same menu and feedback patterns when a title changes status.'],
          ['Catalogue rows', 'Use a shared poster and row pattern across discovery surfaces.'],
          ['Notifications', 'Route action feedback through the shared notification provider.'],
        ],
      },
      {
        id: 'build', label: 'Build', title: 'Apply shared tokens across product screens',
        paragraphs: ['The React components use Tailwind styling so surfaces, focus states and spacing can be maintained consistently. The Friends screen and Deep-Dive Tracker show how the same language supports discovery and denser library work.'],
        screens: [existingCapture('/images/otakucircle/deep-dive-tracker.webp', 'OtakuCircle Deep-Dive Tracker with a searchable library table', 'Deep-Dive Tracker')],
      },
    ],
  },
  '/work/ledgerly-ui-architecture': {
    lead: 'Keep a large link library usable across screens.',
    intro: 'This case study looks at the frontend patterns behind Ledgerly’s resource grid, category views and quick-save entry point.',
    cover: ledgerlyLinkHub,
    links: [{ href: '/work/ledgerly', label: 'Read the Ledgerly product case study' }],
    chapters: [
      {
        id: 'design', label: 'Design', title: 'Keep the library familiar across categories',
        paragraphs: ['The same resource cards carry titles, categories and actions across the library and filtered views. A responsive grid and drawer give narrower screens access to the same controls.'],
        screens: [ledgerlyCategories],
      },
      {
        id: 'build', label: 'Build', title: 'Connect quick save to the main library',
        paragraphs: ['React handles the grid, search and navigation. Express supports saving and retrieving link records. Keeping quick save separate gives the browser extension and bookmarklet a smaller surface to open.'],
      },
      {
        id: 'validation', label: 'Next steps', title: 'Check recovery when the library changes',
        paragraphs: ['Test slow saves, duplicate URLs and switching filters during an update. Confirm that the interface keeps enough context to recover after an error.'],
      },
    ],
  },
  '/work/ev-club': {
    lead: 'Give the Electric Vehicle Club a recognizable visual identity.',
    intro: 'I developed a visual direction for the club website and promotional material around its engineering and sustainability work.',
    chapters: [
      {
        id: 'design', label: 'Design', title: 'Carry the club identity across formats',
        paragraphs: ['The project uses a shared color palette and vector assets so the club can maintain a recognizable identity across the website and campaign materials.'],
      },
      {
        id: 'delivery', label: 'Delivery', title: 'Make the visual assets reusable',
        paragraphs: ['The work included brand guidelines and promotional artwork. A useful follow-up would be to give a new club member the guidelines and see whether they can produce a consistent event graphic.'],
      },
    ],
  },
  '/work/anime-key-visuals': {
    lead: 'Explore how lighting and composition set the tone for an anime key visual.',
    intro: 'An ongoing set of concept studies using poster framing, color and texture to explore a cinematic visual direction.',
    chapters: [
      {
        id: 'approach', label: 'Approach', title: 'Build a clear focal point',
        paragraphs: ['I use contrast and alignment to establish the focal point first. Lighting and texture then help define the atmosphere without competing with the subject.'],
      },
      {
        id: 'iteration', label: 'Iteration', title: 'Check the composition at thumbnail size',
        paragraphs: ['A smaller view exposes hierarchy problems quickly. I use it to check which shapes and type stay recognizable before returning to full-size details.'],
      },
    ],
  },
};
