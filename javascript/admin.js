// @ts-nocheck
// ============================================================
// admin.js — Painel administrativo
// ============================================================

const ADMIN_EMAIL = 'wallacegremory@gmail.com';

const Admin = {
  produtos: [],
  editandoId: null,

  init() {
    // Verificar se é admin
    const session = AuthMock.getSession();
    if (!session) { window.location.href = 'login.html'; return; }
    if (session.email !== ADMIN_EMAIL) { window.location.href = 'index.html'; return; }

    document.getElementById('adminUserName').textContent = session.nome || 'Admin';

    // Carregar produtos do localStorage ou mock
    const saved = localStorage.getItem('admin_produtos');
    this.produtos = saved ? JSON.parse(saved) : [...(window.MOCK_PRODUCTS || [])];

    this.setupNav();
    this.renderProdutos();
    this.renderClientes();
    this.setupProdutoForm();
    this.updateStats();

    document.getElementById('btnAdminLogout').addEventListener('click', () => {
      AuthMock.logout();
    });

    document.getElementById('adminMenuToggle')?.addEventListener('click', () => {
      document.getElementById('adminSidebar').classList.toggle('open');
    });
  },

  setupNav() {
    document.querySelectorAll('.admin-nav__link[data-section]').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        this.goSection(link.dataset.section);
      });
    });
  },

  goSection(name) {
    document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.admin-nav__link').forEach(l => l.classList.remove('active'));

    const section = document.getElementById('section' + name.charAt(0).toUpperCase() + name.slice(1));
    if (section) section.style.display = '';

    const link = document.querySelector(`.admin-nav__link[data-section="${name}"]`);
    if (link) link.classList.add('active');

    const titles = { dashboard: 'Dashboard', produtos: 'Produtos', pedidos: 'Pedidos', clientes: 'Clientes', mensagens: 'Mensagens' };
    document.getElementById('adminPageTitle').textContent = titles[name] || name;
  },

  updateStats() {
    document.getElementById('statProdutos').textContent = this.produtos.filter(p => p.ativo).length;
    const clientes = JSON.parse(localStorage.getItem('boutique_clientes') || '[]');
    document.getElementById('statClientes').textContent = clientes.length;
  },

  // ---- PRODUTOS ----
  setupProdutoForm() {
    document.getElementById('btnNovoProduto').addEventListener('click', () => {
      this.editandoId = null;
      document.getElementById('formProdutoTitulo').textContent = 'Novo Produto';
      document.getElementById('formProdutoWrap').style.display = '';
      ['prodNome','prodPreco','prodPrecoPromo','prodEstoque','prodDescricao','prodTamanhos'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('prodCategoria').value = 'feminino-adulto';
      document.getElementById('prodDestaque').value = 'false';
    });

    document.getElementById('btnSalvarProduto').addEventListener('click', () => this.salvarProduto());
  },

  salvarProduto() {
    const nome = document.getElementById('prodNome').value.trim();
    const preco = parseFloat(document.getElementById('prodPreco').value);
    const estoque = parseInt(document.getElementById('prodEstoque').value) || 0;

    if (!nome || !preco) { Toast.show('Preencha nome e preço.', 'error'); return; }

    const produto = {
      id: this.editandoId || String(Date.now()),
      nome,
      slug: slugify(nome),
      preco,
      preco_promocional: parseFloat(document.getElementById('prodPrecoPromo').value) || null,
      estoque,
      descricao: document.getElementById('prodDescricao').value.trim(),
      tamanhos: document.getElementById('prodTamanhos').value.split(',').map(s => s.trim()).filter(Boolean),
      destaque: document.getElementById('prodDestaque').value === 'true',
      ativo: true,
      imagens: [],
      categories: {
        slug: document.getElementById('prodCategoria').value,
        nome: { 'feminino-adulto': 'Feminino', 'infantil-menina': 'Infantil Menina', 'infantil-menino': 'Infantil Menino', 'acessorios': 'Acessórios' }[document.getElementById('prodCategoria').value]
      }
    };

    if (this.editandoId) {
      const idx = this.produtos.findIndex(p => p.id === this.editandoId);
      if (idx > -1) this.produtos[idx] = produto;
    } else {
      this.produtos.unshift(produto);
    }

    localStorage.setItem('admin_produtos', JSON.stringify(this.produtos));
    window.MOCK_PRODUCTS = this.produtos;
    document.getElementById('formProdutoWrap').style.display = 'none';
    this.renderProdutos();
    this.updateStats();
    Toast.show(this.editandoId ? 'Produto atualizado!' : 'Produto criado!', 'success');
    this.editandoId = null;
  },

  editarProduto(id) {
    const p = this.produtos.find(p => p.id === id);
    if (!p) return;
    this.editandoId = id;
    document.getElementById('formProdutoTitulo').textContent = 'Editar Produto';
    document.getElementById('formProdutoWrap').style.display = '';
    document.getElementById('prodNome').value = p.nome;
    document.getElementById('prodPreco').value = p.preco;
    document.getElementById('prodPrecoPromo').value = p.preco_promocional || '';
    document.getElementById('prodEstoque').value = p.estoque;
    document.getElementById('prodDescricao').value = p.descricao || '';
    document.getElementById('prodTamanhos').value = (p.tamanhos || []).join(', ');
    document.getElementById('prodCategoria').value = p.categories?.slug || 'feminino-adulto';
    document.getElementById('prodDestaque').value = p.destaque ? 'true' : 'false';
    document.getElementById('formProdutoWrap').scrollIntoView({ behavior: 'smooth' });
  },

  excluirProduto(id) {
    if (!confirm('Excluir este produto?')) return;
    this.produtos = this.produtos.filter(p => p.id !== id);
    localStorage.setItem('admin_produtos', JSON.stringify(this.produtos));
    window.MOCK_PRODUCTS = this.produtos;
    this.renderProdutos();
    this.updateStats();
    Toast.show('Produto excluído.', 'info');
  },

  renderProdutos() {
    const tbody = document.getElementById('tabelaProdutosBody');
    if (!tbody) return;
    tbody.innerHTML = this.produtos.map(p => `
      <tr>
        <td><strong>${p.nome}</strong></td>
        <td>${p.categories?.nome || '-'}</td>
        <td>
          ${p.preco_promocional
            ? `<span style="text-decoration:line-through;color:var(--cinza-texto);font-size:var(--text-xs)">${formatCurrency(p.preco)}</span> <strong style="color:var(--rosa-escuro)">${formatCurrency(p.preco_promocional)}</strong>`
            : formatCurrency(p.preco)}
        </td>
        <td>
          <span class="estoque-badge estoque-badge--${p.estoque === 0 ? 'out' : p.estoque <= 3 ? 'low' : 'ok'}">
            ${p.estoque === 0 ? 'Esgotado' : p.estoque + ' un.'}
          </span>
        </td>
        <td>${p.destaque ? '⭐' : '-'}</td>
        <td>
          <div style="display:flex;gap:var(--space-2)">
            <button class="btn-admin-action btn-admin-action--edit" onclick="Admin.editarProduto('${p.id}')">Editar</button>
            <button class="btn-admin-action btn-admin-action--del" onclick="Admin.excluirProduto('${p.id}')">Excluir</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  // ---- CLIENTES ----
  renderClientes() {
    const tbody = document.getElementById('tabelaClientes');
    if (!tbody) return;
    const clientes = JSON.parse(localStorage.getItem('boutique_clientes') || '[]');
    if (clientes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--cinza-texto);padding:var(--space-8)">Nenhum cliente cadastrado ainda.</td></tr>`;
      return;
    }
    tbody.innerHTML = clientes.map(c => `
      <tr>
        <td>${c.nome}</td>
        <td>${c.email}</td>
        <td>${c.telefone || '-'}</td>
        <td>${c.data || '-'}</td>
      </tr>
    `).join('');
  }
};

window.Admin = Admin;
window.goSection = (s) => Admin.goSection(s);

document.addEventListener('DOMContentLoaded', () => Admin.init());
