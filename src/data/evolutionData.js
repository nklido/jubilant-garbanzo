// Pokemon evolution data (only for Gen 1)
const EVOLUTION_DATA = {
    // Starter evolutions
    1: { evolvesTo: 2, level: 16 },    // Bulbasaur -> Ivysaur
    2: { evolvesTo: 3, level: 32 },    // Ivysaur -> Venusaur
    4: { evolvesTo: 5, level: 16 },    // Charmander -> Charmeleon
    5: { evolvesTo: 6, level: 36 },    // Charmeleon -> Charizard
    7: { evolvesTo: 8, level: 16 },    // Squirtle -> Wartortle
    8: { evolvesTo: 9, level: 36 },    // Wartortle -> Blastoise

    // Early route Pokemon
    10: { evolvesTo: 11, level: 7 },   // Caterpie -> Metapod
    11: { evolvesTo: 12, level: 10 },  // Metapod -> Butterfree
    13: { evolvesTo: 14, level: 7 },   // Weedle -> Kakuna
    14: { evolvesTo: 15, level: 10 },  // Kakuna -> Beedrill
    16: { evolvesTo: 17, level: 18 },  // Pidgey -> Pidgeotto
    17: { evolvesTo: 18, level: 36 },  // Pidgeotto -> Pidgeot
    19: { evolvesTo: 20, level: 20 },  // Rattata -> Raticate
    21: { evolvesTo: 22, level: 20 },  // Spearow -> Fearow

    // Common Pokemon
    23: { evolvesTo: 24, level: 22 },  // Ekans -> Arbok
    25: { evolvesTo: 26, level: 22 },  // Pikachu -> Raichu (level-based for simplicity)
    27: { evolvesTo: 28, level: 22 },  // Sandshrew -> Sandslash
    29: { evolvesTo: 30, level: 16 },  // Nidoran♀ -> Nidorina
    32: { evolvesTo: 33, level: 16 },  // Nidoran♂ -> Nidorino
    35: { evolvesTo: 36, level: 18 },  // Clefairy -> Clefable (level-based)
    37: { evolvesTo: 38, level: 18 },  // Vulpix -> Ninetales (level-based)
    39: { evolvesTo: 40, level: 18 },  // Jigglypuff -> Wigglytuff (level-based)
    41: { evolvesTo: 42, level: 22 },  // Zubat -> Golbat
    43: { evolvesTo: 44, level: 21 },  // Oddish -> Gloom
    46: { evolvesTo: 47, level: 24 },  // Paras -> Parasect
    48: { evolvesTo: 49, level: 31 },  // Venonat -> Venomoth
    50: { evolvesTo: 51, level: 26 },  // Diglett -> Dugtrio
    52: { evolvesTo: 53, level: 28 },  // Meowth -> Persian
    54: { evolvesTo: 55, level: 33 },  // Psyduck -> Golduck
    56: { evolvesTo: 57, level: 28 },  // Mankey -> Primeape
    58: { evolvesTo: 59, level: 34 },  // Growlithe -> Arcanine (level-based)
    60: { evolvesTo: 61, level: 25 },  // Poliwag -> Poliwhirl
    63: { evolvesTo: 64, level: 16 },  // Abra -> Kadabra
    64: { evolvesTo: 65, level: 38 },  // Kadabra -> Alakazam (level-based)
    66: { evolvesTo: 67, level: 28 },  // Machop -> Machoke
    67: { evolvesTo: 68, level: 40 },  // Machoke -> Machamp (level-based)
    69: { evolvesTo: 70, level: 21 },  // Bellsprout -> Weepinbell
    72: { evolvesTo: 73, level: 30 },  // Tentacool -> Tentacruel
    74: { evolvesTo: 75, level: 25 },  // Geodude -> Graveler
    75: { evolvesTo: 76, level: 40 },  // Graveler -> Golem (level-based)
    77: { evolvesTo: 78, level: 40 },  // Ponyta -> Rapidash
    79: { evolvesTo: 80, level: 37 },  // Slowpoke -> Slowbro
    81: { evolvesTo: 82, level: 30 },  // Magnemite -> Magneton
    84: { evolvesTo: 85, level: 31 },  // Doduo -> Dodrio
    86: { evolvesTo: 87, level: 34 },  // Seel -> Dewgong
    88: { evolvesTo: 89, level: 38 },  // Grimer -> Muk
    90: { evolvesTo: 91, level: 30 },  // Shellder -> Cloyster (level-based)
    92: { evolvesTo: 93, level: 25 },  // Gastly -> Haunter
    93: { evolvesTo: 94, level: 40 },  // Haunter -> Gengar (level-based)
    95: { evolvesTo: 208, level: 30 }, // Onix -> Steelix (if in game, level-based)
    96: { evolvesTo: 97, level: 26 },  // Drowzee -> Hypno
    98: { evolvesTo: 99, level: 28 },  // Krabby -> Kingler
    100: { evolvesTo: 101, level: 30 },// Voltorb -> Electrode
    102: { evolvesTo: 103, level: 26 },// Exeggcute -> Exeggutor (level-based)
    104: { evolvesTo: 105, level: 28 },// Cubone -> Marowak
    108: { evolvesTo: 463, level: 33 },// Lickitung -> Lickilicky (if in game)
    109: { evolvesTo: 110, level: 35 },// Koffing -> Weezing
    111: { evolvesTo: 112, level: 42 },// Rhyhorn -> Rhydon
    116: { evolvesTo: 117, level: 32 },// Horsea -> Seadra
    118: { evolvesTo: 119, level: 33 },// Goldeen -> Seaking
    120: { evolvesTo: 121, level: 30 },// Staryu -> Starmie (level-based)
    129: { evolvesTo: 130, level: 20 },// Magikarp -> Gyarados
    133: { evolvesTo: 134, level: 16 },// Eevee -> Vaporeon (first evolution, level-based)
    138: { evolvesTo: 139, level: 40 },// Omanyte -> Omastar
    140: { evolvesTo: 141, level: 40 },// Kabuto -> Kabutops
    147: { evolvesTo: 148, level: 30 },// Dratini -> Dragonair
    148: { evolvesTo: 149, level: 55 } // Dragonair -> Dragonite
};

function canEvolve(pokemonId, level) {
    const evolutionData = EVOLUTION_DATA[pokemonId];
    if (!evolutionData) return false;
    return level >= evolutionData.level;
}

function getEvolution(pokemonId) {
    const evolutionData = EVOLUTION_DATA[pokemonId];
    if (!evolutionData) return null;
    return evolutionData.evolvesTo;
}
