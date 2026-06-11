// @ts-nocheck
const PLACEHOLDER_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='533'%3E%3Crect width='400' height='533' fill='%23f5e6ea'/%3E%3C/svg%3E";
// ============================================================
// cart.js — Carrinho de compras com LocalStorage
// ============================================================

const CART_KEY = 'boutique_cart';

const Cart = {
  // ---- LEITURA / ESCRITA ----
  get() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    Cart.emit();
  },

  // ---- OPERAÇÕES ----
  add(product, quantidade = 1, tamanho = null, cor = null) {
    const items = Cart.get();
    const key = `${product.id}__${tamanho || ''}__${cor || ''}`;
    const idx = items.findIndex(i => i._key === key);

    if (idx > -1) {
      items[idx].quantidade = Math.min(items[idx].quantidade + quantidade, 99);
    } else {
      items.push({
        _key: key,
        id: product.id,
        nome: product.nome,
        preco: product.preco_promocional || product.preco,
        imagem: product.imagens?.[0] || PLACEHOLDER_IMG,
        slug: product.slug,
        tamanho,
        cor,
        quantidade
      });
    }

    Cart.save(items);
    Toast.show(`"${product.nome}" adicionado ao carrinho`, 'success');
  },

  remove(key) {
    const items = Cart.get().filter(i => i._key !== key);
    Cart.save(items);
  },

  updateQty(key, delta) {
    const items = Cart.get();
    const idx = items.findIndex(i => i._key === key);
    if (idx === -1) return;
    const newQty = items[idx].quantidade + delta;
    if (newQty <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx].quantidade = Math.min(newQty, 99);
    }
    Cart.save(items);
  },

  clear() {
    Cart.save([]);
  },

  // ---- TOTAIS ----
  count() {
    return Cart.get().reduce((sum, i) => sum + i.quantidade, 0);
  },

  subtotal() {
    return Cart.get().reduce((sum, i) => sum + i.preco * i.quantidade, 0);
  },

  // ---- EVENTOS ----
  emit() {
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  }
};

window.Cart = Cart;

// ============================================================
// RENDER DO CARRINHO NA SIDEBAR
// ============================================================
function renderCart() {
  const items = Cart.get();
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');
  const countEl = document.getElementById('cartCount');

  if (!itemsEl || !footerEl) return;

  // Atualiza badge
  const count = Cart.count();
  if (countEl) {
    countEl.textContent = count;
    countEl.style.display = count > 0 ? 'flex' : 'none';
  }

  if (items.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <p style="font-size:var(--text-base);font-weight:500;">Seu carrinho está vazio</p>
        <p style="font-size:var(--text-sm)">Explore nossa loja e adicione produtos!</p>
        <a href="produtos.html" class="btn btn-primary" onclick="closeCart()">Ver Produtos</a>
      </div>
    `;
    footerEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = items.map(item => `
    <div class="cart-item">
      <img class="cart-item__image lazy"
           data-src="${item.imagem}"
           src=PLACEHOLDER_IMG
           alt="${item.nome}">
      <div>
        <p class="cart-item__name">${item.nome}</p>
        <p class="cart-item__variant">
          ${[item.tamanho && `Tam: ${item.tamanho}`, item.cor && `Cor: ${item.cor}`].filter(Boolean).join(' · ') || ''}
        </p>
        <div class="cart-item__qty">
          <button class="cart-item__qty-btn" onclick="Cart.updateQty('${item._key}', -1)" aria-label="Diminuir">−</button>
          <span class="cart-item__qty-num">${item.quantidade}</span>
          <button class="cart-item__qty-btn" onclick="Cart.updateQty('${item._key}', 1)" aria-label="Aumentar">+</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:var(--space-2)">
        <p class="cart-item__price">${formatCurrency(item.preco * item.quantidade)}</p>
        <button class="cart-item__remove" onclick="Cart.remove('${item._key}')" aria-label="Remover">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');

  // Footer
  const subtotal = Cart.subtotal();
  footerEl.innerHTML = `
    <div class="cart-summary-row">
      <span>Subtotal (${count} ${count === 1 ? 'item' : 'itens'})</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    <div class="cart-summary-row" style="color:var(--cinza-texto);font-size:var(--text-xs)">
      <span>Frete calculado no checkout</span>
    </div>
    <div class="cart-summary-row cart-summary-row--total">
      <span>Total</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    <a href="checkout.html" class="btn btn-primary btn-full btn-lg" onclick="closeCart()">
      Finalizar Pedido
    </a>
    <button class="btn btn-ghost btn-full" onclick="Cart.clear()">
      Limpar carrinho
    </button>
  `;

  // Lazy load imagens no carrinho
  initLazyImages(itemsEl);
}

// ============================================================
// CONTROLES DE ABERTURA/FECHAMENTO
// ============================================================
function openCart() {
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// Eventos
window.addEventListener('cartUpdated', renderCart);
document.addEventListener('DOMContentLoaded', () => {
  renderCart();

  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
});