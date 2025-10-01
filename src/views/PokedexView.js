class PokedexView {
    constructor() {
        this.pokedexElement = document.getElementById('pokedex');
        this.pokedexListElement = document.getElementById('pokedex-list');
        this.toggleBtn = document.getElementById('pokedex-toggle');

        // Load collapsed state from localStorage
        const isCollapsed = localStorage.getItem('pokedexCollapsed') === 'true';
        if (isCollapsed) {
            this.pokedexElement.classList.add('collapsed');
        }

        // Setup toggle button
        this.toggleBtn.addEventListener('click', () => {
            this.toggleCollapse();
        });
    }

    toggleCollapse() {
        this.pokedexElement.classList.toggle('collapsed');
        const isCollapsed = this.pokedexElement.classList.contains('collapsed');
        localStorage.setItem('pokedexCollapsed', isCollapsed);
    }

    update(seenPokemonIds, caughtPokemonIds) {
        this.pokedexListElement.innerHTML = '';

        POKEMON_DATA.forEach(pokemon => {
            const entry = document.createElement('div');
            entry.className = 'pokemon-entry';

            const isCaught = caughtPokemonIds.has(pokemon.id);
            const isSeen = seenPokemonIds.has(pokemon.id);

            if (isCaught) {
                entry.classList.add('caught');

                const spriteDiv = document.createElement('div');
                spriteDiv.className = 'pokemon-sprite';

                const pokemonImg = document.createElement('img');
                pokemonImg.src = pokemon.image;
                pokemonImg.alt = pokemon.name;
                pokemonImg.style.width = '60px';
                pokemonImg.style.height = '60px';
                pokemonImg.style.imageRendering = 'pixelated';
                spriteDiv.appendChild(pokemonImg);

                // Caught indicator
                const caughtBadge = document.createElement('div');
                caughtBadge.className = 'caught-badge';
                caughtBadge.textContent = '✓';
                spriteDiv.appendChild(caughtBadge);

                const nameDiv = document.createElement('div');
                nameDiv.className = 'pokemon-name';
                nameDiv.textContent = pokemon.name;

                entry.appendChild(spriteDiv);
                entry.appendChild(nameDiv);
            } else if (isSeen) {
                entry.classList.add('seen');

                const spriteDiv = document.createElement('div');
                spriteDiv.className = 'pokemon-sprite';

                const pokemonImg = document.createElement('img');
                pokemonImg.src = pokemon.image;
                pokemonImg.alt = pokemon.name;
                pokemonImg.style.width = '60px';
                pokemonImg.style.height = '60px';
                pokemonImg.style.imageRendering = 'pixelated';
                pokemonImg.style.filter = 'brightness(0) opacity(0.5)';
                spriteDiv.appendChild(pokemonImg);

                const nameDiv = document.createElement('div');
                nameDiv.className = 'pokemon-name';
                nameDiv.textContent = pokemon.name;

                entry.appendChild(spriteDiv);
                entry.appendChild(nameDiv);
            } else {
                entry.innerHTML = `
                    <div class="pokemon-sprite">❓</div>
                    <div class="pokemon-name">???</div>
                `;
            }

            this.pokedexListElement.appendChild(entry);
        });
    }
}
