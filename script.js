const searchBtn = document.getElementById('searchBtn');
const uuidInput = document.getElementById('uuidInput');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('errorMsg');
const profileContainer = document.getElementById('profileContainer');

const playerName = document.getElementById('playerName');
const playerUuid = document.getElementById('playerUuid');
const playerGrade = document.getElementById('playerGrade');

searchBtn.addEventListener('click', () => {
    const uuid = uuidInput.value.trim();
    if (uuid) {
        fetchPlayerProfile(uuid);
    }
});

async function fetchPlayerProfile(uuid) {
    // Réinitialisation des affichages
    loader.classList.remove('hidden');
    errorMsg.classList.add('hidden');
    profileContainer.classList.add('hidden');

    try {
        const response = await fetch(`https://api.paladium.games/v1/paladium/player/profile/${uuid}`);
        
        if (!response.ok) {
            throw new Error("Joueur introuvable ou erreur de l'API Paladium.");
        }

        const data = await response.json();
        
        // Mise à jour des éléments du DOM (adapte les clés selon la structure exacte renvoyée par l'API)
        playerName.textContent = data.username || data.name || "Joueur Inconnu";
        playerUuid.textContent = uuid;
        playerGrade.textContent = data.grade || "Membre";

        // Affichage du profil
        profileContainer.classList.remove('hidden');
    } catch (error) {
        errorMsg.textContent = error.message;
        errorMsg.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}
