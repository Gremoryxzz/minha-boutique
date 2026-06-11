// ============================================================
// auth.js — Autenticação (mock + estrutura Supabase)
// ============================================================

// Usuários mockados para desenvolvimento
// INTEGRAÇÃO SUPABASE AQUI — substituir AuthMock por Auth do supabase.js
const ADMIN_EMAIL = 'wallacegremory@gmail.com';
const MOCK_USERS = [
  { id: '1', email: 'demo@boutique.com', senha: '123456', nome: 'Ana Paula', telefone: '(21) 99999-0001' }
];

const AUTH_SESSION_KEY = 'boutique_session';

const AuthMock = {
  async login(email, password) {
    await new Promise(r => setTimeout(r, 800)); // simula latência
    const user = MOCK_USERS.find(u => u.email === email && u.senha === password);
    if (!user) throw new Error('E-mail ou senha incorretos.');
    const session = { id: user.id, email: user.email, nome: user.nome };
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async register(dados) {
    await new Promise(r => setTimeout(r, 1000));
    if (MOCK_USERS.find(u => u.email === dados.email)) throw new Error('E-mail já cadastrado.');
    const newUser = { id: String(Date.now()), ...dados };
    MOCK_USERS.push(newUser);
    const session = { id: newUser.id, email: newUser.email, nome: newUser.nome };
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    return session;
  },

  getSession() {
    try { return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY)); } catch { return null; }
  },

  logout() {
    localStorage.removeItem(AUTH_SESSION_KEY);
    window.location.href = 'login.html';
  },

  isLoggedIn() { return !!this.getSession(); }
};

window.AuthMock = AuthMock;

