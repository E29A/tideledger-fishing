// Tideledger data: 5 waters, 36 species, 12 baits, 9 rods, orders and quests.
// Every name, colour and number here was invented for this game.
export const WATERS = [
  { id: "pier",    name: "Harbour Pier", short: "PIER",    depth: "shallow", tint: "#1b7f9e", note: "gulls, crates, easy first casts" },
  { id: "estuary", name: "Salt Estuary", short: "ESTUARY", depth: "muddy",   tint: "#2e8f7a", note: "tide pools and reed shadows" },
  { id: "reef",    name: "Coral Reef",   short: "REEF",    depth: "bright",  tint: "#1a9bb5", note: "colour, snags, quick bites" },
  { id: "deep",    name: "Deep Drop",    short: "DEEP",    depth: "abyss",   tint: "#14507e", note: "heavy fish, long fights" },
  { id: "night",   name: "Night Dock",   short: "NIGHT",   depth: "lamplit", tint: "#274b8f", note: "lamps, moths, pale hunters" },
];
// [name, waterIndex, rarity 0 common..4 legendary, baseKg, coinsPerKg, body, belly, fin, pattern, shape]
const S = (name, w, r, kg, price, body, belly, fin, pattern, shape) =>
  ({ name, water: w, rarity: r, kg, price, body, belly, fin, pattern, shape });
