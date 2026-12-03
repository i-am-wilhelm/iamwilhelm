/** True Amazons, step III: "Open the mounds" also cuts the mound open. */
const btn = document.getElementById('guessbtn'), mound = document.getElementById('kurgan');
if (btn && mound) btn.addEventListener('click', () => mound.classList.add('open'));
