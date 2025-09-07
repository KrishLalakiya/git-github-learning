const wordInput = document.getElementById('word-input');
const searchBtn = document.getElementById('search-btn');
const resultContainer = document.getElementById('result-container');

searchBtn.addEventListener('click', searchWord);
wordInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        searchWord();
    }
});

async function searchWord() {
    const word = wordInput.value.trim();
    if (word === '') {
        resultContainer.innerHTML = '<p class="error">Please enter a word.</p>';
        return;
    }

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
        resultContainer.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

function displayResult(data) {
    const entry = data[0];
    const word = entry.word;
    const phonetics = entry.phonetics?.find(p => p.text)?.text || '';
    const audioSource = entry.phonetics?.find(p => p.audio)?.audio;

    let html = `
        <div class="result-header">
            <h1>${word}</h1>
            <div class="phonetics-container">
                <span class="phonetic">${phonetics}</span>
                ${audioSource ? `<button onclick="document.getElementById('pronunciation-audio').play()" class="audio-btn">🔊</button>` : ''}
            </div>
            ${audioSource ? `<audio id="pronunciation-audio" src="${audioSource}"></audio>` : ''}
        </div>
    `;

    // ** THE MAJOR CHANGE IS HERE: LOOP THROUGH ALL MEANINGS **
    entry.meanings.forEach(meaning => {
        html += `<div class="part-of-speech-section">`;
        html += `<h2><em>${meaning.partOfSpeech}</em></h2>`;

        // Loop through all definitions for this part of speech
        html += `<ol class="definitions-list">`;
        meaning.definitions.forEach(def => {
            html += `<li>`;
            html += `<p>${def.definition}</p>`;
            if (def.example) {
                html += `<p class="example">"${def.example}"</p>`;
            }
            html += `</li>`;
        });
        html += `</ol>`;

        // Display synonyms if they exist
        if (meaning.synonyms && meaning.synonyms.length > 0) {
            html += `<div class="synonyms-section">`;
            html += `<h3>Synonyms</h3>`;
            html += `<p>${meaning.synonyms.join(', ')}</p>`;
            html += `</div>`;
        }
        html += `</div>`;
    });

    resultContainer.innerHTML = html;
}