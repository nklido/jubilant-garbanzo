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
        this.trainerSpriteContainer = document.getElementById('trainer-sprite-container');
        this.trainerSpriteElement = document.getElementById('trainer-sprite');

        // Battle music with intro/loop handling
        this.battleMusic = new Audio('audio/battle-theme.mp3');
        this.battleMusic.volume = 0.3;
        this.introPlayed = false;

        // Pokemon battle music has an intro, then loops from a specific point
        // The intro is approximately the first 5 seconds, then it loops
        this.musicLoopStart = 5.2; // Loop starts at ~5.2 seconds

        this.battleMusic.addEventListener('timeupdate', () => {
            // After intro plays once, loop from the loop point
            if (this.introPlayed && this.battleMusic.currentTime >= this.battleMusic.duration - 0.1) {
                this.battleMusic.currentTime = this.musicLoopStart;
                this.battleMusic.play();
            }
        });

        this.battleMusic.addEventListener('ended', () => {
            this.introPlayed = true;
            this.battleMusic.currentTime = this.musicLoopStart;
            this.battleMusic.play();
        });
    }

    show() {
        this.battleViewElement.classList.remove('hidden');
        this.playMusic();
    }

    hide() {
        this.battleViewElement.classList.add('hidden');
        this.stopMusic();
    }

    playMusic() {
        this.introPlayed = false;
        this.battleMusic.currentTime = 0;
        this.battleMusic.play().catch(err => {
            console.log('Battle music autoplay prevented:', err);
        });
    }

    stopMusic() {
        this.battleMusic.pause();
        this.battleMusic.currentTime = 0;
        this.introPlayed = false;
    }

    showTrainerSprite(trainerSprite) {
        if (this.trainerSpriteContainer && this.trainerSpriteElement) {
            this.trainerSpriteElement.src = trainerSprite;
            this.trainerSpriteContainer.classList.remove('hidden');
        }
    }

    hideTrainerSprite() {
        if (this.trainerSpriteContainer) {
            this.trainerSpriteContainer.classList.add('hidden');
        }
    }

    showWildPokemon(pokemon) {
        // Clear and create enemy sprite
        this.enemySpriteElement.innerHTML = '';
        const pokemonImg = document.createElement('img');
        pokemonImg.alt = pokemon.name;
        pokemonImg.style.width = '120px';
        pokemonImg.style.height = '120px';
        pokemonImg.style.imageRendering = 'pixelated';
        pokemonImg.decoding = 'async';
        pokemonImg.loading = 'eager';
        const setSpriteSource = () => {
            pokemonImg.src = pokemon.image;
        };

        if (window.spritePreloader) {
            if (window.spritePreloader.isLoaded(pokemon.image)) {
                setSpriteSource();
            } else {
                window.spritePreloader.ensure(pokemon.image).then(() => {
                    if (pokemonImg.isConnected) {
                        setSpriteSource();
                    }
                });
            }
        } else {
            setSpriteSource();
        }

        this.enemySpriteElement.appendChild(pokemonImg);

        this.enemyNameElement.textContent = pokemon.name;
        this.enemyLevelElement.innerHTML = `
            Lv. ${pokemon.level}
            <div class="hp-bar-container">
                <div class="hp-bar" id="enemy-hp-bar" style="width: 100%"></div>
            </div>
            <div class="hp-text" id="enemy-hp-text">${pokemon.currentHP}/${pokemon.maxHP}</div>
        `;
    }

    updateEnemyHP(pokemon) {
        const hpBar = document.getElementById('enemy-hp-bar');
        const hpText = document.getElementById('enemy-hp-text');
        if (hpBar && hpText) {
            const hpPercent = pokemon.getHPPercentage();
            hpBar.style.width = `${hpPercent}%`;
            hpBar.className = 'hp-bar ' + this.getHPBarColor(hpPercent);
            hpText.textContent = `${pokemon.currentHP}/${pokemon.maxHP}`;
        }
    }

    showPlayerPokemon(pokemon, pokeballs) {
        const expPercent = (pokemon.exp / pokemon.expToNextLevel) * 100;

        this.playerPokemonElement.innerHTML = `
            <div id="player-sprite-container">
                <img data-sprite-src="${pokemon.image}" alt="${pokemon.name}"
                    style="width: 100px; height: 100px; image-rendering: pixelated; transform: scaleX(-1);" decoding="async" loading="eager">
            </div>
            <div id="player-info">
                <div style="background: white; padding: 10px 20px; border: 3px solid #333; border-radius: 10px;">
                    <div style="font-weight: bold; color: #333;">${pokemon.name}</div>
                    <div style="font-size: 14px; color: #666; margin-bottom: 5px;">Lv. ${pokemon.level}</div>
                    <div class="hp-bar-container">
                        <div class="hp-bar" id="player-hp-bar" style="width: 100%"></div>
                    </div>
                    <div class="hp-text" id="player-hp-text">${pokemon.currentHP}/${pokemon.maxHP}</div>
                    <div class="exp-bar-container">
                        <div class="exp-bar" id="player-exp-bar" style="width: ${expPercent}%"></div>
                    </div>
                    <div class="exp-text">${pokemon.exp}/${pokemon.expToNextLevel} EXP</div>
                </div>
            </div>
        `;

        const playerSprite = this.playerPokemonElement.querySelector('#player-sprite-container img');
        if (playerSprite) {
            const setSpriteSource = () => {
                playerSprite.src = playerSprite.dataset.spriteSrc;
            };

            if (window.spritePreloader) {
                if (window.spritePreloader.isLoaded(playerSprite.dataset.spriteSrc)) {
                    setSpriteSource();
                } else {
                    window.spritePreloader.ensure(playerSprite.dataset.spriteSrc).then(() => {
                        if (playerSprite.isConnected) {
                            setSpriteSource();
                        }
                    });
                }
            } else {
                setSpriteSource();
            }
        }
    }

    updatePlayerHP(pokemon) {
        const hpBar = document.getElementById('player-hp-bar');
        const hpText = document.getElementById('player-hp-text');
        if (hpBar && hpText) {
            const hpPercent = pokemon.getHPPercentage();
            hpBar.style.width = `${hpPercent}%`;
            hpBar.className = 'hp-bar ' + this.getHPBarColor(hpPercent);
            hpText.textContent = `${pokemon.currentHP}/${pokemon.maxHP}`;
        }
    }

    getHPBarColor(percentage) {
        if (percentage > 50) return 'hp-green';
        if (percentage > 20) return 'hp-yellow';
        return 'hp-red';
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

    setupTrainerOptions(callbacks) {
        this.battleOptionsElement.innerHTML = '';

        // Only FIGHT button for trainer battles
        const fightBtn = this.createButton('FIGHT', callbacks.onFight);
        this.battleOptionsElement.appendChild(fightBtn);
    }

    setupPokemonSelection(pokemonList, callbacks) {
        this.battleOptionsElement.innerHTML = '';

        pokemonList.forEach((pokemon, index) => {
            const pokemonBtn = document.createElement('button');
            pokemonBtn.className = 'battle-btn pokemon-select-btn';
            pokemonBtn.innerHTML = `
                <img src="${pokemon.image}" alt="${pokemon.name}"
                    style="width: 30px; height: 30px; vertical-align: middle; image-rendering: pixelated;">
                <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 2px;">
                    <span>${pokemon.name} Lv.${pokemon.level}</span>
                    <span style="font-size: 11px; color: #666;">HP: ${pokemon.currentHP}/${pokemon.maxHP}</span>
                </div>
            `;
            pokemonBtn.addEventListener('click', () => callbacks.onSelect(index));
            this.battleOptionsElement.appendChild(pokemonBtn);
        });

        // Back button
        const backBtn = this.createButton('BACK', callbacks.onBack);
        this.battleOptionsElement.appendChild(backBtn);
    }

    setupFightingOptions(moves, callbacks) {
        this.battleOptionsElement.innerHTML = '';

        // Show all available moves
        moves.forEach(moveName => {
            const moveBtn = document.createElement('button');
            moveBtn.className = 'battle-btn move-btn';
            const moveData = MOVES_DATA[moveName];
            moveBtn.innerHTML = `
                <span class="move-name">${moveName}</span>
                <span class="move-type ${moveData.type.toLowerCase()}">${moveData.type}</span>
                <span class="move-power">PWR: ${moveData.power}</span>
            `;
            moveBtn.addEventListener('click', () => callbacks.onAttack(moveName));
            this.battleOptionsElement.appendChild(moveBtn);
        });

        // Back button to return to main options
        const backBtn = this.createButton('BACK', callbacks.onBack);
        this.battleOptionsElement.appendChild(backBtn);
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

    // Attack animations
    animatePlayerAttack(moveType) {
        const playerSprite = document.getElementById('player-sprite-container');
        if (playerSprite) {
            playerSprite.classList.add('attacking');
            setTimeout(() => {
                playerSprite.classList.remove('attacking');
            }, 500);
        }

        // Show attack effect on enemy
        this.showAttackEffect(this.enemySpriteElement, moveType);
    }

    animateEnemyAttack(moveType) {
        // Enemy sprite flash
        this.enemySpriteElement.classList.add('attacking');
        setTimeout(() => {
            this.enemySpriteElement.classList.remove('attacking');
        }, 500);

        // Show attack effect on player
        const playerSprite = document.getElementById('player-sprite-container');
        if (playerSprite) {
            this.showAttackEffect(playerSprite, moveType);
        }
    }

    showAttackEffect(targetElement, moveType) {
        // Create attack effect overlay
        const effect = document.createElement('div');
        effect.className = 'attack-effect';

        // Different effects based on move type
        const typeColors = {
            'Fire': '#ff6347',
            'Water': '#4a90e2',
            'Grass': '#78c850',
            'Electric': '#ffd700',
            'Normal': '#a8a878',
            'Fighting': '#c03028',
            'Flying': '#a890f0',
            'Poison': '#a040a0',
            'Ground': '#e0c068',
            'Rock': '#b8a038',
            'Bug': '#a8b820',
            'Ghost': '#705898',
            'Steel': '#b8b8d0',
            'Psychic': '#f85888',
            'Ice': '#98d8d8',
            'Dragon': '#7038f8',
            'Dark': '#705848',
            'Fairy': '#ee99ac'
        };

        const color = typeColors[moveType] || '#ffffff';
        effect.style.background = `radial-gradient(circle, ${color}88, transparent)`;

        targetElement.style.position = 'relative';
        targetElement.appendChild(effect);

        // Flash effect
        targetElement.classList.add('hit-flash');

        setTimeout(() => {
            targetElement.classList.remove('hit-flash');
            if (effect.parentNode) {
                effect.remove();
            }
        }, 600);
    }
}
