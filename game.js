// Main entry point for Pokémon FireRed Clone

let gameController;

function init() {
    gameController = new GameController();
    gameController.init();
}

// Start the game when page loads
window.addEventListener('load', init);
