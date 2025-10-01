class Pokemon {
    constructor(data, level = null) {
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.catchRate = data.catchRate;
        this.image = data.image;
        this.level = level || Math.floor(Math.random() * 10) + 1;
        this.caughtAt = null;
    }

    static createWild(data) {
        return new Pokemon(data);
    }

    static createFromCaught(pokemon) {
        const newPokemon = new Pokemon(pokemon, pokemon.level);
        newPokemon.caughtAt = pokemon.caughtAt || Date.now();
        return newPokemon;
    }

    markAsCaught() {
        this.caughtAt = Date.now();
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            catchRate: this.catchRate,
            image: this.image,
            level: this.level,
            caughtAt: this.caughtAt
        };
    }
}
