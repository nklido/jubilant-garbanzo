class Game {
    constructor() {
        this.tileSize = 32;
        this.mapWidth = 50;
        this.mapHeight = 50;
        this.viewportWidth = 15;
        this.viewportHeight = 15;
        this.player = {
            x: 22,
            y: 42,
            sprite: '🧍',
            direction: 'down',
            animationFrame: 0,
            isMoving: false
        };
        this.camera = {
            x: 0,
            y: 0
        };
        this.map = [];
        this.pokeballs = 50;
        this.steps = 0;
        this.money = 3000; // Starting money
        this.caughtPokemonIds = new Set();
        this.seenPokemonIds = new Set();
        this.caughtPokemonList = [];

        // Inventory system
        this.inventory = {
            'Potion': 5,
            'Super Potion': 0,
            'Hyper Potion': 0,
            'Revive': 0,
            'Rare Candy': 0
        };

        // Trainer tracking
        this.defeatedTrainerIds = new Set();
        this.trainers = [];

        // Load saved game if exists
        this.loadGame();

        this.updateCamera();
    }

    updateCamera() {
        // Center camera on player
        this.camera.x = Math.max(0, Math.min(
            this.player.x - Math.floor(this.viewportWidth / 2),
            this.mapWidth - this.viewportWidth
        ));
        this.camera.y = Math.max(0, Math.min(
            this.player.y - Math.floor(this.viewportHeight / 2),
            this.mapHeight - this.viewportHeight
        ));
    }

    generateMap() {
        this.map = [];

        // Initialize with ground
        for (let y = 0; y < this.mapHeight; y++) {
            this.map[y] = [];
            for (let x = 0; x < this.mapWidth; x++) {
                this.map[y][x] = {
                    type: 'ground',
                    color: '#8b9e7d',
                    walkable: true,
                    encounterRate: 0
                };
            }
        }

        // Build fixed map from regions
        this.buildFixedMap();
    }

    buildFixedMap() {
        const tileConfig = {
            0: { type: 'grass', color: '#8b9e7d', walkable: true, encounterRate: 0 },
            1: { type: 'path', color: '#d4c5a9', walkable: true, encounterRate: 0 },
            2: { type: 'water', color: '#4a90e2', walkable: false, encounterRate: 0 },
            3: { type: 'tree', color: '#2d5016', walkable: false, encounterRate: 0 },
            4: { type: 'house', color: '#8B4513', walkable: false, encounterRate: 0 },
            5: { type: 'pokecenter', color: '#ff6b6b', walkable: true, encounterRate: 0, isPokeCenter: true },
            6: { type: 'flower', color: '#ffb6c1', walkable: true, encounterRate: 0 },
            7: { type: 'tall-grass', color: '#4a7c4e', walkable: true, encounterRate: 0.15 },
            8: { type: 'mart', color: '#4169e1', walkable: false, encounterRate: 0 },
            9: { type: 'gym', color: '#ffd700', walkable: false, encounterRate: 0 },
            10: { type: 'sign', color: '#654321', walkable: false, encounterRate: 0 }
        };

        // Place each region
        if (typeof FIXED_MAP !== 'undefined') {
            FIXED_MAP.regions.forEach(region => {
                for (let y = 0; y < region.height; y++) {
                    for (let x = 0; x < region.width; x++) {
                        const mapX = region.x + x;
                        const mapY = region.y + y;

                        if (mapX >= 0 && mapX < this.mapWidth && mapY >= 0 && mapY < this.mapHeight) {
                            const tileType = region.layout[y][x];
                            const config = tileConfig[tileType];
                            if (config) {
                                this.map[mapY][mapX] = { ...config };
                            }
                        }
                    }
                }

                // Place trainers from this region
                if (region.trainers && typeof TRAINERS_DATA !== 'undefined') {
                    region.trainers.forEach(trainerPos => {
                        const trainerData = TRAINERS_DATA.find(t => t.id === trainerPos.trainerId);
                        if (trainerData) {
                            this.trainers.push({
                                ...trainerData,
                                x: trainerPos.x,
                                y: trainerPos.y
                            });
                        }
                    });
                }
            });
        }
    }

    generateLakes(count) {
        for (let i = 0; i < count; i++) {
            const centerX = Math.floor(Math.random() * (this.mapWidth - 10)) + 5;
            const centerY = Math.floor(Math.random() * (this.mapHeight - 10)) + 5;
            const radius = Math.floor(Math.random() * 4) + 3;

            for (let y = centerY - radius; y <= centerY + radius; y++) {
                for (let x = centerX - radius; x <= centerX + radius; x++) {
                    if (x >= 0 && x < this.mapWidth && y >= 0 && y < this.mapHeight) {
                        const dist = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
                        if (dist < radius) {
                            this.map[y][x] = {
                                type: 'water',
                                color: '#4a90e2',
                                walkable: false,
                                encounterRate: 0
                            };
                        }
                    }
                }
            }
        }
    }

    generatePaths() {
        // Horizontal path
        const pathY = Math.floor(this.mapHeight / 2);
        for (let x = 0; x < this.mapWidth; x++) {
            if (this.map[pathY][x].type !== 'water') {
                this.map[pathY][x] = {
                    type: 'path',
                    color: '#d4c5a9',
                    walkable: true,
                    encounterRate: 0
                };
            }
        }

        // Vertical path
        const pathX = Math.floor(this.mapWidth / 2);
        for (let y = 0; y < this.mapHeight; y++) {
            if (this.map[y][pathX].type !== 'water') {
                this.map[y][pathX] = {
                    type: 'path',
                    color: '#d4c5a9',
                    walkable: true,
                    encounterRate: 0
                };
            }
        }
    }

    generateHouses(count) {
        for (let i = 0; i < count; i++) {
            const x = Math.floor(Math.random() * (this.mapWidth - 4)) + 2;
            const y = Math.floor(Math.random() * (this.mapHeight - 4)) + 2;

            // 3x3 house
            for (let dy = 0; dy < 3; dy++) {
                for (let dx = 0; dx < 3; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx < this.mapWidth && ny < this.mapHeight) {
                        this.map[ny][nx] = {
                            type: 'house',
                            color: '#8B4513',
                            walkable: false,
                            encounterRate: 0
                        };
                    }
                }
            }

            // Door (walkable center bottom)
            if (y + 2 < this.mapHeight) {
                this.map[y + 2][x + 1] = {
                    type: 'door',
                    color: '#654321',
                    walkable: true,
                    encounterRate: 0
                };
            }
        }
    }

    generatePokemonCenters(count) {
        for (let i = 0; i < count; i++) {
            const x = Math.floor(Math.random() * (this.mapWidth - 4)) + 2;
            const y = Math.floor(Math.random() * (this.mapHeight - 4)) + 2;

            // 3x3 Pokémon Center (red roof)
            for (let dy = 0; dy < 3; dy++) {
                for (let dx = 0; dx < 3; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx < this.mapWidth && ny < this.mapHeight) {
                        this.map[ny][nx] = {
                            type: 'pokecenter',
                            color: '#ff6b6b',
                            walkable: false,
                            encounterRate: 0,
                            isPokeCenter: true
                        };
                    }
                }
            }

            // Door (walkable center bottom)
            if (y + 2 < this.mapHeight) {
                this.map[y + 2][x + 1] = {
                    type: 'pokecenter-door',
                    color: '#ff5252',
                    walkable: true,
                    encounterRate: 0,
                    isPokeCenter: true
                };
            }
        }
    }

    generateGrass() {
        for (let y = 0; y < this.mapHeight; y++) {
            for (let x = 0; x < this.mapWidth; x++) {
                if (this.map[y][x].type === 'ground' && Math.random() < 0.35) {
                    this.map[y][x] = {
                        type: 'grass',
                        color: '#4a7c4e',
                        walkable: true,
                        encounterRate: 0.15
                    };
                }
            }
        }
    }

    generateTrees() {
        for (let i = 0; i < 30; i++) {
            const x = Math.floor(Math.random() * this.mapWidth);
            const y = Math.floor(Math.random() * this.mapHeight);

            if (this.map[y][x].type === 'ground' || this.map[y][x].type === 'grass') {
                this.map[y][x] = {
                    type: 'tree',
                    color: '#2d5016',
                    walkable: false,
                    encounterRate: 0
                };
            }
        }
    }

    generateFlowers() {
        for (let i = 0; i < 50; i++) {
            const x = Math.floor(Math.random() * this.mapWidth);
            const y = Math.floor(Math.random() * this.mapHeight);

            if (this.map[y][x].type === 'ground') {
                this.map[y][x] = {
                    type: 'flower',
                    color: '#ffb6c1',
                    walkable: true,
                    encounterRate: 0
                };
            }
        }
    }

    clearAreaAround(x, y, radius) {
        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx >= 0 && nx < this.mapWidth && ny >= 0 && ny < this.mapHeight) {
                    this.map[ny][nx] = {
                        type: 'ground',
                        color: '#8b9e7d',
                        walkable: true,
                        encounterRate: 0
                    };
                }
            }
        }
    }

    movePlayer(direction) {
        let newX = this.player.x;
        let newY = this.player.y;

        // Update player direction
        this.player.direction = direction;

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

        // Check boundaries and walkability
        if (newX >= 0 && newX < this.mapWidth && newY >= 0 && newY < this.mapHeight) {
            const targetTile = this.map[newY][newX];

            if (targetTile.walkable) {
                this.player.x = newX;
                this.player.y = newY;
                this.steps++;

                // Trigger walking animation
                this.player.isMoving = true;
                this.player.animationFrame = (this.player.animationFrame + 1) % 4;

                // Reset moving state after a short delay
                setTimeout(() => {
                    this.player.isMoving = false;
                }, 150);

                this.updateCamera();

                // Save game every 10 steps
                if (this.steps % 10 === 0) {
                    this.saveGame();
                }

                const encounterRate = targetTile.encounterRate || 0;
                const hasEncounter = encounterRate > 0 && Math.random() < encounterRate;
                const isPokeCenter = targetTile.isPokeCenter || false;

                // Check for trainer encounter
                const trainerEncounter = this.checkTrainerEncounter(newX, newY);

                return { moved: true, hasEncounter, isPokeCenter, trainerEncounter };
            }
        }

        return { moved: false, hasEncounter: false, isPokeCenter: false, trainerEncounter: null };
    }

    checkTrainerEncounter(x, y) {
        for (let trainer of this.trainers) {
            // Check if player walked into trainer's position
            if (trainer.x === x && trainer.y === y) {
                // Check if not already defeated
                if (!this.defeatedTrainerIds.has(trainer.id)) {
                    return trainer;
                }
            }
        }
        return null;
    }

    defeatTrainer(trainerId) {
        this.defeatedTrainerIds.add(trainerId);
        this.saveGame();
    }

    shouldAwardPokeball() {
        return this.steps % 100 === 0 && this.steps > 0;
    }

    awardPokeball() {
        this.pokeballs++;
        this.saveGame();
    }

    usePokeball() {
        if (this.pokeballs > 0) {
            this.pokeballs--;
            this.saveGame();
            return true;
        }
        return false;
    }

    catchPokemon(pokemon) {
        this.caughtPokemonIds.add(pokemon.id);
        this.caughtPokemonList.push(pokemon.toJSON());
        this.saveGame();
    }

    seenPokemon(pokemon) {
        // Add to seen set when encountered
        if (!this.seenPokemonIds) {
            this.seenPokemonIds = new Set();
        }
        this.seenPokemonIds.add(pokemon.id);
        this.saveGame();
    }

    updateCaughtPokemon(pokemon) {
        // Update stats of caught Pokémon after battle
        const index = this.caughtPokemonList.findIndex(p => p.caughtAt === pokemon.caughtAt);
        if (index !== -1) {
            this.caughtPokemonList[index] = pokemon.toJSON();
            this.saveGame();
        }
    }

    healAllPokemon() {
        this.caughtPokemonList.forEach(pokemon => {
            pokemon.currentHP = pokemon.maxHP;
        });
        this.saveGame();
    }

    hasCaughtPokemon() {
        return this.caughtPokemonList.length > 0;
    }

    getCaughtPokemon(index) {
        return this.caughtPokemonList[index];
    }

    hasHealthyPokemon() {
        return this.caughtPokemonList.some(p => p.currentHP > 0);
    }

    useItem(itemName, pokemon) {
        if (!this.inventory[itemName] || this.inventory[itemName] <= 0) {
            return { success: false, message: "You don't have any " + itemName };
        }

        const item = ITEMS_DATA[itemName];
        if (!item) return { success: false, message: 'Invalid item' };

        let message = '';
        let success = false;

        switch(item.effect) {
            case 'heal':
                if (pokemon.currentHP >= pokemon.maxHP) {
                    return { success: false, message: `${pokemon.name} already has full HP!` };
                }
                const healAmount = Math.min(item.value, pokemon.maxHP - pokemon.currentHP);
                pokemon.currentHP += healAmount;
                message = `${pokemon.name} restored ${healAmount} HP!`;
                success = true;
                break;

            case 'revive':
                if (pokemon.currentHP > 0) {
                    return { success: false, message: `${pokemon.name} hasn't fainted!` };
                }
                pokemon.currentHP = Math.floor(pokemon.maxHP * item.value);
                message = `${pokemon.name} was revived!`;
                success = true;
                break;

            case 'levelup':
                pokemon.gainExp(pokemon.expToNextLevel);
                message = `${pokemon.name} grew to level ${pokemon.level}!`;
                success = true;
                break;
        }

        if (success) {
            this.inventory[itemName]--;
            this.updateCaughtPokemon(pokemon);
            this.saveGame();
        }

        return { success, message };
    }

    saveGame() {
        const saveData = {
            player: {
                x: this.player.x,
                y: this.player.y,
                direction: this.player.direction
            },
            pokeballs: this.pokeballs,
            money: this.money,
            steps: this.steps,
            inventory: this.inventory,
            caughtPokemonIds: Array.from(this.caughtPokemonIds),
            seenPokemonIds: Array.from(this.seenPokemonIds || []),
            caughtPokemonList: this.caughtPokemonList,
            defeatedTrainerIds: Array.from(this.defeatedTrainerIds)
        };

        try {
            localStorage.setItem('pokemonFireRedSave', JSON.stringify(saveData));
        } catch (error) {
            console.error('Failed to save game:', error);
        }
    }

    loadGame() {
        try {
            const saveData = localStorage.getItem('pokemonFireRedSave');
            if (saveData) {
                const data = JSON.parse(saveData);

                // Restore player position and state
                this.player.x = data.player.x || 30;
                this.player.y = data.player.y || 30;
                this.player.direction = data.player.direction || 'down';

                // Restore game state
                this.pokeballs = data.pokeballs || 50;
                this.money = data.money || 3000;
                this.steps = data.steps || 0;
                this.inventory = data.inventory || {
                    'Potion': 5,
                    'Super Potion': 0,
                    'Hyper Potion': 0,
                    'Revive': 0,
                    'Rare Candy': 0
                };
                this.caughtPokemonIds = new Set(data.caughtPokemonIds || []);
                this.seenPokemonIds = new Set(data.seenPokemonIds || []);
                this.caughtPokemonList = data.caughtPokemonList || [];
                this.defeatedTrainerIds = new Set(data.defeatedTrainerIds || []);

                console.log('Game loaded successfully!');
            }
        } catch (error) {
            console.error('Failed to load game:', error);
        }
    }

    resetSave() {
        localStorage.removeItem('pokemonFireRedSave');
        console.log('Save file deleted.');
    }
}
