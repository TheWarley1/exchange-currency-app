// Currency and cryptocurrency definitions

export const fiatCurrencies = [
    { code: 'USD', name: 'United States Dollar', flag: '🇺🇸', symbol: '$' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺', symbol: '€' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵', symbol: '¥' },
    { code: 'NGN', name: 'Nigerian Naira', flag: '🇳🇬', symbol: '₦' },
    { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺', symbol: 'A$' },
    { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭', symbol: 'Fr' },
    { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳', symbol: '₹' },
];

export const cryptoCurrencies = [
    { code: 'BTC', name: 'Bitcoin', geckoId: 'bitcoin', color: '#F7931A' },
    { code: 'ETH', name: 'Ethereum', geckoId: 'ethereum', color: '#627EEA' },
    { code: 'BNB', name: 'BNB', geckoId: 'binancecoin', color: '#F3BA2F' },
    { code: 'SOL', name: 'Solana', geckoId: 'solana', color: '#9945FF' },
    { code: 'XRP', name: 'XRP', geckoId: 'ripple', color: '#23292F' },
    { code: 'ADA', name: 'Cardano', geckoId: 'cardano', color: '#0033AD' },
    { code: 'DOGE', name: 'Dogecoin', geckoId: 'dogecoin', color: '#C2A633' },
    { code: 'USDT', name: 'Tether', geckoId: 'tether', color: '#26A17B' },
];

// Crypto icon SVGs (simple representations)
export const cryptoIcons = {
    BTC: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#F7931A"/><path d="M22.5 14.2c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.7-.4-.7 2.6c-.4-.1-.9-.2-1.3-.3l.7-2.6-1.7-.4-.7 2.7c-.4-.1-.7-.2-1-.2l-2.3-.6-.4 1.8s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.3c0 .1.1.1.1.1l-.1 0-1.2 4.6c-.1.2-.3.6-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.5c.4.1.8.2 1.2.3l-.7 2.7 1.7.4.7-2.7c.5.1.9.2 1.3.3l-.7 2.7 1.7.4.7-2.7c2.8.5 5 .3 5.9-2.2.7-2-.1-3.2-1.5-3.9 1.1-.3 1.9-1 2.1-2.5zm-3.8 5.3c-.5 2-4 .9-5.1.7l.9-3.7c1.1.3 4.7.8 4.2 3zm.5-5.3c-.5 1.8-3.4.9-4.3.7l.8-3.3c1 .2 4 .7 3.5 2.6z" fill="white"/></svg>`,
    ETH: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#627EEA"/><path d="M16.5 4v8.9l7.5 3.3L16.5 4z" fill="white" opacity="0.6"/><path d="M16.5 4L9 16.2l7.5-3.3V4z" fill="white"/><path d="M16.5 21.9v6.1l7.5-10.4-7.5 4.3z" fill="white" opacity="0.6"/><path d="M16.5 28v-6.1L9 17.6l7.5 10.4z" fill="white"/><path d="M16.5 20.6l7.5-4.4-7.5-3.3v7.7z" fill="white" opacity="0.2"/><path d="M9 16.2l7.5 4.4v-7.7L9 16.2z" fill="white" opacity="0.6"/></svg>`,
    BNB: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#F3BA2F"/><path d="M12.1 14.3L16 10.4l3.9 3.9 2.3-2.3L16 5.8 9.8 12l2.3 2.3zm-6.3 1.7l2.3-2.3 2.3 2.3-2.3 2.3-2.3-2.3zm6.3 1.7L16 21.6l3.9-3.9 2.3 2.3L16 26.2 9.8 20l2.3-2.3zm8.6-1.7l2.3-2.3 2.3 2.3-2.3 2.3-2.3-2.3zM18.8 16L16 13.2 13.9 15.3l-.2.2-.5.5L16 18.8l2.8-2.8z" fill="white"/></svg>`,
    SOL: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#9945FF"/><path d="M9.5 20.8c.1-.1.3-.2.5-.2h13.3c.3 0 .5.4.3.6l-2.4 2.4c-.1.1-.3.2-.5.2H7.4c-.3 0-.5-.4-.3-.6l2.4-2.4zm0-12.4c.2-.1.3-.2.5-.2h13.3c.3 0 .5.4.3.6l-2.4 2.4c-.1.1-.3.2-.5.2H7.4c-.3 0-.5-.4-.3-.6L9.5 8.4zm13.8 3.8c-.1-.1-.3-.2-.5-.2H9.5c-.3 0-.5.4-.3.6l2.4 2.4c.1.1.3.2.5.2h13.3c.3 0 .5-.4.3-.6l-2.4-2.4z" fill="white"/></svg>`,
    XRP: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#23292F"/><path d="M22.7 8h2.8l-5.7 5.5a5.3 5.3 0 01-7.6 0L6.5 8h2.8l4.3 4.2a3.3 3.3 0 004.8 0L22.7 8zM9.2 24H6.5l5.7-5.5a5.3 5.3 0 017.6 0l5.7 5.5h-2.8l-4.3-4.2a3.3 3.3 0 00-4.8 0L9.2 24z" fill="white"/></svg>`,
    ADA: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#0033AD"/><circle cx="16" cy="16" r="3" fill="white"/><circle cx="16" cy="8" r="1.5" fill="white" opacity="0.7"/><circle cx="16" cy="24" r="1.5" fill="white" opacity="0.7"/><circle cx="9.5" cy="12" r="1.5" fill="white" opacity="0.7"/><circle cx="22.5" cy="12" r="1.5" fill="white" opacity="0.7"/><circle cx="9.5" cy="20" r="1.5" fill="white" opacity="0.7"/><circle cx="22.5" cy="20" r="1.5" fill="white" opacity="0.7"/></svg>`,
    DOGE: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#C2A633"/><text x="16" y="21" text-anchor="middle" fill="white" font-size="14" font-weight="bold">Ð</text></svg>`,
    USDT: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="16" fill="#26A17B"/><path d="M17.9 17v-.1c-.1 0-.7-.1-2-.1s-1.8.1-2 .1v.1c-3.6.2-6.3.8-6.3 1.6s2.7 1.4 6.3 1.6v5.1h3.9v-5.1c3.6-.2 6.3-.8 6.3-1.6s-2.6-1.4-6.2-1.6zm-2 2.7c-4.8 0-8.7-.7-8.7-1.5s3.9-1.5 8.7-1.5 8.7.7 8.7 1.5-3.9 1.5-8.7 1.5zM17.9 14.3v-2.8h5.4V7.8H8.6v3.7H14v2.8c-4.2.2-7.3 1-7.3 2s3.1 1.8 7.3 2v.1h3.9v-.1c4.2-.2 7.3-1 7.3-2s-3.2-1.8-7.3-2z" fill="white"/></svg>`,
};

export function getCurrencyByCode(code, type = 'fiat') {
    if (type === 'fiat') {
        return fiatCurrencies.find(c => c.code === code);
    }
    return cryptoCurrencies.find(c => c.code === code);
}
