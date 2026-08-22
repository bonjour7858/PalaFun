import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const SUPABASE_URL = 'https://tthjpfvvivykqtsmxjcb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zrFBBM5hK1gcd8mABTmfrg_KB61SPJK';

const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.classList.add('hidden');
    const email = emailInput.value;
    const password = passwordInput.value;

    if (isSignUp) {
        const username = usernameInput.value;
        const { error } = await db.auth.signUp({
            email,
            password,
            options: { data: { username: username } }
        });
        if (error) {
            showError(error.message);
        } else {
            alert("Compte créé avec succès ! Connectez-vous.");
            isSignUp = false;
            toggleAuthMode.click();
        }
    } else {
        const { error } = await db.auth.signInWithPassword({ email, password });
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

async function checkUser() {
    const { data: { session } } = await db.auth.getSession();
    if (session) {
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        authHeader.innerHTML = `
            <span class="text-xs text-slate-400">Connecté</span>
            <button id="logoutBtn" class="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg transition border border-slate-700">Déconnexion</button>
        `;
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            await db.auth.signOut();
            window.location.reload();
        });
        loadPosts();
    } else {
        authSection.classList.remove('hidden');
        appSection.classList.add('hidden');
        authHeader.innerHTML = '';
    }
}

postContent.addEventListener('input', () => {
    charCount.textContent = 280 - postContent.value.length;
});

postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = postContent.value.trim();
    if (!content) return;

    const { data: { user } } = await db.auth.getUser();
    const { error } = await db.from('posts').insert([{ content: content, user_id: user.id }]);

    if (error) {
        alert("Erreur : " + error.message);
    } else {
        postContent.value = '';
        charCount.textContent = '280';
        loadPosts();
    }
});

async function loadPosts() {
    const { data: posts, error } = await db
        .from('posts')
        .select(`id, content, created_at, user_id, profiles (username, avatar_url)`)
        .order('created_at', { ascending: false });

    if (error) return;

    postsContainer.innerHTML = '';
    if (posts.length === 0) {
        postsContainer.innerHTML = `<p class="text-center text-slate-500 text-sm py-8">Aucun post pour le moment.</p>`;
        return;
    }

    posts.forEach(post => {
        const username = post.profiles?.username || 'Inconnu';
        const date = new Date(post.created_at).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' });

        const div = document.createElement('div');
        div.className = "bg-slate-900 border border-purple-900/20 p-4 rounded-2xl shadow-sm space-y-2";
        div.innerHTML = `
            <div class="flex items-center justify-between">
                <span class="font-semibold text-sm text-purple-300">@${escapeHtml(username)}</span>
                <span class="text-xs text-slate-500">${date}</span>
            </div>
            <p class="text-sm text-slate-200 whitespace-pre-wrap break-words">${escapeHtml(post.content)}</p>
        `;
        postsContainer.appendChild(div);
    });
}

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

checkUser();
