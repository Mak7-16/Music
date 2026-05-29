/** @typedef {{ id: string, title: string, emojis: string, category: string }} EmojiSong */

/** @type {EmojiSong[]} */
const EMOJI_SONGS = [
  { id: 'baby_shark', title: 'Baby Shark', emojis: '🦈👶🌊', category: 'Дитячі' },
  { id: 'shape_of_you', title: 'Shape of You — Ed Sheeran', emojis: '💃🍾🔢', category: 'Pop' },
  { id: 'blinding_lights', title: 'Blinding Lights — The Weeknd', emojis: '🌃💡🚗', category: 'Pop' },
  { id: 'despacito', title: 'Despacito — Luis Fonsi', emojis: '🌴💃🇪🇸', category: 'Latin' },
  { id: 'bohemian', title: 'Bohemian Rhapsody — Queen', emojis: '👑🎭🎸', category: 'Rock' },
  { id: 'yesterday', title: 'Yesterday — The Beatles', emojis: '☀️💭🎸', category: 'Rock' },
  { id: 'let_it_go', title: 'Let It Go — Frozen', emojis: '❄️👸🚪', category: 'Кіно' },
  { id: 'shake_it_off', title: 'Shake It Off — Taylor Swift', emojis: '💁‍♀️🐍📱', category: 'Pop' },
  { id: 'bad_guy', title: 'bad guy — Billie Eilish', emojis: '👧⬛😈', category: 'Pop' },
  { id: 'old_town_road', title: 'Old Town Road — Lil Nas X', emojis: '🤠🐴🛤', category: 'Hip-Hop' },
  { id: 'dance_monkey', title: 'Dance Monkey — Tones and I', emojis: '🐒💃🎹', category: 'Pop' },
  { id: 'believer', title: 'Believer — Imagine Dragons', emojis: '🔥🐉💭', category: 'Rock' },
  { id: 'happy', title: 'Happy — Pharrell Williams', emojis: '😊👏🌞', category: 'Pop' },
  { id: 'counting_stars', title: 'Counting Stars — OneRepublic', emojis: '⭐🌃💸', category: 'Pop' },
  { id: 'royals', title: 'Royals — Lorde', emojis: '👑💎🏠', category: 'Pop' },
  { id: 'thinking_out_loud', title: 'Thinking Out Loud — Ed Sheeran', emojis: '💑💍🎸', category: 'Pop' },
  { id: 'perfect', title: 'Perfect — Ed Sheeran', emojis: '💑🔥✨', category: 'Pop' },
  { id: 'someone_like_you', title: 'Someone Like You — Adele', emojis: '💔📞🎹', category: 'Pop' },
  { id: 'rolling_deep', title: 'Rolling in the Deep — Adele', emojis: '🌊💔🔥', category: 'Pop' },
  { id: 'hello', title: 'Hello — Adele', emojis: '📞👋🌧', category: 'Pop' },
  { id: 'poker_face', title: 'Poker Face — Lady Gaga', emojis: '🃏😐👸', category: 'Pop' },
  { id: 'bad_romance', title: 'Bad Romance — Lady Gaga', emojis: '👹💋🕺', category: 'Pop' },
  { id: 'just_dance', title: 'Just Dance — Lady Gaga', emojis: '💃🎮✨', category: 'Pop' },
  { id: 'tik_tok', title: 'Tik Tok — Kesha', emojis: '⏰🎉💋', category: 'Pop' },
  { id: 'uptown_funk', title: 'Uptown Funk — Bruno Mars', emojis: '🕺🎩🔥', category: 'Funk' },
  { id: 'cant_stop_feeling', title: "Can't Stop the Feeling — Justin Timberlake", emojis: '😁💃☀️', category: 'Pop' },
  { id: 'gangnam_style', title: 'Gangnam Style — PSY', emojis: '🐴💃🇰🇷', category: 'K-Pop' },
  { id: 'macarena', title: 'Macarena', emojis: '💃👐🎵', category: 'Dance' },
  { id: 'ymca', title: 'Y.M.C.A. — Village People', emojis: '🏋️✋😄', category: 'Disco' },
  { id: 'we_will_rock', title: 'We Will Rock You — Queen', emojis: '👏👏🎸', category: 'Rock' },
  { id: 'teen_spirit', title: 'Smells Like Teen Spirit — Nirvana', emojis: '👃🧑‍🎤🎸', category: 'Rock' },
  { id: 'sweet_child', title: "Sweet Child O' Mine — Guns N' Roses", emojis: '🌹🔫🎸', category: 'Rock' },
  { id: 'never_gonna', title: 'Never Gonna Give You Up — Rick Astley', emojis: '🕺🚪💔', category: 'Мем' },
  { id: 'all_star', title: 'All Star — Smash Mouth', emojis: '⭐🧅🛣', category: 'Rock' },
  { id: 'africa', title: 'Africa — Toto', emojis: '🌍🌧🥁', category: 'Rock' },
  { id: 'take_on_me', title: 'Take On Me — a-ha', emojis: '✏️📺🎤', category: '80s' },
  { id: 'final_countdown', title: 'The Final Countdown — Europe', emojis: '🚀⏳🎹', category: '80s' },
  { id: 'eye_tiger', title: 'Eye of the Tiger — Survivor', emojis: '🐯👊🏆', category: 'Rock' },
  { id: 'dont_stop', title: "Don't Stop Believin' — Journey", emojis: '🚌🌃✨', category: 'Rock' },
  { id: 'livin_prayer', title: "Livin' on a Prayer — Bon Jovi", emojis: '🙏🎸💒', category: 'Rock' },
  { id: 'sweet_dreams', title: 'Sweet Dreams — Eurythmics', emojis: '🍬💭👸', category: '80s' },
  { id: 'billie_jean', title: 'Billie Jean — Michael Jackson', emojis: '🧤👑🕺', category: 'Pop' },
  { id: 'thriller', title: 'Thriller — Michael Jackson', emojis: '🧟🌙🕺', category: 'Pop' },
  { id: 'beat_it', title: 'Beat It — Michael Jackson', emojis: '👊🎸🚪', category: 'Pop' },
  { id: 'smooth_criminal', title: 'Smooth Criminal — Michael Jackson', emojis: '🕴️😈🎩', category: 'Pop' },
  { id: 'havana', title: 'Havana — Camila Cabello', emojis: '🇨🇺🌴💃', category: 'Pop' },
  { id: 'new_rules', title: 'New Rules — Dua Lipa', emojis: '💄📵💃', category: 'Pop' },
  { id: 'levitating', title: 'Levitating — Dua Lipa', emojis: '🚀💫💃', category: 'Pop' },
  { id: 'watermelon', title: 'Watermelon Sugar — Harry Styles', emojis: '🍉🍬☀️', category: 'Pop' },
  { id: 'peaches', title: 'Peaches — Justin Bieber', emojis: '🍑🌴👑', category: 'Pop' },
  { id: 'stay', title: 'Stay — The Kid LAROI & Justin Bieber', emojis: '🏠💔⏳', category: 'Pop' },
  { id: 'as_it_was', title: 'As It Was — Harry Styles', emojis: '🔄🪞✨', category: 'Pop' },
  { id: 'flowers', title: 'Flowers — Miley Cyrus', emojis: '🌸💪👩', category: 'Pop' },
  { id: 'unholy', title: 'Unholy — Sam Smith', emojis: '⛪😈🔥', category: 'Pop' },
  { id: 'heat_waves', title: 'Heat Waves — Glass Animals', emojis: '🌊🔥🌃', category: 'Indie' },
  { id: 'starboy', title: 'Starboy — The Weeknd', emojis: '⭐🚗🌃', category: 'Pop' },
  { id: 'sunflower', title: 'Sunflower — Post Malone', emojis: '🌻🕷️🎸', category: 'Pop' },
  { id: 'sad', title: 'SAD! — XXXTentacion', emojis: '😢💔🎤', category: 'Hip-Hop' },
  { id: 'gods_plan', title: "God's Plan — Drake", emojis: '🙏📖✈️', category: 'Hip-Hop' },
  { id: 'in_da_club', title: 'In Da Club — 50 Cent', emojis: '🎂🍾🎤', category: 'Hip-Hop' },
  { id: 'lose_yourself', title: 'Lose Yourself — Eminem', emojis: '🎤⏰🏆', category: 'Hip-Hop' },
  { id: 'without_me', title: 'Without Me — Eminem', emojis: '👻🎤😈', category: 'Hip-Hop' },
  { id: 'industry_baby', title: 'Industry Baby — Lil Nas X', emojis: '👶🏭🎺', category: 'Hip-Hop' },
  { id: 'dynamite', title: 'Dynamite — BTS', emojis: '💥🕺🇰🇷', category: 'K-Pop' },
  { id: 'butter', title: 'Butter — BTS', emojis: '🧈💛🕺', category: 'K-Pop' },
  { id: 'how_you_like', title: 'How You Like That — BLACKPINK', emojis: '💅🖤💥', category: 'K-Pop' },
  { id: 'ddu_du', title: 'DDU-DU DDU-DU — BLACKPINK', emojis: '🔫💄👑', category: 'K-Pop' },
  { id: 'seven_nation', title: 'Seven Nation Army — The White Stripes', emojis: '🎸7️⃣🏴', category: 'Rock' },
  { id: 'tetris', title: 'Tetris Theme', emojis: '🟦🧱🇷🇺', category: 'Ігри' },
  { id: 'mario', title: 'Super Mario Theme', emojis: '🍄👨‍🔧🟢', category: 'Ігри' },
  { id: 'minecraft', title: 'Minecraft — Sweden', emojis: '⛏️🌲🐷', category: 'Ігри' },
  { id: 'harry_potter', title: 'Harry Potter Theme', emojis: '⚡🦉🏰', category: 'Кіно' },
  { id: 'pirates', title: 'Pirates of the Caribbean', emojis: '🏴‍☠️⚓🌊', category: 'Кіно' },
  { id: 'imperial_march', title: 'Imperial March — Star Wars', emojis: '⚔️🖤🤖', category: 'Кіно' },
  { id: 'jingle_bells', title: 'Jingle Bells', emojis: '🛷🔔❄️', category: 'Свята' },
  { id: 'last_christmas', title: 'Last Christmas — Wham!', emojis: '🎄💔🎁', category: 'Свята' },
  { id: 'stefania', title: 'Stefania — Kalush Orchestra', emojis: '👩💐🇺🇦', category: 'Українське' },
  { id: 'oy_u_luzi', title: 'Ой у лузі', emojis: '🇺🇦🌾🐎', category: 'Українське' },
  { id: 'bez_boyu', title: 'Без бою — Okean Elzy', emojis: '✊🇺🇦🎸', category: 'Українське' },
  { id: 'obijmy', title: 'Обійми — Okean Elzy', emojis: '🤗❄️💙', category: 'Українське' },
  { id: 'nich_yaka', title: 'Ніч така — Marnyi', emojis: '🌙💃🇺🇦', category: 'Українське' },
  { id: 'vidryvayuchys', title: 'Vidryvayuchys — Go_A', emojis: '🕺💃🇺🇦', category: 'Українське' },
  { id: 'levels', title: 'Levels — Avicii', emojis: '🎧📈🎹', category: 'EDM' },
  { id: 'wake_me_up', title: 'Wake Me Up — Avicii', emojis: '⏰🎻🌅', category: 'EDM' },
  { id: 'animals', title: 'Animals — Martin Garrix', emojis: '🐺🔊🎛', category: 'EDM' },
  { id: 'clarity', title: 'Clarity — Zedd', emojis: '💎🔊✨', category: 'EDM' },
  { id: 'faded', title: 'Faded — Alan Walker', emojis: '👻🌫🎹', category: 'EDM' },
  { id: 'alone', title: 'Alone — Alan Walker', emojis: '🚶🌃💙', category: 'EDM' },
  { id: 'memories', title: 'Memories — Maroon 5', emojis: '🍷🥂😢', category: 'Pop' },
  { id: 'sugar', title: 'Sugar — Maroon 5', emojis: '🍬💒🎤', category: 'Pop' },
  { id: 'payphone', title: 'Payphone — Maroon 5', emojis: '📞💰😢', category: 'Pop' },
  { id: 'radioactive', title: 'Radioactive — Imagine Dragons', emojis: '☢️🐉🌆', category: 'Rock' },
  { id: 'demons', title: 'Demons — Imagine Dragons', emojis: '😈🌙🎹', category: 'Rock' },
  { id: 'californication', title: 'Californication — RHCP', emojis: '🌴🎸☀️', category: 'Rock' },
  { id: 'under_bridge', title: 'Under the Bridge — RHCP', emojis: '🌉💉🎸', category: 'Rock' },
  { id: 'enter_sandman', title: 'Enter Sandman — Metallica', emojis: '😴🛏⚡', category: 'Metal' },
  { id: 'master_puppets', title: 'Master of Puppets — Metallica', emojis: '🎭🎸🔥', category: 'Metal' },
  { id: 'wonderwall', title: 'Wonderwall — Oasis', emojis: '🧱❓🎸', category: 'Rock' },
  { id: 'creep', title: 'Creep — Radiohead', emojis: '😰👤🎸', category: 'Rock' },
  { id: 'zombie', title: 'Zombie — The Cranberries', emojis: '🧟💣🎸', category: 'Rock' },
  { id: 'toxic', title: 'Toxic — Britney Spears', emojis: '☣️💋✈️', category: 'Pop' },
  { id: 'oops', title: 'Oops!... I Did It Again — Britney Spears', emojis: '😅💃🔴', category: 'Pop' },
  { id: 'waka_waka', title: 'Waka Waka — Shakira', emojis: '⚽🌍💃', category: 'Latin' },
  { id: 'hips_dont_lie', title: "Hips Don't Lie — Shakira", emojis: '💃🎺🌴', category: 'Latin' },
  { id: 'la_bamba', title: 'La Bamba — Ritchie Valens', emojis: '🎸💃🇲🇽', category: 'Latin' },
  { id: 'bella_ciao', title: 'Bella Ciao', emojis: '🌹✊🇮🇹', category: 'Світове' },
  { id: 'numb', title: 'Numb — Linkin Park', emojis: '😶🎸💔', category: 'Rock' },
  { id: 'in_the_end', title: 'In the End — Linkin Park', emojis: '⏳🎤💔', category: 'Rock' },
  { id: 'what_is_love', title: 'What Is Love — Haddaway', emojis: '❓💑🕺', category: '90s' },
  { id: 'sandstorm', title: 'Sandstorm — Darude', emojis: '🌪️🎛🔊', category: 'EDM' },
  { id: 'blue_dabadee', title: 'Blue (Da Ba Dee) — Eiffel 65', emojis: '🔵👽🎧', category: '90s' },
  { id: 'barbie_girl', title: 'Barbie Girl — Aqua', emojis: '👱‍♀️💗🏠', category: '90s' },
  { id: 'mr_brightside', title: 'Mr. Brightside — The Killers', emojis: '😁🎸💔', category: 'Indie' },
  { id: 'somebody_told', title: 'Somebody Told Me — The Killers', emojis: '🗣️🏃🎸', category: 'Indie' },
  { id: 'pumped_up', title: 'Pumped Up Kicks — Foster the People', emojis: '👟🔫😎', category: 'Indie' },
  { id: 'royals_lorde', title: 'Team — Lorde', emojis: '🏟️👑🌃', category: 'Pop' },
  { id: 'drivers_license', title: "drivers license — Olivia Rodrigo", emojis: '🚗💔🪪', category: 'Pop' },
  { id: 'good_4_u', title: 'good 4 u — Olivia Rodrigo', emojis: '😤💔🎸', category: 'Pop' },
  { id: 'vampire', title: 'vampire — Olivia Rodrigo', emojis: '🧛💔🌙', category: 'Pop' },
  { id: 'anti_hero', title: 'Anti-Hero — Taylor Swift', emojis: '🦸‍♀️😰🪞', category: 'Pop' },
  { id: 'cruel_summer', title: 'Cruel Summer — Taylor Swift', emojis: '☀️💔🌴', category: 'Pop' },
  { id: 'blank_space', title: 'Blank Space — Taylor Swift', emojis: '📝💔📰', category: 'Pop' },
  { id: 'wrecking_ball', title: 'Wrecking Ball — Miley Cyrus', emojis: '🔨💔👩', category: 'Pop' },
  { id: 'party_rock', title: 'Party Rock Anthem — LMFAO', emojis: '🎉🕺🤖', category: 'Dance' },
  { id: 'turn_down', title: 'Turn Down for What — DJ Snake', emojis: '🔉❓💥', category: 'EDM' },
  { id: 'lean_on', title: 'Lean On — Major Lazer', emojis: '🤝💃🎛', category: 'EDM' },
  { id: 'faded_alan', title: 'The Spectre — Alan Walker', emojis: '👻🌌🎹', category: 'EDM' },
  { id: 'astronomia', title: 'Astronomia (Coffin Dance)', emojis: '⚰️💃🌍', category: 'Мем' },
  { id: 'chicken_banana', title: 'Chicken Banana', emojis: '🐔🍌💃', category: 'Мем' },
  { id: 'skibidi', title: 'Skibidi — Little Big', emojis: '🚽💃🤪', category: 'Мем' },
  { id: 'rick_roll', title: 'Rick Roll', emojis: '📼🕺4️⃣', category: 'Мем' },
];

/**
 * @param {string} id
 */
function getEmojiSong(id) {
  return EMOJI_SONGS.find((s) => s.id === id) ?? null;
}

/**
 * @param {string} [excludeId]
 */
function randomEmojiSong(excludeId) {
  const pool = excludeId ? EMOJI_SONGS.filter((s) => s.id !== excludeId) : EMOJI_SONGS;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * @param {EmojiSong} correct
 * @param {number} count
 */
function wrongEmojiOptions(correct, count = 3) {
  const others = EMOJI_SONGS.filter((s) => s.id !== correct.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * @param {EmojiSong} correct
 */
function buildEmojiOptions(correct) {
  const wrong = wrongEmojiOptions(correct, 3);
  const all = [correct, ...wrong].sort(() => Math.random() - 0.5);
  return all.map((s) => ({ id: s.id, title: s.title }));
}

module.exports = {
  EMOJI_SONGS,
  getEmojiSong,
  randomEmojiSong,
  buildEmojiOptions,
};
