// Pokémon Database (using PokeAPI for images)
const POKEMON_DATA = [
    { id: 4, name: 'Charmander', type: 'Fire', catchRate: 0.3, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png' },
    { id: 7, name: 'Squirtle', type: 'Water', catchRate: 0.3, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png' },
    { id: 1, name: 'Bulbasaur', type: 'Grass', catchRate: 0.3, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png' },
    { id: 25, name: 'Pikachu', type: 'Electric', catchRate: 0.25, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png' },
    { id: 39, name: 'Jigglypuff', type: 'Normal', catchRate: 0.4, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/39.png' },
    { id: 74, name: 'Geodude', type: 'Rock', catchRate: 0.35, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/74.png' },
    { id: 41, name: 'Zubat', type: 'Flying', catchRate: 0.45, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/41.png' },
    { id: 52, name: 'Meowth', type: 'Normal', catchRate: 0.4, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/52.png' },
    { id: 54, name: 'Psyduck', type: 'Water', catchRate: 0.35, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/54.png' },
    { id: 19, name: 'Rattata', type: 'Normal', catchRate: 0.5, image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/19.png' }
];
