const apiKey = 'YOUR_API_KEY'; // Replace with actual OpenWeatherMap API key
const apiUrl = 'https://api.openweathermap.org/data/2.5/weather';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherInfo = document.getElementById('weatherInfo');
const error = document.getElementById('error');

// DOM elements
const cityName = document.getElementById('cityName');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');

// Event listeners
searchBtn.addEventListener('click', getWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        getWeather();
    }
});

async function getWeather() {
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    // Show loading state
    weatherInfo.style.display = 'none';
    error.style.display = 'none';
    weatherInfo.innerHTML = '<div class="loading">Loading...</div>';
    weatherInfo.style.display = 'block';

    try {
        const response = await fetch(`${apiUrl}?q=${city}&appid=${apiKey}&units=metric`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        displayWeather(data);
        
    } catch (err) {
        showError('City not found. Please try again!');
    }
}

function displayWeather(data) {
    cityName.textContent = data.name;
    temp.textContent = `${Math.round(data.main.temp)}°C`;
    description.textContent = data.weather[0].description;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} km/h`;

    // Restore weather info display
    weatherInfo.innerHTML = `
        <h2 id="cityName">${data.name}</h2>
        <div class="temperature">
            <span id="temp">${Math.round(data.main.temp)}°C</span>
            <span id="description">${data.weather[0].description}</span>
        </div>
        <div class="details">
            <p>Humidity: <span id="humidity">${data.main.humidity}%</span></p>
            <p>Wind Speed: <span id="windSpeed">${data.wind.speed} km/h</span></p>
        </div>
    `;
    
    weatherInfo.style.display = 'block';
    error.style.display = 'none';
}

function showError(message) {
    error.querySelector('p').textContent = message;
    error.style.display = 'block';
    weatherInfo.style.display = 'none';
}

// Get weather for user's current location on page load
window.addEventListener('load', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            try {
                const response = await fetch(`${apiUrl}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
                const data = await response.json();
                displayWeather(data);
            } catch (err) {
                // Fallback to default city or show error
                cityInput.value = 'London';
                getWeather();
            }
        }, () => {
            // If geolocation is denied, show default city
            cityInput.value = 'London';
            getWeather();
        });
    } else {
        // If geolocation not supported, show default city
        cityInput.value = 'London';
        getWeather();
    }
});
