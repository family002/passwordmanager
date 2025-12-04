chrome.storage.local.get({ passwords: [] }, data => {
    const domain = window.location.hostname;

    const entry = data.passwords.find(p => p.site.includes(domain));
    if (!entry) return;

    const username = entry.username;
    const password = decrypt(entry.password);

    const inputs = document.querySelectorAll("input");

    inputs.forEach(inp => {
        if (inp.type === "text" && !inp.value) inp.value = username;
        if (inp.type === "password" && !inp.value) inp.value = password;
        if (inp.type === "email" && !inp.value) inp.value = username;
    })
})