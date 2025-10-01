class BattleView {
    constructor() {
        this.battleViewElement = document.getElementById('battle-view');
        this.enemySpriteElement = document.getElementById('enemy-sprite');
        this.enemyNameElement = document.getElementById('enemy-name');
        this.enemyLevelElement = document.getElementById('enemy-level');
        this.playerPokemonElement = document.getElementById('player-pokemon');
        this.battleTextElement = document.getElementById('battle-text');
        this.battleOptionsElement = document.getElementById('battle-options');
        this.pokeballContainerElement = document.getElementById('pokeball-container');
    }

    show() {
        this.battleViewElement.classList.remove('hidden');
    }

    hide() {
        this.battleViewElement.classList.add('hidden');
    }

    showWildPokemon(pokemon) {
        // Clear and create enemy sprite
        this.enemySpriteElement.innerHTML = '';
        const pokemonImg = document.createElement('img');
        pokemonImg.src = pokemon.image;
        pokemonImg.alt = pokemon.name;
        pokemonImg.style.width = '120px';
        pokemonImg.style.height = '120px';
        pokemonImg.style.imageRendering = 'pixelated';
        this.enemySpriteElement.appendChild(pokemonImg);

        this.enemyNameElement.textContent = pokemon.name;
        this.enemyLevelElement.textContent = `Lv. ${pokemon.level}`;
    }

    showPlayerPokemon(pokemon, pokeballs) {
        this.playerPokemonElement.innerHTML = `
            <div id="player-sprite-container">
                <img src="${pokemon.image}" alt="${pokemon.name}"
                    style="width: 100px; height: 100px; image-rendering: pixelated; transform: scaleX(-1);">
            </div>
            <div id="player-info">
                <div style="background: white; padding: 10px 20px; border: 3px solid #333; border-radius: 10px;">
                    <div style="font-weight: bold; color: #333;">${pokemon.name}</div>
                    <div style="font-size: 14px; color: #666;">Lv. ${pokemon.level}</div>
                </div>
            </div>
        `;
    }

    resetPlayerDisplay(pokeballs) {
        this.playerPokemonElement.innerHTML = `
            <div id="player-info">
                <div id="player-pokeballs">Pokéballs: ${pokeballs}</div>
            </div>
        `;
    }

    setText(text) {
        this.battleTextElement.textContent = text;
    }

    setupMainOptions(hasPokemon, pokeballs, callbacks) {
        this.battleOptionsElement.innerHTML = '';

        // FIGHT button (only if player has pokemon)
        if (hasPokemon) {
            const fightBtn = this.createButton('FIGHT', callbacks.onFight);
            this.battleOptionsElement.appendChild(fightBtn);
        }

        // CATCH button
        const catchBtn = this.createButton('CATCH', callbacks.onCatch);
        catchBtn.disabled = pokeballs === 0;
        this.battleOptionsElement.appendChild(catchBtn);

        // FLEE button
        const fleeBtn = this.createButton('FLEE', callbacks.onFlee);
        this.battleOptionsElement.appendChild(fleeBtn);
    }

    setupPokemonSelection(pokemonList, callbacks) {
        this.battleOptionsElement.innerHTML = '';

        pokemonList.forEach((pokemon, index) => {
            const pokemonBtn = document.createElement('button');
            pokemonBtn.className = 'battle-btn pokemon-select-btn';
            pokemonBtn.innerHTML = `
                <img src="${pokemon.image}" alt="${pokemon.name}"
                    style="width: 30px; height: 30px; vertical-align: middle; image-rendering: pixelated;">
                ${pokemon.name}
            `;
            pokemonBtn.addEventListener('click', () => callbacks.onSelect(index));
            this.battleOptionsElement.appendChild(pokemonBtn);
        });

        // Back button
        const backBtn = this.createButton('BACK', callbacks.onBack);
        this.battleOptionsElement.appendChild(backBtn);
    }

    setupFightingOptions(callbacks) {
        this.battleOptionsElement.innerHTML = '';

        const attackBtn = this.createButton('ATTACK', callbacks.onAttack);
        this.battleOptionsElement.appendChild(attackBtn);
    }

    createButton(text, onClick) {
        const button = document.createElement('button');
        button.className = 'battle-btn';
        button.textContent = text;
        button.addEventListener('click', onClick);
        return button;
    }

    disableAllButtons() {
        const buttons = this.battleOptionsElement.querySelectorAll('button');
        buttons.forEach(btn => btn.disabled = true);
    }

    enableAllButtons() {
        const buttons = this.battleOptionsElement.querySelectorAll('button');
        buttons.forEach(btn => btn.disabled = false);
    }

    // Pokeball animations
    showPokeball() {
        this.pokeballContainerElement.classList.remove('hidden');
    }

    hidePokeball() {
        this.pokeballContainerElement.classList.add('hidden');
    }

    animatePokeballThrow() {
        this.pokeballContainerElement.classList.add('throwing');
    }

    animatePokeballShake() {
        this.pokeballContainerElement.classList.remove('throwing');
        this.pokeballContainerElement.classList.add('shaking');
    }

    animatePokeballCaught() {
        this.pokeballContainerElement.classList.remove('shaking');
        this.pokeballContainerElement.classList.add('caught');
    }

    animatePokeballBreakFree() {
        this.pokeballContainerElement.classList.remove('shaking');
        this.pokeballContainerElement.classList.add('broke-free');
    }

    clearPokeballAnimations() {
        this.pokeballContainerElement.classList.remove('throwing', 'shaking', 'caught', 'broke-free');
    }

    hideEnemySprite() {
        this.enemySpriteElement.style.opacity = '0';
    }

    showEnemySprite() {
        this.enemySpriteElement.style.opacity = '1';
    }

    shakeEnemySprite() {
        this.enemySpriteElement.classList.add('shaking');
        setTimeout(() => {
            this.enemySpriteElement.classList.remove('shaking');
        }, 800);
    }
}
