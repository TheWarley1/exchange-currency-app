// Main app module — initializes and coordinates all components

import { fiatCurrencies, cryptoCurrencies, cryptoIcons, getCurrencyByCode } from './currencies.js';
import { convertAmount, fetchCryptoRates, fetchSparklineData, getLastUpdateTime } from './converter.js';
import { Numpad, formatNumber, formatResult } from './numpad.js';
import { drawSparkline, generateFakeSparkline } from './chart.js';

class App {
    constructor() {
        this.mode = 'crypto'; // 'fiat' or 'crypto'
        this.fromCurrency = 'USD';
        this.toCurrency = 'BTC';
        this.inputValue = '0';
        this.isLoading = false;
        this.conversionTimeout = null;
        this.autoRefreshTimer = null;
        this.autoRefreshTimer = null;
        this.watchlist = JSON.parse(localStorage.getItem('exchange_watchlist') || '[]');
        this.conversionHistory = JSON.parse(localStorage.getItem('exchange_history') || '[]');
        this.priceAlerts = JSON.parse(localStorage.getItem('exchange_alerts') || '[]');

        this.init();
    }

    async init() {
        this.cacheElements();
        this.setupTabs();
        this.setupSwap();
        this.setupRefresh();
        this.setupCurrencySelectors();
        this.setupCurrencySelectors();
        this.setupWatchlist();
        this.setupHistory();
        this.setupAlerts();
        this.setupMenu();
        this.setupSettings();
        this.setupAbout();
        this.loadSavedSettings();

        // Set initial tab active state
        this.tabFiat.classList.toggle('tab--active', this.mode === 'fiat');
        this.tabCrypto.classList.toggle('tab--active', this.mode === 'crypto');

        this.numpad = new Numpad('numpad-container', (val) => {
            this.inputValue = val;
            this.updateDisplay();
            this.debouncedConvert();
        });

        this.updateCurrencyUI();
        await this.performConversion();
        await this.loadQuickRates();
    }

    cacheElements() {
        this.tabFiat = document.getElementById('tab-fiat');
        this.tabCrypto = document.getElementById('tab-crypto');
        this.fromAmount = document.getElementById('from-amount');
        this.toAmount = document.getElementById('to-amount');
        this.fromCurrencyBtn = document.getElementById('from-currency-btn');
        this.toCurrencyBtn = document.getElementById('to-currency-btn');
        this.fromLabel = document.getElementById('from-label');
        this.toLabel = document.getElementById('to-label');
        this.swapBtn = document.getElementById('swap-btn');
        this.refreshBtn = document.getElementById('refresh-btn');
        this.updateTime = document.getElementById('update-time');
        this.rateInfo = document.getElementById('rate-info');
        this.changeBadge = document.getElementById('change-badge');
        this.quickRatesContainer = document.getElementById('quick-rates-list');

        // Watchlist
        this.viewConverter = document.getElementById('view-converter');
        this.viewWatchlist = document.getElementById('view-watchlist');
        this.watchlistContainer = document.getElementById('watchlist-container');
        this.watchlistStarBtn = document.getElementById('watchlist-star-btn');

        // History
        // History
        this.viewHistory = document.getElementById('view-history');
        this.historyContainer = document.getElementById('history-container');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');

        // Price Alerts
        this.viewAlerts = document.getElementById('view-alerts');
        this.alertsContainer = document.getElementById('alerts-container');
        this.alertFromBtn = document.getElementById('alert-from-btn');
        this.alertToBtn = document.getElementById('alert-to-btn');
        this.alertConditionSelect = document.getElementById('alert-condition');
        this.alertPriceInput = document.getElementById('alert-target-price');
        this.alertSubmitBtn = document.getElementById('alert-submit-btn');

        this.selectorModal = document.getElementById('currency-selector-modal');
        this.selectorList = document.getElementById('selector-list');
        this.selectorClose = document.getElementById('selector-close');
        this.selectorTitle = document.getElementById('selector-title');
        this.selectorSearch = document.getElementById('selector-search');

        // Menu & Settings
        this.menuBtn = document.getElementById('menu-btn');
        this.menuOverlay = document.getElementById('menu-overlay');
        this.menuClose = document.getElementById('menu-close');
        this.settingsBtn = document.getElementById('settings-btn');
        this.settingsOverlay = document.getElementById('settings-overlay');
        this.settingsClose = document.getElementById('settings-close');

        // About
        this.aboutBtn = document.getElementById('menu-about-btn');
        this.aboutModal = document.getElementById('about-modal');
        this.aboutClose = document.getElementById('about-close');

        // Settings controls
        this.themeToggle = document.getElementById('theme-toggle');
        this.settingDefaultCurrency = document.getElementById('setting-default-currency');
        this.settingDecimals = document.getElementById('setting-decimals');
        this.settingRefresh = document.getElementById('setting-refresh');
        this.clearCacheBtn = document.getElementById('clear-cache-btn');
    }

