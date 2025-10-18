class BagView {
    constructor() {
        this.bagElement = document.getElementById('bag-view');
        this.itemsListElement = document.getElementById('items-list');
        this.selectedPokemonElement = document.getElementById('selected-pokemon-for-item');
    }

    show() {
        this.bagElement.classList.remove('hidden');
    }

    hide() {
        this.bagElement.classList.add('hidden');
    }

    displayItems(inventory, onItemSelect, onClose) {
        this.itemsListElement.innerHTML = '';

        Object.keys(inventory).forEach(itemName => {
            const count = inventory[itemName];
            const item = ITEMS_DATA[itemName];

            if (!item) return;

            const itemBtn = document.createElement('button');
            itemBtn.className = 'bag-item-btn';
            itemBtn.disabled = count <= 0;

            itemBtn.innerHTML = `
                <div class="item-name">${item.name}</div>
                <div class="item-description">${item.description}</div>
                <div class="item-count">x${count}</div>
            `;

            if (count > 0) {
                itemBtn.addEventListener('click', () => onItemSelect(itemName));
            }

            this.itemsListElement.appendChild(itemBtn);
        });

        // Close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'bag-close-btn';
        closeBtn.textContent = 'CLOSE';
        closeBtn.addEventListener('click', onClose);
        this.itemsListElement.appendChild(closeBtn);
    }

    displayPokemonSelection(pokemonList, onPokemonSelect, onBack) {
        this.selectedPokemonElement.innerHTML = '<h3>Use on which Pokémon?</h3>';

        pokemonList.forEach((pokemon, index) => {
            const pokemonBtn = document.createElement('button');
            pokemonBtn.className = 'bag-pokemon-btn';

            const hpPercent = (pokemon.currentHP / pokemon.maxHP) * 100;
            const hpColor = hpPercent > 50 ? '#4caf50' : hpPercent > 20 ? '#ffc107' : '#f44336';

            pokemonBtn.innerHTML = `
                <img src="${pokemon.image}" alt="${pokemon.name}"
                     style="width: 40px; height: 40px; image-rendering: pixelated;">
                <div style="flex: 1;">
                    <div><strong>${pokemon.name}</strong> Lv.${pokemon.level}</div>
                    <div style="font-size: 12px; color: #666;">
                        HP: <span style="color: ${hpColor}">${pokemon.currentHP}</span>/${pokemon.maxHP}
                    </div>
                </div>
            `;

            pokemonBtn.addEventListener('click', () => onPokemonSelect(index));
            this.selectedPokemonElement.appendChild(pokemonBtn);
        });

        // Back button
        const backBtn = document.createElement('button');
        backBtn.className = 'bag-close-btn';
        backBtn.textContent = 'BACK';
        backBtn.addEventListener('click', onBack);
        this.selectedPokemonElement.appendChild(backBtn);
    }

    clearPokemonSelection() {
        this.selectedPokemonElement.innerHTML = '';
    }
}
