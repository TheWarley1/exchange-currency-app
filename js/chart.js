// Chart module — draws sparkline charts on canvas

export function drawSparkline(canvasId, data, isPositive = true) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Extract just prices from [timestamp, price] pairs
    const prices = data.map(d => (Array.isArray(d) ? d[1] : d));
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;

    // Sample data to fit canvas
    const step = Math.max(1, Math.floor(prices.length / width));
    const sampled = [];
    for (let i = 0; i < prices.length; i += step) {
        sampled.push(prices[i]);
    }

    const xStep = width / (sampled.length - 1);
    const padding = 4;

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    if (isPositive) {
        gradient.addColorStop(0, 'rgba(0, 212, 170, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 212, 170, 0)');
    } else {
        gradient.addColorStop(0, 'rgba(255, 82, 82, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 82, 82, 0)');
    }

    // Draw filled area
    ctx.beginPath();
    ctx.moveTo(0, height);
    sampled.forEach((price, i) => {
        const x = i * xStep;
        const y = height - padding - ((price - min) / range) * (height - padding * 2);
        if (i === 0) ctx.lineTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    sampled.forEach((price, i) => {
        const x = i * xStep;
        const y = height - padding - ((price - min) / range) * (height - padding * 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = isPositive ? '#00d4aa' : '#ff5252';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
}

// Generate fake sparkline data for quick rates when API data isn't available
export function generateFakeSparkline(trend = 'up', points = 50) {
    const data = [];
    let price = 100;
    for (let i = 0; i < points; i++) {
        const change = (Math.random() - 0.45) * 2;
        price += trend === 'up' ? Math.abs(change) * 0.5 + change : -Math.abs(change) * 0.5 + change;
        price = Math.max(10, price);
        data.push(price);
    }
    return data;
}
