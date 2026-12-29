const store = (slug, id) => `https://apps.apple.com/app/${slug}/id${id}`
const policy = (p) => `https://sopaneelmaskar.github.io/privacy-policy/${p}/`

// Everything here comes from the apps' own App Store listings.
export const apps = [
  {
    slug: 'ai-portrait', name: 'AI Portrait', full: 'AI Portrait: Studio Photo', category: 'PhotographyApplication', os: 'iOS',
    bg: '#0e0d10', ink: '#f6efe8', accent: '#f0a35a', onAccent: '#1b1008',
    store: store('ai-portrait-studio-photo', '6851019374'), privacy: policy('ai-portrait'), shots: 5, wide: false,
    line: 'Turn an everyday photo into a studio portrait.',
    intro: 'Start with a photo you already have. Pick a frame, tap a look, then move the light until it feels right. Your photos are edited on your device, and there is no account.',
    features: [
      ['Looks and light', ['One-tap looks, from Corporate and Actor Headshot to Old Master and Fine Art B&W', 'Classic setups such as Rembrandt, butterfly, loop, split and rim', 'Side, strength, shadow depth and warmth, all adjustable']],
      ['Backdrops and framing', ['Paper, canvas and bokeh backdrops, or your own picture', 'Headshot, half body, full body and ID framing', 'Cutouts that follow loose hair']],
      ['Clean up', ['Tap a person or thing to remove it, or drag it somewhere else', 'Skin, eyes and sharpness controls that keep natural texture', 'Type what you want, such as “soft light, navy backdrop”']],
      ['Use it', ['Round profile photos, posts and stories', 'Print sheets of 4, 8 or 12 with cut marks', 'Save at full size, share or print']],
    ],
    know: ['Free, with ads.', 'Passport offices have their own rules and many reject edited photos. Check the official requirements first.', 'New AI poses and backdrops need a device with Apple Intelligence. AI pictures are labelled.'],
  },
  {
    slug: 'daily-tools', name: 'Daily Tools', full: 'Daily Tools: PDF & Photo', category: 'BusinessApplication', os: 'iOS, macOS',
    bg: '#e4e8fb', ink: '#161b3d', accent: '#3a4cd0', onAccent: '#ffffff',
    store: store('daily-tools-pdf-photo', '6847719681'), privacy: policy('daily-tools'), shots: 6, wide: false,
    line: 'The PDF and photo jobs you do every week, in one private app.',
    intro: 'Shrink a PDF to the size a website demands, sign it, fill it, scan it or black out what nobody else should see. Every file is processed on your iPhone, iPad or Mac.',
    features: [
      ['PDF', ['Compress to an exact target size, several files at once', 'Edit the words in a PDF, even on scanned pages', 'Sign, fill forms, mark up, redact, merge, split and lock', 'Word, Excel, PowerPoint and web pages to PDF, and PDF to Word']],
      ['Everyday paperwork', ['Bills to Calendar finds the due date and amount and reminds you', 'Statement to Excel turns a bank statement into a spreadsheet and checks the balance row by row', 'Front and back of an ID card on one page at real size']],
      ['Smart tools', ['Summarize a PDF or ask it questions, with the page each answer came from', 'Explain a Letter says what a bank, tax or legal letter wants from you']],
      ['Photo', ['Passport photos in official sizes for many countries', 'Exam photo and signature at the exact pixels and KB a form asks for', 'Remove backgrounds, crop, join, resize and convert']],
    ],
    know: ['Free, with ads and no limits. No account.', 'Available in English, Hindi and Marathi.', 'Summaries, Ask PDF and Explain a Letter need a device with Apple Intelligence.'],
  },
  {
    slug: 'simple-adas', name: 'Simple ADAS', full: 'Simple ADAS', category: 'TravelApplication', os: 'iOS',
    bg: '#0a100c', ink: '#eaf7ec', accent: '#7df58a', onAccent: '#06210b',
    store: store('simple-adas', '6787374349'), privacy: policy('simple-adas'), shots: 0, wide: false,
    line: 'Your iPhone watches the traffic ahead and warns you when a gap closes too fast.',
    intro: 'Mount the phone facing the road. The rear camera follows the vehicles and people in front, and the app speaks up when something needs your attention. Detection runs on the phone, with no connection needed.',
    features: [
      ['Ahead of you', ['Detects cars, buses, trucks, motorcycles, bicycles and pedestrians', 'Two alert levels, warning and danger, each with its own sound', 'Warns about sudden braking and vehicles cutting in', 'Timing adapts to your GPS speed']],
      ['Lanes and lights', ['Estimates your lane from markings and motion sensors', 'Advises when you drift towards an edge', 'Shows the colour of traffic lights it sees, for information only']],
      ['Before you set off', ['Guided calibration for horizon, lane centre and mounting', 'An optional alertness check with the front camera, only while parked']],
      ['Private', ['Detection works offline and video is not uploaded', 'The drive recorder is off until you turn it on', 'Ads appear in Settings only, never on the driving screen']],
    ],
    know: ['It gives advice only. It does not steer, brake or control your vehicle, and it cannot see everything. Keep your eyes on the road.', 'It works best in daylight and good weather. Performance drops at night, in heavy rain and on unmarked roads.', 'Weather is looked up from an approximate location.'],
  },
  {
    slug: 'ai-file-transfer', name: 'AI File Transfer', full: 'AI File Transfer', category: 'UtilitiesApplication', os: 'iOS',
    bg: '#1a70e8', ink: '#ffffff', accent: '#ffffff', onAccent: '#0b4aa8',
    store: store('ai-file-transfer', '6808940221'), privacy: policy('ai-file-transfer'), shots: 4, wide: false,
    line: 'Send photos, videos and files straight to a nearby device.',
    intro: 'Both devices need the app and the same Wi-Fi. Files go directly to the device you choose and never pass through the internet or a server.',
    features: [
      ['Send', ['Finds nearby devices on its own', 'Works from the share menu of other apps', 'Skips files the other device already has']],
      ['Connect', ['Pair with a QR code when a network hides devices from each other', 'A one-time code that expires in two minutes']],
      ['Stay in control', ['Encrypted by default', 'Nothing arrives until you accept it', 'No account and no sign-up']],
      ['Find it later', ['Everything you received in one place', 'Search received photos by what is in them, worked out on your device']],
    ],
    know: ['Free, with ads. Ads use the internet; your files do not.', 'You need two devices with the app on the same network.'],
  },
  {
    slug: 'shivbaa-learning', name: 'Shivbaa Learning', full: 'Shivbaa Learning', category: 'EducationalApplication', os: 'iOS',
    bg: '#ffe6b8', ink: '#3a2410', accent: '#c9252f', onAccent: '#ffffff',
    store: store('shivbaa-learning', '6774947839'), privacy: policy('shivbaa-learning'), shots: 8, wide: false,
    line: 'Numbers, letters and first words for ages 3 to 5.',
    intro: 'Everything is spoken aloud, so there is no reading needed: just look, listen and tap. No timers, no scores to lose, and no ads.',
    features: [
      ['Learn and trace', ['Numbers, capital and small letters, colours and shapes', 'Trace numbers and letters with a finger', 'Add a first name, then hear it, spell it and trace it']],
      ['Play', ['Count things one by one', 'Hear which sound a word starts with, and build short words', 'Matching pairs, More or less, and What comes next?']],
      ['Gentle by design', ['A wrong tap gets a kind word and another try', 'Every finished round wins a sticker']],
      ['For grown-ups', ['Three levels and a daily play time', 'See what your child knows well and what to practise together', 'Choose the voice and how slowly it speaks']],
    ],
    know: ['No ads, no purchases, no accounts and no tracking.', 'Works without an internet connection. Progress stays on your device.'],
  },
  {
    slug: 'wickloop', name: 'Wickloop', full: 'Wickloop', category: 'GameApplication', os: 'iOS',
    bg: '#0b1026', ink: '#f5f1e8', accent: '#ffb347', onAccent: '#2a1700',
    store: store('wickloop', '6838860990'), privacy: policy('wickloop'), shots: 5, wide: true, play: 'wickloop',
    line: 'Every death becomes your teammate.',
    intro: 'Survive ninety seconds until dawn. When you die, the night loops back and your past life returns as an echo that replays your moves and fights beside you.',
    features: [
      ['The loop', ['Five loops a night, three nights a run', 'Where you die, a lantern stays lit: enemies in its light are slower and weaker', 'Echoes draw enemies away from you']],
      ['Fight', ['Firing is automatic, so you only think about where to be', 'Dash to dodge, and Flare to clear what is close', 'Your echoes fire their Flares again at the same moment']],
      ['Grow', ['Choose an Ember upgrade after each death; it powers your echoes too', 'A Daily Night to come back to']],
    ],
    know: ['Free. Ads are optional and give you extra choices.', 'No account, and it plays offline.'],
  },
  {
    slug: 'snakegrows', name: 'SnakeGrows', full: 'SnakeGrows', category: 'GameApplication', os: 'iOS',
    bg: '#9bbc5a', ink: '#14240a', accent: '#14240a', onAccent: '#b6d873',
    store: store('snakegrows', '6806746734'), privacy: policy('classic-snake'), shots: 6, wide: false, play: 'snake',
    line: 'The classic snake, rebuilt for a phone with no buttons.',
    intro: 'Steer with your thumb anywhere on the screen. Turns register the instant your finger moves, so it feels as quick as a keypad.',
    features: [
      ['Three ways to play', ['Free: pick your maze, walls and speed, and race the ghost of your best run', 'Journey: ten stages through five mazes', 'Daily: one new board every day']],
      ['Your rules', ['Swipe, tap or both', 'Walls that end the run, or wrap around', 'Speed levels 1 to 9', 'Six colours and four skins']],
      ['Keep score', ['Your initials beside your five best scores', 'Ten badges to earn']],
    ],
    know: ['Free. Ads never interrupt a run, and your first games are ad-free.', 'No account, and it plays offline.'],
  },
]
