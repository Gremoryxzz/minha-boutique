// ============================================================
// product.js — Página de detalhe do produto
// ============================================================

// Dados mockados para desenvolvimento (remover ao integrar Supabase)
const MOCK_PRODUCTS = [
  {
    id: '1',
    nome: 'Vestido Floral Verão',
    slug: 'vestido-floral-verao',
    preco: 159.90,
    preco_promocional: 119.90,
    estoque: 12,
    destaque: true,
    ativo: true,
    descricao: 'Vestido floral leve e elegante, perfeito para os dias quentes. Confeccionado em tecido chiffon de alta qualidade, com caimento impecável e estampa exclusiva. Ideal para looks casuais e ocasiões especiais.',
    imagens: [
      '/assets/products/vestido-floral-1.jpg',
      '/assets/products/vestido-floral-2.jpg',
      '/assets/products/vestido-floral-3.jpg',
    ],
    tamanhos: ['PP', 'P', 'M', 'G', 'GG'],
    cores: ['#F8C8D0', '#FFFFFF', '#2C2C2C'],
    nomes_cores: ['Rosa', 'Branco', 'Preto'],
    material: '100% Chiffon de Poliéster',
    composicao: 'Poliéster 100%',
    cuidados: 'Lavar à mão em água fria. Não usar alvejante. Secar à sombra.',
    categories: { nome: 'Feminino', slug: 'feminino-adulto' },
  },
  {
    id: '2',
    nome: 'Conjunto Infantil Menina',
    slug: 'conjunto-infantil-menina',
    preco: 89.90,
    preco_promocional: null,
    estoque: 3,
    destaque: true,
    ativo: true,
    descricao: 'Conjunto infantil com blusa e shorts, ideal para o dia a dia. Tecido 100% algodão, macio e confortável para a pele delicada das crianças.',
    imagens: [
      '/assets/products/conjunto-infantil-1.jpg',
      '/assets/products/conjunto-infantil-2.jpg',
    ],
    tamanhos: ['2', '4', '6', '8', '10', '12'],
    cores: ['#FFB6C1', '#87CEEB'],
    nomes_cores: ['Rosa', 'Azul Bebê'],
    material: '100% Algodão',
    composicao: 'Algodão 100%',
    cuidados: 'Lavar à máquina em ciclo delicado. Não usar secadora.',
    categories: { nome: 'Infantil Menina', slug: 'infantil-menina' },
  },
  {
    id: '3',
    nome: 'Calça Jeans Skinny',
    slug: 'calca-jeans-skinny',
    preco: 189.90,
    preco_promocional: 149.90,
    estoque: 0,
    destaque: false,
    ativo: true,
    descricao: 'Calça jeans skinny com elastano para maior conforto e mobilidade. Modelagem que valoriza as curvas com estilo e sofisticação.',
    imagens: [
      '/assets/products/calca-jeans-1.jpg',
    ],
    tamanhos: ['36', '38', '40', '42', '44', '46'],
    cores: ['#1a237e', '#37474f'],
    nomes_cores: ['Azul Escuro', 'Cinza Chumbo'],
    material: '98% Algodão, 2% Elastano',
    composicao: 'Algodão 98%, Elastano 2%',
    cuidados: 'Lavar com peças de cor similar. Não usar alvejante.',
    categories: { nome: 'Feminino', slug: 'feminino-adulto' },
  },
  {
    id: '4',
    nome: 'Blusa Cropped Listrada',
    slug: 'blusa-cropped-listrada',
    preco: 69.90,
    preco_promocional: null,
    estoque: 8,
    destaque: true,
    ativo: true,
    descricao: 'Blusa cropped listrada, moderna e versátil. Combina com saia, shorts ou calça jeans. Tecido de qualidade com boa durabilidade.',
    imagens: [
      '/assets/products/blusa-cropped-1.jpg',
      '/assets/products/blusa-cropped-2.jpg',
    ],
    tamanhos: ['P', 'M', 'G'],
    cores: ['#FFFFFF', '#F8D7DA'],
    nomes_cores: ['Branco/Preto', 'Rosa/Branco'],
    material: 'Viscose com Elastano',
    composicao: 'Viscose 95%, Elastano 5%',
    cuidados: 'Lavar à mão. Não torcer.',
    categories: { nome: 'Feminino', slug: 'feminino-adulto' },
  },
];

