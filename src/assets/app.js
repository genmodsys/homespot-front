function renderAlphabet() {
    const container = document.getElementById("alphabet");
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    letters.push("#");

    letters.forEach(l => {
        anchor = document.createElement("a");
        anchor.setAttribute("href", "#" + l);
        const btn = document.createElement("button");
        btn.className = "btn btn-outline-secondary btn-sm me-1 mb-1";
        btn.textContent = l;
        anchor.appendChild(btn);
        container.appendChild(anchor);
    });
}
