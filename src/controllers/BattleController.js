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
        // Filter out fainted Pokémon
        const healthyPokemon = this.game.caughtPokemonList.filter(p => p.currentHP > 0);

        if (healthyPokemon.length === 0) {
            this.battleView.setText('All your Pokémon have fainted!');
            setTimeout(() => {
                this.setupMainOptions();
                this.battleView.setText(`What will you do?`);
            }, 1500);
            return;
        }

        this.battleView.setText('Choose your Pokémon!');
        this.battleView.setupPokemonSelection(
            healthyPokemon,
            {
                onSelect: (index) => {
                    // Find the actual index in the full list
                    const pokemon = healthyPokemon[index];
                    const actualIndex = this.game.caughtPokemonList.findIndex(p =>
                        p.caughtAt === pokemon.caughtAt
                    );
                    this.selectPokemon(actualIndex);
                },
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

            // Show effectiveness message
            let effectivenessMsg = '';
            if (result.effectiveness > 1) effectivenessMsg = " It's super effective!";
            else if (result.effectiveness < 1 && result.effectiveness > 0) effectivenessMsg = " It's not very effective...";
            else if (result.effectiveness === 0) effectivenessMsg = " It doesn't affect the enemy!";

            this.battleView.setText(`It dealt ${result.damage} damage!${effectivenessMsg}`);

            setTimeout(() => {
                if (result.enemyFainted) {
                    this.battleView.setText(`Wild ${this.battle.wildPokemon.name} fainted!`);

                    // Award XP
                    const expGained = Math.floor(this.battle.wildPokemon.level * 50);
                    const levelsGained = this.battle.playerPokemon.gainExp(expGained);

                    setTimeout(() => {
                        this.battleView.setText(`${this.battle.playerPokemon.name} gained ${expGained} EXP!`);

                        if (levelsGained.length > 0) {
                            setTimeout(() => {
                                this.battleView.setText(`${this.battle.playerPokemon.name} grew to level ${this.battle.playerPokemon.level}!`);

                                setTimeout(() => {
                                    this.game.updateCaughtPokemon(this.battle.playerPokemon);
                                    this.endBattle();
                                }, 1500);
                            }, 1500);
                        } else {
                            setTimeout(() => {
                                this.game.updateCaughtPokemon(this.battle.playerPokemon);
                                this.endBattle();
                            }, 1500);
                        }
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

                // Show effectiveness message
                let effectivenessMsg = '';
                if (result.effectiveness > 1) effectivenessMsg = " It's super effective!";
                else if (result.effectiveness < 1 && result.effectiveness > 0) effectivenessMsg = " It's not very effective...";
                else if (result.effectiveness === 0) effectivenessMsg = " It doesn't affect your Pokémon!";

                this.battleView.setText(`It dealt ${result.damage} damage!${effectivenessMsg}`);

                setTimeout(() => {
                    if (result.playerFainted) {
                        this.battleView.setText(`${this.battle.playerPokemon.name} fainted!`);

                        setTimeout(() => {
                            this.game.updateCaughtPokemon(this.battle.playerPokemon);
                            this.battleView.setText('You lost the battle!');

                            setTimeout(() => {
                                this.endBattle();
                            }, 1500);
                        }, 1500);
                    } else {
                        // Back to player's turn
                        this.game.updateCaughtPokemon(this.battle.playerPokemon);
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
                    this.pokedexView.update(this.game.seenPokemonIds, this.game.caughtPokemonIds);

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
