/* script.js */

// ============================================
// === ESTADO GLOBAL ===
// ============================================
const defaultState = {
    coins: 100,
    username: "Viajero",
    avatar: "🦊",
    unlockedGames: [1, 2, 3], // Juegos desbloqueados inicialmente
    pet: { hunger: 100, energy: 100, fun: 100, accessories: [] },
    createdAt: new Date().toLocaleDateString()
};

let appState = JSON.parse(localStorage.getItem('zenAppState')) || defaultState;

// ============================================
// === PERSISTENCIA ===
// ============================================
function saveState() {
    localStorage.setItem('zenAppState', JSON.stringify(appState));
    updateHeader();
}

function updateHeader() {
    const coinsEl = document.getElementById('header-coins');
    const userEl = document.getElementById('header-user');
    const avatarEl = document.getElementById('header-avatar');
    
    if (coinsEl) coinsEl.innerText = appState.coins;
    if (userEl) userEl.innerText = appState.username;
    if (avatarEl) avatarEl.innerText = appState.avatar;
}

// ============================================
// === BLOQUEO Y MENÚ PRINCIPAL ===
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const lockScreen = document.getElementById('lock-screen');
    const enteredBefore = localStorage.getItem('zenEntered');

    if (enteredBefore && lockScreen) {
        lockScreen.classList.add('hidden');
    } else if (lockScreen) {
        const btn = document.getElementById('btn-continue');
        btn.addEventListener('click', () => {
            lockScreen.style.opacity = '0';
            setTimeout(() => { lockScreen.style.display = 'none'; }, 800);
            localStorage.setItem('zenEntered', 'true');
        });
    }

    updateHeader();

    // Modal de salida (Exit Intent)
    document.addEventListener('mouseleave', (e) => {
        if (e.clientY < 0) showExitModal();
    });
});

// ============================================
// === MODAL DE SALIDA ===
// ============================================
function showExitModal() {
    const modal = document.getElementById('exit-modal');
    const summary = document.getElementById('exit-summary');
    if (modal && summary) {
        const avgPet = appState.pet ? 
            Math.round((appState.pet.hunger + appState.pet.energy + appState.pet.fun) / 3) : 100;
            
        summary.innerHTML = `
            <p><strong>Monedas: ${appState.coins}</strong></p>
            <p>Juegos Desbloqueados: ${appState.unlockedGames.length}</p>
            <p>Estado de Mascota: ${avgPet}%</p>
        `;
        modal.style.display = 'block';
    }
}

function closeExitModal() {
    const modal = document.getElementById('exit-modal');
    if (modal) modal.style.display = 'none';
}

// ============================================
// === COMPRA DE JUEGOS ===
// ============================================
function buyGame(id, cost) {
    if (appState.coins >= cost && !appState.unlockedGames.includes(id)) {
        appState.coins -= cost;
        appState.unlockedGames.push(id);
        saveState();
        alert('¡Juego desbloqueado! 🎮');
        location.reload();
    } else if (appState.unlockedGames.includes(id)) {
        alert('¡Ya tienes este juego!');
    } else {
        alert('No tienes suficientes monedas. ¡Juega para ganar más!');
    }
}

// ============================================
// === ESTUDIO - NOTAS ===
// ============================================
let notes = JSON.parse(localStorage.getItem('zenNotes')) || [];

function renderNotes() {
    const container = document.getElementById('notes-container');
    if (!container) return;
    
    container.innerHTML = '';
    notes.forEach((note, i) => {
        const noteDiv = document.createElement('div');
        noteDiv.className = 'note-card';
        noteDiv.style.background = '#FFFDE7';
        noteDiv.style.padding = '20px';
        noteDiv.style.boxShadow = '3px 3px 10px rgba(0,0,0,0.1)';
        noteDiv.style.transform = `rotate(${Math.random() * 2 - 1}deg)`;
        
        noteDiv.innerHTML = `
            <span class="note-delete" onclick="deleteNote(${i})" style="cursor:pointer; color:#AA7C11; font-weight:bold; position:absolute; top:5px; right:10px;">×</span>
            <textarea onchange="saveNote(${i}, this.value)" style="width:100%; height:100px; background:transparent; border:none; resize:none; font-family:inherit;">${note}</textarea>
        `;
        container.appendChild(noteDiv);
    });
}

function addNote() {
    notes.push('');
    localStorage.setItem('zenNotes', JSON.stringify(notes));
    renderNotes();
}

function saveNote(index, text) {
    notes[index] = text;
    localStorage.setItem('zenNotes', JSON.stringify(notes));
}

function deleteNote(index) {
    notes.splice(index, 1);
    localStorage.setItem('zenNotes', JSON.stringify(notes));
    renderNotes();
}

// ============================================
// === ESTUDIO - CRONÓMETRO ===
// ============================================
let cronoInterval;
let cronoSeconds = 0;

