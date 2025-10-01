class GameController {
    constructor() {
        // Models
        this.game = new Game();
        this.currentBattle = null;

        // Views
        this.mapView = new MapView('game-canvas');
        this.battleView = new BattleView();
        this.pokedexView = new PokedexView();
        this.uiView = new UIView();

        // State
        this.inBattle = false;
    }

    init() {
        this.game.generateMap();
        this.setupEventListeners();
        this.pokedexView.update(this.game.caughtPokemonIds);
        this.uiView.updateStepCounter(this.game.steps);
        this.mapView.render(this.game);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    handleKeyPress(e) {
        if (this.inBattle) return;

        let direction = null;

        switch(e.key) {
            case 'ArrowUp':
                direction = 'up';
                e.preventDefault();
                break;
            case 'ArrowDown':
                direction = 'down';
                e.preventDefault();
                break;
            case 'ArrowLeft':
                direction = 'left';
                e.preventDefault();
                break;
            case 'ArrowRight':
                direction = 'right';
                e.preventDefault();
                break;
            default:
                return;
        }

        const result = this.game.movePlayer(direction);

        if (result.moved) {
            // Check for pokeball reward
            if (this.game.shouldAwardPokeball()) {
                this.game.awardPokeball();
                this.uiView.showMessage(`You found a Pokéball! Total: ${this.game.pokeballs}`);
            }

            this.uiView.updateStepCounter(this.game.steps);

            // Check for wild Pokémon encounter
            if (result.isGrass) {
                this.checkEncounter();
            }

            this.mapView.render(this.game);
        }
    }

    checkEncounter() {
        if (Math.random() < 0.15) { // 15% encounter rate
            this.startBattle();
        }
    }

    startBattle() {
        this.inBattle = true;

        // Create wild pokemon
        const randomPokemonData = POKEMON_DATA[Math.floor(Math.random() * POKEMON_DATA.length)];
        const wildPokemon = Pokemon.createWild(randomPokemonData);

        // Create battle
        this.currentBattle = new Battle(wildPokemon);

        // Hide map, show battle
        this.mapView.hide();

        // Create battle controller
        const battleController = new BattleController(
            this.currentBattle,
            this.battleView,
            this.game,
            this.pokedexView,
            this.uiView,
            () => this.onBattleEnd()
        );

        battleController.start();
    }

    onBattleEnd() {
        this.inBattle = false;
        this.currentBattle = null;
        this.mapView.show();
    }
}
