const PRESET_DATA = {"on":true,"bri":200,"transition":7,"mainseg":0,"seg":[{"id":0,"start":0,"stop":170,"grp":1,"spc":0,"of":0,"on":true,"frz":false,"bri":255,"cct":127,"set":0,"n":"","col":[[232,255,209],[0,0,0],[0,0,0]],"fx":67,"sx":128,"ix":128,"pal":0,"c1":128,"c2":128,"c3":16,"sel":true,"rev":false,"mi":false,"o1":false,"o2":false,"o3":false,"si":0,"m12":0}]};

let currentState = {
    on: false,
    bri: 0
};

// UI Elements
const statusText = document.getElementById('status-text');
const powerStateText = document.getElementById('power-state-text');
const powerBtn = document.getElementById('power-btn');
const brightnessVal = document.getElementById('brightness-val');
const brightnessSlider = document.getElementById('brightness-slider');
const presetBtn = document.getElementById('preset-btn');

async function updateState(payload) {
    try {
        const response = await fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) throw new Error('API Error');
        
        const data = await response.json();
        processState(data);
        showFeedback('Success', false);
    } catch (err) {
        console.error(err);
        showFeedback('Error', true);
    }
}

async function fetchInitialState() {
    try {
        const response = await fetch('/api/state');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        processState(data);
        
        statusText.textContent = 'CONNECTED';
        statusText.classList.add('connected');
    } catch (err) {
        console.error('Connection failed:', err);
        statusText.textContent = 'OFFLINE';
        statusText.style.color = '#e32117';
    }
}

function processState(data) {
    if (data.on !== undefined) {
        currentState.on = data.on;
        powerStateText.textContent = currentState.on ? 'ON' : 'OFF';
        powerBtn.textContent = currentState.on ? 'POWER OFF' : 'POWER ON';
        
        const powerCard = document.getElementById('power-toggle');
        if (currentState.on) {
            powerCard.style.borderColor = 'var(--primary-red)';
        } else {
            powerCard.style.borderColor = '#eee';
        }
    }
    
    if (data.bri !== undefined) {
        currentState.bri = data.bri;
        const percent = Math.round((data.bri / 255) * 100);
        brightnessVal.textContent = `${percent}%`;
        brightnessSlider.value = data.bri;
    }
}

function showFeedback(text, isError) {
    const originalText = statusText.textContent;
    statusText.textContent = text.toUpperCase();
    statusText.style.color = isError ? 'var(--primary-red)' : '#28a745';
    
    setTimeout(() => {
        statusText.textContent = 'CONNECTED';
        statusText.style.color = '#28a745';
    }, 2000);
}

// Event Listeners
powerBtn.addEventListener('click', () => {
    updateState({ on: !currentState.on });
});

let debounceTimer;
brightnessSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    const percent = Math.round((val / 255) * 100);
    brightnessVal.textContent = `${percent}%`;
    
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        updateState({ bri: val });
    }, 300);
});

presetBtn.addEventListener('click', () => {
    updateState(PRESET_DATA);
});

// Init
fetchInitialState();
setInterval(fetchInitialState, 15000); // Polling every 15s to sync
