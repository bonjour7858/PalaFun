// --- CONFIGURATION SUPABASE ---
const SUPABASE_URL = 'https://tthjpfvvivykqtsmxjcb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zrFBBM5hK1gcd8mABTmfrg_KB61SPJK';

// Initialisation sécurisée sans redéclaration multiple
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- ELEMENTS DU DOM ---
const authSection = document.getElementById('authSection');
const appSection = document.getElementById('appSection');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const usernameField = document.getElementById('usernameField');
const usernameInput = document.getElementById('usernameInput');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const toggleAuthMode = document.getElementById('toggleAuthMode');
const toggleText = document.getElementById('toggleText');
const authError = document.getElementById('authError');
const authHeader = document.getElementById('authHeader');

const postForm = document.getElementById('postForm');
const postContent = document.getElementById('postContent');
const postsContainer = document.getElementById('postsContainer');
const charCount = document.getElementById('charCount');

let isSignUp = false;

// --- GESTION DE L'AUTHENTIFICATION (UI) ---
toggleAuthMode.addEventListener('click', () => {
    isSignUp = !isSignUp;
    if (isSignUp) {
        authTitle.textContent = "Inscription à MeshUp";
        authSubmitBtn.textContent = "S'inscrire";
        toggleText.textContent = "Déjà un compte ?";
        toggleAuthMode.textContent = "Se connecter";
        usernameField.classList.remove('hidden');
        usernameInput.required = true;
    } else {
        authTitle.textContent = "Connexion à MeshUp";
        authSubmitBtn.textContent = "Se connecter";
        toggleText.textContent = "Pas encore de compte ?";
        toggleAuthMode.textContent = "S'inscrire";
        usernameField.classList.add('hidden');
        usernameInput.required = false;
    }
    authError.classList.add('hidden');
});

// Soumission du formulaire Connexion / Inscription
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.classList.add('hidden');
    const email = emailInput.value;
    const password = passwordInput.value;

    if (isSignUp) {
        const username = usernameInput.value;
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { username: username }
            }
        });
        if (error) {
            showError(error.message);
        } else {
            alert("Compte créé avec succès ! Connectez-vous dès maintenant.");
            isSignUp = false;
            toggleAuthMode.click();
        }
    } else {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        if (error) {
            showError("Email ou mot de passe incorrect.");
        } else {
            checkUser();
        }
    }
});

function showError(message) {
    authError.textContent = message;
    authError.classList.remove('hidden');
}

// Vérifier si un utilisateur est connecté
async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        
        authHeader.innerHTML = `
            <span class="text-xs text-slate-400">Connecté</span>
            <button id="logoutBtn" class="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg transition border border-slate-700">Déconnexion</button>
        `;
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            await supabase.auth.signOut();
            window.location.reload();
        });

        loadPosts();
    } else {
        authSection.classList.remove('hidden');
        appSection.classList.add('hidden');
        authHeader.innerHTML = '';
    }
}

// --- GESTION DES POSTS ---

postContent.addEventListener('input', () => {
    const remaining = 280 - postContent.value.length;
    charCount.textContent = remaining;
});

postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = postContent.value.trim();
    if (!content) return;

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase
        .from('posts')
        .insert([{ content: content, user_id: user.id }]);

    if (error) {
        alert("Erreur lors de la publication : " + error.message);
    } else {
        postContent.value = '';
        charCount.textContent = '280';
        loadPosts();
    }
});

async function loadPosts() {
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            id,
            content,
            created_at,
            user_id,
            profiles (username, avatar_url)
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Erreur chargement posts:", error);
        return;
    }

    postsContainer.innerHTML = '';
    
    if (posts.length === 0) {
        postsContainer.innerHTML = `<p class="text-center text-slate-500 text-sm py-8">Aucun post sur MeshUp pour le moment. Soyez le premier !</p>`;
        return;
    }

    posts.forEach(post => {
        const username = post.profiles?.username || 'Utilisateur inconnu';
        const date = new Date(post.created_at).toLocaleDateString('fr-FR', {
            hour: '2-digit', minute: '2-digit'
        });

        const postElement = document.createElement('div');
        postElement.className = "bg-slate-900 border border-purple-900/20 p-4 rounded-2xl shadow-sm space-y-2";
        postElement.innerHTML = `
            <div class="flex items-center justify-between">
                <span class="font-semibold text-sm text-purple-300">@${escapeHtml(username)}</span>
                <span class="text-xs text-slate-500">${date}</span>
            </div>
            <p class="text-sm text-slate-200 whitespace-pre-wrap break-words">${escapeHtml(post.content)}</p>
        `;
        postsContainer.appendChild(postElement);
    });
}

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

checkUser();
