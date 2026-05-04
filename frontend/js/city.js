document.addEventListener('DOMContentLoaded', async () => {
    // Helper to extract query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const cityQuery = urlParams.get('city');

    if (!cityQuery) {
        document.getElementById('cityName').textContent = "City not found";
        document.getElementById('citySubtitle').textContent = "Please return home and search again.";
        return;
    }

    // Set initial loading state
    const formattedCity = cityQuery.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    document.getElementById('cityName').textContent = formattedCity;
    document.title = `${formattedCity} Details - TraveLite`;

    try {
        const response = await fetch(`/api/city/${encodeURIComponent(cityQuery)}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch city data');
        }

        const data = await response.json();
        
        // 1. Update Hero
        document.getElementById('cityName').textContent = data.city.name;
        document.getElementById('citySubtitle').textContent = data.city.country === 'PH' ? "The Queen City of the South" : data.city.country;
        
        // For Cebu we can set a nice background, otherwise generic
        if (data.city.name.toLowerCase().includes('cebu')) {
            document.getElementById('heroBg').style.backgroundImage = "url('../images/hero_bg_philippines_1777118780115.png')";
        }

        // 2. Update Weather
        if (data.weather) {
            document.getElementById('weatherSkeleton').style.display = 'none';
            const iconImg = document.getElementById('weatherIcon');
            iconImg.src = `https://openweathermap.org/img/wn/${data.weather.icon}@2x.png`;
            iconImg.style.display = 'block';
            
            document.getElementById('temp').textContent = `${data.weather.temp}°C`;
            document.getElementById('condition').textContent = data.weather.description.charAt(0).toUpperCase() + data.weather.description.slice(1);
            document.getElementById('humidity').textContent = `${data.weather.humidity}%`;
            document.getElementById('wind').textContent = `${data.weather.windSpeed} km/h`;
        }

        // 3. Update City Info
        document.getElementById('region').textContent = data.city.region;
        document.getElementById('population').textContent = data.city.population.toLocaleString();
        document.getElementById('language').textContent = data.city.language;
        document.getElementById('currency').textContent = data.city.currency;

        // 4. Update Attractions Grid
        const grid = document.getElementById('attractionsGrid');
        grid.innerHTML = ''; // Clear skeletons

        if (data.attractions && data.attractions.length > 0) {
            data.attractions.forEach(spot => {
                const card = document.createElement('div');
                card.className = 'attraction-card';
                
                // Get kind for badge
                const kindsList = spot.kinds.split(',');
                let badgeText = 'Landmark';
                if (kindsList.includes('historic')) badgeText = 'Historic';
                if (kindsList.includes('religion')) badgeText = 'Religion';
                if (kindsList.includes('museums')) badgeText = 'Museum';
                if (kindsList.includes('nature')) badgeText = 'Nature';
                
                // Safe description
                const desc = spot.wikipedia_extracts ? spot.wikipedia_extracts.text : 'A beautiful local attraction worth visiting.';
                
                // Rating mock if not available
                const rate = spot.rate ? (spot.rate === '3h' ? 4.5 : spot.rate) : 4.0;
                const reviewsCount = spot.rate ? '12k+' : '8k+'; // mock review count

                card.innerHTML = `
                    <div class="attraction-img-wrapper">
                        <img src="${spot.image || '../images/card_palawan_1777118797181.png'}" alt="${spot.name}" onerror="this.src='../images/card_palawan_1777118797181.png'">
                        <span class="badge">${badgeText}</span>
                    </div>
                    <div class="attraction-info">
                        <h4>${spot.name}</h4>
                        <p>${desc}</p>
                        <div class="attraction-footer">
                            <div class="rating">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                <span>${rate} (${reviewsCount} reviews)</span>
                            </div>
                            <svg class="bookmark" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = '<p>No popular attractions found.</p>';
        }

    } catch (error) {
        console.error(error);
        document.getElementById('citySubtitle').textContent = "Failed to load detailed data.";
        document.getElementById('attractionsGrid').innerHTML = '<p>Unable to load attractions. Please try again later.</p>';
    }
});
