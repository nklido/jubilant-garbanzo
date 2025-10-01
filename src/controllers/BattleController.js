class BattleController {
    constructor(battle, battleView, game, pokedexView, uiView, onBattleEnd) {
        this.battle = battle;
        this.battleView = battleView;
        this.game = game;
        this.pokedexView = pokedexView;
        this.uiView = uiView;
        this.onBattleEnd = onBattleEnd;
    }

    start() {
        this.battleView.show();
        this.battleView.showWildPokemon(this.battle.wildPokemon);
        this.battleView.resetPlayerDisplay(this.game.pokeballs);
        this.setupMainOptions();
        this.battleView.setText(`A wild ${this.battle.wildPokemon.name} appeared!`);
    }

    setupMainOptions() {
        this.battleView.setupMainOptions(
            this.game.hasCaughtPokemon(),
            this.game.pokeballs,
            {
                onFight: () => this.handleFight(),
                onCatch: () => this.handleCatch(),
                onFlee: () => this.handleFlee()
            }
        );
    }

    handleFight() {
        this.battleView.setText('Choose your Pokémon!');
        this.battleView.setupPokemonSelection(
            this.game.caughtPokemonList,
            {
                onSelect: (index) => this.selectPokemon(index),
                onBack: () => {
                    this.setupMainOptions();
                    this.battleView.setText(`A wild ${this.battle.wildPokemon.name} appeared!`);
                }
            }
        );
    }

    selectPokemon(index) {
        const pokemon = this.game.getCaughtPokemon(index);
        this.battle.setPlayerPokemon(pokemon);
        this.battleView.showPlayerPokemon(this.battle.playerPokemon, this.game.pokeballs);
        this.battleView.setText(`Go! ${pokemon.name}!`);

        this.battleView.setupFightingOptions(this.battle.playerPokemon.moves, {
            onAttack: (moveName) => this.handleAttack(moveName),
            onBack: () => this.handleBackFromFighting()
        });
    }

    handleBackFromFighting() {
        // Return to main battle options
        this.battle.playerPokemon = null;
        this.battle.mode = 'wild';
        this.battleView.resetPlayerDisplay(this.game.pokeballs);
        this.setupMainOptions();
        this.battleView.setText(`What will you do?`);
    }

    handleAttack(moveName) {
        this.battleView.disableAllButtons();
        const result = this.battle.playerAttack(moveName);

        if (!result.success) return;

        this.battleView.setText(`${this.battle.playerPokemon.name} used ${result.moveName}!`);

        // Get move type for animation
        const moveData = MOVES_DATA[moveName];
        const moveType = moveData ? moveData.type : 'Normal';

        // Animate player attack
        setTimeout(() => {
            this.battleView.animatePlayerAttack(moveType);
        }, 300);

        // Show damage after attack animation
        setTimeout(() => {
            this.battleView.updateEnemyHP(this.battle.wildPokemon);
            this.battleView.setText(`It dealt ${result.damage} damage!`);

            setTimeout(() => {
                if (result.enemyFainted) {
                    this.battleView.setText(`Wild ${this.battle.wildPokemon.name} fainted!`);

                    setTimeout(() => {
                        this.battleView.setText('You won the battle!');

                        setTimeout(() => {
                            this.endBattle();
                        }, 1500);
                    }, 1500);
                } else {
                    // Enemy's turn
                    this.handleEnemyTurn();
                }
            }, 1500);
        }, 1200);
    }

    handleEnemyTurn() {
        this.battleView.setText(`Wild ${this.battle.wildPokemon.name}'s turn...`);

        setTimeout(() => {
            const result = this.battle.enemyAttack();

            if (!result.success) return;

            this.battleView.setText(`Wild ${this.battle.wildPokemon.name} used ${result.moveName}!`);

            // Get move type for animation
            const moveData = MOVES_DATA[result.moveName];
            const moveType = moveData ? moveData.type : 'Normal';

            // Animate enemy attack
            setTimeout(() => {
                this.battleView.animateEnemyAttack(moveType);
            }, 300);

            // Show damage after attack animation
            setTimeout(() => {
                this.battleView.updatePlayerHP(this.battle.playerPokemon);
                this.battleView.setText(`It dealt ${result.damage} damage!`);

                setTimeout(() => {
                    if (result.playerFainted) {
                        this.battleView.setText(`${this.battle.playerPokemon.name} fainted!`);

                        setTimeout(() => {
                            this.battleView.setText('You lost the battle!');

                            setTimeout(() => {
                                this.endBattle();
                            }, 1500);
                        }, 1500);
                    } else {
                        // Back to player's turn
                        this.battleView.setText(`What will ${this.battle.playerPokemon.name} do?`);
                        this.battleView.enableAllButtons();
                    }
                }, 1500);
            }, 1200);
        }, 1000);
    }

    handleCatch() {
        if (!this.game.usePokeball()) return;

        this.battleView.resetPlayerDisplay(this.game.pokeballs);
        this.battleView.setText('You threw a Pokéball...');
        this.battleView.disableAllButtons();

        // Show and animate pokeball throw
        this.battleView.showPokeball();
        this.battleView.animatePokeballThrow();

        // After throw animation
        setTimeout(() => {
            this.battleView.animatePokeballShake();
            this.battleView.hideEnemySprite();
            this.battleView.setText('...');

            // After shake animation
            setTimeout(() => {
                const caught = this.battle.attemptCatch();

                if (caught) {
                    this.battleView.animatePokeballCaught();
                    this.battleView.setText(`Gotcha! ${this.battle.wildPokemon.name} was caught!`);
                    this.game.catchPokemon(this.battle.wildPokemon);
                    this.pokedexView.update(this.game.caughtPokemonIds);

                    setTimeout(() => {
                        this.battleView.clearPokeballAnimations();
                        this.battleView.hidePokeball();
                        this.battleView.showEnemySprite();
                        this.endBattle();
                    }, 1000);
                } else {
                    this.battleView.animatePokeballBreakFree();
                    this.battleView.setText(`Oh no! ${this.battle.wildPokemon.name} broke free!`);
                    this.battleView.showEnemySprite();
                    this.battleView.shakeEnemySprite();

                    setTimeout(() => {
                        this.battleView.clearPokeballAnimations();
                        this.battleView.hidePokeball();

                        setTimeout(() => {
                            this.battleView.setText(`What will you do?`);
                            this.setupMainOptions();
                        }, 500);
                    }, 500);
                }
            }, 1000);
        }, 800);
    }

    handleFlee() {
        this.battleView.setText('You fled safely!');

        setTimeout(() => {
            this.endBattle();
        }, 1000);
    }

    endBattle() {
        this.battle.end();
        this.battleView.hide();
        this.onBattleEnd();
    }
}
