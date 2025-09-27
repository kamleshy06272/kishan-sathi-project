document.getElementById('signup-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageEl = document.getElementById('message');
    
    messageEl.textContent = 'Processing...';
    messageEl.style.color = 'gray';

    try {
        const response = await fetch('/api/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        messageEl.textContent = data.message;

        if (response.ok) {
            messageEl.style.color = 'green';
            alert('अकाउंट सफलतापूर्वक बन गया! अब आपको लॉगिन पेज पर भेजा जा रहा है।');
            setTimeout(() => {
                // Naya aur Sahi Code
window.location.href = '/'; // '/' ka matlab hai mukhya URL;
            }, 1000);
        } else {
            messageEl.style.color = 'red';
        }
    } catch (error) {
        console.error('Fetch Error:', error);
        messageEl.textContent = 'सर्वर से कनेक्ट नहीं हो सका। कृपया सुनिश्चित करें कि आपका बैकएंड चल रहा है।';
        messageEl.style.color = 'red';
    }
});