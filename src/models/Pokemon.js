class Pokemon {
    constructor(data, level = null, exp = 0) {
        this.id = data.id;
        this.name = data.name;
        this.type = data.type;
        this.catchRate = data.catchRate;
        this.image = data.image;
        this.level = level || Math.floor(Math.random() * 10) + 1;
        this.exp = exp;
        this.expToNextLevel = this.calculateExpToNextLevel();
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

    calculateExpToNextLevel() {
        // Medium Fast growth rate (like most Pokémon)
        return Math.pow(this.level + 1, 3);
    }

    static createWild(data) {
        return new Pokemon(data);
    }

    static createFromCaught(pokemon) {
        const newPokemon = new Pokemon(pokemon, pokemon.level, pokemon.exp || 0);
        newPokemon.caughtAt = pokemon.caughtAt || Date.now();
        newPokemon.currentHP = pokemon.currentHP || newPokemon.maxHP;
        newPokemon.attack = pokemon.attack;
        newPokemon.defense = pokemon.defense;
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

    gainExp(amount) {
        this.exp += amount;
        const levelsGained = [];
        let shouldEvolve = false;

        while (this.exp >= this.expToNextLevel) {
            this.exp -= this.expToNextLevel;
            this.levelUp();
            levelsGained.push(this.level);

            // Check if can evolve after level up
            if (typeof canEvolve !== 'undefined' && canEvolve(this.id, this.level)) {
                shouldEvolve = true;
            }
        }

        return { levelsGained, shouldEvolve };
    }

    levelUp() {
        this.level++;
        const oldMaxHP = this.maxHP;

        // Recalculate stats
        this.maxHP = Math.floor((this.baseHP * 2 * this.level) / 100) + this.level + 10;
        this.currentHP += (this.maxHP - oldMaxHP); // Heal by the HP gained
        this.attack = Math.floor(this.attack * 1.05);
        this.defense = Math.floor(this.defense * 1.05);
        this.expToNextLevel = this.calculateExpToNextLevel();
    }

    evolve() {
        if (typeof getEvolution === 'undefined') return null;

        const evolutionId = getEvolution(this.id);
        if (!evolutionId) return null;

        const newSpeciesData = POKEMON_DATA.find(p => p.id === evolutionId);
        if (!newSpeciesData) return null;

        // Keep current stats but update to new species
        const oldName = this.name;
        this.id = newSpeciesData.id;
        this.name = newSpeciesData.name;
        this.type = newSpeciesData.type;
        this.image = newSpeciesData.image;

        // Recalculate base stats with evolution boost
        this.baseHP = newSpeciesData.baseHP;
        const oldMaxHP = this.maxHP;
        this.maxHP = Math.floor((newSpeciesData.baseHP * 2 * this.level) / 100) + this.level + 10;
        this.currentHP += (this.maxHP - oldMaxHP); // Heal by HP difference

        this.attack = Math.floor((newSpeciesData.attack * 2 * this.level) / 100) + 5;
        this.defense = Math.floor((newSpeciesData.defense * 2 * this.level) / 100) + 5;
        this.moves = newSpeciesData.moves;

        return { oldName, newName: this.name };
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            catchRate: this.catchRate,
            image: this.image,
            level: this.level,
            exp: this.exp,
            expToNextLevel: this.expToNextLevel,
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
