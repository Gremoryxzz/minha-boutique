// @ts-nocheck
const PLACEHOLDER_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='533'%3E%3Crect width='400' height='533' fill='%23f5e6ea'/%3E%3C/svg%3E";
// ============================================================
// products.js — Renderização de cards e listagem de produtos
// ============================================================

// ---- RENDER DE CARD ----
function renderProductCard(product) {
  const isPromo = !!product.preco_promocional;
  const preco = product.preco_promocional || product.preco;
  const desconto = isPromo
    ? Math.round((1 - product.preco_promocional / product.preco) * 100)
    : null;
  const imagem = product.imagens?.[0] || PLACEHOLDER_IMG;
  const isFav = typeof Favorites !== 'undefined' ? Favorites.has(product.id) : false;

  return `
    <article class="product-card" data-id="${product.id}">
      <a href="produto.html?slug=${product.slug}" class="product-card__image-link">
        <div class="product-card__image-wrap">
          <img class="product-card__image lazy"
            data-src="${imagem}"
            src=PLACEHOLDER_IMG
            alt="${product.nome}"
            loading="lazy">
          ${product.estoque === 0
            ? `<span class="product-card__badge product-card__badge--out">Esgotado</span>`
            : isPromo
              ? `<span class="product-card__badge product-card__badge--sale">-${desconto}%</span>`
              : product.destaque
                ? `<span class="product-card__badge product-card__badge--new">Destaque</span>`
                : ''}
        </div>
      </a>
      <div class="product-card__info">
        <p class="product-card__category">${product.categories?.nome || ''}</p>
        <a href="produto.html?slug=${product.slug}" class="product-card__name">${product.nome}</a>
        <div class="product-card__prices">
          ${isPromo
            ? `<span class="product-card__price--original">${formatCurrency(product.preco)}</span>`
            : ''}
          <span class="product-card__price${isPromo ? ' product-card__price--sale' : ''}">${formatCurrency(preco)}</span>
        </div>
        <button
          class="btn btn-primary btn-sm product-card__btn"
          onclick="addToCartFromCard('${product.id}')"
          ${product.estoque === 0 ? 'disabled' : ''}>
          ${product.estoque === 0 ? 'Esgotado' : 'Adicionar'}
        </button>
      </div>
    </article>
  `;
}

window.renderProductCard = renderProductCard;

// Adicionar ao carrinho direto do card (sem escolher tamanho/cor)
function addToCartFromCard(productId) {
  const product = MOCK_PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  // Se tiver variantes, redireciona para a página do produto
  if (product.tamanhos?.length || product.cores?.length) {
    window.location.href = `/produto.html?slug=${product.slug}`;
    return;
  }
  Cart.add(product, 1);
  openCart();
}

window.addToCartFromCard = addToCartFromCard;

