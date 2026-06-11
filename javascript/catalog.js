// ============================================================
// catalog.js — Lógica da página de listagem de produtos
// ============================================================

const Catalog = {
  allProducts: [],
  filtered: [],
  categoriaAtual: '',
  sortAtual: 'novos',
  buscaAtual: '',
  soEstoque: false,
  soPromocao: false,

  init() {
    const params = new URLSearchParams(window.location.search);
    this.categoriaAtual = params.get('categoria') || '';
    this.buscaAtual     = (params.get('busca') || '').toLowerCase();

    // Aguarda MOCK_PRODUCTS estar disponível (products.js deve vir antes)
    this.allProducts = (window.MOCK_PRODUCTS || []).filter(p => p.ativo);

    this.setupUI();
    this.apply();
  },

  setupUI() {
    // Marca link ativo na sidebar sem recarregar — usa evento click com preventDefault
    document.querySelectorAll('.filter-link[data-cat]').forEach(link => {
      const isActive = link.dataset.cat === this.categoriaAtual;
      link.classList.toggle('active', isActive);

      link.addEventListener('click', e => {
        e.preventDefault();
        this.categoriaAtual = link.dataset.cat;

        // Atualiza URL sem recarregar
        const url = new URL(window.location.href);
        if (this.categoriaAtual) {
          url.searchParams.set('categoria', this.categoriaAtual);
        } else {
          url.searchParams.delete('categoria');
        }
        history.pushState({}, '', url);

        // Atualiza visuais
        document.querySelectorAll('.filter-link[data-cat]').forEach(l => {
          l.classList.toggle('active', l.dataset.cat === this.categoriaAtual);
        });
        // Atualiza também links do nav principal
        document.querySelectorAll('.nav__link').forEach(l => {
          const lCat = new URL(l.href, location.href).searchParams.get('categoria') || '';
          l.classList.toggle('active', lCat === this.categoriaAtual && l.href.includes('produtos'));
        });

        this.updateTitle();
        this.apply();
      });
    });

    // Ordenação — botões sidebar
    document.querySelectorAll('.filter-sort').forEach(btn => {
      btn.addEventListener('click', () => {
        this.sortAtual = btn.dataset.sort;
        document.querySelectorAll('.filter-sort').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('sortSelect').value = this.sortAtual;
        this.apply();
      });
    });

    // Ordenação — select toolbar
    const sortSel = document.getElementById('sortSelect');
    if (sortSel) {
      sortSel.value = this.sortAtual;
      sortSel.addEventListener('change', () => {
        this.sortAtual = sortSel.value;
        document.querySelectorAll('.filter-sort').forEach(b => {
          b.classList.toggle('active', b.dataset.sort === this.sortAtual);
        });
        this.apply();
      });
    }

    // Checkboxes de disponibilidade
    document.getElementById('filterInStock')?.addEventListener('change', e => {
      this.soEstoque = e.target.checked;
      this.apply();
    });
    document.getElementById('filterOnSale')?.addEventListener('change', e => {
      this.soPromocao = e.target.checked;
      this.apply();
    });

    // Busca no header
    const searchInput = document.getElementById('headerSearch');
    if (searchInput) {
      searchInput.value = this.buscaAtual;
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this.buscaAtual = searchInput.value.trim().toLowerCase();
          this.updateTitle();
          this.apply();
        }, 300);
      });
    }

    // Toggle filtros mobile
    document.getElementById('filterToggle')?.addEventListener('click', () => {
      document.getElementById('catalogFilters')?.classList.toggle('open');
    });

    this.updateTitle();
  },

  updateTitle() {
    const nomes = {
      'feminino-adulto': 'Moda Feminina',
      'infantil-menina': 'Infantil Menina',
      'infantil-menino': 'Infantil Menino',
      'acessorios':      'Acessórios',
      'promocoes':       '🏷️ Promoções',
    };
    const nome = nomes[this.categoriaAtual] || 'Todos os Produtos';
    const titulo = this.buscaAtual ? `Busca: "${this.buscaAtual}"` : nome;

    const titleEl = document.getElementById('catalogTitle');
    const breadEl = document.getElementById('breadcrumbCurrent');
    if (titleEl) titleEl.textContent = titulo;
    if (breadEl) breadEl.textContent = this.buscaAtual ? 'Busca' : nome;
    document.title = `${nome} — Minha Boutique & Kids`;
  },

  apply() {
    let list = [...this.allProducts];

    // Filtro por categoria
    if (this.categoriaAtual === 'promocoes') {
      list = list.filter(p => !!p.preco_promocional);
    } else if (this.categoriaAtual) {
      list = list.filter(p => p.categories?.slug === this.categoriaAtual);
    }

    // Filtro por busca
    if (this.buscaAtual) {
      const q = this.buscaAtual;
      list = list.filter(p =>
        p.nome.toLowerCase().includes(q) ||
        p.descricao?.toLowerCase().includes(q) ||
        p.categories?.nome?.toLowerCase().includes(q)
      );
    }

    // Disponibilidade
    if (this.soEstoque)  list = list.filter(p => p.estoque > 0);
    if (this.soPromocao) list = list.filter(p => !!p.preco_promocional);

    // Ordenação
    switch (this.sortAtual) {
      case 'preco_asc':  list.sort((a, b) => (a.preco_promocional || a.preco) - (b.preco_promocional || b.preco)); break;
      case 'preco_desc': list.sort((a, b) => (b.preco_promocional || b.preco) - (a.preco_promocional || a.preco)); break;
      case 'destaque':   list.sort((a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0)); break;
    }

    this.filtered = list;
    this.render();
  },

  render() {
    const grid  = document.getElementById('productsGrid');
    const empty = document.getElementById('catalogEmpty');
    const count = this.filtered.length;

    const countText = count === 0 ? '' : `${count} produto${count !== 1 ? 's' : ''}`;
    const countEl   = document.getElementById('catalogCount');
    const toolbarEl = document.getElementById('toolbarCount');
    if (countEl)    countEl.textContent = countText;
    if (toolbarEl) toolbarEl.textContent = countText;

    if (!grid) return;

    if (count === 0) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'flex';
      return;
    }

    if (empty) empty.style.display = 'none';
    grid.innerHTML = this.filtered.map(p => renderProductCard(p)).join('');
    initLazyImages(grid);
  }
};

window.Catalog = Catalog;
document.addEventListener('DOMContentLoaded', () => Catalog.init());
