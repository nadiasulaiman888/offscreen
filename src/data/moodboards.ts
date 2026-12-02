import type { PhotoKey } from "./photos";

export type Moodboard = { slug: string; title: string; line: string; description: string; photos: PhotoKey[]; books: string[]; palette: string };

export const moodboards: Moodboard[] = [
  { slug: "yearning", title: "yearning", line: "wanting something so much it becomes a personality.",
    description: "Glances held a second too long, letters never sent, the summer you still think about. Books for anyone who would rather long for something than have it.",
    photos: ["candleWindow", "rainWindow", "parisNight", "sheets", "wildflowers"], books: ["madonna-in-a-fur-coat", "call-me-by-your-name", "persuasion", "the-age-of-innocence", "the-great-gatsby", "normal-people", "the-night-circus", "the-song-of-achilles"], palette: "#e9d6cf" },
  { slug: "downtown-girl", title: "downtown girl", line: "thrifted coat, black coffee, a notebook full of half-ideas.",
    description: "Late shifts, walk-ups, borrowed books and friends who are artists. New York as a place you build yourself from scratch.",
    photos: ["nycStreet", "nycTaxiGirl", "coffeeGlasses", "nycCorner", "bookshop2"], books: ["just-kids", "sweetbitter", "my-year-of-rest-and-relaxation", "severance", "conversations-with-friends", "book-lovers"], palette: "#d9d2c6" },
  { slug: "female-rage", title: "female rage", line: "she's not crazy. she's correct.",
    description: "Women who were told to be quiet and decided not to. Witches, governesses, narrators with very sharp thoughts.",
    photos: ["candleAmber", "seaRocks", "bedDark", "candle", "rainAmber"], books: ["circe", "jane-eyre", "the-house-of-mirth", "eileen", "mexican-gothic", "the-bell-jar", "bunny"], palette: "#e7cfc4" },
  { slug: "clean-girl-complicated-thoughts", title: "clean girl, complicated thoughts", line: "slicked back bun. spiraling internally.",
    description: "Everything looks put together. Inside, it's a lot. Quiet, polished books with something unsettling underneath.",
    photos: ["matcha", "bedLinen", "matchaHand", "tulips", "coffeeGlasses"], books: ["convenience-store-woman", "klara-and-the-sun", "my-year-of-rest-and-relaxation", "conversations-with-friends", "the-bell-jar", "eileen"], palette: "#e6e2d3" },
  { slug: "rainy-new-york-afternoons", title: "rainy new york afternoons", line: "umbrella by the door. nowhere to be.",
    description: "Gray skies over the avenues, a window seat, the radiator clanking. Books that make the city feel like a story you're inside.",
    photos: ["rainCity", "rainWindow", "nycWalk", "rainSill", "coffeeOnPages"], books: ["a-little-life", "severance", "the-age-of-innocence", "the-house-of-mirth", "just-kids", "the-bell-jar", "tomorrow-and-tomorrow", "the-great-gatsby"], palette: "#d6d6d0" },
  { slug: "somewhere-in-europe", title: "somewhere in europe", line: "a café table, a second espresso, no plans.",
    description: "Striped awnings, train windows, long lunches. For when you want to be anywhere but here.",
    photos: ["parisBistro", "parisCafe", "parisSun", "parisStreet", "parisRed"], books: ["call-me-by-your-name", "madonna-in-a-fur-coat", "addie-larue", "mrs-dalloway", "pride-and-prejudice", "the-picture-of-dorian-gray"], palette: "#efe2c4" },
  { slug: "romanticizing-solitude", title: "romanticizing solitude", line: "alone, but make it cinematic.",
    description: "Not lonely. Alone, on purpose. A mountain lodge, an island, a house of endless halls. Books for the joy of your own company.",
    photos: ["curtains", "seaReader", "driedFlowers", "candleGlass", "windowReader"], books: ["the-wall", "piranesi", "circe", "i-who-have-never-known-men", "frankenstein", "the-awakening"], palette: "#ebe3d6" },
  { slug: "emotionally-devastating", title: "emotionally devastating", line: "you will need to lie on the floor afterward.",
    description: "The ones people warn you about. Clear your weekend and keep the tissues close.",
    photos: ["candle", "rainAmber", "bedHiding", "candleGlass", "rainSill"], books: ["a-little-life", "the-song-of-achilles", "klara-and-the-sun", "i-who-have-never-known-men", "crying-in-h-mart", "tomorrow-and-tomorrow"], palette: "#dcd3cf" },
  { slug: "girls-figuring-it-out", title: "girls figuring it out", line: "no five-year plan. just vibes and a library card.",
    description: "Twenty-something, a little lost, very much becoming. Books about first jobs, first cities and figuring out who you are.",
    photos: ["cafeReader", "nycTaxiGirl", "bedSmile", "coffeeBook", "nycTaxi"], books: ["sweetbitter", "conversations-with-friends", "the-bell-jar", "the-midnight-library", "convenience-store-woman", "the-awakening"], palette: "#f1e3c6" },
  { slug: "beautiful-chaos", title: "beautiful chaos", line: "it's a mess, but it's a gorgeous mess.",
    description: "Cults of beautiful people, fevered workshops, dragons. Books that are a little unhinged and fully committed.",
    photos: ["candlePink", "lilacs", "candleAmber", "bedDark", "seaRed"], books: ["bunny", "the-secret-history", "dracula", "fourth-wing", "wuthering-heights", "the-picture-of-dorian-gray", "daisy-jones"], palette: "#ecd3d3" },
  { slug: "coming-of-age", title: "coming of age", line: "the summer everything changed.",
    description: "First loves, best friends, the year you stopped being a kid. Books that feel like growing up all over again.",
    photos: ["sunflowers", "seaReader2", "wildflowers", "cafeReader2", "seaWall"], books: ["normal-people", "little-women", "anne-of-green-gables", "call-me-by-your-name", "tomorrow-and-tomorrow", "just-kids", "jane-eyre", "the-bell-jar"], palette: "#f0e6c8" },
  { slug: "delusional-romance", title: "delusional romance", line: "he's fictional. and? ",
    description: "Faerie courts, dragon riders, rivals in neighboring beach houses. Unrealistic standards, fully endorsed.",
    photos: ["candlePink", "lilacs", "teaFlowers", "bookFlowers", "candleAmber"], books: ["acotar", "fourth-wing", "beach-read", "book-lovers", "emma", "pride-and-prejudice", "addie-larue"], palette: "#f2dcd8" },
];

export const moodboardBySlug = (s: string) => moodboards.find((m) => m.slug === s);