// ---- MOCK DE PRODUTOS (igual ao products.js) ----
// Esses dados são os mesmos de product.js; ao integrar Supabase,
// ambos serão substituídos pelas chamadas Products.getFeatured() etc.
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
    descricao: 'Vestido floral leve e elegante, perfeito para os dias quentes.',
    imagens: ['../assets/products/vestido-floral-1.jpg', '../assets/products/vestido-floral-2.jpg'],
    tamanhos: ['PP', 'P', 'M', 'G', 'GG'],
    cores: ['#F8C8D0', '#FFFFFF', '#2C2C2C'],
    nomes_cores: ['Rosa', 'Branco', 'Preto'],
    material: '100% Chiffon de Poliéster',
    composicao: 'Poliéster 100%',
    cuidados: 'Lavar à mão em água fria.',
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
    descricao: 'Conjunto infantil com blusa e shorts, ideal para o dia a dia.',
    imagens: ['../assets/products/conjunto-infantil-1.jpg'],
    tamanhos: ['2', '4', '6', '8', '10', '12'],
    cores: ['#FFB6C1', '#87CEEB'],
    nomes_cores: ['Rosa', 'Azul Bebê'],
    material: '100% Algodão',
    composicao: 'Algodão 100%',
    cuidados: 'Lavar à máquina em ciclo delicado.',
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
    descricao: 'Calça jeans skinny com elastano para maior conforto.',
    imagens: ['../assets/products/calca-jeans-1.jpg'],
    tamanhos: ['36', '38', '40', '42', '44', '46'],
    cores: ['#1a237e', '#37474f'],
    nomes_cores: ['Azul Escuro', 'Cinza Chumbo'],
    material: '98% Algodão, 2% Elastano',
    composicao: 'Algodão 98%, Elastano 2%',
    cuidados: 'Lavar com peças de cor similar.',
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
    descricao: 'Blusa cropped listrada, moderna e versátil.',
    imagens: ['../assets/products/blusa-cropped-1.jpg'],
    tamanhos: ['P', 'M', 'G'],
    cores: ['#FFFFFF', '#F8D7DA'],
    nomes_cores: ['Branco/Preto', 'Rosa/Branco'],
    material: 'Viscose com Elastano',
    composicao: 'Viscose 95%, Elastano 5%',
    cuidados: 'Lavar à mão. Não torcer.',
    categories: { nome: 'Feminino', slug: 'feminino-adulto' },
  },
  {
    id: '5',
    nome: 'Vestido Midi Floral Kids',
    slug: 'vestido-midi-floral-kids',
    preco: 79.90,
    preco_promocional: 59.90,
    estoque: 6,
    destaque: true,
    ativo: true,
    descricao: 'Vestido midi infantil com estampa floral delicada.',
    imagens: ['../assets/products/vestido-kids-1.jpg'],
    tamanhos: ['2', '4', '6', '8'],
    cores: ['#F8C8D0'],
    nomes_cores: ['Rosa'],
    material: '100% Algodão',
    composicao: 'Algodão 100%',
    cuidados: 'Lavar à mão ou máquina delicado.',
    categories: { nome: 'Infantil Menina', slug: 'infantil-menina' },
  },
  {
    id: '6',
    nome: 'Shorts Jeans Feminino',
    slug: 'shorts-jeans-feminino',
    preco: 99.90,
    preco_promocional: null,
    estoque: 15,
    destaque: false,
    ativo: true,
    descricao: 'Shorts jeans feminino com barra desfiada, estilo casual.',
    imagens: ['../assets/products/shorts-jeans-1.jpg'],
    tamanhos: ['36', '38', '40', '42', '44'],
    cores: ['#1a237e'],
    nomes_cores: ['Azul'],
    material: '100% Algodão',
    composicao: 'Algodão 100%',
    cuidados: 'Lavar com peças de cor similar.',
    categories: { nome: 'Feminino', slug: 'feminino-adulto' },
  },
  {
    id: '7',
    nome: 'Conjunto Menino Dino',
    slug: 'conjunto-menino-dino',
    preco: 84.90,
    preco_promocional: null,
    estoque: 9,
    destaque: true,
    ativo: true,
    descricao: 'Conjunto infantil masculino com camiseta e bermuda estampa dinossauro.',
    imagens: ['../assets/products/conjunto-menino-1.jpg'],
    tamanhos: ['2', '4', '6', '8', '10'],
    cores: ['#4CAF50', '#2196F3'],
    nomes_cores: ['Verde', 'Azul'],
    material: '100% Algodão',
    composicao: 'Algodão 100%',
    cuidados: 'Lavar à máquina.',
    categories: { nome: 'Infantil Menino', slug: 'infantil-menino' },
  },
  {
    id: '8',
    nome: 'Cinto de Couro Fino',
    slug: 'cinto-de-couro-fino',
    preco: 49.90,
    preco_promocional: null,
    estoque: 20,
    destaque: false,
    ativo: true,
    descricao: 'Cinto feminino de couro legítimo, slim. Versátil para looks casuais e formais.',
    imagens: ['../assets/products/cinto-1.jpg'],
    tamanhos: [],
    cores: ['#2C2C2C', '#8B4513'],
    nomes_cores: ['Preto', 'Marrom'],
    material: 'Couro legítimo',
    composicao: 'Couro 100%',
    cuidados: 'Limpar com pano seco.',
    categories: { nome: 'Acessórios', slug: 'acessorios' },
  },
];

window.MOCK_PRODUCTS = MOCK_PRODUCTS;

// ---- RENDER DA HOME ----
async function loadHomeProducts() {
  // INTEGRAÇÃO SUPABASE AQUI:
  // const featured = await Products.getFeatured(4);
  // const recent   = await Products.getRecent(4);

  const featured = MOCK_PRODUCTS.filter(p => p.destaque && p.ativo).slice(0, 4);
  const recent   = [...MOCK_PRODUCTS].filter(p => p.ativo).reverse().slice(0, 4);
  const bestSellers = MOCK_PRODUCTS.filter(p => p.ativo).slice(0, 4);

  const featuredEl   = document.getElementById('featuredProducts');
  const newEl        = document.getElementById('newProducts');
  const bestSellersEl = document.getElementById('bestSellers');

  if (featuredEl) {
    featuredEl.innerHTML = featured.length
      ? featured.map(renderProductCard).join('')
      : '<p style="color:var(--cinza-texto);text-align:center;grid-column:1/-1">Nenhum produto em destaque.</p>';
    initLazyImages(featuredEl);
  }

  if (newEl) {
    newEl.innerHTML = recent.length
      ? recent.map(renderProductCard).join('')
      : '<p style="color:var(--cinza-texto);text-align:center;grid-column:1/-1">Nenhum lançamento.</p>';
    initLazyImages(newEl);
  }

  if (bestSellersEl) {
    bestSellersEl.innerHTML = bestSellers.length
      ? bestSellers.map(renderProductCard).join('')
      : '<p style="color:var(--cinza-texto);text-align:center;grid-column:1/-1">Nenhum produto.</p>';
    initLazyImages(bestSellersEl);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Só roda na home (onde existem essas seções)
  if (document.getElementById('featuredProducts') ||
      document.getElementById('newProducts') ||
      document.getElementById('bestSellers')) {
    loadHomeProducts();
  }
});