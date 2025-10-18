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
        this.bagView = new BagView();

        // State
        this.inBattle = false;
        this.bagOpen = false;
    }

    init() {
        this.game.generateMap();
        if (window.spritePreloader && typeof window.spritePreloader.preloadAll === 'function') {
            window.spritePreloader.preloadAll(POKEMON_DATA);
        }
        this.setupEventListeners();
        this.pokedexView.update(this.game.seenPokemonIds, this.game.caughtPokemonIds);
        this.uiView.updateStepCounter(this.game.steps, this.game.money);
        this.uiView.updateInventoryDisplay(this.game.inventory, this.game.pokeballs);
        this.mapView.render(this.game);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    handleKeyPress(e) {
        if (this.inBattle) return;

        // Handle bag toggle
        if (e.key === 'b' || e.key === 'B') {
            if (this.bagOpen) {
                this.closeBag();
            } else {
                this.openBag();
            }
            e.preventDefault();
            return;
        }

        // Don't move if bag is open
        if (this.bagOpen) return;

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
            // Check for trainer encounter first (highest priority)
            if (result.trainerEncounter) {
                this.startTrainerBattle(result.trainerEncounter);
                return;
            }

            // Check for pokeball reward
            if (this.game.shouldAwardPokeball()) {
                this.game.awardPokeball();
                this.uiView.showMessage(`You found a Pokéball! Total: ${this.game.pokeballs}`);
            }

            this.uiView.updateStepCounter(this.game.steps, this.game.money);
            this.uiView.updateInventoryDisplay(this.game.inventory, this.game.pokeballs);

            // Check for Pokémon Center
            if (result.isPokeCenter && this.game.hasCaughtPokemon()) {
                this.game.healAllPokemon();
                this.uiView.showMessage('Your Pokémon have been healed!');
            }

            // Check for wild Pokémon encounter (already determined by tile's encounterRate)
            if (result.hasEncounter) {
                this.startBattle();
            }

            this.mapView.render(this.game);
        }
    }

    startBattle() {
        this.inBattle = true;

        // Create wild pokemon
        const randomPokemonData = POKEMON_DATA[Math.floor(Math.random() * POKEMON_DATA.length)];
        const wildPokemon = Pokemon.createWild(randomPokemonData);

        // Mark as seen in Pokédex
        this.game.seenPokemon(wildPokemon);
        this.pokedexView.update(this.game.seenPokemonIds, this.game.caughtPokemonIds);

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

    startTrainerBattle(trainer) {
        this.inBattle = true;

        // Create first Pokemon from trainer's team
        const firstPokemonData = trainer.team[0];
        const firstPokemon = createTrainerPokemon(firstPokemonData, trainer.id);

        // Create battle with trainer
        this.currentBattle = new Battle(firstPokemon, trainer);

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

        battleController.startTrainerBattle();
    }

    onBattleEnd() {
        this.inBattle = false;
        this.currentBattle = null;
        this.mapView.show();
    }

    openBag() {
        if (!this.game.hasCaughtPokemon()) {
            this.uiView.showMessage('You have no Pokémon yet!');
            return;
        }

        this.bagOpen = true;
        this.bagView.show();
        this.bagView.displayItems(
            this.game.inventory,
            (itemName) => this.selectItem(itemName),
            () => this.closeBag()
        );
    }

    selectItem(itemName) {
        this.bagView.clearPokemonSelection();

        // Convert caught Pokemon data to Pokemon objects for display
        const pokemonList = this.game.caughtPokemonList.map(data =>
            Pokemon.createFromCaught(data)
        );

        this.bagView.displayPokemonSelection(
            pokemonList,
            (index) => this.useItemOnPokemon(itemName, index),
            () => {
                this.bagView.clearPokemonSelection();
                this.openBag();
            }
        );
    }

    useItemOnPokemon(itemName, pokemonIndex) {
        const pokemonData = this.game.getCaughtPokemon(pokemonIndex);
        const pokemon = Pokemon.createFromCaught(pokemonData);
        const result = this.game.useItem(itemName, pokemon);

        this.uiView.showMessage(result.message);

        if (result.success) {
            // Update the Pokemon in the caught list
            this.game.updateCaughtPokemon(pokemon);
            this.uiView.updateStepCounter(this.game.steps, this.game.money);
            this.uiView.updateInventoryDisplay(this.game.inventory, this.game.pokeballs);
            setTimeout(() => {
                this.closeBag();
            }, 1500);
        }
    }

    closeBag() {
        this.bagOpen = false;
        this.bagView.hide();
        this.bagView.clearPokemonSelection();
    }
}
