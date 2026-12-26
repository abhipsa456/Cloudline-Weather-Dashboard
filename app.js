
// Find a city using the Open-Meteo Geocoding API

async function findCity(name) {

    // Create the API URL
    const url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    // Send a request to the API
    const response = await fetch(url);

    // Check whether the request was successful
    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    // Convert the response into JSON
    const data = await response.json();

    // Check whether the city exists
    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    // Get the first matching city
    const city = data.results[0];

    // Return the required city information
    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}


// Fetch weather data using latitude and longitude

async function getWeather(lat, lon) {

    // Open-Meteo Forecast API URL
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto`;

    // Send request to the weather API
    const response = await fetch(url);

    // Check for request errors
    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    // Convert response into JSON
    const data = await response.json();

    // Return weather information
    return data;
}


const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",

    45: "Fog",
    48: "Depositing rime fog",

    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",

    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",

    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",

    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",

    85: "Slight snow showers",
    86: "Heavy snow showers",

    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
};


const weatherIcons = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    53: "🌦️",
    55: "🌧️",
    56: "🌧️",
    57: "🌧️",
    61: "🌧️",
    63: "🌧️",
    65: "🌧️",
    66: "🌧️",
    67: "🌧️",
    71: "🌨️",
    73: "🌨️",
    75: "❄️",
    77: "❄️",
    80: "🌦️",
    81: "🌧️",
    82: "⛈️",
    85: "🌨️",
    86: "❄️",
    95: "⛈️",
    96: "⛈️",
    99: "⛈️"
};

function getWeatherIcon(code) {
    return weatherIcons[code] || "🌡️";
}


// Convert weather code into a readable description
function getWeatherDescription(code) {
    return weatherDescriptions[code] || "Unknown conditions";
}


// Display weather information on the webpage

function renderWeather(city, weather) {

    const currentContainer = document.getElementById("current-weather");
    const forecastContainer = document.getElementById("forecast-container");

    // Clear previous weather information
    currentContainer.replaceChildren();
    forecastContainer.replaceChildren();

    // ===== CURRENT WEATHER CARD =====

    const currentCard = document.createElement("div");
    currentCard.className = "weather-card";

    const cityName = document.createElement("h2");
    cityName.textContent = `${city.name}, ${city.country}`;

    const temperature = document.createElement("p");
    temperature.className = "current-temperature";
    temperature.textContent =
        `${weather.current.temperature_2m}°C`;

    const currentIcon = document.createElement("div");
    currentIcon.className = "current-icon";
currentIcon.textContent = getWeatherIcon(
    weather.current.weather_code
);
    const description = document.createElement("p");
    description.textContent = getWeatherDescription(
        weather.current.weather_code
    );

    const heading = document.createElement("p");
    heading.textContent = "CURRENT WEATHER";

    currentCard.append(
        heading,
        cityName,
        temperature,
        currentIcon,
        description
    );

    currentContainer.appendChild(currentCard);

    // ===== FIVE-DAY FORECAST =====

    const daily = weather.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const forecastCard = document.createElement("div");
        forecastCard.className = "forecast-card";

        // Format the date
        const date = new Date(daily.time[i] + "T00:00:00");

        const day = document.createElement("h3");
        day.textContent = date.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const forecastIcon = document.createElement("div");
        forecastIcon.className = "forecast-icon";
        forecastIcon.textContent = getWeatherIcon(
            daily.weather_code[i]
        );

        // Maximum temperature
        const maximum = document.createElement("p");
        maximum.textContent = `High: ${daily.temperature_2m_max[i]}°C`;

        // Minimum temperature
        const minimum = document.createElement("p");
        minimum.textContent = `Low: ${daily.temperature_2m_min[i]}°C`;

        forecastCard.append(day, forecastIcon, maximum, minimum);

        forecastContainer.appendChild(forecastCard);
    }
}


// ===== CONNECT THE SEARCH FORM =====

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city");
const statusMessage = document.getElementById("status");
const searchButton = document.getElementById("search-button");

weatherForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    // Check for empty input
    if (!cityName) {
        statusMessage.textContent = "Please enter a city name.";
        return;
    }

    // Show loading state
    statusMessage.textContent = "Fetching weather...";
    searchButton.disabled = true;

    try {

        // Find the city
        const city = await findCity(cityName);

        // Fetch its weather
        const weather = await getWeather(city.lat, city.lon);

        // Display the results
        renderWeather(city, weather);

        // Remember the successfully searched city
        localStorage.setItem("lastCity", cityName);

        // Show success message
        statusMessage.textContent =
            `Weather updated for ${city.name}, ${city.country}.`;

    } catch (error) {

    if (error instanceof TypeError) {
        statusMessage.textContent =
            "Network problem. Please check your internet connection.";
    } else {
        statusMessage.textContent = error.message;
    }

    } finally {
        searchButton.disabled = false;
    }

});


// ===== RESTORE LAST SEARCHED CITY =====

const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    weatherForm.requestSubmit();
}