// Estado da página
const ProductPage = {
  product: null,
  selectedSize: null,
  selectedColor: null,
  selectedColorName: null,
  quantity: 1,
  currentImageIndex: 0,

  // ---- INIT ----
  async init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const slug = params.get('slug');

    if (!id && !slug) {
      this.renderError('Produto não encontrado.');
      return;
    }

    try {
      // INTEGRAÇÃO SUPABASE AQUI — substituir getMock por Products.getById(id)
      const product = await this.getMock(id, slug);
      if (!product) {
        this.renderError('Produto não encontrado ou indisponível.');
        return;
      }
      this.product = product;
      this.render();
    } catch (err) {
      console.error('Erro ao carregar produto:', err);
      this.renderError('Erro ao carregar o produto. Tente novamente.');
    }
  },

  // Mock — remover ao integrar Supabase
  async getMock(id, slug) {
    return MOCK_PRODUCTS.find(p =>
      (id && p.id === id) || (slug && p.slug === slug)
    ) || MOCK_PRODUCTS[0];
  },

  // ---- RENDER PRINCIPAL ----
  render() {
    const p = this.product;
    const isPromo = !!p.preco_promocional;
    const preco = p.preco_promocional || p.preco;
    const desconto = isPromo ? Math.round((1 - p.preco_promocional / p.preco) * 100) : null;
    const isFav = Favorites.has(p.id);

    // Update SEO
    document.title = `${p.nome} — Minha Boutique & Kids`;
    document.getElementById('pageDesc').content = p.descricao?.slice(0, 155) || '';

    // Imagens com fallback
    const images = p.imagens?.length ? p.imagens : ['/assets/placeholder.jpg'];

    // Parcelas simuladas
    const parcelas = Math.floor(preco / 30);
    const valorParcela = formatCurrency(preco / (parcelas || 1));

    document.getElementById('productMain').innerHTML = `
      <div class="product-breadcrumb">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/index.html">Início</a>
            <span>›</span>
            <a href="/produtos.html">Produtos</a>
            <span>›</span>
            <a href="/produtos.html?categoria=${p.categories?.slug || ''}">${p.categories?.nome || 'Categoria'}</a>
            <span>›</span>
            <span>${p.nome}</span>
          </nav>
        </div>
      </div>

      <div class="container product-layout">

        <!-- GALERIA -->
        <div class="product-gallery">
          <div class="product-gallery__main" id="mainImageWrap">
            <img id="mainImage"
              src="${images[0]}"
              alt="${p.nome}"
              onerror="this.src='/assets/placeholder.jpg'">
            <span class="zoom-hint">🔍 Passe o mouse para ampliar</span>
          </div>
          ${images.length > 1 ? `
          <div class="product-gallery__thumbs" id="thumbsContainer">
            ${images.map((img, i) => `
              <button class="product-gallery__thumb ${i === 0 ? 'active' : ''}"
                onclick="ProductPage.setImage(${i})"
                aria-label="Ver imagem ${i + 1}">
                <img src="${img}" alt="${p.nome} — foto ${i + 1}"
                  onerror="this.src='/assets/placeholder.jpg'">
              </button>
            `).join('')}
          </div>` : ''}
        </div>

        <!-- INFO -->
        <div class="product-info">
          <div>
            <p class="product-info__category">${p.categories?.nome || ''}</p>
            <h1 class="product-info__title">${p.nome}</h1>
          </div>

          <div>
            <div class="product-info__prices">
              ${isPromo ? `<span class="product-info__price product-info__price--original">${formatCurrency(p.preco)}</span>` : ''}
              <span class="product-info__price ${isPromo ? 'product-info__price--sale' : ''}">${formatCurrency(preco)}</span>
              ${isPromo ? `<span class="product-info__discount-badge">-${desconto}%</span>` : ''}
            </div>
            ${parcelas >= 2 ? `<p class="product-info__installments">ou ${parcelas}x de ${valorParcela} sem juros</p>` : ''}
          </div>

          <div class="product-info__divider"></div>

          <!-- Tamanhos -->
          ${p.tamanhos?.length ? `
          <div class="variant-group">
            <p class="variant-group__label">
              Tamanho
              <span class="selected-value" id="selectedSizeLabel"></span>
            </p>
            <div class="variant-options" id="sizeOptions">
              ${p.tamanhos.map(t => `
                <button class="variant-btn" data-size="${t}"
                  onclick="ProductPage.selectSize('${t}')">${t}</button>
              `).join('')}
            </div>
          </div>` : ''}

          <!-- Cores -->
          ${p.cores?.length ? `
          <div class="variant-group">
            <p class="variant-group__label">
              Cor
              <span class="selected-value" id="selectedColorLabel"></span>
            </p>
            <div class="variant-options" id="colorOptions">
              ${p.cores.map((cor, i) => `
                <button class="variant-btn variant-btn--color"
                  style="background:${cor}"
                  data-color="${cor}"
                  data-color-name="${p.nomes_cores?.[i] || cor}"
                  title="${p.nomes_cores?.[i] || cor}"
                  onclick="ProductPage.selectColor('${cor}', '${p.nomes_cores?.[i] || cor}')">
                </button>
              `).join('')}
            </div>
          </div>` : ''}

          <!-- Quantidade -->
          <div class="variant-group">
            <p class="variant-group__label">Quantidade</p>
            <div class="qty-control">
              <button class="qty-control__btn" onclick="ProductPage.changeQty(-1)" aria-label="Diminuir">−</button>
              <span class="qty-control__num" id="qtyDisplay">1</span>
              <button class="qty-control__btn" onclick="ProductPage.changeQty(1)" aria-label="Aumentar">+</button>
            </div>
          </div>

          <!-- Status estoque -->
          ${this.renderStockStatus(p.estoque)}

          <!-- Ações -->
          <div class="product-info__actions">
            <div class="btn-row">
              <button class="btn btn-primary btn-lg"
                id="addToCartBtn"
                onclick="ProductPage.addToCart()"
                ${p.estoque === 0 ? 'disabled' : ''}>
                ${p.estoque === 0 ? 'Fora de Estoque' : 'Adicionar ao Carrinho'}
              </button>
              <button class="btn-favorite ${isFav ? 'active' : ''}"
                id="favBtn"
                onclick="ProductPage.toggleFavorite()"
                aria-label="${isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
                <svg xmlns="http://www.w3.org/2000/svg" fill="${isFav ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
            ${p.estoque > 0 ? `
            <button class="btn btn-dark btn-full btn-lg"
              onclick="ProductPage.buyNow()">
              Comprar Agora
            </button>` : ''}
            <a href="https://wa.me/5521966179458?text=${encodeURIComponent(`Olá! Tenho interesse no produto: ${p.nome} (R$ ${preco.toFixed(2).replace('.', ',')}). Pode me ajudar?`)}"
              target="_blank" rel="noopener"
              class="btn btn-ghost btn-full">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:18px;height:18px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm.029 18.88a7.04 7.04 0 0 1-3.365-.854L5 19.098l1.09-3.577a7.044 7.044 0 1 1 5.939 3.36z"/></svg>
              Tirar dúvidas no WhatsApp
            </a>
          </div>

          <!-- Descrição -->
          <div class="product-info__desc">${p.descricao || ''}</div>

          <!-- Detalhes Accordion -->
          <div class="product-details">
            ${this.renderAccordion('Composição e Material', `<p>${p.material || ''}</p><p style="margin-top:8px">${p.composicao || ''}</p>`)}
            ${this.renderAccordion('Cuidados com a peça', `<p>${p.cuidados || ''}</p>`)}
            ${this.renderAccordion('Entrega e Frete', `<p>Enviamos para todo o Brasil pelos Correios e transportadoras parceiras. O prazo e valor do frete são calculados no checkout conforme seu CEP.</p><p style="margin-top:8px">Pedidos confirmados até as 14h são despachados no mesmo dia útil.</p>`)}
            ${this.renderAccordion('Trocas e Devoluções', `<p>Aceitamos trocas em até 7 dias corridos após o recebimento. O produto deve estar sem uso, com etiqueta e embalagem original.</p><p style="margin-top:8px">Entre em contato pelo WhatsApp para iniciar o processo.</p>`)}
          </div>
        </div>
      </div>
    `;

    this.loadRelated();
  },

  renderStockStatus(estoque) {
    if (estoque === 0) return `<p class="product-info__stock product-info__stock--out">⚠️ Fora de estoque</p>`;
    if (estoque <= 5) return `<p class="product-info__stock product-info__stock--low">⚡ Últimas ${estoque} unidades!</p>`;
    return `<p class="product-info__stock product-info__stock--ok">✓ Em estoque</p>`;
  },

  renderAccordion(title, content) {
    return `
      <div class="detail-item">
        <button class="detail-item__trigger" onclick="ProductPage.toggleAccordion(this)">
          ${title}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="detail-item__body">${content}</div>
      </div>`;
  },

  // ---- AÇÕES ----
  setImage(index) {
    const images = this.product?.imagens;
    if (!images?.[index]) return;
    this.currentImageIndex = index;
    document.getElementById('mainImage').src = images[index];
    document.querySelectorAll('.product-gallery__thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
  },

  selectSize(size) {
    this.selectedSize = size;
    document.getElementById('selectedSizeLabel').textContent = `— ${size}`;
    document.querySelectorAll('[data-size]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.size === size);
    });
  },

  selectColor(color, name) {
    this.selectedColor = color;
    this.selectedColorName = name;
    document.getElementById('selectedColorLabel').textContent = `— ${name}`;
    document.querySelectorAll('[data-color]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.color === color);
    });
  },

  changeQty(delta) {
    const max = this.product?.estoque || 99;
    this.quantity = Math.max(1, Math.min(this.quantity + delta, max));
    document.getElementById('qtyDisplay').textContent = this.quantity;
  },

  toggleAccordion(trigger) {
    trigger.closest('.detail-item').classList.toggle('open');
  },

  addToCart() {
    const p = this.product;
    if (!p) return;

    if (p.tamanhos?.length && !this.selectedSize) {
      Toast.show('Selecione um tamanho antes de continuar.', 'error');
      document.getElementById('sizeOptions')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (p.cores?.length && !this.selectedColor) {
      Toast.show('Selecione uma cor antes de continuar.', 'error');
      document.getElementById('colorOptions')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    Cart.add(p, this.quantity, this.selectedSize, this.selectedColorName);
    openCart();
  },

  buyNow() {
    this.addToCart();
    setTimeout(() => {
      window.location.href = '/checkout.html';
    }, 300);
  },

  toggleFavorite() {
    const p = this.product;
    if (!p) return;
    const isFav = Favorites.has(p.id);
    if (isFav) {
      Favorites.remove(p.id);
      Toast.show('Removido dos favoritos.', 'info');
    } else {
      Favorites.add({ id: p.id, nome: p.nome, preco: p.preco_promocional || p.preco, imagem: p.imagens?.[0], slug: p.slug, categories: p.categories });
      Toast.show('Adicionado aos favoritos! ❤️', 'success');
    }
    const btn = document.getElementById('favBtn');
    const svg = btn?.querySelector('svg');
    btn?.classList.toggle('active');
    if (svg) svg.setAttribute('fill', Favorites.has(p.id) ? 'currentColor' : 'none');
  },

  // ---- RELACIONADOS ----
  async loadRelated() {
    const section = document.getElementById('relatedSection');
    const grid = document.getElementById('relatedProducts');
    if (!section || !grid) return;

    // INTEGRAÇÃO SUPABASE AQUI — buscar por categoria
    const related = MOCK_PRODUCTS
      .filter(pr => pr.id !== this.product?.id && pr.ativo)
      .slice(0, 4);

    if (related.length === 0) return;
    section.style.display = 'block';
    grid.innerHTML = related.map(renderProductCard).join('');
    initLazyImages(grid);
  },

  renderError(msg) {
    document.getElementById('productMain').innerHTML = `
      <div class="container" style="padding-block:var(--space-24);text-align:center">
        <p style="font-size:var(--text-5xl);margin-bottom:var(--space-4)">😔</p>
        <h1 style="font-family:var(--font-display);font-size:var(--text-3xl);margin-bottom:var(--space-4)">${msg}</h1>
        <a href="/produtos.html" class="btn btn-primary btn-lg">Ver todos os produtos</a>
      </div>`;
  }
};

window.ProductPage = ProductPage;

// ---- FAVORITOS (LocalStorage) ----
const FAV_KEY = 'boutique_favorites';
const Favorites = {
  get() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
  },
  save(items) { localStorage.setItem(FAV_KEY, JSON.stringify(items)); },
  has(id) { return this.get().some(f => f.id === id); },
  add(product) {
    const items = this.get();
    if (!this.has(product.id)) { items.push(product); this.save(items); }
  },
  remove(id) { this.save(this.get().filter(f => f.id !== id)); },
  getAll() { return this.get(); }
};
window.Favorites = Favorites;

document.addEventListener('DOMContentLoaded', () => ProductPage.init());