    setupTabs() {
        this.tabFiat.addEventListener('click', () => this.setMode('fiat'));
        this.tabCrypto.addEventListener('click', () => this.setMode('crypto'));
    }

    setMode(mode) {
        this.mode = mode;
        this.tabFiat.classList.toggle('tab--active', mode === 'fiat');
        this.tabCrypto.classList.toggle('tab--active', mode === 'crypto');

        if (mode === 'fiat') {
            this.fromCurrency = 'USD';
            this.toCurrency = 'EUR';
        } else {
            this.fromCurrency = 'USD';
            this.toCurrency = 'BTC';
        }

        this.numpad.reset();
        this.updateCurrencyUI();
        this.updateWatchlistStar();
        this.performConversion();
    }

    setupSwap() {
        this.swapBtn.addEventListener('click', () => {
            this.swapBtn.classList.add('swap-btn--spin');
            setTimeout(() => this.swapBtn.classList.remove('swap-btn--spin'), 400);

            const temp = this.fromCurrency;
            this.fromCurrency = this.toCurrency;
            this.toCurrency = temp;

            this.updateCurrencyUI();
            this.updateWatchlistStar();
            this.performConversion();
        });
    }

    setupRefresh() {
        this.refreshBtn.addEventListener('click', async () => {
            this.refreshBtn.classList.add('refresh-btn--loading');
            await this.performConversion();
            await this.loadQuickRates();
            this.refreshBtn.classList.remove('refresh-btn--loading');
        });
    }

