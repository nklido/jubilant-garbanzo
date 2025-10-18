class UIView {
    constructor() {
        this.stepCounterElement = document.getElementById('step-counter');
        this.messageDisplayElement = document.getElementById('message-display');
        this.inventoryDisplayElement = document.getElementById('inventory-display');
    }

    updateStepCounter(steps, money) {
        if (this.stepCounterElement) {
            this.stepCounterElement.textContent = `Steps: ${steps} | Money: $${money}`;
        }
    }

    updateInventoryDisplay(inventory, pokeballs) {
        if (this.inventoryDisplayElement) {
            const potionCount = inventory['Potion'] || 0;
            this.inventoryDisplayElement.textContent = `Potions: ${potionCount} | Pokéballs: ${pokeballs}`;
        }
    }

    showMessage(message, duration = 2000) {
        if (this.messageDisplayElement) {
            this.messageDisplayElement.textContent = message;
            this.messageDisplayElement.style.display = 'block';

            setTimeout(() => {
                this.hideMessage();
            }, duration);
        }
    }

    hideMessage() {
        if (this.messageDisplayElement) {
            this.messageDisplayElement.style.display = 'none';
        }
    }
}
