// In-memory storage
let urlDatabase = new Map(); // for O(1) lookup
let urlIdCounter = 0;


const form = document.getElementById('shortenForm');
const longUrlInput = document.getElementById('longUrl');
const customAliasInput = document.getElementById('customAlias');
const expirationSelect = document.getElementById('expiration');
const alertBox = document.getElementById('alert');
const urlList = document.getElementById('urlList');
const totalUrlsSpan = document.getElementById('totalUrls');
const resultsSection = document.getElementById('resultsSection');

// localstorage init
function init() {
    const saved = localStorage.getItem('urlDatabase');
    if (saved) {
        urlDatabase = new Map(JSON.parse(saved));
        renderAllUrls();
        updateStats();
        cleanExpiredUrls();
    }
}

//base 62 encoding
function generateShortCode() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 7; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Create shortened URL
function createShortUrl(longUrl, customAlias, expirationDays) {
   
    let shortCode = customAlias.trim() || generateShortCode();
    
  
    if (urlDatabase.has(shortCode)) {
        return { success: false, message: 'Custom alias already exists. Please choose another.' };
    }
    
   
    const expiresAt = expirationDays > 0 
        ? new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000).getTime()
        : null;
    
  
    const urlData = {
        id: ++urlIdCounter,
        longUrl,
        shortCode,
        createdAt: Date.now(),
        expiresAt,
        expirationDays
    };
    
    urlDatabase.set(shortCode, urlData);
    saveToLocalStorage();
    
    return { success: true, data: urlData };
}


form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const longUrl = longUrlInput.value.trim();
    const customAlias = customAliasInput.value.trim();
    const expirationDays = parseInt(expirationSelect.value);
    
  
    if (!isValidUrl(longUrl)) {
        showAlert('Please enter a valid URL', 'error');
        return;
    }
    
   
    const result = createShortUrl(longUrl, customAlias, expirationDays);
    
    if (result.success) {
        showAlert(`Successfully created: dn.io/${result.data.shortCode}`, 'success');
        renderUrlItem(result.data);
        updateStats();
        form.reset();
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    } else {
        showAlert(result.message, 'error');
    }
});


function renderUrlItem(data) {
    const item = document.createElement('div');
    item.className = 'url-item';
    item.id = `url-${data.shortCode}`;
    
    const expiryText = data.expiresAt 
        ? `Expires: ${new Date(data.expiresAt).toLocaleDateString()}`
        : 'Never expires';
    
    const createdText = `Created: ${new Date(data.createdAt).toLocaleDateString()}`;
    
    item.innerHTML = `
        <div class="url-row">
            <div class="url-info">
                <div class="url-label">Original URL</div>
                <div class="url-value">${data.longUrl}</div>
            </div>
        </div>
        <div class="url-row">
            <div class="url-info">
                <div class="url-label">Short URL</div>
                <div class="url-value url-short" onclick="window.open('${data.longUrl}', '_blank')">
                    dn.io/${data.shortCode}
                </div>
            </div>
            <button class="btn-copy" onclick="copyToClipboard('${data.shortCode}', this)">Copy</button>
        </div>
        <div class="url-meta">
            <span>${createdText}</span>
            <span>${expiryText}</span>
        </div>
    `;
    
    urlList.insertBefore(item, urlList.firstChild);
}


function renderAllUrls() {
    urlList.innerHTML = '';
    urlDatabase.forEach(data => renderUrlItem(data));
}


function copyToClipboard(shortCode, button) {
    const text = `dn.io/${shortCode}`;
    navigator.clipboard.writeText(text).then(() => {
        button.textContent = 'Copied!';
        button.classList.add('copied');
        setTimeout(() => {
            button.textContent = 'Copy';
            button.classList.remove('copied');
        }, 2000);
    });
}


function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert ${type}`;
    setTimeout(() => {
        alertBox.classList.add('hidden');
    }, 5000);
}


function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}


function updateStats() {
    totalUrlsSpan.textContent = urlDatabase.size;
}


function saveToLocalStorage() {
    localStorage.setItem('urlDatabase', JSON.stringify([...urlDatabase]));
}


function cleanExpiredUrls() {
    const now = Date.now();
    let deleted = 0;
    
    urlDatabase.forEach((data, shortCode) => {
        if (data.expiresAt && data.expiresAt < now) {
            urlDatabase.delete(shortCode);
            const element = document.getElementById(`url-${shortCode}`);
            if (element) element.remove();
            deleted++;
        }
    });
    
    if (deleted > 0) {
        saveToLocalStorage();
        updateStats();
        showAlert(`${deleted} expired URL(s) removed`, 'success');
    }
}

// Auto-cleanup 
setInterval(cleanExpiredUrls, 60000);

init();
