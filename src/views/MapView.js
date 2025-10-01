class MapView {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.mapViewElement = document.getElementById('map-view');
    }

    render(game) {
        const ctx = this.ctx;
        const tileSize = game.tileSize;

        // Clear canvas
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw map tiles
        for (let y = 0; y < game.mapHeight; y++) {
            for (let x = 0; x < game.mapWidth; x++) {
                const tile = game.map[y][x];
                ctx.fillStyle = tile.color;
                ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);

                // Draw grass pattern
                if (tile.type === 'grass') {
                    ctx.fillStyle = '#3d6642';
                    ctx.fillRect(x * tileSize + 2, y * tileSize + 2, 4, 4);
                    ctx.fillRect(x * tileSize + 10, y * tileSize + 8, 4, 4);
                    ctx.fillRect(x * tileSize + 20, y * tileSize + 5, 4, 4);
                    ctx.fillRect(x * tileSize + 15, y * tileSize + 15, 4, 4);
                    ctx.fillRect(x * tileSize + 25, y * tileSize + 20, 4, 4);
                }

                // Draw grid
                ctx.strokeStyle = '#00000022';
                ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
            }
        }

        // Draw player
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
            game.player.sprite,
            game.player.x * tileSize + tileSize / 2,
            game.player.y * tileSize + tileSize / 2
        );
    }

    show() {
        this.mapViewElement.classList.remove('hidden');
    }

    hide() {
        this.mapViewElement.classList.add('hidden');
    }
}
