document.addEventListener('DOMContentLoaded', () => {
    const exploreBtn = document.getElementById('exploreBtn');
    const citySearch = document.getElementById('citySearch');
    const cityDetailsContainer = document.getElementById('cityDetailsContainer');
    const cityDetailsContent = document.getElementById('cityDetailsContent');

    const cebuCities = ['cebu', 'cebu city', 'mandaue', 'mandaue city', 'lapu-lapu', 'lapu lapu', 'lapu-lapu city'];

    exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const query = citySearch.value.trim().toLowerCase();

        if (!query) {
            cityDetailsContainer.classList.add('hidden');
            return;
        }

        // Show the component
        cityDetailsContainer.classList.remove('hidden');

        // Handle Cebu cities specifically as requested
        if (cebuCities.includes(query)) {
            cityDetailsContent.innerHTML = `
                <h3>${formatCityName(query)}</h3>
                <p>Details and images for Cebu cities are not yet available; we are currently searching for a suitable data source.</p>
            `;
            return; // Stop here, do not route
        }

        // Standard data-fetching UI for other cities
        cityDetailsContent.innerHTML = `
            <div class="details-loading">
                <div class="spinner"></div>
                <span>Fetching real-time data for ${formatCityName(query)}...</span>
            </div>
        `;

        // Simulate a fetch request then route
        setTimeout(() => {
            cityDetailsContent.innerHTML = `
                <h3>${formatCityName(query)}</h3>
                <p>🌤️ Weather: 29°C, Sunny</p>
                <p>📍 Top spots loaded.</p>
                <p style="margin-top: 12px; color: var(--primary-blue); font-weight: 500;">Redirecting to explore page...</p>
            `;

            // Route to city page after showing the fetched data briefly
            setTimeout(() => {
                window.location.href = `./city.html?city=\${encodeURIComponent(query)}`;
            }, 1500);

        }, 1200);
    });

    // Also trigger on Enter key
    citySearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            exploreBtn.click();
        }
    });

    // Helper to format city name for display
    function formatCityName(name) {
        return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }
});
