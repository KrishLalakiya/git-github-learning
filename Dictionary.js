// input lete he
const wordInput = document.getElementById('word-input');
const searchBtn = document.getElementById('search-btn');
const resultHeaderContainer = document.getElementById('result-header-container');
const resultBodyContainer = document.getElementById('result-body-container');
const stackedViewBtn = document.getElementById('stacked-view-btn');
const gridViewBtn = document.getElementById('grid-view-btn');

const wotdContainer = document.getElementById('wotd-container');

//Event Listeners yani input dekhne vale 
searchBtn.addEventListener('click', () => searchWord(wordInput.value));
wordInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        searchWord(wordInput.value);
    }
});
stackedViewBtn.addEventListener('click', setStackedView);
gridViewBtn.addEventListener('click', setGridView);

// Main Search Function cpu
async function searchWord(word) {
    word = word.trim();
    if (word === '') {
        resultHeaderContainer.innerHTML = '';
        resultBodyContainer.innerHTML = '<p class="error">Please enter a word.</p>';
        return;
    }

    setStackedView(); // ye padhna baki 
    try {
        const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
        const response = await fetch(apiUrl);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.title || 'Word not found.');
        }
        const data = await response.json();
        displayResult(data);
    } catch (error) {
        resultHeaderContainer.innerHTML = '';
        resultBodyContainer.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

// --- Display Function ---
function displayResult(data) {
    const entry = data[0];
    const word = entry.word;
    const sourceUrl = entry.sourceUrls?.[0];

    let headerHtml = `<div class="result-header"><h1>${word}</h1><div class="phonetics-container">`;
    entry.phonetics.forEach(phonetic => {
        if (phonetic.text && phonetic.audio) {
            headerHtml += `<div class="phonetic-item"><span class="phonetic">${phonetic.text}</span><button onclick="document.getElementById('audio-${phonetic.audio.slice(-10)}').play()" class="audio-btn">🔊</button><audio id="audio-${phonetic.audio.slice(-10)}" src="${phonetic.audio}"></audio></div>`;
        } else if (phonetic.text) {
            headerHtml += `<div class="phonetic-item"><span class="phonetic">${phonetic.text}</span></div>`;
        }
    });
    headerHtml += `</div></div>`;
    resultHeaderContainer.innerHTML = headerHtml;

    let bodyHtml = '';
    entry.meanings.forEach(meaning => {
        bodyHtml += `<div class="part-of-speech-section"><h2><em>${meaning.partOfSpeech}</em></h2><ol class="definitions-list">`;
        meaning.definitions.forEach(def => {
            bodyHtml += `<li><p>${def.definition}</p>${def.example ? `<p class="example">"${def.example}"</p>` : ''}</li>`;
        });
        bodyHtml += `</ol>`;
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            // ADD 'synonym-section' class here
            bodyHtml += `<div class="related-words synonym-section"><h3>Synonyms</h3><div class="tags-container">${meaning.synonyms.map(s => `<button class="tag" onclick="searchWord('${s}')">${s}</button>`).join('')}</div></div>`;
        }
        if (meaning.antonyms && meaning.antonyms.length > 0) {
            // ADD 'antonym-section' class here
            bodyHtml += `<div class="related-words antonym-section"><h3>Antonyms</h3><div class="tags-container">${meaning.antonyms.map(a => `<button class="tag" onclick="searchWord('${a}')">${a}</button>`).join('')}</div></div>`;
        }
        bodyHtml += `</div>`;
    });


    resultBodyContainer.innerHTML = bodyHtml;
}

// iss se grid ya stack change ho raha he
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




/*searchBtn.addEventListener('click', searchWord);
wordInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        searchWord();
    }
});

stackedViewBtn.addEventListener('click', setStackedView);
gridViewBtn.addEventListener('click', setGridView);

async function searchWord() {
    console.log("Searching...");
}
async function searchWord() {
   const word = wordInput.value.trim();
    if (word === '') {
        resultContainer.innerHTML = '<p class="error">Please enter a word.</p>';
        return;
    }
    setStackedView();
    try {
        const apiUrl = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
        const response = await fetch(apiUrl);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error('Word not found. Sorry we will add it soon');
        }
        const data = await response.json();
        displayResult(data);
    } catch (error) {
        resultContainer.innerHTML = `<p class="error">${error.message}</p>`;
    }
}
function displayResult(data) {
    const entry = data[0];
    console.log(entry)
    const word = entry.word;

    const sourceUrl = entry.sourceUrls?.[0];
    let headerHtml = `
        <div class="result-header">
            <h1>${word}</h1>
            <div class="phonetics-container">
    `;

    entry.phonetics.forEach(phonetic => {
        if (phonetic.text && phonetic.audio) {
            headerHtml += `
                <div class="phonetic-item">
                    <span class="phonetic">${phonetic.text}</span>
                    <button onclick="document.getElementById('audio-${phonetic.audio.slice(-10)}').play()" class="audio-btn">🔊</button>
                    <audio id="audio-${phonetic.audio.slice(-10)}" src="${phonetic.audio}"></audio>
                </div>
            `;
        } else if (phonetic.text) {
            headerHtml += `<div class="phonetic-item"><span class="phonetic">${phonetic.text}</span></div>`;
        }
    });
    headerHtml += `</div></div>`;

 let meaningsHtml = '';
    entry.meanings.forEach(meaning => {
        meaningsHtml += `<div class="part-of-speech-section">`;
        meaningsHtml += `<h2><em>${meaning.partOfSpeech}</em></h2>`;
        meaningsHtml += `<ol class="definitions-list">`;
        meaning.definitions.forEach(def => {
            meaningsHtml += `<li>`;
            meaningsHtml += `<p>${def.definition}</p>`;
            if (def.example) {
                meaningsHtml += `<p class="example">"${def.example}"</p>`;
            }
            meaningsHtml += `</li>`;
        });
        meaningsHtml += `</ol>`;

        // Synonyms Section (now with clickable buttons)
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            meaningsHtml += `<div class="related-words"><h3>Synonyms</h3><div class="tags-container">`;
            meaning.synonyms.forEach(synonym => {
                meaningsHtml += `<button class="tag" onclick="searchWord('${synonym}')">${synonym}</button>`;
            });
            meaningsHtml += `</div></div>`;
        }

        // Antonyms Section
        if (meaning.antonyms && meaning.antonyms.length > 0) {
            meaningsHtml += `<div class="related-words"><h3>Antonyms</h3><div class="tags-container">`;
            meaning.antonyms.forEach(antonym => {
                meaningsHtml += `<button class="tag" onclick="searchWord('${antonym}')">${antonym}</button>`;
            });
            meaningsHtml += `</div></div>`;
        }
        meaningsHtml += `</div>`;
    });
    
    // --- Add Source URL at the bottom ---
    let footerHtml = '';
    if(sourceUrl) {
        footerHtml = `
            <div class="source-section">
                <p>Source: <a href="${sourceUrl}" target="_blank">${sourceUrl}</a></p>
            </div>
        `;
    }

    // Combine all parts and display
    resultContainer.innerHTML = headerHtml + meaningsHtml + footerHtml;
}
// --- View Control Functions ---
function setStackedView() {
    resultContainer.classList.remove('grid-view');
    stackedViewBtn.classList.add('active');
    gridViewBtn.classList.remove('active');
}

function setGridView() {
    resultContainer.classList.add('grid-view');
    gridViewBtn.classList.add('active');
    stackedViewBtn.classList.remove('active');
}
    */