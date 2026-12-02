// Built-in trivia packs + custom game validation.
// Every question: { text, media, options[2..4], correct, explanation, time }

const q = (text, media, options, correct, explanation, time = 20) => ({
  text, media, options, correct, explanation, time
});

export const THEMES = [
  'teal', 'blue', 'violet', 'lime', 'pink', 'indigo', 'orange', 'yellow', 'galaxy'
];

const science = {
  id: 'science',
  title: 'Science Sparks',
  emoji: 'flask',
  theme: 'teal',
  tag: 'Official',
  description: 'Bubbling facts, cosmic trivia and one or two lab explosions.',
  questions: [
    q('Which planet is known as the Red Planet?', '🔴', ['Venus', 'Mars', 'Jupiter', 'Mercury'], 1, 'Mars looks red thanks to rusty iron oxide dust.'),
    q('What gas do plants absorb from the air?', '🌿', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], 2, 'Plants take in CO2 and give us oxygen in return.'),
    q('What is the hardest natural substance on Earth?', '💎', ['Gold', 'Diamond', 'Iron', 'Quartz'], 1, 'Diamond scores a perfect 10 on the Mohs hardness scale.'),
    q('How many bones are in the adult human body?', '🦴', ['186', '206', '226', '246'], 1, 'Babies start with about 300 bones that fuse as they grow.'),
    q('Which organ pumps blood around your body?', '❤️', ['Lungs', 'Liver', 'Heart', 'Brain'], 2, 'Your heart beats around 100,000 times a day.'),
    q('What is the chemical symbol for water?', '💧', ['H2O', 'CO2', 'O2', 'NaCl'], 0, 'Two hydrogen atoms plus one oxygen atom.'),
    q('What force pulls objects toward the Earth?', '🍎', ['Magnetism', 'Gravity', 'Friction', 'Electricity'], 1, 'Gravity keeps us grounded and the Moon in orbit.'),
    q('Which part of the cell is called the powerhouse?', '🔬', ['Nucleus', 'Ribosome', 'Mitochondria', 'Vacuole'], 2, 'Mitochondria turn food into usable energy.')
  ]
};

const world = {
  id: 'world',
  title: 'World Wanderer',
  emoji: 'globe',
  theme: 'blue',
  tag: 'Trending',
  description: 'Capitals, rivers and giant deserts. Passport not required.',
  questions: [
    q('What is the capital of Japan?', '🗾', ['Seoul', 'Beijing', 'Tokyo', 'Bangkok'], 2, 'Tokyo is one of the most populous cities on Earth.'),
    q('Which is the largest ocean?', '🌊', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 3, 'The Pacific covers about a third of the planet.'),
    q('Which country is shaped like a boot?', '👢', ['Spain', 'Italy', 'Greece', 'Portugal'], 1, 'Italy even has a "toe" down in the south.'),
    q('Which river flows through Paris?', '🥖', ['Thames', 'Seine', 'Danube', 'Rhine'], 1, 'The Seine splits Paris into its Left and Right Banks.'),
    q('Which country is home to kangaroos?', '🦘', ['New Zealand', 'South Africa', 'Australia', 'Argentina'], 2, 'A baby kangaroo is called a joey.'),
    q('What is the highest mountain above sea level?', '🏔️', ['K2', 'Everest', 'Denali', 'Kilimanjaro'], 1, 'Everest tops out at 8,849 metres.'),
    q('The Sahara Desert is on which continent?', '🏜️', ['Asia', 'Africa', 'Australia', 'South America'], 1, 'It is roughly the size of the United States.'),
    q('In which city would you find the Colosseum?', '🏛️', ['Athens', 'Rome', 'Madrid', 'Istanbul'], 1, 'Ancient Rome could pack 50,000 spectators into it.')
  ]
};

