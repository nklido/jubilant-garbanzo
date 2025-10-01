class UIView {
    constructor() {
        this.stepCounterElement = document.getElementById('step-counter');
        this.messageDisplayElement = document.getElementById('message-display');
    }

    updateStepCounter(steps) {
        if (this.stepCounterElement) {
            this.stepCounterElement.textContent = `Steps: ${steps}`;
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
