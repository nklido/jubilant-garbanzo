class MapView {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.mapViewElement = document.getElementById('map-view');

        // Load player sprite (Red from FireRed)
        this.playerSprite = new Image();
        this.playerSprite.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/1.png';
        this.playerSpriteLoaded = false;

        this.playerSprite.onload = () => {
            this.playerSpriteLoaded = true;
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

                    // Draw base tile
                    ctx.fillStyle = tile.color;
                    ctx.fillRect(screenX, screenY, tileSize, tileSize);

                    // Draw tile-specific patterns
                    this.drawTilePattern(ctx, tile.type, screenX, screenY, tileSize);

                    // Draw grid
                    ctx.strokeStyle = '#00000011';
                    ctx.strokeRect(screenX, screenY, tileSize, tileSize);
                }
            }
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

    show() {
        this.mapViewElement.classList.remove('hidden');
    }

    hide() {
        this.mapViewElement.classList.add('hidden');
    }
}