    setupCurrencySelectors() {
        let selectorTarget = null;

        this.fromCurrencyBtn.addEventListener('click', () => {
            selectorTarget = 'from';
            this.openSelector('from', 'converter');
        });

        this.toCurrencyBtn.addEventListener('click', () => {
            selectorTarget = 'to';
            this.openSelector('to', 'converter');
        });

        // Add selector listeners for Alert form
        if (this.alertFromBtn) {
            this.alertFromBtn.addEventListener('click', () => {
                selectorTarget = 'alert_from';
                this.openSelector('from', 'alerts');
            });
        }
        if (this.alertToBtn) {
            this.alertToBtn.addEventListener('click', () => {
                selectorTarget = 'alert_to';
                this.openSelector('to', 'alerts');
            });
        }

        this.selectorClose.addEventListener('click', () => {
            this.closeSelector();
        });

        this.selectorModal.addEventListener('click', (e) => {
            if (e.target === this.selectorModal) this.closeSelector();
        });

        this.selectorList.addEventListener('click', (e) => {
            const item = e.target.closest('.selector-item');
            if (!item) return;
            const code = item.dataset.code;
            if (selectorTarget === 'from') {
                this.fromCurrency = code;
            } else if (selectorTarget === 'to') {
                this.toCurrency = code;
            } else if (selectorTarget === 'alert_from') {
                this.alertFromCurrency = code;
                this.updateAlertCurrencyUI('from');
                return; // Early return to avoid triggering full conversion
            } else if (selectorTarget === 'alert_to') {
                this.alertToCurrency = code;
                this.updateAlertCurrencyUI('to');
                return;
            }

            this.closeSelector();
            this.updateCurrencyUI();
            this.updateWatchlistStar();
            this.performConversion();
        });

        this.selectorSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const items = this.selectorList.querySelectorAll('.selector-item');
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                item.style.display = text.includes(query) ? '' : 'none';
            });
        });
    }

    openSelector(target) {
        this.selectorTitle.textContent = target === 'from' ? 'Select Source' : 'Select Target';
        this.selectorSearch.value = '';

        const isCryptoTarget = (this.mode === 'crypto' && target === 'to') ||
            (this.mode === 'crypto' && target === 'from');

        // In fiat mode, both selectors show fiat
        // In crypto mode, "from" can be fiat or crypto, "to" can be fiat or crypto
        let currencies;
        if (this.mode === 'fiat') {
            currencies = fiatCurrencies.map(c => ({
                code: c.code,
                name: c.name,
                icon: c.flag,
                type: 'fiat',
            }));
        } else {
            // Show both fiat and crypto
            const fiat = fiatCurrencies.map(c => ({
                code: c.code,
                name: c.name,
                icon: c.flag,
                type: 'fiat',
            }));
            const crypto = cryptoCurrencies.map(c => ({
                code: c.code,
                name: c.name,
                icon: cryptoIcons[c.code] || '',
                type: 'crypto',
                color: c.color,
            }));
            currencies = [...crypto, ...fiat];
        }

        this.selectorList.innerHTML = currencies.map(c => `
      <div class="selector-item" data-code="${c.code}">
        <div class="selector-item__icon">
          ${c.type === 'crypto' ? `<div class="crypto-icon-small">${c.icon}</div>` : `<span class="flag-icon">${c.icon}</span>`}
        </div>
        <div class="selector-item__info">
          <span class="selector-item__code">${c.code}</span>
          <span class="selector-item__name">${c.name}</span>
        </div>
      </div>
    `).join('');

        this.selectorModal.classList.add('modal--open');
        setTimeout(() => this.selectorSearch.focus(), 100);
    }

    closeSelector() {
        this.selectorModal.classList.remove('modal--open');
    }

    setupWatchlist() {
        if (!this.watchlistStarBtn) return;
        this.watchlistStarBtn.addEventListener('click', () => {
            const pairIndex = this.watchlist.findIndex(p => p.from === this.fromCurrency && p.to === this.toCurrency);

            if (pairIndex >= 0) {
                this.watchlist.splice(pairIndex, 1);
            } else {
                this.watchlist.push({
                    from: this.fromCurrency,
                    to: this.toCurrency,
                    mode: this.mode
                });
            }

            localStorage.setItem('exchange_watchlist', JSON.stringify(this.watchlist));
            this.updateWatchlistStar();
        });

        // Initial star update
        this.updateWatchlistStar();
    }

    updateWatchlistStar() {
        if (!this.watchlistStarBtn) return;
        const exists = this.watchlist.some(p => p.from === this.fromCurrency && p.to === this.toCurrency);
        if (exists) {
            this.watchlistStarBtn.classList.add('star-btn--active');
        } else {
            this.watchlistStarBtn.classList.remove('star-btn--active');
        }
    }

    async renderWatchlist() {
        if (!this.watchlist || this.watchlist.length === 0) {
            this.watchlistContainer.innerHTML = `<div class="watchlist-empty">Your watchlist is empty. Add currencies from the converter.</div>`;
            return;
        }

        this.watchlistContainer.innerHTML = `<div class="watchlist-empty">Loading rates...</div>`;

        try {
            const cardsHtmlPromises = this.watchlist.map(async (pair, index) => {
                const { from, to, mode } = pair;

                try {
                    const { result, rate, change24h } = await convertAmount(1, from, to, mode);

                    const isFromFiat = fiatCurrencies.some(c => c.code === from);
                    const fromCur = isFromFiat ? fiatCurrencies.find(c => c.code === from) : cryptoCurrencies.find(c => c.code === from);

                    const isCrypto = cryptoCurrencies.some(c => c.code === to);
                    const isPositive = change24h !== null && change24h >= 0;

                    let changeHtml = '';
                    if (change24h !== null && change24h !== undefined) {
                        changeHtml = `<span class="change-badge ${isPositive ? 'change-badge--positive' : 'change-badge--negative'}">
                          ${isPositive ? '↗' : '↘'} ${Math.abs(change24h).toFixed(2)}%
                        </span>`;
                    }

                    const priceFormatted = result.toLocaleString('en-US', { maximumFractionDigits: isCrypto ? 6 : 4 });

                    return `
                    <div class="watchlist-card">
                      <div class="watchlist-card__left">
                        <div class="watchlist-card__icon">
                          ${!isFromFiat ? `<div class="crypto-icon-small">${cryptoIcons[fromCur.code]}</div>` : `<span class="flag-icon">${fromCur.flag}</span>`}
                        </div>
                        <div class="watchlist-card__info">
                          <span class="watchlist-card__pair">${from} / ${to}</span>
                          <span class="watchlist-card__name">${fromCur.name}</span>
                        </div>
                      </div>
                      <div class="watchlist-card__right">
                        <span class="watchlist-card__price">${priceFormatted} ${to}</span>
                        <div class="watchlist-card__actions">
                          ${changeHtml}
                          <button class="watchlist-card__remove" data-index="${index}" aria-label="Remove">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>`;
                } catch (pairErr) {
                    console.warn(`Could not load rates for ${from}/${to}`, pairErr);

                    // Fallback UI for throttled/failed pair
                    const isFromFiat = fiatCurrencies.some(c => c.code === from);
                    const fromCur = isFromFiat ? fiatCurrencies.find(c => c.code === from) : cryptoCurrencies.find(c => c.code === from);

                    return `
                    <div class="watchlist-card" style="opacity: 0.7;">
                      <div class="watchlist-card__left">
                        <div class="watchlist-card__icon">
                          ${!isFromFiat ? `<div class="crypto-icon-small">${cryptoIcons[fromCur.code]}</div>` : `<span class="flag-icon">${fromCur.flag}</span>`}
                        </div>
                        <div class="watchlist-card__info">
                          <span class="watchlist-card__pair">${from} / ${to}</span>
                          <span class="watchlist-card__name">${fromCur.name}</span>
                        </div>
                      </div>
                      <div class="watchlist-card__right">
                        <span class="watchlist-card__price" style="font-size:0.8rem; color:var(--negative)">Rate limit exceeded</span>
                        <div class="watchlist-card__actions">
                          <button class="watchlist-card__remove" data-index="${index}" aria-label="Remove">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>`;
                }
            });

            const cardsHtml = await Promise.all(cardsHtmlPromises);

            this.watchlistContainer.innerHTML = cardsHtml.join('');

            const removeBtns = this.watchlistContainer.querySelectorAll('.watchlist-card__remove');
            removeBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(btn.dataset.index);
                    this.watchlist.splice(idx, 1);
                    localStorage.setItem('exchange_watchlist', JSON.stringify(this.watchlist));
                    this.renderWatchlist();
                    this.updateWatchlistStar();
                });
            });
        } catch (err) {
            console.error("Watchlist render error", err);
            this.watchlistContainer.innerHTML = `<div class="watchlist-empty" style="color:var(--negative)">Failed to load rates.</div>`;
        }
    }

    updateCurrencyUI() {
        const fromFiat = fiatCurrencies.find(c => c.code === this.fromCurrency);
        const fromCrypto = cryptoCurrencies.find(c => c.code === this.fromCurrency);
        const toFiat = fiatCurrencies.find(c => c.code === this.toCurrency);
        const toCrypto = cryptoCurrencies.find(c => c.code === this.toCurrency);

        // FROM button
        if (fromFiat) {
            this.fromCurrencyBtn.innerHTML = `<span class="flag-icon">${fromFiat.flag}</span> ${fromFiat.code} <span class="chevron">▾</span>`;
            this.fromLabel.textContent = fromFiat.name;
        } else if (fromCrypto) {
            this.fromCurrencyBtn.innerHTML = `<span class="crypto-icon-btn">${cryptoIcons[fromCrypto.code]}</span> ${fromCrypto.code} <span class="chevron">▾</span>`;
            this.fromLabel.textContent = fromCrypto.name;
        }

        // TO button
        if (toFiat) {
            this.toCurrencyBtn.innerHTML = `<span class="flag-icon">${toFiat.flag}</span> ${toFiat.code} <span class="chevron">▾</span>`;
            this.toLabel.textContent = toFiat.name;
        } else if (toCrypto) {
            this.toCurrencyBtn.innerHTML = `<span class="crypto-icon-btn">${cryptoIcons[toCrypto.code]}</span> ${toCrypto.code} <span class="chevron">▾</span>`;
            this.toLabel.textContent = toCrypto.name;
        }
    }

    // ===== Menu Sidebar =====
    setupMenu() {
        this.menuBtn.addEventListener('click', () => {
            this.menuOverlay.classList.add('sidebar-overlay--open');
        });

        this.menuClose.addEventListener('click', () => {
            this.menuOverlay.classList.remove('sidebar-overlay--open');
        });

        this.menuOverlay.addEventListener('click', (e) => {
            if (e.target === this.menuOverlay) {
                this.menuOverlay.classList.remove('sidebar-overlay--open');
            }
        });

        // Nav items
        const navItems = this.menuOverlay.querySelectorAll('.nav-item[data-page]');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page === 'converter' || page === 'watchlist' || page === 'history' || page === 'alerts') {
                    navItems.forEach(n => n.classList.remove('nav-item--active'));
                    item.classList.add('nav-item--active');
                    this.menuOverlay.classList.remove('sidebar-overlay--open');

                    this.viewConverter.classList.remove('view-section--active');
                    this.viewWatchlist.classList.remove('view-section--active');
                    this.viewHistory.classList.remove('view-section--active');
                    if (this.viewAlerts) this.viewAlerts.classList.remove('view-section--active');

                    if (page === 'converter') {
                        this.viewConverter.classList.add('view-section--active');
                        this.updateWatchlistStar();
                    } else if (page === 'watchlist') {
                        this.viewWatchlist.classList.add('view-section--active');
                        this.renderWatchlist();
                    } else if (page === 'history') {
                        this.viewHistory.classList.add('view-section--active');
                        this.renderHistory();
                    } else if (page === 'alerts') {
                        if (this.viewAlerts) this.viewAlerts.classList.add('view-section--active');
                        this.renderAlerts();
                    }
                }
                // Other pages show "coming soon" (they have badges)
            });
        });
    }

    // ===== Settings Panel =====
    setupSettings() {
        this.settingsBtn.addEventListener('click', () => {
            this.settingsOverlay.classList.add('sidebar-overlay--open');
        });

        this.settingsClose.addEventListener('click', () => {
            this.settingsOverlay.classList.remove('sidebar-overlay--open');
        });

        this.settingsOverlay.addEventListener('click', (e) => {
            if (e.target === this.settingsOverlay) {
                this.settingsOverlay.classList.remove('sidebar-overlay--open');
            }
        });

        // Theme toggle
        const themeButtons = this.themeToggle.querySelectorAll('.theme-toggle__btn');
        themeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                this.setTheme(theme);
                themeButtons.forEach(b => b.classList.remove('theme-toggle__btn--active'));
                btn.classList.add('theme-toggle__btn--active');
            });
        });

        // Default currency
        this.settingDefaultCurrency.addEventListener('change', (e) => {
            const currency = e.target.value;
            this.fromCurrency = currency;
            this.updateCurrencyUI();
            this.performConversion();
            localStorage.setItem('exchange_default_currency', currency);
        });

        // Decimal precision
        this.settingDecimals.addEventListener('change', (e) => {
            localStorage.setItem('exchange_decimals', e.target.value);
            this.performConversion();
        });

        // Auto-refresh
        this.settingRefresh.addEventListener('change', (e) => {
            const interval = parseInt(e.target.value) * 1000;
            localStorage.setItem('exchange_refresh_interval', e.target.value);
            this.setupAutoRefresh(interval);
        });

        // Clear cache
        this.clearCacheBtn.addEventListener('click', () => {
            localStorage.removeItem('exchange_theme');
            localStorage.removeItem('exchange_default_currency');
            localStorage.removeItem('exchange_decimals');
            localStorage.removeItem('exchange_refresh_interval');
            localStorage.removeItem('exchange_history'); // Also clear history cache
            this.conversionHistory = [];

            this.clearCacheBtn.textContent = '✓ Cache cleared!';
            setTimeout(() => {
                this.clearCacheBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg> Clear Cached Rates`;
            }, 2000);
            this.performConversion();
        });
    }

    // ===== About Modal =====
    setupAbout() {
        this.aboutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.menuOverlay.classList.remove('sidebar-overlay--open');
            setTimeout(() => {
                this.aboutModal.classList.add('modal--open');
            }, 200);
        });

        this.aboutClose.addEventListener('click', () => {
            this.aboutModal.classList.remove('modal--open');
        });

        this.aboutModal.addEventListener('click', (e) => {
            if (e.target === this.aboutModal) {
                this.aboutModal.classList.remove('modal--open');
            }
        });
    }

    // ===== Saved Settings =====
    loadSavedSettings() {
        // Theme
        const savedTheme = localStorage.getItem('exchange_theme') || 'dark';
        this.setTheme(savedTheme);
        const themeButtons = this.themeToggle.querySelectorAll('.theme-toggle__btn');
        themeButtons.forEach(btn => {
            btn.classList.toggle('theme-toggle__btn--active', btn.dataset.theme === savedTheme);
        });

        // Default currency
        const savedCurrency = localStorage.getItem('exchange_default_currency');
        if (savedCurrency) {
            this.settingDefaultCurrency.value = savedCurrency;
            this.fromCurrency = savedCurrency;
        }

        // Decimal precision
        const savedDecimals = localStorage.getItem('exchange_decimals');
        if (savedDecimals) {
            this.settingDecimals.value = savedDecimals;
        }

        // Auto-refresh
        const savedRefresh = localStorage.getItem('exchange_refresh_interval');
        if (savedRefresh) {
            this.settingRefresh.value = savedRefresh;
            const interval = parseInt(savedRefresh) * 1000;
            if (interval > 0) this.setupAutoRefresh(interval);
        } else {
            // Default 5 min
            this.setupAutoRefresh(300000);
        }
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('exchange_theme', theme);
    }

    setupAutoRefresh(intervalMs) {
        if (this.autoRefreshTimer) {
            clearInterval(this.autoRefreshTimer);
            this.autoRefreshTimer = null;
        }
        if (intervalMs > 0) {
            this.autoRefreshTimer = setInterval(async () => {
                await this.performConversion();
                await this.loadQuickRates();
                this.updateTime.textContent = `Updated ${getLastUpdateTime()}`;
            }, intervalMs);
        }
    }

    updateDisplay() {
        this.fromAmount.textContent = formatNumber(this.inputValue);
    }

    debouncedConvert() {
        clearTimeout(this.conversionTimeout);
        this.conversionTimeout = setTimeout(() => this.performConversion(), 300);
    }

    async performConversion() {
        const amount = parseFloat(this.inputValue) || 0;
        this.toAmount.classList.add('to-amount--loading');

        try {
            const { result, rate, change24h } = await convertAmount(
                amount,
                this.fromCurrency,
                this.toCurrency,
                this.mode
            );

            this.toAmount.textContent = formatResult(result);
            this.toAmount.classList.remove('to-amount--loading');

            // Update rate info
            if (rate > 0) {
                const isCryptoTo = cryptoCurrencies.some(c => c.code === this.toCurrency);
                const isCryptoFrom = cryptoCurrencies.some(c => c.code === this.fromCurrency);

                if (isCryptoTo) {
                    this.rateInfo.textContent = `1 ${this.toCurrency} = ${rate.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${this.fromCurrency}`;
                } else if (isCryptoFrom) {
                    this.rateInfo.textContent = `1 ${this.fromCurrency} = ${rate.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${this.toCurrency}`;
                } else {
                    this.rateInfo.textContent = `1 ${this.fromCurrency} = ${rate.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${this.toCurrency}`;
                }
            } else {
                this.rateInfo.textContent = '';
            }

            // Update 24h change badge
            if (change24h !== null && change24h !== undefined) {
                const isPositive = change24h >= 0;
                this.changeBadge.textContent = `${isPositive ? '↗' : '↘'} ${Math.abs(change24h).toFixed(2)}%`;
                this.changeBadge.className = `change-badge ${isPositive ? 'change-badge--positive' : 'change-badge--negative'}`;
                this.changeBadge.style.display = 'inline-flex';
            } else {
                this.changeBadge.style.display = 'none';
            }

            // Save to history (only if standard conversion and amount > 0)
            if (amount > 0 && result > 0 && rate > 0) {
                this.addToHistory(amount, this.fromCurrency, result, this.toCurrency, rate);
            }

            // Update sparkline
            const toCrypto = cryptoCurrencies.find(c => c.code === this.toCurrency);
            const fromCrypto = cryptoCurrencies.find(c => c.code === this.fromCurrency);
            const cryptoForChart = toCrypto || fromCrypto;
            if (cryptoForChart) {
                const sparkData = await fetchSparklineData(cryptoForChart.geckoId);
                if (sparkData.length > 0) {
                    const isPositive = change24h !== null ? change24h >= 0 : true;
                    drawSparkline('sparkline-canvas', sparkData, isPositive);
                }
            }

            this.updateTime.textContent = `Updated ${getLastUpdateTime()}`;

            // Check if any price alerts are met based on latest rates
            this.checkAlerts();
        } catch (err) {
            console.error('Conversion error:', err);
            this.toAmount.textContent = 'Error';
            this.toAmount.classList.remove('to-amount--loading');
        }
    }

    setupHistory() {
        if (!this.clearHistoryBtn) return;
        this.clearHistoryBtn.addEventListener('click', () => {
            this.conversionHistory = [];
            localStorage.setItem('exchange_history', JSON.stringify(this.conversionHistory));
            this.renderHistory();
        });
    }

    addToHistory(fromAmt, fromCur, toAmt, toCur, rate) {
        // Prevent duplicate consecutive entries with same exact numbers
        if (this.conversionHistory.length > 0) {
            const last = this.conversionHistory[0];
            if (last.fromAmt === fromAmt && last.fromCur === fromCur && last.toCur === toCur) {
                return;
            }
        }

        const entry = {
            fromAmt,
            fromCur,
            toAmt,
            toCur,
            rate,
            timestamp: Date.now()
        };

        this.conversionHistory.unshift(entry);

        // Keep only last 50
        if (this.conversionHistory.length > 50) {
            this.conversionHistory.pop();
        }

        localStorage.setItem('exchange_history', JSON.stringify(this.conversionHistory));
    }

    renderHistory() {
        if (!this.conversionHistory || this.conversionHistory.length === 0) {
            this.historyContainer.innerHTML = `<div class="watchlist-empty">No recent conversions found. Make some trades to see them here!</div>`;
            return;
        }

        const historyHtml = this.conversionHistory.map(entry => {
            const date = new Date(entry.timestamp);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

            const isCryptoTo = cryptoCurrencies.some(c => c.code === entry.toCur);
            const isCryptoFrom = cryptoCurrencies.some(c => c.code === entry.fromCur);

            const fromFormatted = formatNumber(entry.fromAmt.toString());
            const toFormatted = entry.toAmt.toLocaleString('en-US', {
                maximumFractionDigits: isCryptoTo ? 6 : 2
            });

            // Format rate beautifully
            let rateText;
            if (isCryptoTo) {
                rateText = `1 ${entry.toCur} = ${entry.rate.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${entry.fromCur}`;
            } else if (isCryptoFrom) {
                rateText = `1 ${entry.fromCur} = ${entry.rate.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${entry.toCur}`;
            } else {
                rateText = `1 ${entry.fromCur} = ${entry.rate.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${entry.toCur}`;
            }

            return `
            <div class="history-card">
              <div class="history-card__content">
                <div class="history-card__conversion">
                  <span class="history-card__amt">${fromFormatted} <span style="font-size:0.8em;color:var(--text-muted)">${entry.fromCur}</span></span>
                  <span class="history-card__arrow">→</span>
                  <span class="history-card__amt" style="color:var(--accent)">${toFormatted} <span style="font-size:0.8em;color:var(--accent-dim)">${entry.toCur}</span></span>
                </div>
                <div class="history-card__rate">${rateText}</div>
              </div>
              <div class="history-card__time">
                <div style="font-weight:600;color:var(--text-primary)">${timeStr}</div>
                <div>${dateStr}</div>
              </div>
            </div>`;
        });

        this.historyContainer.innerHTML = historyHtml.join('');
        this.historyContainer.innerHTML = historyHtml.join('');
    }

    // ===== Price Alerts =====
    setupAlerts() {
        if (!this.alertSubmitBtn) return;

        // Initialize default form currencies if null
        this.alertFromCurrency = this.alertFromCurrency || 'USD';
        this.alertToCurrency = this.alertToCurrency || 'BTC';
        this.updateAlertCurrencyUI('both');

        this.alertSubmitBtn.addEventListener('click', () => {
            const targetPriceStr = this.alertPriceInput.value;
            if (!targetPriceStr || isNaN(targetPriceStr)) {
                alert('Please enter a valid target price');
                return;
            }

            const targetPrice = parseFloat(targetPriceStr);
            const condition = this.alertConditionSelect.value;

            const newAlert = {
                id: Date.now().toString(),
                from: this.alertFromCurrency,
                to: this.alertToCurrency,
                targetPrice: targetPrice,
                condition: condition, // 'above' or 'below'
                triggered: false,
                createdAt: Date.now()
            };

            this.priceAlerts.unshift(newAlert);
            localStorage.setItem('exchange_alerts', JSON.stringify(this.priceAlerts));

            // reset input
            this.alertPriceInput.value = '';

            this.renderAlerts();

            // Check immediately just in case
            this.checkAlerts();
        });

        // Setup swap for alert form
        const swapBtn = document.querySelector('.alert-form__swap');
        if (swapBtn) {
            swapBtn.addEventListener('click', () => {
                const temp = this.alertFromCurrency;
                this.alertFromCurrency = this.alertToCurrency;
                this.alertToCurrency = temp;
                this.updateAlertCurrencyUI('both');
            });
        }
    }

    updateAlertCurrencyUI(target) {
        if (!this.alertFromBtn || !this.alertToBtn) return;

        if (target === 'from' || target === 'both') {
            const fromFiat = fiatCurrencies.find(c => c.code === this.alertFromCurrency);
            const fromCrypto = cryptoCurrencies.find(c => c.code === this.alertFromCurrency);
            if (fromFiat) {
                this.alertFromBtn.innerHTML = `<span class="flag-icon">${fromFiat.flag}</span> ${fromFiat.code} <span class="chevron">▾</span>`;
            } else if (fromCrypto) {
                this.alertFromBtn.innerHTML = `<span class="crypto-icon-btn">${cryptoIcons[fromCrypto.code]}</span> ${fromCrypto.code} <span class="chevron">▾</span>`;
            }
        }

        if (target === 'to' || target === 'both') {
            const toFiat = fiatCurrencies.find(c => c.code === this.alertToCurrency);
            const toCrypto = cryptoCurrencies.find(c => c.code === this.alertToCurrency);
            if (toFiat) {
                this.alertToBtn.innerHTML = `<span class="flag-icon">${toFiat.flag}</span> ${toFiat.code} <span class="chevron">▾</span>`;
            } else if (toCrypto) {
                this.alertToBtn.innerHTML = `<span class="crypto-icon-btn">${cryptoIcons[toCrypto.code]}</span> ${toCrypto.code} <span class="chevron">▾</span>`;
            }
        }
    }

    renderAlerts() {
        if (!this.alertsContainer) return;

        if (!this.priceAlerts || this.priceAlerts.length === 0) {
            this.alertsContainer.innerHTML = `<div class="watchlist-empty">No price alerts set. Add one above!</div>`;
            return;
        }

        const alertsHtmlPromises = this.priceAlerts.map(async (alert, index) => {
            let currentRateText = 'Loading...';
            try {
                // Fetch current rate to display
                const { rate } = await convertAmount(1, alert.from, alert.to, this.mode);
                const isCryptoTo = cryptoCurrencies.some(c => c.code === alert.to);
                currentRateText = `Current: 1 ${alert.from} = ${formatNumber(rate.toString())} ${alert.to}`;
            } catch (e) {
                currentRateText = 'Current: Rate unavailable';
            }

            const conditionText = alert.condition === 'above' ? 'Goes Above' : 'Drops Below';

            return `
            <div class="alert-card ${alert.triggered ? 'alert-card--triggered' : ''}">
                <div class="alert-card__left">
                    <div class="alert-card__pair">
                        ${alert.from} / ${alert.to}
                    </div>
                    <div class="alert-card__condition">
                        ${conditionText} <span>${formatNumber(alert.targetPrice.toString())} ${alert.to}</span>
                    </div>
                    ${alert.triggered ? `<div class="alert-card__badge alert-card__badge--triggered">Triggered</div>` : `<div class="alert-card__badge alert-card__badge--active">Active</div>`}
                </div>
                <div class="alert-card__right">
                    <button class="watchlist-card__remove" data-id="${alert.id}" aria-label="Delete">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        </svg>
                    </button>
                    <div class="alert-card__current">${currentRateText}</div>
                </div>
            </div>`;
        });

        Promise.all(alertsHtmlPromises).then(htmlArray => {
            this.alertsContainer.innerHTML = htmlArray.join('');

            // Attach delete listeners
            const deleteBtns = this.alertsContainer.querySelectorAll('.watchlist-card__remove');
            deleteBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = btn.dataset.id;
                    this.priceAlerts = this.priceAlerts.filter(a => a.id !== id);
                    localStorage.setItem('exchange_alerts', JSON.stringify(this.priceAlerts));
                    this.renderAlerts();
                });
            });
        });
    }

    async checkAlerts() {
        if (!this.priceAlerts || this.priceAlerts.length === 0) return;

        let shouldRender = false;

        for (let alert of this.priceAlerts) {
            if (alert.triggered) continue; // Skip already triggered alerts

            try {
                const { rate } = await convertAmount(1, alert.from, alert.to, this.mode);

                let isTriggered = false;
                if (alert.condition === 'above' && rate >= alert.targetPrice) {
                    isTriggered = true;
                } else if (alert.condition === 'below' && rate <= alert.targetPrice) {
                    isTriggered = true;
                }

                if (isTriggered) {
                    alert.triggered = true;
                    shouldRender = true;
                    // Trigger browser notification
                    if ("Notification" in window) {
                        if (Notification.permission === "granted") {
                            new Notification(`Price Alert: ${alert.from}/${alert.to}`, {
                                body: `The rate has gone ${alert.condition} your target of ${alert.targetPrice}!\nCurrent Rate: ${rate}`,
                                icon: '/favicon.ico'
                            });
                        } else if (Notification.permission !== "denied") {
                            Notification.requestPermission().then(permission => {
                                if (permission === "granted") {
                                    new Notification(`Price Alert Triggered`, { body: `${alert.from}/${alert.to} met your target.` });
                                }
                            });
                        }
                    }
                }
            } catch (err) {
                console.error("Error checking alert:", err);
            }
        }

        if (shouldRender) {
            localStorage.setItem('exchange_alerts', JSON.stringify(this.priceAlerts));
            this.renderAlerts();
        }
    }

    async loadQuickRates() {
        try {
            const data = await fetchCryptoRates('usd');
            if (!data) return;

            const quickItems = cryptoCurrencies.slice(0, 5).map(crypto => {
                const info = data[crypto.geckoId];
                if (!info) return '';
                const price = info.usd;
                const change = info.usd_24h_change;
                const isPositive = change >= 0;
                const canvasId = `quick-chart-${crypto.code}`;

                return `
          <div class="quick-rate-card">
            <div class="quick-rate-card__header">
              <div class="quick-rate-card__icon">${cryptoIcons[crypto.code]}</div>
              <div class="quick-rate-card__info">
                <span class="quick-rate-card__code">${crypto.code}</span>
                <span class="quick-rate-card__change ${isPositive ? 'text-positive' : 'text-negative'}">
                  ${isPositive ? '+' : ''}${change.toFixed(2)}%
                </span>
              </div>
            </div>
            <canvas id="${canvasId}" class="quick-rate-card__chart"></canvas>
            <span class="quick-rate-card__price">$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
          </div>
        `;
            });

            this.quickRatesContainer.innerHTML = quickItems.join('');

            // Draw sparklines for each quick rate
            setTimeout(() => {
                cryptoCurrencies.slice(0, 5).forEach(async (crypto) => {
                    const info = data[crypto.geckoId];
                    if (!info) return;
                    const change = info.usd_24h_change;
                    const isPositive = change >= 0;

                    try {
                        const sparkData = await fetchSparklineData(crypto.geckoId);
                        if (sparkData.length > 0) {
                            drawSparkline(`quick-chart-${crypto.code}`, sparkData, isPositive);
                        } else {
                            const fakeData = generateFakeSparkline(isPositive ? 'up' : 'down');
                            drawSparkline(`quick-chart-${crypto.code}`, fakeData, isPositive);
                        }
                    } catch {
                        const fakeData = generateFakeSparkline(isPositive ? 'up' : 'down');
                        drawSparkline(`quick-chart-${crypto.code}`, fakeData, isPositive);
                    }
                });
            }, 100);
        } catch (err) {
            console.error('Quick rates error:', err);
        }
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    new App();
});
