document.addEventListener('DOMContentLoaded', function() {
    // Apni OpenWeatherMap wali API key yahan paste karein
    const apiKey = '4a6ec6cf14a46bf9ce792ee144e9383c'; 
    
    const cityInput = document.getElementById('city-input');
    const searchBtn = document.getElementById('search-btn');
    const weatherResult = document.getElementById('weather-result');

    searchBtn.addEventListener('click', function() {
        const cityName = cityInput.value;
        if (cityName) {
            getWeather(cityName);
        } else {
            alert('कृपया शहर का नाम डालें।');
        }
    });

    function getWeather(city) {
        weatherResult.innerHTML = '<p>मौसम की जानकारी लोड हो रही है...</p>';
        
        // API URL
        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=hi`;

        fetch(apiUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error('शहर नहीं मिला।');
                }
                return response.json();
            })
            .then(data => {
                // Mausam ki jaankari display karein
                const temperature = data.main.temp;
                const humidity = data.main.humidity;
                const description = data.weather[0].description;
                const windSpeed = data.wind.speed;

                weatherResult.innerHTML = `
                    <h3>${data.name} का मौसम</h3>
                    <p><strong>तापमान:</strong> ${temperature}°C</p>
                    <p><strong>नमी:</strong> ${humidity}%</p>
                    <p><strong>मौसम:</strong> ${description}</p>
                    <p><strong>हवा की गति:</strong> ${windSpeed} m/s</p>
                `;
            })
            .catch(error => {
                weatherResult.innerHTML = `<p style="color: red;">${error.message}</p>`;
                console.error('Error fetching weather:', error);
            });
    }
});