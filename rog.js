// =========================================================================
// 1. APNA MODEL LINK YAHAN PASTE KAREIN
// =========================================================================
const modelURL = "https://teachablemachine.withgoogle.com/models/nuf_5bROZ/";
const metadataURL = "https://teachablemachine.withgoogle.com/models/nuf_5bROZ/";

let model, labelContainer, maxPredictions;

// =========================================================================
// 2. MODEL KO LOAD KARNE AUR CHALANE KA LOGIC
// =========================================================================
async function init() {
    // Model ko load karein
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    // Result dikhane ke liye container ko select karein
    labelContainer = document.getElementById("label-container");

    // File input ko select karein
    const imageUpload = document.getElementById("imageUpload");
    const imagePreview = document.getElementById("imagePreview");

    imageUpload.addEventListener('change', async (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = function(event) {
                imagePreview.src = event.target.result;
                imagePreview.style.display = 'block';
            }
            reader.readAsDataURL(e.target.files[0]);
            
            // Image load hone ke baad prediction karein
            setTimeout(() => {
                predict();
            }, 500);
        }
    });
}

async function predict() {
    // Prediction karein
    const image = document.getElementById("imagePreview");
    const prediction = await model.predict(image, false);

    // Result ko display karein
    labelContainer.innerHTML = ""; // Purana result saaf karein
    let highestProb = 0;
    let bestPrediction = "";

    for (let i = 0; i < maxPredictions; i++) {
        const classPrediction = prediction[i].className + ": " + (prediction[i].probability * 100).toFixed(1) + "%";
        const div = document.createElement("div");
        div.innerHTML = classPrediction;
        labelContainer.appendChild(div);

        if (prediction[i].probability > highestProb) {
            highestProb = prediction[i].probability;
            bestPrediction = prediction[i].className;
        }
    }

    // Sabse zyaada sambhavna wala result alag se dikhayein
    const resultHeader = document.createElement("h3");
    resultHeader.innerHTML = `परिणाम: <span style="color: #28a745;">${bestPrediction}</span>`;
    labelContainer.prepend(resultHeader);
}

// Page load hote hi init function ko call karein
init();