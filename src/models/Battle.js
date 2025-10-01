class Battle {
    constructor(wildPokemon) {
        this.wildPokemon = wildPokemon;
        this.playerPokemon = null;
        this.mode = 'wild'; // 'wild' or 'fighting'
        this.isPlayerTurn = true;
        this.isActive = true;
    }

    setPlayerPokemon(pokemon) {
        this.playerPokemon = Pokemon.createFromCaught(pokemon);
        this.mode = 'fighting';
    }

    attemptCatch() {
        const catchChance = this.wildPokemon.catchRate;
        const caught = Math.random() < catchChance;

        if (caught) {
            this.wildPokemon.markAsCaught();
        }

        return caught;
    }

    playerAttack() {
        if (!this.isPlayerTurn || !this.playerPokemon) {
            return { success: false };
        }

        this.isPlayerTurn = false;
        // Simplified: enemy always faints
        return { success: true, enemyFainted: true };
    }

    enemyAttack() {
        if (!this.playerPokemon) {
            return { success: false };
        }

        // Simplified: player pokemon always faints
        this.isPlayerTurn = true;
        return { success: true, playerFainted: true };
    }

    canFight() {
        return this.playerPokemon !== null;
    }

    end() {
        this.isActive = false;
    }
}
