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
        this.battleView.showPlayerPokemon(pokemon, this.game.pokeballs);
        this.battleView.setText(`Go! ${pokemon.name}!`);

        this.battleView.setupFightingOptions({
            onAttack: () => this.handleAttack()
        });
    }

    handleAttack() {
        this.battleView.disableAllButtons();
        const result = this.battle.playerAttack();

        if (!result.success) return;

        this.battleView.setText(`${this.battle.playerPokemon.name} attacks!`);

        setTimeout(() => {
            this.battleView.setText(`Wild ${this.battle.wildPokemon.name} fainted!`);

            setTimeout(() => {
                this.battleView.setText('You won the battle!');

                setTimeout(() => {
                    this.endBattle();
                }, 1500);
            }, 1500);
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
