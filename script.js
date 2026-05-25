import { FMP_API_KEY } from './config.js';
const BASE_URL = 'https://financialmodelingprep.com/api/v3';

const symbolInput = document.getElementById('symbolInput');
const searchBtn = document.getElementById('searchBtn');
const quoteCard = document.getElementById('quoteCard');
const symbolName = document.getElementById('symbolName');
const priceEl = document.getElementById('price');
const changeEl = document.getElementById('change');
const volumeEl = document.getElementById('volume');

let chartInstance = null; // to destroy previous chart



// Fetch current quote
async function getQuote(symbol) {
    const res = await fetch(`${BASE_URL}/quote/${symbol}?apikey=${API_KEY}`);
    const data = await res.json();
        if (data && data.length > 0) {
    return data[0];
    } else {
        throw new Error('Symbol not found');
    }
}

// Fetch historical prices for the last 5 trading days (for mini chart)
async function getHistorical(symbol) {
    const res = await fetch(`${BASE_URL}/historical-price-full/${symbol}?timeseries=5&apikey=${API_KEY}`);
    const data = await res.json();
    if (data && data.historical) {
        return data.historical.slice(0, 5).reverse(); // oldest first
    }
    return [];
}

// Render quote
function displayQuote(quote) {
    symbolName.textContent = quote.symbol;
    priceEl.textContent = `$${quote.price}`;
    const changePercent = (quote.changesPercentage).toFixed(2);
    changeEl.innerHTML = `${quote.change > 0 ? '▲' : '▼'} ${changePercent}%`;
    changeEl.style.color = quote.change >= 0 ? '#2d6a4f' : '#c92a2a';
    volumeEl.textContent = `Volume: ${Number(quote.volume).toLocaleString()}`;
    quoteCard.classList.remove('hidden');
}

// Render mini chart
function renderChart(historical) {
    const ctx = document.getElementById('miniChart').getContext('2d');
    if (chartInstance) chartInstance.destroy();

    const labels = historical.map(h => h.date);
    const prices = historical.map(h => h.close);

    chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
        labels,
        datasets: [{
        label: 'Close Price',
        data: prices,
        borderColor: '#2d6a4f',
        backgroundColor: 'rgba(45,106,79,0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
        x: { display: false },
        y: { display: false }
        }
    }
    });
}

// Main search handler
async function handleSearch() {
    const symbol = symbolInput.value.trim().toUpperCase();
    if (!symbol) return;

    try {
    const [quote, historical] = await Promise.all([
        getQuote(symbol),
        getHistorical(symbol)
    ]);
    displayQuote(quote);
    if (historical.length > 0) {
        renderChart(historical);
    }
    } catch (error) {
        alert(error.message);
    }
}

// Event listeners
searchBtn.addEventListener('click', handleSearch);
symbolInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

// Load a default symbol on page load
window.addEventListener('load', () => {
    symbolInput.value = 'AAPL';
    handleSearch();
});