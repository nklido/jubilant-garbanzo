// Pokémon Moves Database
const MOVES_DATA = {
    // Normal type
    'Tackle': { type: 'Normal', power: 40, accuracy: 100 },
    'Scratch': { type: 'Normal', power: 40, accuracy: 100 },
    'Body Slam': { type: 'Normal', power: 85, accuracy: 100 },
    'Hyper Beam': { type: 'Normal', power: 150, accuracy: 90 },
    'Quick Attack': { type: 'Normal', power: 40, accuracy: 100 },

    // Fire type
    'Ember': { type: 'Fire', power: 40, accuracy: 100 },
    'Flamethrower': { type: 'Fire', power: 90, accuracy: 100 },
    'Fire Blast': { type: 'Fire', power: 110, accuracy: 85 },
    'Fire Punch': { type: 'Fire', power: 75, accuracy: 100 },

    // Water type
    'Water Gun': { type: 'Water', power: 40, accuracy: 100 },
    'Surf': { type: 'Water', power: 90, accuracy: 100 },
    'Hydro Pump': { type: 'Water', power: 110, accuracy: 80 },
    'Bubble': { type: 'Water', power: 40, accuracy: 100 },

    // Grass type
    'Vine Whip': { type: 'Grass', power: 45, accuracy: 100 },
    'Razor Leaf': { type: 'Grass', power: 55, accuracy: 95 },
    'Solar Beam': { type: 'Grass', power: 120, accuracy: 100 },
    'Absorb': { type: 'Grass', power: 20, accuracy: 100 },

    // Electric type
    'Thunder Shock': { type: 'Electric', power: 40, accuracy: 100 },
    'Thunderbolt': { type: 'Electric', power: 90, accuracy: 100 },
    'Thunder': { type: 'Electric', power: 110, accuracy: 70 },
    'Thunder Wave': { type: 'Electric', power: 0, accuracy: 90 },

    // Psychic type
    'Confusion': { type: 'Psychic', power: 50, accuracy: 100 },
    'Psychic': { type: 'Psychic', power: 90, accuracy: 100 },
    'Psybeam': { type: 'Psychic', power: 65, accuracy: 100 },

    // Fighting type
    'Karate Chop': { type: 'Fighting', power: 50, accuracy: 100 },
    'Low Kick': { type: 'Fighting', power: 50, accuracy: 100 },
    'Submission': { type: 'Fighting', power: 80, accuracy: 80 },

    // Poison type
    'Poison Sting': { type: 'Poison', power: 15, accuracy: 100 },
    'Sludge': { type: 'Poison', power: 65, accuracy: 100 },
    'Acid': { type: 'Poison', power: 40, accuracy: 100 },

    // Ground type
    'Dig': { type: 'Ground', power: 80, accuracy: 100 },
    'Earthquake': { type: 'Ground', power: 100, accuracy: 100 },

    // Flying type
    'Peck': { type: 'Flying', power: 35, accuracy: 100 },
    'Wing Attack': { type: 'Flying', power: 60, accuracy: 100 },

    // Bug type
    'Bug Bite': { type: 'Bug', power: 60, accuracy: 100 },
    'Leech Life': { type: 'Bug', power: 80, accuracy: 100 },

    // Rock type
    'Rock Throw': { type: 'Rock', power: 50, accuracy: 90 },
    'Rock Slide': { type: 'Rock', power: 75, accuracy: 90 },

    // Ghost type
    'Lick': { type: 'Ghost', power: 30, accuracy: 100 },
    'Shadow Ball': { type: 'Ghost', power: 80, accuracy: 100 },

    // Ice type
    'Ice Beam': { type: 'Ice', power: 90, accuracy: 100 },
    'Blizzard': { type: 'Ice', power: 110, accuracy: 70 },

    // Dragon type
    'Dragon Rage': { type: 'Dragon', power: 40, accuracy: 100 },
    'Dragon Claw': { type: 'Dragon', power: 80, accuracy: 100 }
};
