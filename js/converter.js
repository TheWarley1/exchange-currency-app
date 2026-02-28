// Converter module — handles API calls and conversion logic

import { fiatCurrencies, cryptoCurrencies } from './currencies.js';

const FIAT_API = 'https://open.er-api.com/v6/latest/';
const CRYPTO_API = 'https://api.coingecko.com/api/v3/simple/price';
const CHART_API = 'https://api.coingecko.com/api/v3/coins/';

let fiatRates = {};
let cryptoRates = {};
let lastFiatUpdate = 0;
let lastCryptoUpdate = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function fetchFiatRates(base = 'USD') {
    const now = Date.now();
    if (fiatRates[base] && now - lastFiatUpdate < CACHE_DURATION) {
        return fiatRates[base];
    }
    try {
        const resp = await fetch(`${FIAT_API}${base}`);
        const data = await resp.json();
        if (data.result === 'success') {
            fiatRates[base] = data.rates;
            lastFiatUpdate = now;
            return data.rates;
        }
    } catch (err) {
        console.warn('Fiat API error, using cached rates:', err);
    }
    return fiatRates[base] || null;
}

export async function fetchCryptoRates(vsCurrency = 'usd') {
    const now = Date.now();
    if (cryptoRates[vsCurrency] && now - lastCryptoUpdate < CACHE_DURATION) {
        return cryptoRates[vsCurrency];
    }
    try {
        const ids = cryptoCurrencies.map(c => c.geckoId).join(',');
        const resp = await fetch(
            `${CRYPTO_API}?ids=${ids}&vs_currencies=${vsCurrency}&include_24hr_change=true`
        );
        if (!resp.ok) {
            throw new Error(`API returned ${resp.status}`);
        }
        const data = await resp.json();
        cryptoRates[vsCurrency] = data;
        lastCryptoUpdate = now;
        return data;
    } catch (err) {
        console.warn('Crypto API error, using cached rates:', err);
    }
    return cryptoRates[vsCurrency] || null;
}

export async function fetchSparklineData(geckoId) {
    try {
        const resp = await fetch(
            `${CHART_API}${geckoId}/market_chart?vs_currency=usd&days=1`
        );
        if (!resp.ok) {
            throw new Error(`API returned ${resp.status}`);
        }
        const data = await resp.json();
        return data.prices || [];
    } catch (err) {
        console.warn('Sparkline API error:', err);
        return [];
    }
}

export async function convertAmount(amount, fromCode, toCode, mode) {
    if (!amount || amount === 0) return { result: 0, rate: 0, change24h: null };

    if (mode === 'fiat') {
        // Fiat to fiat
        const rates = await fetchFiatRates(fromCode);
        if (!rates) return { result: 0, rate: 0 };
        const rate = rates[toCode] || 0;
        return { result: amount * rate, rate };
    }

    // Cross mode: fiat ↔ crypto or crypto ↔ crypto
    const isCryptoFrom = cryptoCurrencies.some(c => c.code === fromCode);
    const isCryptoTo = cryptoCurrencies.some(c => c.code === toCode);

    if (isCryptoFrom && !isCryptoTo) {
        // Crypto → Fiat
        const crypto = cryptoCurrencies.find(c => c.code === fromCode);
        const data = await fetchCryptoRates(toCode.toLowerCase());
        if (!data || !data[crypto.geckoId]) return { result: 0, rate: 0 };
        const price = data[crypto.geckoId][toCode.toLowerCase()];
        const change = data[crypto.geckoId][`${toCode.toLowerCase()}_24h_change`];
        return { result: amount * price, rate: price, change24h: change };
    }

    if (!isCryptoFrom && isCryptoTo) {
        // Fiat → Crypto
        const crypto = cryptoCurrencies.find(c => c.code === toCode);
        const data = await fetchCryptoRates(fromCode.toLowerCase());
        if (!data || !data[crypto.geckoId]) return { result: 0, rate: 0 };
        const price = data[crypto.geckoId][fromCode.toLowerCase()];
        const change = data[crypto.geckoId][`${fromCode.toLowerCase()}_24h_change`];
        return { result: amount / price, rate: price, change24h: change };
    }

    if (isCryptoFrom && isCryptoTo) {
        // Crypto → Crypto (via USD)
        const fromCrypto = cryptoCurrencies.find(c => c.code === fromCode);
        const toCrypto = cryptoCurrencies.find(c => c.code === toCode);
        const data = await fetchCryptoRates('usd');
        if (!data) return { result: 0, rate: 0 };
        const fromPrice = data[fromCrypto.geckoId]?.usd || 0;
        const toPrice = data[toCrypto.geckoId]?.usd || 0;
        if (toPrice === 0) return { result: 0, rate: 0 };
        const rate = fromPrice / toPrice;
        return { result: amount * rate, rate };
    }

    return { result: 0, rate: 0 };
}

export function getLastUpdateTime() {
    const latest = Math.max(lastFiatUpdate, lastCryptoUpdate);
    if (latest === 0) return 'Never';
    const diff = Math.floor((Date.now() - latest) / 1000);
    if (diff < 5) return 'Just now';
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
}
