class Pokemon {
    constructor(data, level = null) {
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.catchRate = data.catchRate;
        this.image = data.image;
        this.level = level || Math.floor(Math.random() * 10) + 1;
        this.caughtAt = null;

        // Stats
        this.baseHP = data.baseHP;
        this.attack = data.attack;
        this.defense = data.defense;
        this.moves = data.moves || [];

        // Calculate actual HP based on level
        this.maxHP = Math.floor((this.baseHP * 2 * this.level) / 100) + this.level + 10;
        this.currentHP = this.maxHP;
    }

    static createWild(data) {
        return new Pokemon(data);
    }

    static createFromCaught(pokemon) {
        const newPokemon = new Pokemon(pokemon, pokemon.level);
        newPokemon.caughtAt = pokemon.caughtAt || Date.now();
        newPokemon.currentHP = newPokemon.maxHP; // Restore to full HP
        return newPokemon;
    }

    markAsCaught() {
        this.caughtAt = Date.now();
    }

    takeDamage(damage) {
        this.currentHP = Math.max(0, this.currentHP - damage);
        return this.currentHP === 0;
    }

    heal() {
        this.currentHP = this.maxHP;
    }

    getHPPercentage() {
        return (this.currentHP / this.maxHP) * 100;
    }

    isFainted() {
        return this.currentHP <= 0;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            catchRate: this.catchRate,
            image: this.image,
            level: this.level,
            baseHP: this.baseHP,
            attack: this.attack,
            defense: this.defense,
            moves: this.moves,
            maxHP: this.maxHP,
            currentHP: this.currentHP,
            caughtAt: this.caughtAt
        };
    }
}