// ============================================================
// LOGIN
// ============================================================
const LoginForm = {
  init() {
    // Redireciona se já logado
    if (AuthMock.isLoggedIn()) {
      const next = new URLSearchParams(window.location.search).get('next') || '/index.html';
      window.location.href = next;
      return;
    }

    document.getElementById('loginForm')?.addEventListener('submit', e => {
      e.preventDefault();
      this.submit();
    });

    // Toggle senha
    document.getElementById('toggleSenha')?.addEventListener('click', () => {
      this.togglePasswordVisibility('inputSenha', 'toggleSenha');
    });
  },

  togglePasswordVisibility(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!input) return;
    const isText = input.type === 'text';
    input.type = isText ? 'password' : 'text';
    if (btn) btn.innerHTML = isText
      ? `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
  },

  setError(msg) {
    const el = document.getElementById('loginError');
    if (el) { el.textContent = msg; el.classList.toggle('visible', !!msg); }
  },

  async submit() {
    const email = document.getElementById('inputEmailReg')?.value?.trim();
    const senha = document.getElementById('inputSenha')?.value;
    const lembrar = document.getElementById('lembrarLogin')?.checked;

    this.setError('');

    if (!email || !senha) { this.setError('Preencha e-mail e senha.'); return; }

    const btn = document.getElementById('btnLogin');
    btn.disabled = true;
    btn.textContent = 'Entrando...';

    try {
      // INTEGRAÇÃO SUPABASE AQUI — trocar AuthMock.login por Auth.signIn
      await AuthMock.login(email, senha);
      const next = new URLSearchParams(window.location.search).get('next') || '/index.html';
      // Se for admin, vai para o painel
      const session = AuthMock.getSession();
      if (session && session.email === ADMIN_EMAIL) {
        window.location.href = 'admin.html';
      } else {
        window.location.href = next;
      }
    } catch (err) {
      this.setError(err.message || 'Erro ao fazer login.');
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }
  }
};

// ============================================================
// CADASTRO
// ============================================================
const RegisterForm = {
  init() {
    if (AuthMock.isLoggedIn()) { window.location.href = 'index.html'; return; }

    document.getElementById('registerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      this.submit();
    });

    document.getElementById('toggleSenha')?.addEventListener('click', () => {
      LoginForm.togglePasswordVisibility('inputSenhaReg', 'toggleSenhaReg');
    });

    document.getElementById('toggleConfirm')?.addEventListener('click', () => {
      LoginForm.togglePasswordVisibility('inputConfirm', 'toggleConfirm');
    });

    document.getElementById('inputSenhaReg')?.addEventListener('input', e => {
      this.updatePasswordStrength(e.target.value);
    });

    // Máscara telefone
    document.getElementById('inputTelefone')?.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (v.length >= 7) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      else if (v.length >= 3) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      e.target.value = v;
    });
  },

  updatePasswordStrength(senha) {
    const bar = document.getElementById('strengthBar');
    const label = document.getElementById('strengthLabel');
    if (!bar || !label) return;

    let score = 0;
    if (senha.length >= 6) score++;
    if (senha.length >= 8) score++;
    if (/[A-Z]/.test(senha)) score++;
    if (/[0-9]/.test(senha)) score++;
    if (/[^A-Za-z0-9]/.test(senha)) score++;

    const levels = [
      { pct: '0%',   color: '',              text: '' },
      { pct: '25%',  color: '#E53935',       text: 'Muito fraca' },
      { pct: '50%',  color: '#FB8C00',       text: 'Fraca' },
      { pct: '75%',  color: '#FDD835',       text: 'Média' },
      { pct: '90%',  color: '#7CB342',       text: 'Boa' },
      { pct: '100%', color: '#43A047',       text: 'Forte' },
    ];

    const level = levels[score] || levels[0];
    bar.style.width = level.pct;
    bar.style.background = level.color;
    label.textContent = level.text;
    label.style.color = level.color;
  },

  setError(msg) {
    const el = document.getElementById('registerError');
    if (el) { el.textContent = msg; el.classList.toggle('visible', !!msg); }
  },

  setFieldError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
    const input = document.getElementById(id.replace('erro', 'input').replace('Erro', 'input'));
    input?.classList.toggle('error', !!msg);
  },

  validate(dados) {
    let ok = true;
    const campos = ['inputNome', 'inputSobrenome', 'inputEmailReg', 'inputTelefone', 'inputSenhaReg', 'inputConfirm'];
    campos.forEach(id => {
      const erroId = id.replace('input', 'erro');
      this.setFieldError(erroId, '');
    });

    if (!dados.nome)       { this.setFieldError('erroNome', 'Nome obrigatório.'); ok = false; }
    if (!dados.sobrenome)  { this.setFieldError('erroSobrenome', 'Sobrenome obrigatório.'); ok = false; }
    if (!dados.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
      this.setFieldError('erroEmail', 'E-mail inválido.'); ok = false;
    }
    if (!dados.telefone || dados.telefone.replace(/\D/g, '').length < 10) {
      this.setFieldError('erroTelefone', 'Telefone inválido.'); ok = false;
    }
    if (!dados.senha || dados.senha.length < 6) {
      this.setFieldError('erroSenha', 'Senha deve ter ao menos 6 caracteres.'); ok = false;
    }
    if (dados.senha !== dados.confirm) {
      this.setFieldError('erroConfirm', 'As senhas não coincidem.'); ok = false;
    }
    return ok;
  },

  async submit() {
    const dados = {
      nome:      document.getElementById('inputNome')?.value?.trim(),
      sobrenome: document.getElementById('inputSobrenome')?.value?.trim(),
      email:     document.getElementById('inputEmailReg')?.value?.trim(),
      telefone:  document.getElementById('inputTelefone')?.value?.trim(),
      senha:     document.getElementById('inputSenhaReg')?.value,
      confirm:   document.getElementById('inputConfirm')?.value,
    };

    this.setError('');
    if (!this.validate(dados)) return;

    const btn = document.getElementById('btnRegister');
    btn.disabled = true;
    btn.textContent = 'Criando conta...';

    try {
      // INTEGRAÇÃO SUPABASE AQUI — trocar AuthMock.register por Auth.signUp
      await AuthMock.register({ ...dados, nome: `${dados.nome} ${dados.sobrenome}` });
      window.location.href = 'index.html';
    } catch (err) {
      this.setError(err.message || 'Erro ao criar conta.');
      btn.disabled = false;
      btn.textContent = 'Criar Conta';
    }
  }
};

window.LoginForm  = LoginForm;
window.RegisterForm = RegisterForm;

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('loginForm')) LoginForm.init();
  if (document.getElementById('registerForm')) RegisterForm.init();
});