export const SPECIES = [
  S("Copper Minnow",   0, 0, 0.4,  18, "#d98a4b", "#f7e3b0", "#b85c28", "plain",   "slim"),
  S("Pier Perch",      0, 0, 0.9,  22, "#7fb069", "#eef3c0", "#4e7d3a", "bars",    "round"),
  S("Sardine Sprite",  0, 0, 0.3,  16, "#9fc5d8", "#ffffff", "#5d8aa8", "shine",   "slim"),
  S("Bucket Bream",    0, 1, 1.6,  30, "#c9a227", "#f6ead0", "#8f6f14", "bars",    "round"),
  S("Lantern Goby",    0, 1, 0.7,  34, "#e07a5f", "#ffe8d6", "#9c4a2f", "spots",   "round"),
  S("Harbour Pike",    0, 2, 3.4,  44, "#4f772d", "#d9ed92", "#31572c", "spots",   "long"),
  S("Golden Koi of Bram", 0, 4, 5.2, 140, "#f4b41a", "#fff3c4", "#d97c06", "shine", "round"),
  S("Mudskipper Duke", 1, 0, 0.5,  20, "#8a7967", "#e6dcc8", "#5d4f3d", "spots",   "round"),
  S("Reed Darter",     1, 0, 0.6,  21, "#5aa469", "#eaf7d3", "#2f6b3c", "bars",    "slim"),
  S("Tidepool Eel",    1, 1, 1.8,  36, "#4361ee", "#cdd7ff", "#2b2d8f", "plain",   "eel"),
  S("Saltmarsh Carp",  1, 1, 2.6,  32, "#b08968", "#f0e0cc", "#7f5539", "scales",  "round"),
  S("Glass Catfish",   1, 2, 2.2,  58, "#a8dadc", "#ffffff", "#457b9d", "shine",   "long"),
  S("Mangrove Jack",   1, 2, 4.1,  52, "#e76f51", "#ffe5d9", "#9d3b26", "bars",    "round"),
  S("Estuary Sturgeon",1, 3, 9.5,  74, "#6d6875", "#e8e4f0", "#3d405b", "scales",  "long"),
  S("Parrot Wrasse",   2, 0, 0.8,  28, "#06d6a0", "#d8fff2", "#ef476f", "bars",    "round"),
  S("Clown Cardinal",  2, 0, 0.4,  30, "#ff8c42", "#fff1e0", "#ffffff", "bars",    "slim"),
  S("Azure Damsel",    2, 1, 0.5,  38, "#118ab2", "#d6f4ff", "#ffd166", "plain",   "slim"),
  S("Coral Grouper",   2, 1, 3.8,  46, "#c1666b", "#f7dcc4", "#7d3c42", "spots",   "round"),
  S("Rainbow Runner",  2, 2, 2.9,  62, "#7209b7", "#e0aaff", "#4361ee", "shine",   "long"),
  S("Reef Shark Pup",  2, 3, 7.6,  82, "#8d99ae", "#edf2f4", "#4a5568", "plain",   "shark"),
  S("Sunset Anthias",  2, 2, 0.9,  68, "#ff5d8f", "#ffe0ec", "#ffb703", "shine",   "slim"),
  S("Abyss Lanternfish",3,1, 1.1,  56, "#3a506b", "#b8e0ff", "#5bc0be", "glow",    "round"),
  S("Velvet Cod",      3, 1, 4.6,  50, "#5e503f", "#e7d8c9", "#33261a", "spots",   "round"),
  S("Silver Hake",     3, 0, 1.9,  34, "#c0c8d0", "#ffffff", "#7d8590", "shine",   "long"),
  S("Oarfish Ribbon",  3, 3, 12.0, 96, "#d90429", "#ffe5ec", "#8d0801", "bars",    "eel"),
  S("Midnight Tuna",   3, 2, 11.5, 78, "#1d3557", "#a8dadc", "#457b9d", "shine",   "shark"),
  S("Giant Trevally",  3, 2, 8.8,  70, "#6a994e", "#e9f5db", "#386641", "plain",   "round"),
  S("Old One-Eye Marlin",3,4,18.0,160, "#023e8a", "#caf0f8", "#0096c7", "shine",  "shark"),
  S("Moon Mothfish",   4, 0, 0.6,  32, "#e0c3fc", "#ffffff", "#8e7cc3", "glow",    "slim"),
  S("Lamprey Lantern", 4, 1, 1.4,  48, "#ffd60a", "#fff8cc", "#e07a00", "glow",    "eel"),
  S("Dockside Catfish",4, 0, 2.4,  30, "#606c38", "#dde5b6", "#283618", "spots",   "long"),
  S("Ink Squidlet",    4, 1, 1.0,  44, "#5a189a", "#e0aaff", "#240046", "spots",   "round"),
  S("Phantom Ray",     4, 3, 6.4,  92, "#90e0ef", "#ffffff", "#0077b6", "glow",    "ray"),
  S("Starlight Koi",   4, 3, 3.1, 110, "#ffffff", "#ffe5f1", "#ff8fab", "glow",    "round"),
  S("Wreck Cod Captain",4,2, 5.5,  64, "#7f5539", "#e6ccb2", "#432818", "scales",  "round"),
  S("Comet Goldfish",  0, 2, 0.8,  72, "#fb8500", "#ffe8cc", "#ffb703", "shine",   "slim"),
];
export const RARITY = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
export const RARITY_COL = ["#8ecae6", "#7fb069", "#4361ee", "#9d4edd", "#ffb703"];
// [name, price for a pack of 5, biteSpeed, rarityBoost, favourite water or -1, colour]
const B = (name, price, speed, boost, fav, col) => ({ name, price, speed, boost, fav, col });
export const BAITS = [
  B("Crumb Ball",      4, 1.00, 0.00, -1, "#e9c46a"),
  B("Harbour Worm",    6, 1.15, 0.03,  0, "#e07a5f"),
  B("Shrimp Bits",     9, 1.25, 0.05,  2, "#ff9e9e"),
  B("Crab Paste", 10, 1.10, 0.09,  1, "#a98467"),
  B("Silver Spoon",14,1.30, 0.08,  0, "#d9d9d9"),
  B("Glow Grub",      16, 1.20, 0.12,  4, "#b8f135"),
  B("Coral Fly",      18, 1.35, 0.12,  2, "#ff5d8f"),
  B("Deep Squid",22,1.05, 0.18,  3, "#9d4edd"),
  B("Honey Dough",    12, 1.45, 0.04,  1, "#ffb703"),
  B("Moth Wing", 26, 1.25, 0.22,  4, "#e0c3fc"),
  B("Golden Corn",    30, 1.15, 0.28, -1, "#ffd60a"),
  B("Bram's Mash",40,1.50,0.36,-1, "#fb8500"),
];
// [name, price, castPower, tensionControl, reelSpeed, colour]
const R = (name, price, power, control, reel, col) => ({ name, price, power, control, reel, col });
export const RODS = [
  R("Driftwood Stick",   0, 0.80, 0.80, 0.85, "#a98467"),
  R("Cane Harbour", 60, 0.92, 0.92, 0.95, "#c9a227"),
  R("Bamboo Flex",     120, 1.00, 1.05, 1.00, "#7fb069"),
  R("Fibreglass Wave", 220, 1.10, 1.12, 1.10, "#118ab2"),
  R("Carbon Pier Pro", 380, 1.20, 1.22, 1.20, "#343a40"),
  R("Reef Runner",     560, 1.28, 1.32, 1.30, "#06d6a0"),
  R("Deep Winch Rod",820,1.38,1.42,1.38, "#023e8a"),
  R("Moonlight Silk",1150,1.48,1.55,1.48,"#e0c3fc"),
  R("Tideledger Legend",1600,1.62,1.72,1.62,"#ffb703"),
];
export const UPGRADES = [
  { id: "reel", name: "Reel gears", max: 5, base: 90,  note: "+12% reel speed per level" },
  { id: "line", name: "Braided line", max: 5, base: 80, note: "+14% line strength per level" },
  { id: "box",  name: "Ice box", max: 3, base: 110, note: "+10% sale price per level" },
];
export const WEATHERS = [
  { name: "Sunny", icon: "SUN", bite: 1.00, rare: 0.00, sky: ["#7ed6f7", "#dff7ff"] },
  { name: "Breezy", icon: "WIND", bite: 1.12, rare: 0.03, sky: ["#8fd0e8", "#e8fbff"] },
  { name: "Rain Shower", icon: "RAIN", bite: 1.30, rare: 0.06, sky: ["#7d9bb3", "#d7e6ef"] },
  { name: "Golden Calm", icon: "GOLD", bite: 0.92, rare: 0.12, sky: ["#ffd98a", "#fff3d6"] },
  { name: "Sea Mist", icon: "MIST", bite: 1.05, rare: 0.09, sky: ["#b8d4e3", "#f2f8fa"] },
];
export const TIDES = [
  { name: "High Tide", bite: 1.18, rare: 0.04 },
  { name: "Ebb Tide", bite: 1.00, rare: 0.02 },
  { name: "Low Tide", bite: 0.88, rare: 0.08 },
  { name: "Flood Tide", bite: 1.24, rare: 0.05 },
];
export const TIMES = ["Dawn", "Noon", "Dusk", "Night"];
export const ORDER_GIVERS = [
  "Chef Lina", "Innkeeper Rosa", "Ferryman Theo", "Baker June", "Doctor Wisp", "Captain Yara",
];
export const QUESTS = [
  { id: "q1", text: "Log 8 different species", target: 8, kind: "species", reward: 120 },
  { id: "q2", text: "Catch 25 fish in the season", target: 25, kind: "caught", reward: 180 },
  { id: "q3", text: "Land a fish over 8 kg", target: 8, kind: "heaviest", reward: 220 },
  { id: "q4", text: "Earn 900 coins from sales", target: 900, kind: "earned", reward: 260 },
  { id: "q5", text: "Find a shiny fish", target: 1, kind: "shiny", reward: 300 },
];
export const FISHER = "Wren Halloway";
export const HARBOUR_MASTER = "Old Bram Cask";
