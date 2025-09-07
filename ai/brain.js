// --- Element References ---
const wordInput = document.getElementById('word-input');
const searchBtn = document.getElementById('search-btn');
const resultHeaderContainer = document.getElementById('result-header-container');
const resultBodyContainer = document.getElementById('result-body-container');
const stackedViewBtn = document.getElementById('stacked-view-btn');
const gridViewBtn = document.getElementById('grid-view-btn');
const wotdContainer = document.getElementById('wotd-container');
const historyList = document.getElementById('history-list');

// --- Event Listeners ---
searchBtn.addEventListener('click', () => searchWord(wordInput.value));
wordInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') searchWord(wordInput.value);
});
stackedViewBtn.addEventListener('click', setStackedView);
gridViewBtn.addEventListener('click', setGridView);

// --- Functions to run on page load ---
window.addEventListener('load', () => {
    fetchWordOfTheDay();
    displayHistory();
});

// --- History Management ---
function updateAndDisplayHistory(word) {
    let history = JSON.parse(localStorage.getItem('searchHistory')) || [];
    // Remove existing entry to move it to the top
    history = history.filter(item => item.toLowerCase() !== word.toLowerCase());
    // Add new word to the front
    history.unshift(word);
    // Keep history to a reasonable size (e.g., 15 words)
    if (history.length > 15) history.pop();
    // Save to localStorage
    localStorage.setItem('searchHistory', JSON.stringify(history));
    displayHistory();
}

function displayHistory() {
    const history = JSON.parse(localStorage.getItem('searchHistory')) || [];
    historyList.innerHTML = history.map(word => 
        `<button class="history-item" onclick="searchWord('${word}')">${word}</button>`
    ).join('');
}

// --- Word of the Day ---
async function fetchWordOfTheDay() {
    wotdContainer.innerHTML = `<p>Loading Word of the Day...</p>`;
    try {
        const response = await fetch('https://random-word-api.herokuapp.com/word');
        const [word] = await response.json();
        // Use main search function to display its definition in the WOTD container
        await searchWord(word, true); 
    } catch (error) {
        wotdContainer.innerHTML = `<p class="error">Could not fetch Word of the Day.</p>`;
    }
}

// --- Main Search Function ---
async function searchWord(word, isWotd = false) {
    word = word.trim();
    if (word === '') {
        resultBodyContainer.innerHTML = '<p class="error">Please enter a word.</p>';
        return;
    }

    const headerTarget = isWotd ? wotdContainer : resultHeaderContainer;
    const bodyTarget = isWotd ? wotdContainer : resultBodyContainer;

    if (!isWotd) setStackedView(); // Reset view only for manual searches
    headerTarget.innerHTML = '';
    bodyTarget.innerHTML = `<p>Searching for "${word}"...</p>`;

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        if (!response.ok) throw new Error('Word not found.');
        
        const data = await response.json();
        displayResult(data, isWotd);
        
        // Add to history only on successful manual searches
        if (!isWotd) {
            updateAndDisplayHistory(word);
        }
    } catch (error) {
        if (!isWotd) {
            resultHeaderContainer.innerHTML = '';
            resultBodyContainer.innerHTML = `<p class="error">${error.message}</p>`;
        } else {
            // If WOTD fails, try another word
            fetchWordOfTheDay();
        }
    }
}

// --- Display Function (Refactored for WOTD) ---
function displayResult(data, isWotd) {
    const entry = data[0];
    const word = entry.word;

    let html = `<div class="result-header">
        ${isWotd ? '<h2>Word of the Day</h2>' : ''}
        <h1>${word}</h1>
        <div class="phonetics-container">`;
    entry.phonetics.forEach(p => {
        if (p.text && p.audio) html += `<div class="phonetic-item"><span class="phonetic">${p.text}</span><button onclick="document.getElementById('audio-${p.audio.slice(-10)}').play()" class="audio-btn">🔊</button><audio id="audio-${p.audio.slice(-10)}" src="${p.audio}"></audio></div>`;
        else if (p.text) html += `<div class="phonetic-item"><span class="phonetic">${p.text}</span></div>`;
    });
    html += `</div></div>`;
    
    entry.meanings.forEach(meaning => {
        html += `<div class="part-of-speech-section"><h2><em>${meaning.partOfSpeech}</em></h2><ol class="definitions-list">`;
        meaning.definitions.forEach(def => {
            html += `<li><p>${def.definition}</p>${def.example ? `<p class="example">"${def.example}"</p>` : ''}</li>`;
        });
        html += `</ol>`;
        if (meaning.synonyms?.length > 0) html += `<div class="related-words synonym-section"><h3>Synonyms</h3><div class="tags-container">${meaning.synonyms.map(s => `<button class="tag" onclick="searchWord('${s}')">${s}</button>`).join('')}</div></div>`;
        if (meaning.antonyms?.length > 0) html += `<div class="related-words antonym-section"><h3>Antonyms</h3><div class="tags-container">${meaning.antonyms.map(a => `<button class="tag" onclick="searchWord('${a}')">${a}</button>`).join('')}</div></div>`;
    });

    if (isWotd) {
        wotdContainer.innerHTML = html;
    } else {
        // Split HTML for regular search
        const headerMatch = html.match(/<div class="result-header">.*?<\/div>/);
        const bodyContent = html.replace(headerMatch[0], '');
        resultHeaderContainer.innerHTML = headerMatch[0];
        resultBodyContainer.innerHTML = bodyContent;
    }
}

// --- View Control Functions ---
function setStackedView() {
    resultBodyContainer.classList.remove('grid-view');
    stackedViewBtn.classList.add('active');
    gridViewBtn.classList.remove('active');
}
function setGridView() {
    resultBodyContainer.classList.add('grid-view');
    gridViewBtn.classList.add('active');
    stackedViewBtn.classList.remove('active');
}