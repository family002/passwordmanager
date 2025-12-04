const form = document.getElementById('password-form');
const passwordList = document.getElementById('password-list');

function renderPasswords(passwords){
    const container = document.getElementById('password-list');
    container.innerHTML = '';
    passwords.forEach((entry, index) => {
        const div = document.createElement('div');
        div.className = 'entry';

        div.innerHTML = `
            <strong>${entry.site}</strong><br>
            ${entry.username}<br>
            ${decrypt(entry.password)}<br>
            <button data-edit="${index}">Edit</button>
            <button data-delete="${index}">Delete</button>
        <hr>
        `;
        container.appendChild(div);
    });

    // Delete button handlers
    document.querySelectorAll('[data-delete]').forEach(btn =>{
        btn.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-delete');
            deleteEntry(parseInt(index));
        });
    });

    // Edit button handlers
    document.querySelectorAll('[data-edit]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-edit');
            loadEntryForEdit(parseInt(index));
        });
    });

    // Generate password handler
    document.getElementById('generate').addEventListener('click', () => {
        chrome.storage.local.get({ length: 12 }, data => {
            const length = data.length;
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
            let pass = "";
            for (let i = 0; i < length; i++) {
                pass += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            document.getElementById('password').value = pass;
        });        
    });

    document.getElementById('open-options').addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });

    document.getElementById('open-options').addEventListener('click', () => {
    console.log("Options button clicked");
    chrome.runtime.openOptionsPage();
});

}

function deleteEntry(index) {
    chrome.storage.local.get({ passwords: [] }, data => {
        data.passwords.splice(index, 1);
        chrome.storage.local.set({ passwords: data.passwords }, () => {
            renderPasswords(data.passwords);
        });
    });
}

let editIndex = -1;

function loadEntryForEdit(index) {
    chrome.storage.local.get({ passwords: [] }, data => {
        const entry = data.passwords[index];
        document.getElementById('site').value = entry.site;
        document.getElementById('username').value = entry.username;
        document.getElementById('password').value = decrypt(entry.password);
        editIndex = index;
    });
}

function encrypt(text) {
    return btoa(text.split("").reverse().join(""));
}
function decrypt(text){
    if (!isBase64(text)) return text;
    return atob(text).split("").reverse().join("");
}

function isBase64(str) {
    try {
        return btoa(atob(str)) === str;
    } catch (e) {
        return false;
    }
}

// Load passwords from Chrome storage
chrome.storage.local.get({ passwords: [] }, (data) => {
    renderPasswords(data.passwords);
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = document.getElementById('site').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!site || !username || !password) {
        alert('Please fill in all fields.');
        return;
    }

    chrome.storage.local.get({ passwords: [] }, (data) => {
        if (editIndex === -1) {
            data.passwords.push({ site, username, password: encrypt(password) });
        } else {
            data.passwords[editIndex] = { site, username, password: encrypt(password) };
            editIndex = -1;
        }

        chrome.storage.local.set({ passwords: data.passwords }, () => {
            renderPasswords(data.passwords);
            form.reset();
        });
    });
});