// Trainer classes and their Pokemon teams
const TRAINERS_DATA = [
    {
        id: 1,
        name: 'Youngster Ben',
        class: 'Youngster',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/2.png',
        reward: 400,
        team: [
            { id: 19, level: 5 }, // Rattata
            { id: 16, level: 7 }  // Pidgey
        ]
    },
    {
        id: 2,
        name: 'Bug Catcher Rick',
        class: 'Bug Catcher',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/4.png',
        reward: 300,
        team: [
            { id: 10, level: 6 }, // Caterpie
            { id: 10, level: 6 }, // Caterpie
            { id: 13, level: 6 }  // Weedle
        ]
    },
    {
        id: 3,
        name: 'Lass Janice',
        class: 'Lass',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/5.png',
        reward: 450,
        team: [
            { id: 16, level: 9 }, // Pidgey
            { id: 19, level: 9 }  // Rattata
        ]
    },
    {
        id: 4,
        name: 'Youngster Calvin',
        class: 'Youngster',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/2.png',
        reward: 500,
        team: [
            { id: 21, level: 10 } // Spearow
        ]
    },
    {
        id: 5,
        name: 'Bug Catcher Sammy',
        class: 'Bug Catcher',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/4.png',
        reward: 350,
        team: [
            { id: 13, level: 7 }, // Weedle
            { id: 14, level: 9 }  // Kakuna
        ]
    },
    {
        id: 6,
        name: 'Lass Robin',
        class: 'Lass',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/5.png',
        reward: 600,
        team: [
            { id: 52, level: 12 } // Meowth
        ]
    },
    // Viridian City Gym - Brock (Rock-type leader)
    {
        id: 7,
        name: 'Gym Leader Brock',
        class: 'Gym Leader',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/7.png',
        reward: 1500,
        team: [
            { id: 74, level: 12 }, // Geodude
            { id: 95, level: 14 }  // Onix
        ],
        isGymLeader: true,
        badge: 'Boulder Badge'
    }
];

// Helper function to create trainer Pokemon from data
function createTrainerPokemon(pokemonData, trainerId) {
    const baseData = POKEMON_DATA.find(p => p.id === pokemonData.id);
    if (!baseData) return null;

    // Create a Pokemon with specific level (starts at level 5 by default)
    const pokemon = Pokemon.createWild(baseData);

    // Set the correct level
    const targetLevel = pokemonData.level;
    pokemon.level = targetLevel;

    // Store base stats (use baseHP from data)
    pokemon.baseHP = baseData.baseHP;

    // Recalculate stats based on actual level using proper formula
    pokemon.maxHP = Math.floor((baseData.baseHP * 2 * targetLevel) / 100) + targetLevel + 10;
    pokemon.currentHP = pokemon.maxHP;
    pokemon.attack = Math.floor((baseData.attack * 2 * targetLevel) / 100) + 5;
    pokemon.defense = Math.floor((baseData.defense * 2 * targetLevel) / 100) + 5;

    // Recalculate EXP requirements
    pokemon.exp = 0;
    pokemon.expToNextLevel = pokemon.calculateExpToNextLevel();

    // Mark as trainer's Pokemon
    pokemon.isTrainerPokemon = true;
    pokemon.trainerId = trainerId;

    return pokemon;
}
