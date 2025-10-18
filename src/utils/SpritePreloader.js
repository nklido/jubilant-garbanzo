class SpritePreloader {
    constructor() {
        this.pending = new Map();
        this.loaded = new Set();
    }

    preload(url) {
        if (!url) return Promise.resolve();
        if (this.loaded.has(url)) return Promise.resolve();
        if (this.pending.has(url)) return this.pending.get(url);

        const promise = new Promise((resolve) => {
            const img = new Image();

            img.onload = () => {
                this.loaded.add(url);
                this.pending.delete(url);
                resolve();
            };

            img.onerror = () => {
                // Resolve even on error so a single failure does not block other loads.
                this.pending.delete(url);
                resolve();
            };

            img.decoding = 'async';
            img.loading = 'eager';
            img.src = url;
        });

        this.pending.set(url, promise);
        return promise;
    }

    preloadAll(pokemonList, batchSize = 16) {
        if (!Array.isArray(pokemonList) || pokemonList.length === 0) {
            return;
        }

        const urls = pokemonList
            .map((pokemon) => pokemon.image)
            .filter(Boolean);

        let index = 0;
        const loadBatch = () => {
            const batch = urls.slice(index, index + batchSize);
            batch.forEach((url) => this.preload(url));
            index += batchSize;

            if (index < urls.length) {
                const schedule =
                    (typeof window !== 'undefined' && window.requestIdleCallback) ||
                    ((cb) => setTimeout(cb, 120));
                schedule(loadBatch);
            }
        };

        loadBatch();
    }

    isLoaded(url) {
        return this.loaded.has(url);
    }

    ensure(url) {
        return this.preload(url);
    }
}

window.spritePreloader = new SpritePreloader();
