let db = JSON.parse(localStorage.getItem('distinctive_db')) || [];

function toggleTheme() { document.body.classList.toggle('dark-mode'); }

function colorizeText() {
    const text = document.getElementById('inputText').value;
    const style = document.getElementById('coloringStyle').value;
    const checker = document.getElementById('checkerToggle').value;
    const cDefault = document.getElementById('charColor').value;
    const mColor = document.getElementById('mad').value;
    const fSize = document.getElementById('fontSizeRange').value;
    const fFamily = document.getElementById('fontFamily').value;
    
    document.getElementById('sizeVal').innerText = fSize;

    const colors = {
        '\u064E': document.getElementById('fatha').value,
        '\u064F': document.getElementById('damma').value,
        '\u0650': document.getElementById('kasra').value,
        '\u0652': document.getElementById('sukun').value,
        '\u064B': document.getElementById('tanwinF').value,
        '\u064C': document.getElementById('tanwinD').value,
        '\u064D': document.getElementById('tanwinK').value,
        '\u0651': "#000000"
    };

    let html = "";
    let hasWarn = false;
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let next = chars[i+1];
        if (char === '\u0651') continue;

        const isLetter = /^[\u0621-\u064A]$/.test(char);
        const isVowel = colors[next] !== undefined;
        const isMad = ['ا','و','ي','ى'].includes(char);

        if (next && isVowel) {
            let vCol = colors[next];
            if (style === 'full') {
                html += `<span style="color:${vCol}">${char}${next}</span>`;
            } else {
                html += `<span style="color:${cDefault}">${char}</span><span style="color:${vCol}">${next}</span>`;
            }
            i++;
        } else if (isMad) {
            html += `<span style="color:${mColor}">${char}</span>`;
        } else if (isLetter && !isVowel && char !== ' ' && checker === 'on') {
            html += `<span class="unvoweled" style="color:${cDefault}">${char}</span>`;
            hasWarn = true;
        } else {
            html += `<span style="color:${cDefault}">${char}</span>`;
        }
    }

    const res = document.getElementById('result');
    res.innerHTML = html;
    res.style.fontSize = fSize + 'px';
    res.style.fontFamily = fFamily;
    document.getElementById('printArea').innerHTML = html;
    document.getElementById('warningMsg').style.display = hasWarn ? 'block' : 'none';
}

function speakText() {
    const text = document.getElementById('inputText').value;
    if (!text) return alert("اكتب نصاً أولاً");
    window.speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = 'ar-SA';
    ut.rate = 0.8;
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find(v => v.lang.includes('ar'));
    if (arVoice) ut.voice = arVoice;
    const btn = document.getElementById('speakBtn');
    ut.onstart = () => btn.classList.add('speaking');
    ut.onend = () => btn.classList.remove('speaking');
    window.speechSynthesis.speak(ut);
}

function openInNewWindow() {
    const content = document.getElementById('result').innerHTML;
    const fFamily = document.getElementById('fontFamily').value;
    const win = window.open('', '_blank');
    win.document.write(`<html dir="rtl"><head><style>body{font-family:${fFamily}; padding:50px; font-size:50px; line-height:2;}</style></head><body>${content}</body></html>`);
}

function shareWhatsApp() { window.open(`https://wa.me/?text=${encodeURIComponent(document.getElementById('inputText').value)}`); }
function shareTelegram() { window.open(`https://t.me/share/url?url=${encodeURIComponent(document.getElementById('inputText').value)}`); }
function shareGeneric() { if (navigator.share) { navigator.share({ text: document.getElementById('inputText').value }); } }

function saveToApp() {
    const txt = document.getElementById('inputText').value;
    if(!txt) return;
    db.push({ text: txt, date: new Date().toLocaleString() });
    localStorage.setItem('distinctive_db', JSON.stringify(db));
    renderArchive();
}

function renderArchive() {
    const list = document.getElementById('archiveList');
    if(!list) return;
    list.innerHTML = db.map((item, idx) => `
        <div class="archive-item">
            <span>${item.text.substring(0,30)}...</span>
            <div>
                <button onclick="loadText(${idx})" style="background:var(--main); color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">فتح</button>
                <button onclick="deleteItem(${idx})" style="background:red; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">حذف</button>
            </div>
        </div>
    `).reverse().join('');
}

function loadText(idx) { document.getElementById('inputText').value = db[idx].text; colorizeText(); }
function deleteItem(idx) { db.splice(idx, 1); localStorage.setItem('distinctive_db', JSON.stringify(db)); renderArchive(); }

async function processImage() {
    const file = document.getElementById('imageInput').files[0];
    if(!file) return;
    document.getElementById('ocrStatus').style.display = 'block';
    const worker = await Tesseract.createWorker('ara');
    const ret = await worker.recognize(file);
    document.getElementById('inputText').value = ret.data.text;
    await worker.terminate();
    document.getElementById('ocrStatus').style.display = 'none';
    colorizeText();
}
window.onload = renderArchive;
window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.getVoices(); };