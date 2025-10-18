// Items that players can use
const ITEMS_DATA = {
    'Potion': {
        name: 'Potion',
        type: 'healing',
        effect: 'heal',
        value: 20,
        description: 'Restores 20 HP',
        price: 300
    },
    'Super Potion': {
        name: 'Super Potion',
        type: 'healing',
        effect: 'heal',
        value: 50,
        description: 'Restores 50 HP',
        price: 700
    },
    'Hyper Potion': {
        name: 'Hyper Potion',
        type: 'healing',
        effect: 'heal',
        value: 200,
        description: 'Restores 200 HP',
        price: 1200
    },
    'Revive': {
        name: 'Revive',
        type: 'revival',
        effect: 'revive',
        value: 0.5,
        description: 'Revives fainted Pokémon to 50% HP',
        price: 1500
    },
    'Rare Candy': {
        name: 'Rare Candy',
        type: 'level',
        effect: 'levelup',
        value: 1,
        description: 'Raises Pokémon level by 1',
        price: 5000
    },
    'Poké Ball': {
        name: 'Poké Ball',
        type: 'pokeball',
        effect: 'catch',
        value: 1,
        description: 'Used to catch wild Pokémon',
        price: 200
    }
};
