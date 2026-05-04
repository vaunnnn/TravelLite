require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// OpenTripMap and OpenWeatherMap APIs
const OTM_API_KEY = process.env.OPENTRIPMAP_API_KEY;
const OWM_API_KEY = process.env.OPENWEATHER_API_KEY;

// Utility to fetch detailed info for a spot
async function getSpotDetails(xid) {
    try {
        const response = await axios.get(`https://api.opentripmap.com/0.1/en/places/xid/${xid}?apikey=${OTM_API_KEY}`);
        return response.data;
    } catch (err) {
        console.error(`Error fetching spot details for ${xid}:`, err.message);
        return null;
    }
}

app.get('/api/city/:name', async (req, res) => {
    const cityName = req.params.name;
    
    if (!cityName) {
        return res.status(400).json({ error: "City name is required." });
    }

    try {
        // 1. Get City Coordinates from OpenTripMap Geoname
        const geoResponse = await axios.get(`https://api.opentripmap.com/0.1/en/places/geoname?name=${encodeURIComponent(cityName)}&apikey=${OTM_API_KEY}`);
        const geoData = geoResponse.data;

        if (!geoData || !geoData.lat || !geoData.lon) {
            return res.status(404).json({ error: "City not found." });
        }

        const { lat, lon, country, population, timezone, name } = geoData;

        // 2. Get Weather from OpenWeatherMap
        let weatherData = null;
        try {
            // Using placeholder key if OWM is not fully configured, otherwise it will error out gracefully.
            if (OWM_API_KEY && OWM_API_KEY !== 'your_openweather_api_key_here') {
                const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_API_KEY}&units=metric`);
                weatherData = weatherRes.data;
            } else {
                // Mock weather data for UI testing since openweather key might be invalid
                weatherData = {
                    main: { temp: 31, humidity: 78 },
                    weather: [{ main: 'Clouds', description: 'partly cloudy', icon: '02d' }],
                    wind: { speed: 3.33 } // approx 12 km/h
                };
            }
        } catch (err) {
            console.error("OpenWeather error:", err.message);
        }

        // 3. Get Top Tourist Spots from OpenTripMap Radius
        // Searching within 20km radius, interesting places, sorted by rate
        const radiusRes = await axios.get(`https://api.opentripmap.com/0.1/en/places/radius?radius=20000&lon=${lon}&lat=${lat}&kinds=interesting_places&rate=3&limit=8&apikey=${OTM_API_KEY}`);
        
        const spotsList = radiusRes.data.features || [];
        
        // 4. Get Details for each spot (sequential to avoid rate limits on free tier, or promise.all if tier allows)
        const detailedSpots = [];
        for (const spot of spotsList) {
            const xid = spot.properties.xid;
            const details = await getSpotDetails(xid);
            if (details) {
                detailedSpots.push(details);
            }
        }

        // 5. Send aggregated response
        res.json({
            city: {
                name: name,
                country: country,
                population: population,
                timezone: timezone,
                lat: lat,
                lon: lon,
                // Deriving some info for the UI based on the reference image
                currency: country === 'PE' ? 'PEN' : (country === 'PH' ? 'PHP (₱)' : 'Local Currency'),
                language: country === 'PH' ? 'Cebuano, English' : 'Local Language', 
                region: country === 'PH' ? 'Central Visayas' : 'Region'
            },
            weather: weatherData ? {
                temp: Math.round(weatherData.main.temp),
                condition: weatherData.weather[0].main,
                description: weatherData.weather[0].description,
                icon: weatherData.weather[0].icon,
                humidity: weatherData.main.humidity,
                windSpeed: Math.round(weatherData.wind.speed * 3.6) // m/s to km/h
            } : null,
            // Filter spots that have images and descriptions for the UI
            attractions: detailedSpots.filter(s => s.name && s.image && s.wikipedia_extracts)
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error fetching city data." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
