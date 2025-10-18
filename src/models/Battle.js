class Battle {
    constructor(wildPokemon, trainer = null) {
        this.wildPokemon = wildPokemon;
        this.playerPokemon = null;
        this.mode = 'wild'; // 'wild' or 'fighting'
        this.isPlayerTurn = true;
        this.isActive = true;

        // Trainer battle properties
        this.trainer = trainer;
        this.isTrainerBattle = trainer !== null;
        this.trainerCurrentPokemonIndex = 0;
    }

    setPlayerPokemon(pokemon) {
        this.playerPokemon = Pokemon.createFromCaught(pokemon);
        this.mode = 'fighting';
    }

    attemptCatch() {
        // Catch rate influenced by HP
        const hpFactor = (this.wildPokemon.maxHP - this.wildPokemon.currentHP) / this.wildPokemon.maxHP;
        const adjustedCatchRate = this.wildPokemon.catchRate * (1 + hpFactor * 0.5);
        const caught = Math.random() < adjustedCatchRate;

        if (caught) {
            this.wildPokemon.markAsCaught();
        }

        return caught;
    }

    calculateDamage(attacker, defender, moveName) {
        const moveData = MOVES_DATA[moveName];
        if (!moveData || moveData.power === 0) {
            return { damage: 0, effectiveness: 1 };
        }

        // Simplified damage formula inspired by Pokémon
        const levelMultiplier = (2 * attacker.level) / 5 + 2;
        const attackRatio = attacker.attack / defender.defense;
        const baseDamage = (levelMultiplier * moveData.power * attackRatio) / 50 + 2;

        // Type effectiveness
        const effectiveness = getTypeEffectiveness(moveData.type, defender.type);

        // Add some randomness (85-100% of base damage)
        const randomFactor = 0.85 + Math.random() * 0.15;
        const damage = Math.floor(baseDamage * randomFactor * effectiveness);

        return {
            damage: Math.max(1, damage),
            effectiveness: effectiveness
        };
    }

    playerAttack(moveName) {
        if (!this.isPlayerTurn || !this.playerPokemon) {
            return { success: false };
        }

        const result = this.calculateDamage(this.playerPokemon, this.wildPokemon, moveName);
        const enemyFainted = this.wildPokemon.takeDamage(result.damage);

        this.isPlayerTurn = false;

        return {
            success: true,
            damage: result.damage,
            effectiveness: result.effectiveness,
            moveName,
            enemyFainted,
            enemyHP: this.wildPokemon.currentHP,
            enemyMaxHP: this.wildPokemon.maxHP
        };
    }

    enemyAttack() {
        if (!this.playerPokemon || this.isPlayerTurn) {
            return { success: false };
        }

        // Enemy picks a random move
        const moves = this.wildPokemon.moves;
        const randomMove = moves[Math.floor(Math.random() * moves.length)];

        const result = this.calculateDamage(this.wildPokemon, this.playerPokemon, randomMove);
        const playerFainted = this.playerPokemon.takeDamage(result.damage);

        this.isPlayerTurn = true;

        return {
            success: true,
            damage: result.damage,
            effectiveness: result.effectiveness,
            moveName: randomMove,
            playerFainted,
            playerHP: this.playerPokemon.currentHP,
            playerMaxHP: this.playerPokemon.maxHP
        };
    }

    canFight() {
        return this.playerPokemon !== null;
    }

    end() {
        this.isActive = false;
    }

    // Trainer battle methods
    hasNextTrainerPokemon() {
        if (!this.isTrainerBattle || !this.trainer) return false;
        return this.trainerCurrentPokemonIndex < this.trainer.team.length - 1;
    }

    sendNextTrainerPokemon() {
        if (!this.hasNextTrainerPokemon()) return null;

        this.trainerCurrentPokemonIndex++;
        const nextPokemonData = this.trainer.team[this.trainerCurrentPokemonIndex];
        this.wildPokemon = createTrainerPokemon(nextPokemonData, this.trainer.id);

        return this.wildPokemon;
    }

    getTrainerName() {
        return this.trainer ? this.trainer.name : null;
    }

    getReward() {
        return this.trainer ? this.trainer.reward : 0;
    }
}
