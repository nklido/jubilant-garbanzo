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

    startTrainerBattle() {
        this.battleView.show();
        this.battleView.showTrainerSprite(this.battle.trainer.sprite);
        this.battleView.resetPlayerDisplay(this.game.pokeballs);

        const trainerName = this.battle.getTrainerName();
        this.battleView.setText(`${trainerName} wants to battle!`);

        setTimeout(() => {
            this.battleView.hideTrainerSprite();
            this.battleView.showWildPokemon(this.battle.wildPokemon);
            this.battleView.setText(`${trainerName} sent out ${this.battle.wildPokemon.name}!`);
            setTimeout(() => {
                this.handleFight();
            }, 1500);
        }, 1500);
    }

    setupMainOptions() {
        // Trainer battles: can't catch or flee
        if (this.battle.isTrainerBattle) {
            this.battleView.setupTrainerOptions({
                onFight: () => this.handleFight()
            });
        } else {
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
                    const pokemonName = this.battle.isTrainerBattle ? this.battle.wildPokemon.name : `Wild ${this.battle.wildPokemon.name}`;
                    this.battleView.setText(`${pokemonName} fainted!`);

                    // Award XP
                    const expGained = Math.floor(this.battle.wildPokemon.level * 50);
                    const expResult = this.battle.playerPokemon.gainExp(expGained);

                    setTimeout(() => {
                        this.battleView.setText(`${this.battle.playerPokemon.name} gained ${expGained} EXP!`);

                        const afterExpCallback = () => {
                            // Check for evolution
                            if (expResult.shouldEvolve) {
                                this.handleEvolution();
                            } else {
                                this.game.updateCaughtPokemon(this.battle.playerPokemon);

                                // Check if trainer has more Pokemon
                                if (this.battle.isTrainerBattle && this.battle.hasNextTrainerPokemon()) {
                                    this.sendNextTrainerPokemon();
                                } else {
                                    this.handleVictory();
                                }
                            }
                        };

                        if (expResult.levelsGained.length > 0) {
                            setTimeout(() => {
                                this.battleView.setText(`${this.battle.playerPokemon.name} grew to level ${this.battle.playerPokemon.level}!`);
                                setTimeout(afterExpCallback, 1500);
                            }, 1500);
                        } else {
                            setTimeout(afterExpCallback, 1500);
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
        const pokemonName = this.battle.isTrainerBattle ? this.battle.wildPokemon.name : `Wild ${this.battle.wildPokemon.name}`;
        this.battleView.setText(`${pokemonName}'s turn...`);

        setTimeout(() => {
            const result = this.battle.enemyAttack();

            if (!result.success) return;

            this.battleView.setText(`${pokemonName} used ${result.moveName}!`);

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

    sendNextTrainerPokemon() {
        const nextPokemon = this.battle.sendNextTrainerPokemon();
        const trainerName = this.battle.getTrainerName();

        this.battleView.setText(`${trainerName} sent out ${nextPokemon.name}!`);
        this.battleView.showWildPokemon(nextPokemon);

        setTimeout(() => {
            this.battleView.setText(`What will ${this.battle.playerPokemon.name} do?`);
            this.battleView.enableAllButtons();
        }, 1500);
    }

    handleEvolution() {
        this.battleView.setText(`What? ${this.battle.playerPokemon.name} is evolving!`);

        setTimeout(() => {
            const evolutionResult = this.battle.playerPokemon.evolve();

            if (evolutionResult) {
                this.battleView.showPlayerPokemon(this.battle.playerPokemon, this.game.pokeballs);
                this.battleView.setText(`${evolutionResult.oldName} evolved into ${evolutionResult.newName}!`);

                setTimeout(() => {
                    this.game.updateCaughtPokemon(this.battle.playerPokemon);
                    this.pokedexView.update(this.game.seenPokemonIds, this.game.caughtPokemonIds);

                    // Continue with battle flow
                    if (this.battle.isTrainerBattle && this.battle.hasNextTrainerPokemon()) {
                        this.sendNextTrainerPokemon();
                    } else {
                        this.handleVictory();
                    }
                }, 2000);
            } else {
                // Evolution failed, continue normally
                this.game.updateCaughtPokemon(this.battle.playerPokemon);

                if (this.battle.isTrainerBattle && this.battle.hasNextTrainerPokemon()) {
                    this.sendNextTrainerPokemon();
                } else {
                    this.handleVictory();
                }
            }
        }, 1500);
    }

    handleVictory() {
        if (this.battle.isTrainerBattle) {
            const trainerName = this.battle.getTrainerName();
            const reward = this.battle.getReward();

            this.battleView.setText(`You defeated ${trainerName}!`);

            setTimeout(() => {
                this.game.money += reward;
                this.game.defeatTrainer(this.battle.trainer.id);
                this.battleView.setText(`You won $${reward}!`);
                this.uiView.updateStepCounter(this.game.steps, this.game.money);

                setTimeout(() => {
                    this.endBattle();
                }, 2000);
            }, 1500);
        } else {
            // Wild battle - just end
            this.endBattle();
        }
    }

    endBattle() {
        this.battle.end();
        this.battleView.hide();
        this.onBattleEnd();
    }
}
