

// ==========================================
// WEATHERLY - WEATHER APPLICATION
// ==========================================

// 1. Temperature settings
let isCelsius = true;
let latestWeatherData = null;

// 2. HTML elements
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchResults = document.getElementById("searchResults");
const statusMessage = document.getElementById("statusMessage");
const unitToggle = document.getElementById("unitToggle");

// 3. Temperature conversion
function convertTemperature(celsius) {
    if (isCelsius) {
        return Math.round(celsius);
    }

    return Math.round((celsius * 9 / 5) + 32);
}

function formatTemperature(celsius) {
    const temperature = convertTemperature(celsius);
    const unit = isCelsius ? "°C" : "°F";

    return temperature + unit;
}

// 4. Update local date and time
function updateCityDateTime(timezone) {
    const dateElement = document.getElementById("currentDate");
    const now = new Date();

    const date = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: timezone
    }).format(now);

    const time = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: timezone
    }).format(now);

    dateElement.textContent = `${date} • ${time}`;
}

// 5. Weather descriptions
function getWeatherDescription(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Heavy drizzle",
        56: "Freezing drizzle",
        57: "Freezing drizzle",
        61: "Light rain",
        63: "Moderate rain",
        65: "Heavy rain",
        66: "Freezing rain",
        67: "Freezing rain",
        71: "Light snow",
        73: "Moderate snow",
        75: "Heavy snow",
        77: "Snow grains",
        80: "Light rain showers",
        81: "Moderate rain showers",
        82: "Heavy rain showers",
        85: "Snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Heavy thunderstorm"
    };

    return descriptions[code] || "Unknown weather";
}

// 6. Weather icons
function getWeatherIcon(code, isDay = 1) {
    if (code === 0) return isDay ? "☀️" : "🌙";
    if (code === 1) return isDay ? "🌤️" : "🌙";
    if (code === 2) return "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code === 85 || code === 86) return "🌨️";
    if (code >= 95) return "⛈️";

    return "🌤️";
}

// 7. Update all temperature displays
function updateTemperatureDisplays() {
    if (!latestWeatherData) return;

    const current = latestWeatherData.current;
    const hourly = latestWeatherData.hourly;
    const daily = latestWeatherData.daily;

    unitToggle.textContent = isCelsius ? "°C" : "°F";

    document.getElementById("temperature").textContent =
        formatTemperature(current.temperature_2m);

    document.getElementById("feelsLike").textContent =
        formatTemperature(current.apparent_temperature);

    // Hourly forecast
    const hourlyContainer = document.getElementById("hourlyForecast");
    hourlyContainer.innerHTML = "";

    const currentTime = new Date(current.time);

    const startIndex = hourly.time.findIndex(time => {
        return new Date(time) >= currentTime;
    });

    const firstHour = Math.max(startIndex, 0);

    for (
        let i = firstHour;
        i < firstHour + 5 && i < hourly.time.length;
        i++
    ) {
        const time = new Date(hourly.time[i]);

        const hour = time.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        });

        const temperature = formatTemperature(hourly.temperature_2m[i]);
        const rain = hourly.precipitation_probability[i];

        const icon = getWeatherIcon(
            hourly.weather_code[i],
            hourly.is_day[i]
        );

        const item = document.createElement("div");
        item.className = "hourly-item";

        const hourText = document.createElement("span");
        hourText.textContent = hour;

        const iconText = document.createElement("span");
        iconText.textContent = icon;

        const tempText = document.createElement("strong");
        tempText.textContent = temperature;

        const rainText = document.createElement("small");
        rainText.textContent = `Rain ${rain}%`;

        item.append(hourText, iconText, tempText, rainText);
        hourlyContainer.appendChild(item);
    }

    // Daily forecast
    const dailyContainer = document.getElementById("dailyForecast");
    dailyContainer.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T12:00:00");

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = getWeatherIcon(daily.weather_code[i]);

        const maxTemp = formatTemperature(daily.temperature_2m_max[i]);
        const minTemp = formatTemperature(daily.temperature_2m_min[i]);

        const day = document.createElement("div");
        day.className = "daily-item";

        const dayText = document.createElement("p");
        dayText.textContent = dayName;

        const iconText = document.createElement("span");
        iconText.textContent = icon;

        const maxText = document.createElement("strong");
        maxText.textContent = maxTemp;

        const minText = document.createElement("small");
        minText.textContent = minTemp;

        day.append(dayText, iconText, maxText, minText);
        dailyContainer.appendChild(day);
    }
}

// 8. Clear search results
function clearSearchResults() {
    searchResults.innerHTML = "";
    searchResults.classList.remove("active");
}

// 9. Show search message
function showSearchMessage(message) {
    searchResults.innerHTML = "";

    const messageElement = document.createElement("div");
    messageElement.className = "search-results-message";
    messageElement.textContent = message;

    searchResults.appendChild(messageElement);
    searchResults.classList.add("active");
}