const movies = {
  id: 'movies',
  title: 'Movie Mayhem',
  emoji: 'film',
  theme: 'violet',
  tag: 'Fan favourite',
  description: 'Blockbusters, quotes and post-credit scenes. Lights, camera, trivia!',
  questions: [
    q('In Toy Story, what kind of toy is Woody?', '🤠', ['Astronaut', 'Cowboy', 'Dinosaur', 'Robot'], 1, 'Woody is a pull-string cowboy doll.'),
    q('Which movie features the song "Let It Go"?', '❄️', ['Moana', 'Frozen', 'Tangled', 'Encanto'], 1, 'Frozen won the Oscar for Best Animated Feature.'),
    q('Who directed Jurassic Park?', '🦖', ['James Cameron', 'Steven Spielberg', 'Ridley Scott', 'Christopher Nolan'], 1, 'Spielberg also directed Jaws and E.T.'),
    q('What type of fish is Nemo in Finding Nemo?', '🐠', ['Clownfish', 'Goldfish', 'Angelfish', 'Pufferfish'], 0, 'Clownfish live among sea anemones.'),
    q("What is the name of Harry Potter's school of magic?", '🪄', ['Durmstrang', 'Beauxbatons', 'Hogwarts', 'Ilvermorny'], 2, 'Hogwarts is hidden in the Scottish Highlands.'),
    q("In The Lion King, who is Simba's father?", '🦁', ['Scar', 'Mufasa', 'Rafiki', 'Zazu'], 1, 'Mufasa rules the Pride Lands.'),
    q('Which superhero is known as the Dark Knight?', '🦇', ['Superman', 'Batman', 'Iron Man', 'Spider-Man'], 1, 'Batman protects Gotham City.'),
    q('Which studio made Shrek?', '🧅', ['Pixar', 'DreamWorks', 'Disney', 'Illumination'], 1, 'Shrek won the very first Oscar for Best Animated Feature.')
  ]
};

const animals = {
  id: 'animals',
  title: 'Wild Kingdom',
  emoji: 'paw',
  theme: 'lime',
  tag: 'Official',
  description: 'Fast cats, three-hearted octopuses and extremely chill pandas.',
  questions: [
    q('Which is the fastest land animal?', '🐆', ['Lion', 'Cheetah', 'Horse', 'Ostrich'], 1, 'Cheetahs hit speeds of around 110 km/h.'),
    q('Which mammal can truly fly?', '🦇', ['Flying squirrel', 'Sugar glider', 'Bat', 'Colugo'], 2, 'Bats are the only mammals capable of powered flight.'),
    q('How many hearts does an octopus have?', '🐙', ['One', 'Two', 'Three', 'Five'], 2, 'Two pump blood to the gills and one to the body.'),
    q('What is the largest animal on Earth?', '🐋', ['African elephant', 'Blue whale', 'Giraffe', 'Great white shark'], 1, "A blue whale's tongue can weigh as much as an elephant."),
    q('What is a group of lions called?', '🦁', ['Pack', 'Herd', 'Pride', 'Flock'], 2, 'A pride is usually made up of related females.'),
    q('What do giant pandas mainly eat?', '🐼', ['Fish', 'Bamboo', 'Berries', 'Insects'], 1, 'They spend up to 14 hours a day eating bamboo.'),
    q('What is a baby kangaroo called?', '🦘', ['Cub', 'Kit', 'Joey', 'Pup'], 2, 'A newborn joey is about the size of a jellybean.'),
    q('Which of these birds cannot fly?', '🐧', ['Eagle', 'Penguin', 'Parrot', 'Owl'], 1, 'Penguins "fly" through the water instead.')
  ]
};

const music = {
  id: 'music',
  title: 'Music Madness',
  emoji: 'headphones',
  theme: 'pink',
  tag: 'Trending',
  description: 'From Mozart to Minecraft parodies. Turn the volume up.',
  questions: [
    q('Which instrument has 88 keys?', '🎹', ['Guitar', 'Piano', 'Saxophone', 'Violin'], 1, 'A standard piano has 52 white and 36 black keys.'),
    q('Who sang "bad guy"?', '🎤', ['Dua Lipa', 'Billie Eilish', 'Olivia Rodrigo', 'Halsey'], 1, 'Billie Eilish won Song of the Year at the Grammys.'),
    q('What does DJ stand for?', '🎧', ['Double jam', 'Disc jockey', 'Digital jukebox', 'Drum jammer'], 1, 'The term dates back to radio and dance halls.'),
    q('Who played bass in The Beatles?', '🎸', ['John Lennon', 'Paul McCartney', 'George Harrison', 'Ringo Starr'], 1, 'McCartney is one of the most influential bassists ever.'),
    q('How many strings does a standard guitar have?', '🎸', ['Four', 'Five', 'Six', 'Seven'], 2, 'Six strings, tuned E-A-D-G-B-E.'),
    q('Who sings "Shape of You"?', '🎶', ['Ed Sheeran', 'Shawn Mendes', 'Bruno Mars', 'Sam Smith'], 0, 'The song spent 12 weeks at No. 1 in the US.'),
    q('Which genre is famous for improvisation?', '🎷', ['Jazz', 'Opera', 'Techno', 'Country'], 0, 'Jazz musicians often improvise solos on the spot.'),
    q('Which singer released the album "1989"?', '💿', ['Adele', 'Taylor Swift', 'Katy Perry', 'Lady Gaga'], 1, 'Taylor Swift named it after her birth year.')
  ]
};