function startCrono() {
    cronoInterval = setInterval(() => {
        cronoSeconds++;
        const m = Math.floor(cronoSeconds / 60).toString().padStart(2, '0');
        const s = (cronoSeconds % 60).toString().padStart(2, '0');
        const display = document.getElementById('crono-display');
        if (display) display.innerText = `${m}:${s}`;
    }, 1000);
}

function stopCrono() {
    clearInterval(cronoInterval);
}

function resetCrono() {
    stopCrono();
    cronoSeconds = 0;
    const display = document.getElementById('crono-display');
    if (display) display.innerText = '00:00';
}

// ============================================
// === ESTUDIO - ALARMA ===
// ============================================
function setAlarm() {
    const timeInput = document.getElementById('alarm-time');
    const msgEl = document.getElementById('alarm-msg');
    
    if (!timeInput || !timeInput.value) return;
    
    const alarmTime = timeInput.value;
    if (msgEl) msgEl.innerText = `Alarma programada para ${alarmTime}`;
    
    const checkAlarm = setInterval(() => {
        const now = new Date().toTimeString().slice(0, 5);
        if (now === alarmTime) {
            alert('⏰ ¡Es hora de estudiar!');
            clearInterval(checkAlarm);
        }
    }, 1000);
}

// ============================================
// === ESTUDIO - IA SIMULADA ===
// ============================================
function generateQuiz() {
    const textarea = document.getElementById('study-text');
    const outputBox = document.getElementById('ai-output');
    const questionsEl = document.getElementById('quiz-questions');
    const tipEl = document.getElementById('ai-tip');
    
    if (!textarea || textarea.value.length < 20) {
        alert('Escribe más texto para generar preguntas.');
        return;
    }
    
    const text = textarea.value.toLowerCase();
    const words = text.split(' ').filter(w => w.length > 4);
    
    if (outputBox) outputBox.style.display = 'block';
    
    if (questionsEl) {
        questionsEl.innerHTML = `
            <p style="margin-bottom:10px;">1. ¿Qué relación existe entre "${words[0] || 'este tema'}" y los conceptos estudados?</p>
            <p style="margin-bottom:10px;">2. Define con tus propias palabras el concepto de "${words[1] || 'principal'}"</p>
            <p style="margin-bottom:10px;">3. ¿Cuáles son las aplicaciones prácticas de lo aprendido?</p>
        `;
    }
    
    if (tipEl) {
        const tips = [
            'Repasa en voz alta los puntos clave antes de dormir.',
            'Haz asociaciones mentales con imágenes.',
            'Escribe un resumen en máximo 5 palabras.',
            'Relaciona lo nuevo con algo que ya conozcas.'
        ];
        tipEl.innerText = tips[Math.floor(Math.random() * tips.length)];
    }
}

// ============================================
// === MASCOTA - CUIDADOS ===
// ============================================
function updatePetStats() {
    const hungerEl = document.getElementById('bar-hambre');
    const energyEl = document.getElementById('bar-energia');
    const funEl = document.getElementById('bar-diversion');
    
    const hungerVal = document.getElementById('val-hambre');
    const energyVal = document.getElementById('val-energia');
    const funVal = document.getElementById('val-diversion');
    
    if (hungerEl) hungerEl.style.width = appState.pet.hunger + '%';
    if (energyEl) energyEl.style.width = appState.pet.energy + '%';
    if (funEl) funEl.style.width = appState.pet.fun + '%';
    
    if (hungerVal) hungerVal.innerText = appState.pet.hunger + '%';
    if (energyVal) energyVal.innerText = appState.pet.energy + '%';
    if (funVal) funVal.innerText = appState.pet.fun + '%';
}

function feedPet() {
    if (appState.coins >= 10) {
        appState.coins -= 10;
        appState.pet.hunger = Math.min(100, appState.pet.hunger + 30);
        saveState();
        updatePetStats();
        alert('¡Yum yum! 🦊');
    } else {
        alert('Necesitas 10 monedas para dar comida.');
    }
}

function sleepPet() {
    if (appState.coins >= 15) {
        appState.coins -= 15;
        appState.pet.energy = Math.min(100, appState.pet.energy + 40);
        saveState();
        updatePetStats();
        alert('💤 Zzz...!');
    } else {
        alert('Necesitas 15 monedas para dormir.');
    }
}

function playPet() {
    if (appState.coins >= 20) {
        appState.coins -= 20;
        appState.pet.fun = Math.min(100, appState.pet.fun + 50);
        saveState();
        updatePetStats();
        alert('¡Jugando! 🎾');
    } else {
        alert('Necesitas 20 monedas para jugar.');
    }
}

// ============================================
// === MASCOTA - TIENDA ===
// ============================================
const accessories = [
    { id: 'hat', name: '🎩 Sombrero de Copa', cost: 100 },
    { id: 'glasses', name: '🕶️ Gafas Oscuras', cost: 80 },
    { id: 'scarf', name: '🧣 Bufanda Beige', cost: 60 },
    { id: 'bow', name: '🎀 Lazo Dorado', cost: 50 }
];