// 10. Detect language and search cities
async function searchCities(cityName) {
    const browserLanguage =
        (navigator.language || "en").split("-")[0].toLowerCase();

    let detectedLanguage = browserLanguage;

    if (/[\u0400-\u04FF]/.test(cityName)) {
        detectedLanguage = "ru";
    } else if (/[\u3040-\u30FF]/.test(cityName)) {
        detectedLanguage = "ja";
    } else if (/[\u4E00-\u9FFF]/.test(cityName)) {
        detectedLanguage = "zh";
    } else if (/[\uAC00-\uD7AF]/.test(cityName)) {
        detectedLanguage = "ko";
    } else if (/[\u0600-\u06FF]/.test(cityName)) {
        detectedLanguage = "ar";
    }

    const languages = [
        detectedLanguage,
        browserLanguage,
        "en",
        "ru"
    ];

    const uniqueLanguages = [...new Set(languages)];
    const allResults = new Map();

    for (const language of uniqueLanguages) {
        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=10&language=${encodeURIComponent(language)}&format=json`;

        const response = await fetch(url);

        if (!response.ok) {
            continue;
        }

        const data = await response.json();

        if (data.results) {
            data.results.forEach(location => {
                allResults.set(location.id, location);
            });
        }
    }

    return Array.from(allResults.values()).slice(0, 10);
}

// 11. Display search results
function displaySearchResults(locations) {
    searchResults.innerHTML = "";

    if (locations.length === 0) {
        showSearchMessage("No locations found. Try another name.");
        return;
    }

    locations.forEach(location => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "search-result";
        button.setAttribute("role", "option");

        const cityNameElement = document.createElement("strong");
        cityNameElement.textContent = location.name;

        const locationDetails = [];

        if (location.admin1) {
            locationDetails.push(location.admin1);
        }

        if (location.country) {
            locationDetails.push(location.country);
        }

        const details = document.createElement("small");
        details.textContent = locationDetails.join(", ");

        button.append(cityNameElement, details);

        button.addEventListener("click", function () {
            cityInput.value = location.name;
            clearSearchResults();
            loadWeather(location);
        });

        searchResults.appendChild(button);
    });

    searchResults.classList.add("active");
}

// 12. Load weather using selected coordinates
async function loadWeather(location) {
    statusMessage.textContent =
        `Loading weather for ${location.name}...`;

    clearSearchResults();

    try {
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Could not load weather data.");
        }

        const weatherData = await weatherResponse.json();

        latestWeatherData = weatherData;

        const current = weatherData.current;

        const cityParts = [location.name];

        if (location.country) {
            cityParts.push(location.country);
        }

        document.getElementById("cityName").textContent =
            cityParts.join(", ");

        updateCityDateTime(weatherData.timezone);

        document.getElementById("weatherDescription").textContent =
            getWeatherDescription(current.weather_code);

        document.getElementById("currentIcon").textContent =
            getWeatherIcon(current.weather_code, current.is_day);

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("windSpeed").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("pressure").textContent =
            Math.round(current.pressure_msl) + " hPa";

        updateTemperatureDisplays();

        statusMessage.textContent =
            "Weather successfully loaded!";

    } catch (error) {
        statusMessage.textContent =
            "Could not load weather. Please try again.";

        console.error(error);
    }
}

// 13. Search form
searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city.length < 2) {
        statusMessage.textContent =
            "Please enter at least 2 characters.";
        return;
    }

    clearSearchResults();

    statusMessage.textContent =
        `Searching for ${city}...`;

    try {
        const locations = await searchCities(city);

        displaySearchResults(locations);

        if (locations.length === 0) {
            statusMessage.textContent =
                "No matching locations found.";
        } else {
            statusMessage.textContent =
                `Found ${locations.length} locations. Select one.`;
        }

    } catch (error) {
        statusMessage.textContent =
            "Search failed. Check your internet connection.";

        console.error(error);
    }
});

// 14. Temperature unit toggle
unitToggle.addEventListener("click", function () {
    isCelsius = !isCelsius;
    updateTemperatureDisplays();
});

// 15. Close results when clicking outside
document.addEventListener("click", function (event) {
    const clickedInsideSearch =
        searchForm.contains(event.target) ||
        searchResults.contains(event.target);

    if (!clickedInsideSearch) {
        clearSearchResults();
    }
});

// 16. Clear old results when typing
cityInput.addEventListener("input", function () {
    clearSearchResults();
});


// ==========================================
// 17. CURRENT LOCATION
// ==========================================

const locationButton = document.getElementById("locationButton");

locationButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
        statusMessage.textContent =
            "Geolocation is not supported by your browser.";
        return;
    }

    locationButton.disabled = true;
    locationButton.textContent = "📍 Detecting location...";

    statusMessage.textContent =
        "Waiting for location permission...";

    navigator.geolocation.getCurrentPosition(
        async function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const location = {
                name: "Your location",
                latitude: latitude,
                longitude: longitude,
                country: ""
            };

            try {
                await loadWeather(location);
                statusMessage.textContent =
                    "Weather for your current location loaded!";
            } finally {
                locationButton.disabled = false;
                locationButton.textContent = "📍 Use my location";
            }
        },

        function (error) {
            let message = "Could not detect your location.";

            if (error.code === 1) {
                message =
                    "Location permission was denied. Allow access in your browser settings.";
            } else if (error.code === 2) {
                message =
                    "Your location is currently unavailable.";
            } else if (error.code === 3) {
                message =
                    "Location request timed out. Please try again.";
            }

            statusMessage.textContent = message;

            locationButton.disabled = false;
            locationButton.textContent = "📍 Use my location";
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
});