const gaming = {
  id: 'gaming',
  title: 'Game On',
  emoji: 'gamepad',
  theme: 'indigo',
  tag: 'New',
  description: 'Boss fights, battle royales and suspiciously square blocks.',
  questions: [
    q('Which company makes the Nintendo Switch?', '🎮', ['Sony', 'Microsoft', 'Nintendo', 'Sega'], 2, 'Nintendo is also behind Mario and Zelda.'),
    q('What does "XP" usually stand for in games?', '⭐', ['Extra power', 'Experience points', 'X-treme play', 'Xbox points'], 1, 'XP often levels up your character.'),
    q('In Among Us, what does the impostor try to do?', '👾', ['Fix tasks', 'Eliminate crewmates', 'Collect coins', 'Fly the ship'], 1, 'Crewmates must finish tasks while avoiding the impostor.'),
    q("What is Roblox's virtual currency called?", '💎', ['V-Bucks', 'Robux', 'Gems', 'Bells'], 1, 'Robux can buy items and avatar gear.'),
    q('Which game features Link and Zelda?', '🗡️', ['Final Fantasy', 'The Legend of Zelda', 'Dark Souls', 'Skyrim'], 1, 'The series started back in 1986.'),
    q('What is the best-selling video game of all time?', '⛏️', ['Tetris', 'Minecraft', 'GTA V', 'Mario Kart 8'], 1, 'Minecraft has sold well over 300 million copies.'),
    q('In Fortnite, what do players build with?', '🏗️', ['Metal only', 'Wood, stone and metal', 'Bricks only', 'Ice only'], 1, 'Materials are wood, stone and metal.'),
    q("Which plumber is Nintendo's mascot?", '🍄', ['Luigi', 'Wario', 'Mario', 'Toad'], 2, 'Mario first appeared in Donkey Kong in 1981.')
  ]
};

const food = {
  id: 'food',
  title: 'Foodie Frenzy',
  emoji: 'pizza',
  theme: 'orange',
  tag: 'Fan favourite',
  description: 'Snacks, spices and the great pineapple-pizza debate. Beware: hunger.',
  questions: [
    q('Which country is credited with inventing pizza?', '🍕', ['France', 'Italy', 'Greece', 'Spain'], 1, 'Modern pizza was born in Naples.'),
    q('What is the main ingredient in guacamole?', '🥑', ['Tomato', 'Avocado', 'Cucumber', 'Pepper'], 1, 'Avocados are technically berries!'),
    q('Sushi traditionally combines rice with what?', '🍣', ['Fish', 'Bread', 'Pasta', 'Cheese'], 0, 'Sushi rice is seasoned with vinegar, sugar and salt.'),
    q('Which spice is the most expensive by weight?', '🌺', ['Cinnamon', 'Saffron', 'Vanilla', 'Cardamom'], 1, 'Saffron is hand-picked from crocus flowers.'),
    q('A pizza topped with tomato, mozzarella and basil is a...?', '🍕', ['Pepperoni', 'Margherita', 'Marinara', 'Capricciosa'], 1, 'Its colours match the Italian flag.'),
    q('Which fruit wears its seeds on the outside?', '🍓', ['Blueberry', 'Strawberry', 'Cherry', 'Grape'], 1, "Botanically, a strawberry isn't a true berry."),
    q('What is hummus mainly made from?', '🧆', ['Lentils', 'Chickpeas', 'Beans', 'Peas'], 1, 'Chickpeas, tahini, lemon and garlic. Yum.'),
    q('Chocolate comes mainly from which bean?', '🍫', ['Coffee bean', 'Cocoa bean', 'Vanilla bean', 'Soybean'], 1, 'Cocoa pods grow straight out of the tree trunk.')
  ]
};

