// Numpad module — handles custom number pad input

export class Numpad {
    constructor(containerId, onChange) {
        this.container = document.getElementById(containerId);
        this.value = '0';
        this.onChange = onChange;
        this.render();
        this.bindEvents();
    }

    render() {
        const keys = [
            '1', '2', '3',
            '4', '5', '6',
            '7', '8', '9',
            '.', '0', 'del',
        ];

        this.container.innerHTML = `
      <div class="numpad">
        ${keys.map(key => `
          <button class="numpad-key ${key === 'del' ? 'numpad-key--del' : ''}" data-key="${key}">
            ${key === 'del' ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>` : key}
          </button>
        `).join('')}
      </div>
    `;
    }

    bindEvents() {
        this.container.addEventListener('click', (e) => {
            const btn = e.target.closest('.numpad-key');
            if (!btn) return;

            const key = btn.dataset.key;
            btn.classList.add('numpad-key--active');
            setTimeout(() => btn.classList.remove('numpad-key--active'), 150);

            this.handleKey(key);
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9') this.handleKey(e.key);
            else if (e.key === '.') this.handleKey('.');
            else if (e.key === 'Backspace') this.handleKey('del');
        });
    }

    handleKey(key) {
        if (key === 'del') {
            if (this.value.length <= 1) {
                this.value = '0';
            } else {
                this.value = this.value.slice(0, -1);
            }
        } else if (key === '.') {
            if (!this.value.includes('.')) {
                this.value += '.';
            }
        } else {
            // Digit
            if (this.value === '0' && key !== '.') {
                this.value = key;
            } else {
                // Limit to 12 digits
                const digits = this.value.replace('.', '');
                if (digits.length >= 12) return;
                this.value += key;
            }
        }

        this.onChange(this.value);
    }

    setValue(val) {
        this.value = val;
    }

    reset() {
        this.value = '0';
        this.onChange(this.value);
    }
}

export function formatNumber(numStr) {
    if (!numStr || numStr === '0') return '0';

    const parts = numStr.split('.');
    const intPart = parts[0];
    const decPart = parts.length > 1 ? '.' + parts[1] : '';

    // Add commas to integer part
    const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return formatted + decPart;
}

export function formatResult(num) {
    if (num === 0) return '0';
    if (num >= 1) {
        return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    // For small numbers (crypto), show more decimals
    return num.toLocaleString('en-US', { maximumFractionDigits: 8 });
}
