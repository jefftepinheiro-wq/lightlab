/* ═══════════════════════════════════
   LightLab — app.js
   ═══════════════════════════════════ */

// ─── NAVIGATION ───
const ALL_PAGES = [
    'home', 'menu', 'login-menu', 'success',
    'cadastro-trabalhador', 'cadastro-medico', 'cadastro-empresa',
    'login-trabalhador', 'login-medico', 'login-empresa'
];

// Internal history stack — never touches the URL
const pageStack = ['home'];

function showPage(id, pushToStack = true) {
    ALL_PAGES.forEach(p => {
        const el = document.getElementById('page-' + p);
        if (el) el.classList.remove('active');
    });

    const target = document.getElementById('page-' + id);
    if (target) target.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'instant' });
    closeMobileMenu();

    if (pushToStack) {
        // Avoid duplicate consecutive entries
        if (pageStack[pageStack.length - 1] !== id) {
            pageStack.push(id);
        }
        // Push a dummy state so popstate fires on browser back
        history.pushState({ page: id }, '', window.location.pathname);
    }
}

function goBack() {
    if (pageStack.length > 1) {
        pageStack.pop(); // remove current
        const prev = pageStack[pageStack.length - 1];
        showPage(prev, false); // don't push again
    } else {
        showPage('home', false);
    }
}

// Intercept browser back button — prevents 404
window.addEventListener('popstate', () => {
    goBack();
    // Always push state back so next back press still fires popstate
    history.pushState({ page: pageStack[pageStack.length - 1] }, '', window.location.pathname);
});

// Init home on load
document.addEventListener('DOMContentLoaded', () => {
    showPage('home', false);
    // Seed two states so first back press goes to previous page instead of leaving
    history.replaceState({ page: 'home' }, '', window.location.pathname);
    history.pushState({ page: 'home' }, '', window.location.pathname);
});

// ─── MOBILE MENU ───
function toggleMobileMenu() {
    const m = document.getElementById('mobileMenu');
    m.classList.toggle('open');
}

function closeMobileMenu() {
    document.getElementById('mobileMenu').classList.remove('open');
}

// ─── MASKS ───
function maskCPF(el) {
    let v = el.value.replace(/\D/g, '').substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    el.value = v;
}

function maskCNPJ(el) {
    let v = el.value.replace(/\D/g, '').substring(0, 14);
    v = v.replace(/^(\d{2})(\d)/, '$1.$2');
    v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
    v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
    v = v.replace(/(\d{4})(\d)/, '$1-$2');
    el.value = v;
}

function maskTel(el) {
    let v = el.value.replace(/\D/g, '').substring(0, 11);
    if (v.length <= 10) v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    else v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    el.value = v;
}

// ─── CADASTRO ───
function submitCadastro(tipo) {
    let rec = {}, msg = '', title = 'Cadastro realizado!';

    if (tipo === 'trabalhador') {
        const nome = document.getElementById('ct-nome').value.trim();
        const cpf = document.getElementById('ct-cpf').value.trim();
        const email = document.getElementById('ct-email').value.trim();
        const emp = document.getElementById('ct-empresa').value.trim();
        const cod = document.getElementById('ct-cod').value.trim();

        if (!nome || !cpf || !email) { alert('Preencha os campos obrigatórios.'); return; }

        rec = {
            tabela: 'trabalhadores',
            id: 'TRB-' + rnd(),
            nome_completo: nome, cpf, email,
            empresa: emp || '(não informado)',
            cod_empresa: cod || 'null',
            criado_em: now(), status: 'ativo'
        };
        msg = `Bem-vindo(a), ${nome}! Sua conta de trabalhador foi criada.`;

    } else if (tipo === 'medico') {
        const crm = document.getElementById('cm-crm').value.trim();
        const uf = document.getElementById('cm-uf').value;
        const nome = document.getElementById('cm-nome').value.trim();
        const cpf = document.getElementById('cm-cpf').value.trim();
        const gmail = document.getElementById('cm-gmail').value.trim();
        const tel = document.getElementById('cm-tel').value.trim();

        if (!crm || !nome || !cpf || !gmail) { alert('Preencha os campos obrigatórios.'); return; }

        rec = {
            tabela: 'medicos',
            id: 'MED-' + rnd(),
            crm: crm + '/' + (uf || 'AM'),
            nome_completo: nome, cpf, gmail, telefone: tel,
            criado_em: now(), verificado: false, status: 'pendente_verificacao'
        };
        msg = `Dr(a). ${nome}, seu cadastro foi enviado para verificação. Em breve entraremos em contato.`;
        title = 'Cadastro enviado!';

    } else if (tipo === 'empresa') {
        const nome = document.getElementById('ce-nome').value.trim();
        const cnpj = document.getElementById('ce-cnpj').value.trim();
        const gmail = document.getElementById('ce-gmail').value.trim();
        const end = document.getElementById('ce-end').value.trim();
        const tel = document.getElementById('ce-tel').value.trim();

        if (!nome || !cnpj || !gmail) { alert('Preencha os campos obrigatórios.'); return; }

        const cod = 'EMP-' + rnd();
        rec = {
            tabela: 'empresas',
            id: cod, codigo_empresa: cod,
            razao_social: nome, cnpj,
            endereco: end || '(não informado)',
            gmail_corporativo: gmail, telefone: tel,
            criado_em: now(), status: 'ativo'
        };
        msg = `Empresa ${nome} cadastrada! Código: ${cod} — compartilhe com seus colaboradores.`;
    }

    renderSuccess(title, msg, rec);
    showPage('success');
}

// ─── LOGIN ───
function submitLogin(tipo) {
    let email, cnpj, senha;

    if (tipo === 'trabalhador') {
        email = document.getElementById('lt-email').value.trim();
        senha = document.getElementById('lt-senha').value;
    } else if (tipo === 'medico') {
        email = document.getElementById('lm-email').value.trim();
        senha = document.getElementById('lm-senha').value;
    } else if (tipo === 'empresa') {
        email = document.getElementById('le-email').value.trim();
        cnpj = document.getElementById('le-cnpj').value.trim();
        senha = document.getElementById('le-senha').value;
        if (!cnpj) { alert('Informe o CNPJ da empresa.'); return; }
    }

    if (!email || !senha) { alert('Preencha e-mail e senha.'); return; }

    const labels = { trabalhador: 'Trabalhador', medico: 'Médico', empresa: 'Empresa' };
    const label = labels[tipo];

    const rec = {
        sessao: 'autenticada',
        perfil: label,
        email,
        ...(cnpj && { cnpj }),
        token: 'll_' + Math.random().toString(36).substring(2, 20),
        login_em: now()
    };

    renderSuccess('Login realizado!', `Bem-vindo(a) de volta! Acesso ${label} confirmado.`, rec);
    showPage('success');
}

// ─── HELPERS ───
function rnd() { return Math.floor(Math.random() * 90000 + 10000); }
function now() { return new Date().toLocaleString('pt-BR'); }

function renderSuccess(title, msg, rec) {
    document.getElementById('success-title').textContent = title;
    document.getElementById('success-msg').textContent = msg;

    let html = `<span class="db-comment">// Operação concluída — ${now()}</span><br/><br/>`;
    for (const [k, v] of Object.entries(rec)) {
        html += `<span class="db-key">"${k}"</span>: <span class="db-val">"${v}"</span><br/>`;
    }
    document.getElementById('db-output').innerHTML = html;
}
