class Game {
    constructor() {
        this.tileSize = 32;
        this.mapWidth = 15;
        this.mapHeight = 15;
        this.player = {
            x: 7,
            y: 7,
            sprite: '🧍'
        };
        this.map = [];
        this.pokeballs = 50;
        this.steps = 0;
        this.caughtPokemonIds = new Set();
        this.caughtPokemonList = [];
    }

    generateMap() {
        this.map = [];
        for (let y = 0; y < this.mapHeight; y++) {
            this.map[y] = [];
            for (let x = 0; x < this.mapWidth; x++) {
                const isGrass = Math.random() < 0.3;
                this.map[y][x] = {
                    type: isGrass ? 'grass' : 'ground',
                    color: isGrass ? '#4a7c4e' : '#8b9e7d'
                };
            }
        }
        // Ensure player starting position is ground
        this.map[this.player.y][this.player.x].type = 'ground';
    }

    movePlayer(direction) {
        let newX = this.player.x;
        let newY = this.player.y;

        switch(direction) {
            case 'up':
                newY--;
                break;
            case 'down':
                newY++;
                break;
            case 'left':
                newX--;
                break;
            case 'right':
                newX++;
                break;
        }

        // Check boundaries
        if (newX >= 0 && newX < this.mapWidth && newY >= 0 && newY < this.mapHeight) {
            this.player.x = newX;
            this.player.y = newY;
            this.steps++;

            const isGrassTile = this.map[newY][newX].type === 'grass';
            return { moved: true, isGrass: isGrassTile };
        }

        return { moved: false, isGrass: false };
    }

    shouldAwardPokeball() {
        return this.steps % 100 === 0 && this.steps > 0;
    }

    awardPokeball() {
        this.pokeballs++;
    }

    usePokeball() {
        if (this.pokeballs > 0) {
            this.pokeballs--;
            return true;
        }
        return false;
    }

    catchPokemon(pokemon) {
        this.caughtPokemonIds.add(pokemon.id);
        this.caughtPokemonList.push(pokemon.toJSON());
    }

    hasCaughtPokemon() {
        return this.caughtPokemonList.length > 0;
    }

    getCaughtPokemon(index) {
        return this.caughtPokemonList[index];
    }
}
