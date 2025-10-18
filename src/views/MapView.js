class MapView {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.mapViewElement = document.getElementById('map-view');

        // Load tileset
        this.tileset = new Image();
        this.tileset.src = 'assets/tilesets/firered-tileset.png';
        this.tilesetLoaded = false;

        this.tileset.onload = () => {
            this.tilesetLoaded = true;
            console.log('Tileset loaded!');
        };

        // Load player sprite (Red from FireRed)
        this.playerSprite = new Image();
        this.playerSprite.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/1.png';
        this.playerSpriteLoaded = false;

        this.playerSprite.onload = () => {
            this.playerSpriteLoaded = true;
        };

        // Tileset tile size (16x16 in the sprite sheet)
        this.tilesetTileSize = 16;

        // Map tile types to tileset coordinates [x, y] in tiles (not pixels)
        // FireRed tileset is 300x450 = 18.75 x 28.125 tiles at 16x16
        // Common tiles from FireRed outdoor tileset:
        this.tileCoords = {
            'grass': [0, 0],           // Basic grass
            'tall-grass': [3, 1],      // Tall grass (darker)
            'path': [5, 4],            // Dirt/path tile
            'water': [6, 9],           // Water tile
            'tree': [2, 6],            // Tree top
            'house': [10, 12],         // House roof
            'pokecenter': [0, 20],     // Pokémon Center roof (red)
            'flower': [8, 2],          // Flower
            'mart': [5, 20],           // Poké Mart (blue roof)
            'gym': [10, 20],           // Gym roof
            'door': [11, 13],          // Door
            'sign': [7, 5]             // Sign post
        };
    }

    render(game) {
        const ctx = this.ctx;
        const tileSize = game.tileSize;
        const camera = game.camera;

        // Clear canvas
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw only visible tiles (viewport)
        for (let y = camera.y; y < camera.y + game.viewportHeight; y++) {
            for (let x = camera.x; x < camera.x + game.viewportWidth; x++) {
                if (x >= 0 && x < game.mapWidth && y >= 0 && y < game.mapHeight) {
                    const tile = game.map[y][x];
                    const screenX = (x - camera.x) * tileSize;
                    const screenY = (y - camera.y) * tileSize;

                    // Use enhanced tile drawing with colors and patterns
                    this.drawEnhancedTile(ctx, tile.type, screenX, screenY, tileSize);
                }
            }
        }

        // Draw trainers
        if (game.trainers) {
            game.trainers.forEach(trainer => {
                // Only draw if not defeated and in viewport
                if (!game.defeatedTrainerIds.has(trainer.id)) {
                    const screenX = (trainer.x - camera.x) * tileSize;
                    const screenY = (trainer.y - camera.y) * tileSize;

                    // Check if trainer is in viewport
                    if (trainer.x >= camera.x && trainer.x < camera.x + game.viewportWidth &&
                        trainer.y >= camera.y && trainer.y < camera.y + game.viewportHeight) {

                        // Draw trainer sprite (circle with color based on class)
                        ctx.fillStyle = this.getTrainerColor(trainer.class);
                        ctx.beginPath();
                        ctx.arc(screenX + tileSize / 2, screenY + tileSize / 2, tileSize / 3, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.strokeStyle = '#000';
                        ctx.lineWidth = 2;
                        ctx.stroke();

                        // Add exclamation mark for visibility
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 20px Arial';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText('!', screenX + tileSize / 2, screenY + tileSize / 2);
                    }
                }
            });
        }

        // Draw player (relative to camera)
        let playerScreenX = (game.player.x - camera.x) * tileSize;
        let playerScreenY = (game.player.y - camera.y) * tileSize;

        // Apply walking animation (bobbing effect)
        if (game.player.isMoving) {
            const bobOffset = game.player.animationFrame % 2 === 0 ? -2 : 2;
            playerScreenY += bobOffset;
        }

        if (this.playerSpriteLoaded) {
            // Draw the sprite scaled to fit the tile
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(this.playerSprite, playerScreenX, playerScreenY, tileSize, tileSize);
        } else {
            // Fallback to emoji while loading
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(game.player.sprite, playerScreenX + tileSize / 2, playerScreenY + tileSize / 2);
        }
    }

    drawEnhancedTile(ctx, type, x, y, size) {
        // Define colors and patterns for each tile type
        const tileStyles = {
            'grass': { base: '#9BC484', accent: '#8AB070' },
            'tall-grass': { base: '#6B9654', accent: '#5A8043' },
            'path': { base: '#C4A574', accent: '#A68D5C' },
            'water': { base: '#5090D0', accent: '#4070B0' },
            'tree': { base: '#2D5016', accent: '#1F3A0F' },
            'house': { base: '#B85C4B', accent: '#964A3D' },
            'pokecenter': { base: '#FF6B6B', accent: '#E05555' },
            'flower': { base: '#FFB6D9', accent: '#FF8FB6' },
            'mart': { base: '#5B8FD6', accent: '#4770B0' },
            'gym': { base: '#FFD700', accent: '#E6BE00' },
            'door': { base: '#8B6F47', accent: '#6D5636' },
            'sign': { base: '#8B6F47', accent: '#6D5636' }
        };

        const style = tileStyles[type] || tileStyles['grass'];

        // Base tile
        ctx.fillStyle = style.base;
        ctx.fillRect(x, y, size, size);

        // Add pattern/texture based on type
        ctx.fillStyle = style.accent;

        switch(type) {
            case 'grass':
            case 'tall-grass':
                // Grass tufts
                ctx.fillRect(x + 4, y + 4, 6, 2);
                ctx.fillRect(x + 14, y + 10, 6, 2);
                ctx.fillRect(x + 22, y + 8, 6, 2);
                ctx.fillRect(x + 8, y + 20, 6, 2);
                ctx.fillRect(x + 20, y + 22, 6, 2);
                break;

            case 'water':
                // Wave pattern
                ctx.globalAlpha = 0.3;
                ctx.fillRect(x + 4, y + 10, 12, 3);
                ctx.fillRect(x + 18, y + 20, 10, 3);
                ctx.globalAlpha = 1.0;
                break;

            case 'path':
                // Dirt texture
                ctx.fillRect(x + 5, y + 8, 3, 3);
                ctx.fillRect(x + 15, y + 15, 4, 4);
                ctx.fillRect(x + 24, y + 12, 3, 3);
                ctx.fillRect(x + 10, y + 22, 4, 4);
                break;

            case 'tree':
                // Tree texture
                ctx.fillRect(x + 8, y + 8, 16, 16);
                ctx.fillStyle = '#1a2a0d';
                ctx.fillRect(x + 14, y + 20, 4, 8);
                break;

            case 'pokecenter':
            case 'mart':
            case 'gym':
            case 'house':
                // Building pattern
                ctx.fillRect(x + 6, y + 6, 20, 20);
                // Window
                ctx.fillStyle = '#87CEEB';
                ctx.fillRect(x + 10, y + 14, 6, 6);
                ctx.fillRect(x + 18, y + 14, 6, 6);
                break;

            case 'flower':
                // Flower center
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
        }

        // Border for clarity
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);
    }

    drawTilePattern(ctx, type, x, y, size) {
        switch(type) {
            case 'grass':
                // Light grass
                break;

            case 'tall-grass':
                // Tall grass tufts (darker, more dense)
                ctx.fillStyle = '#3d6642';
                ctx.fillRect(x + 2, y + 2, 4, 4);
                ctx.fillRect(x + 10, y + 8, 4, 4);
                ctx.fillRect(x + 20, y + 5, 4, 4);
                ctx.fillRect(x + 15, y + 15, 4, 4);
                ctx.fillRect(x + 25, y + 20, 4, 4);
                ctx.fillRect(x + 8, y + 18, 3, 3);
                ctx.fillRect(x + 22, y + 12, 3, 3);
                break;

            case 'water':
                // Water waves
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.fillRect(x + 3, y + 8, 8, 2);
                ctx.fillRect(x + 15, y + 16, 10, 2);
                ctx.fillRect(x + 8, y + 20, 6, 2);
                break;

            case 'house':
                // House roof pattern
                ctx.fillStyle = '#654321';
                ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
                // Window
                ctx.fillStyle = '#87CEEB';
                ctx.fillRect(x + 8, y + 10, 6, 6);
                ctx.fillRect(x + 18, y + 10, 6, 6);
                break;

            case 'door':
                // Door detail
                ctx.fillStyle = '#4a3621';
                ctx.fillRect(x + 10, y + 8, 12, 18);
                // Doorknob
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(x + 18, y + 18, 2, 2);
                break;

            case 'tree':
                // Tree trunk and foliage
                ctx.fillStyle = '#1a3a0f';
                ctx.fillRect(x + 12, y + 16, 8, 12);
                // Leaves
                ctx.fillStyle = '#2d5016';
                ctx.beginPath();
                ctx.arc(x + 16, y + 12, 10, 0, Math.PI * 2);
                ctx.fill();
                break;

            case 'flower':
                // Flower petals
                ctx.fillStyle = '#ff69b4';
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 4, 0, Math.PI * 2);
                ctx.fill();
                // Center
                ctx.fillStyle = '#ffd700';
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 2, 0, Math.PI * 2);
                ctx.fill();
                break;

            case 'path':
                // Path stones
                ctx.fillStyle = '#c4b59a';
                ctx.fillRect(x + 4, y + 6, 6, 4);
                ctx.fillRect(x + 14, y + 12, 5, 5);
                ctx.fillRect(x + 22, y + 8, 4, 4);
                break;

            case 'pokecenter':
                // Pokémon Center with Pokéball symbol (red roof)
                ctx.fillStyle = '#ff3333';
                ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
                // Pokéball
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ff0000';
                ctx.beginPath();
                ctx.arc(x + 16, y + 16, 4, 0, Math.PI * 2);
                ctx.fill();
                break;

            case 'mart':
                // Poké Mart (blue roof)
                ctx.fillStyle = '#4169e1';
                ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
                // M symbol
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('M', x + 16, y + 16);
                break;

            case 'gym':
                // Gym (gold/yellow)
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
                // G symbol
                ctx.fillStyle = '#8b4513';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('G', x + 16, y + 16);
                break;
        }
    }

    getTrainerColor(trainerClass) {
        const colors = {
            'Youngster': '#4169e1',
            'Bug Catcher': '#90ee90',
            'Lass': '#ff69b4',
            'Gym Leader': '#ffd700'
        };
        return colors[trainerClass] || '#808080';
    }

    show() {
        this.mapViewElement.classList.remove('hidden');
    }

    hide() {
        this.mapViewElement.classList.add('hidden');
    }
}
