document.addEventListener('DOMContentLoaded', function () {

    // === API KEY YAHAN DAALEIN ===
    // Yeh key mausam ki jaankari ke liye zaroori hai
    const openWeatherApiKey = '4a6ec6cf14a46bf9ce792ee144e9383c';

    // === FORM ELEMENTS ===
    const cropForm = document.getElementById('crop-form');
    const resultContainer = document.getElementById('result-container');
    const fillWeatherBtn = document.getElementById('fill-weather-btn');
    const fillAverageBtn = document.getElementById('fill-average-btn');

    // ======================================================
    // === Feature 1: Fasal Sujhaav Form ka Logic ===
    // ======================================================
    if (cropForm) {
        cropForm.addEventListener('submit', function (event) {
            event.preventDefault();
            // Form submission logic (yeh pehle jaisa hi hai)
            const formData = {
                N: parseFloat(document.getElementById('nitrogen').value),
                P: parseFloat(document.getElementById('phosphorus').value),
                K: parseFloat(document.getElementById('potassium').value),
                temperature: parseFloat(document.getElementById('temperature').value),
                humidity: parseFloat(document.getElementById('humidity').value),
                ph: parseFloat(document.getElementById('ph').value),
                rainfall: parseFloat(document.getElementById('rainfall').value)
            };
            resultContainer.innerHTML = 'सुझाव लोड हो रहा है...';
            fetch('http://127.0.0.1:5000/api/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            .then(response => response.json())
            .then(data => {
                if (data.recommendation) {
                    resultContainer.innerHTML = `<p>आपके खेत के लिए सबसे अच्छी फसल है:</p><h2 style="color: #28a745; margin-top: 10px;">${data.recommendation}</h2>`;
                } else {
                    resultContainer.innerText = 'सुझाव प्राप्त करने में विफल। पुनः प्रयास करें।';
                }
            })
            .catch(error => {
                console.error('Error:', error);
                resultContainer.innerText = 'सर्वर से कनेक्ट नहीं हो सका।';
            });
        });
    }

    // ======================================================
    // === Feature 2: "Mera Mausam Bharein" ka Logic ===
    // ======================================================
    if (fillWeatherBtn) {
        fillWeatherBtn.addEventListener('click', function() {
            if (openWeatherApiKey === 'AAPKA_API_KEY_YAHAN_DAALEIN' || openWeatherApiKey === '') {
                alert('कृपया script.js फाइल में अपनी OpenWeatherMap API key डालें।');
                return;
            }
            const city = prompt("कृपया अपने शहर का नाम डालें (जैसे Patna):");
            if (city) {
                fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${openWeatherApiKey}&units=metric`)
                .then(response => response.json())
                .then(data => {
                    if (data.cod === 200) {
                        document.getElementById('temperature').value = data.main.temp.toFixed(2);
                        document.getElementById('humidity').value = data.main.humidity.toFixed(2);
                        
                        // YAHAN BADLAV KIYA GAYA HAI
                        // Hum ek ausat baarish ka maan bhar rahe hain (jaise 100mm)
                        // Kyunki live baarish model ke liye sahi nahi hai.
                        document.getElementById('rainfall').value = 100.00; 

                        alert('मौसम की जानकारी सफलतापूर्वक भर दी गयी है।\n(बारिश का मान एक औसत अनुमान है, आप इसे बदल सकते हैं।)');
                    } else {
                        alert('शहर नहीं मिला। कृपया सही नाम डालें।');
                    }
                })
                .catch(error => {
                    console.error('Weather fetch error:', error);
                    alert('मौसम की जानकारी प्राप्त करने में विफल।');
                });
            }
        });
    }

    // ======================================================
    // === Feature 3: "Ausat Bharein" ka Logic ===
    // ======================================================
    if (fillAverageBtn) {
        fillAverageBtn.addEventListener('click', function() {
            // Bihar ki domat mitti (Alluvial Soil) ke liye ausat maan
            const averageSoilData = {
                N: 80,
                P: 40,
                K: 40,
                ph: 7.0
            };
            document.getElementById('nitrogen').value = averageSoilData.N;
            document.getElementById('phosphorus').value = averageSoilData.P;
            document.getElementById('potassium').value = averageSoilData.K;
            document.getElementById('ph').value = averageSoilData.ph;
            alert('आपके ज़िला के हिसाब से औसत मिट्टी की जानकारी भर दी गयी है।\n(सटीक सुझाव के लिए मिट्टी जाँच अवश्य कराएं।)');
        });
    }
    
    // Smooth scrolling logic
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
        });
    });
});