function buyAccessory(id, cost) {
    if (appState.coins >= cost) {
        if (!appState.pet.accessories.includes(id)) {
            appState.coins -= cost;
            appState.pet.accessories.push(id);
            saveState();
            alert('¡Accesorio comprado! 🎁');
            updateAccessories();
        } else {
            alert('¡Ya tienes este accesorio!');
        }
    } else {
        alert('No tienes suficientes monedas.');
    }
}

function updateAccessories() {
    const hatEl = document.getElementById('acc-hat');
    const glassesEl = document.getElementById('acc-glasses');
    const scarfEl = document.getElementById('acc-scarf');
    const bowEl = document.getElementById('acc-bow');
    
    if (appState.pet.accessories.includes('hat') && hatEl) hatEl.style.display = 'block';
    if (appState.pet.accessories.includes('glasses') && glassesEl) glassesEl.style.display = 'block';
    if (appState.pet.accessories.includes('scarf') && scarfEl) scarfEl.style.display = 'block';
    if (appState.pet.accessories.includes('bow') && bowEl) bowEl.style.display = 'block';
}

// ============================================
// === MASCOTA - BUCLE AUTOMÁTICO ===
// ============================================
let petInterval;

function startPetLoop() {
    if (!document.getElementById('mascota-page')) return;
    
    updatePetStats();
    updateAccessories();
    
    petInterval = setInterval(() => {
        let changed = false;
        
        if (appState.pet.hunger > 0) { appState.pet.hunger -= 1; changed = true; }
        if (appState.pet.energy > 0) { appState.pet.energy -= 1; changed = true; }
        if (appState.pet.fun > 0) { appState.pet.fun -= 1; changed = true; }
        
        if (changed) {
            saveState();
            updatePetStats();
        }
    }, 3000); // 1% cada 3 segundos
}

// ============================================
// === VIAJES - PANEL ===
// ============================================
function openDeptPanel(dept) {
    const data = deptData[dept];
    const panel = document.getElementById('side-panel');
    const title = document.getElementById('panel-title');
    const hotels = document.getElementById('panel-hotels');
    const food = document.getElementById('panel-food');
    const season = document.getElementById('panel-season');
    const comments = document.getElementById('panel-comments');
    
    if (!panel || !data) return;
    
    if (title) title.innerText = data.name;
    if (hotels) hotels.innerHTML = data.hotels.map(h => `<li>${h}</li>`).join('');
    if (food) food.innerText = data.food;
    if (season) season.innerText = data.season;
    if (comments) comments.innerHTML = data.comments.map(c => 
        `<div class="chat-msg"><p style="font-size:0.85rem;">${c}</p></div>`
    ).join('');
    
    panel.classList.add('open');
}

function closeDeptPanel() {
    const panel = document.getElementById('side-panel');
    if (panel) panel.classList.remove('open');
}

// Base de datos de departamentos
const deptData = {
    'ancash': { name: 'Áncash', hotels: ['Hotel California (S/180)', 'El Tinkey (S/120)'], food: 'Seco de cabrito', season: 'Junio-Sept', comments: ['"Las montañas increíble"', '"Para trekking perfecto"'] },
    'lima': { name: 'Lima', hotels: ['Hotel Majestic (S/350)', 'Casa Andina (S/200)'], food: 'Ceviche, Lomo', season: 'Todo el año', comments: ['"Best ceviche ever"', '"Ciudad vibrante"'] },
    'ica': { name: 'Ica', hotels: ['Las Dunas (S/220)', 'Villa Salvattore (S/180)'], food: 'Pisco Sour', season: 'Marzo-Julio', comments: ['"Oasis hermosos"'] },
    'arequipa': { name: 'Arequipa', hotels: ['Casa de mi Abuela (S/300)', 'Katari (S/200)'], food: 'Rocoto relleno', season: 'Todo el año', comments: ['"Ciudad blanca hermosa"'] },
    'cusco': { name: 'Cusco', hotels: ['Tierra Viva (S/250)', 'Casa Andina (S/180)'], food: 'Chicha morada', season: 'Mayo-Sept', comments: ['"Machu Picchu magic"'] },
    'piura': { name: 'Piura', hotels: ['El Mamey (S/180)', 'Costa del Sol (S/160)'], food: 'Secco de librito', season: 'Dic-Abr', comments: ['"Playas limpias"'] },
    'trujillo': { name: 'Trujillo', hotels: ['Libertador (S/200)', 'Costa Inn (S/150)'], food: 'Ceviche liberteño', season: 'Dic-Abr', comments: ['""'] },
    'amazonas': { name: 'Amazonas', hotels: ['Gocta Lodge (S/250)'], food: 'Juane, Patarashca', season: 'Mayo-Oct', comments: ['"Gocta impresionante"'] },
    'loreto': { name: 'Loreto', hotels: ['Amazon Reels (S/300)'], food: 'Paiche frito', season: 'Mayo-Oct', comments: ['"Selva pura"'] },
    'madre_dios': { name: 'Madre de Dios', hotels: ['Tucane Lodge (S/250)'], food: 'Paiche', season: 'Mayo-Sept', comments: ['"Biodiversidad increíble"'] }
};