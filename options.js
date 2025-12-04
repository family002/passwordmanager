chrome.storage.local.get({ length: 12 }, data => {
    document.getElementById('length').value = data.length;
})

document.getElementById('save').addEventListener('click', () => {
    const length = parseInt(document.getElementById('length').value);
    chrome.storage.local.set({ length });
    alert('Saved!');
})