const brain = {
  id: 'brain',
  title: 'Brain Burners',
  emoji: 'brain',
  theme: 'yellow',
  tag: 'Tricky',
  description: 'Small riddles, big traps. Read every word twice.',
  questions: [
    q('How many months have 28 days?', '📅', ['One', 'Two', 'All of them', 'None'], 2, 'Every month has at least 28 days.'),
    q('You have 3 apples and take away 2. How many do you have?', '🍎', ['1', '2', '3', '0'], 1, 'You took 2, so you have 2.'),
    q('What gets wetter the more it dries?', '🧻', ['A sponge', 'A towel', 'A river', 'A cloud'], 1, 'A towel dries you by getting wet itself.'),
    q('A farmer has 5 sheep and all but 3 run away. How many remain?', '🐑', ['2', '3', '5', '0'], 1, '"All but 3" means 3 stayed.'),
    q('Which weighs more: a kilo of feathers or a kilo of bricks?', '⚖️', ['Feathers', 'Bricks', 'The same', 'Depends on gravity'], 2, 'A kilo is a kilo! Bricks are just much denser.'),
    q("What has keys but can't open locks?", '🔑', ['A map', 'A piano', 'A phone', 'A clock'], 1, 'A piano has 88 of them.'),
    q('What comes once in a minute, twice in a moment, but never in a thousand years?', '✉️', ['The letter M', 'A second', 'A heartbeat', 'A full moon'], 0, 'Look at the letters in the words!'),
    q('Which number comes next: 2, 4, 8, 16...?', '🔢', ['18', '24', '32', '64'], 2, 'Each number doubles the one before.')
  ]
};

export const GAMES = [science, world, movies, animals, music, gaming, food, brain];

export const PUBLIC_GAMES = GAMES.map((g) => ({
  id: g.id,
  title: g.title,
  emoji: g.emoji,
  theme: g.theme,
  tag: g.tag,
  description: g.description,
  questionCount: g.questions.length
}));

export function getGameById(id) {
  return GAMES.find((g) => g.id === id) || null;
}

const cleanText = (value, max) => {
  const raw = typeof value === 'string' ? value : '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
};

const cleanMedia = (value) => {
  const raw = cleanText(value, 320);
  if (/^javascript:/i.test(raw)) return '';
  return raw;
};

export function sanitizeCustomGame(input) {
  if (!input || typeof input !== 'object') return null;
  const title = cleanText(input.title, 50);
  if (!title) return null;

  const emoji = cleanText(input.emoji, 24) || 'dynamite';
  const theme = THEMES.includes(input.theme) ? input.theme : 'galaxy';
  const description = cleanText(input.description, 120);

  const questions = [];
  const rawQuestions = Array.isArray(input.questions) ? input.questions.slice(0, 30) : [];
  for (const raw of rawQuestions) {
    if (!raw || typeof raw !== 'object') continue;
    const text = cleanText(raw.text, 200);
    if (!text) continue;
    const rawOptions = Array.isArray(raw.options) ? raw.options.slice(0, 4) : [];
    let correct = Number.isInteger(raw.correct) ? raw.correct : 0;
    if (correct < 0 || correct >= rawOptions.length) correct = 0;
    const entries = rawOptions
      .map((option, index) => ({ text: cleanText(option, 70), correct: index === correct }))
      .filter((entry) => entry.text);
    if (entries.length < 2) continue;
    const options = entries.map((entry) => entry.text);
    const correctIndex = Math.max(0, entries.findIndex((entry) => entry.correct));
    const time = [10, 20, 30, 45].includes(raw.time) ? raw.time : 20;
    questions.push({
      text,
      media: cleanMedia(raw.media),
      options,
      correct: correctIndex,
      time,
      explanation: cleanText(raw.explanation, 220)
    });
  }

  if (!questions.length) return null;
  return { title, emoji, theme, description, questions };
}
