// @ts-nocheck
const PLACEHOLDER_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='533'%3E%3Crect width='400' height='533' fill='%23f5e6ea'/%3E%3C/svg%3E";
// ============================================================
// checkout.js — Lógica da página de checkout
// ============================================================

const FRETE_VALORES = { pac: 18.90, sedex: 32.90 };
let freteAtual = 'pac';
let freteValor = FRETE_VALORES.pac;

const Checkout = {

  // ---- INIT ----
  init() {
    this.renderSummary();
    this.setupMasks();
    this.checkEmpty();
  },

  checkEmpty() {
    const items = Cart.get();
    if (items.length === 0) {
      document.getElementById('checkoutForms').innerHTML = `
        <div style="text-align:center;padding:var(--space-20) var(--space-8)">
          <p style="font-size:var(--text-5xl);margin-bottom:var(--space-4)">🛒</p>
          <h2 style="font-family:var(--font-display);font-size:var(--text-3xl);margin-bottom:var(--space-4)">Seu carrinho está vazio</h2>
          <p style="color:var(--cinza-texto);margin-bottom:var(--space-8)">Adicione produtos antes de finalizar o pedido.</p>
          <a href="/produtos.html" class="btn btn-primary btn-lg">Ver Produtos</a>
        </div>`;
    }
  },

  // ---- RESUMO ----
  renderSummary() {
    const items = Cart.get();
    const summaryEl = document.getElementById('summaryItems');
    if (!summaryEl) return;

    summaryEl.innerHTML = items.map(item => `
      <div class="order-item">
        <img class="order-item__image"
          src="${item.imagem}"
          alt="${item.nome}"
          onerror="this.src=PLACEHOLDER_IMG">
        <div>
          <p class="order-item__name">${item.nome}</p>
          <p class="order-item__variant">
            ${[item.tamanho && `Tam: ${item.tamanho}`, item.cor && `Cor: ${item.cor}`].filter(Boolean).join(' · ') || 'Sem variante'}
          </p>
          <span class="order-item__qty-badge">x${item.quantidade}</span>
        </div>
        <p class="order-item__price">${formatCurrency(item.preco * item.quantidade)}</p>
      </div>
    `).join('') || '<p style="text-align:center;color:var(--cinza-texto);font-size:var(--text-sm)">Nenhum item</p>';

    this.updateTotals();
  },

  updateTotals() {
    const subtotal = Cart.subtotal();
    const total = subtotal + freteValor;
    const el = id => document.getElementById(id);

    if (el('summarySubtotal')) el('summarySubtotal').textContent = formatCurrency(subtotal);
    if (el('summaryFrete'))    el('summaryFrete').textContent = freteValor === 0 ? 'Grátis' : formatCurrency(freteValor);
    if (el('summaryTotal'))    el('summaryTotal').textContent = formatCurrency(total);
  },

  selectFrete(input) {
    freteAtual = input.value;
    freteValor = FRETE_VALORES[freteAtual] || 0;
    document.querySelectorAll('.frete-option').forEach(el => {
      el.classList.toggle('selected', el.querySelector('input').value === freteAtual);
    });
    this.updateTotals();
  },

  // ---- CEP ----
  async buscarCep() {
    const cep = document.getElementById('inputCep')?.value.replace(/\D/g, '');
    if (cep.length !== 8) { this.setError('erroCep', 'CEP inválido.'); return; }
    this.setError('erroCep', '');

    const btn = document.getElementById('btnBuscarCep');
    btn.disabled = true;
    btn.textContent = 'Buscando...';

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (data.erro) { this.setError('erroCep', 'CEP não encontrado.'); return; }

      this.setField('inputEndereco', data.logradouro);
      this.setField('inputBairro', data.bairro);
      this.setField('inputCidade', data.localidade);
      this.setField('inputEstado', data.uf);
      document.getElementById('inputNumero')?.focus();
    } catch {
      this.setError('erroCep', 'Erro ao buscar CEP. Preencha manualmente.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Buscar';
    }
  },

  setField(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
  },

  setError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  },

  // ---- MÁSCARAS ----
  setupMasks() {
    const cepInput = document.getElementById('inputCep');
    if (cepInput) {
      cepInput.addEventListener('input', e => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 8);
        if (v.length > 5) v = v.slice(0,5) + '-' + v.slice(5);
        e.target.value = v;
      });
      cepInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') this.buscarCep();
      });
    }

    const telInput = document.getElementById('inputTelefone');
    if (telInput) {
      telInput.addEventListener('input', e => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 11);
        if (v.length >= 7) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
        else if (v.length >= 3) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
        e.target.value = v;
      });
    }
  },

  // ---- VALIDAÇÃO ----
  validar() {
    const campos = [
      { id: 'inputNome',      erroId: 'erroNome',      label: 'Nome' },
      { id: 'inputSobrenome', erroId: 'erroSobrenome', label: 'Sobrenome' },
      { id: 'inputEmail',     erroId: 'erroEmail',     label: 'E-mail', type: 'email' },
      { id: 'inputTelefone',  erroId: 'erroTelefone',  label: 'Telefone' },
      { id: 'inputCep',       erroId: 'erroCep',       label: 'CEP' },
      { id: 'inputEndereco',  erroId: 'erroEndereco',  label: 'Endereço' },
      { id: 'inputNumero',    erroId: 'erroNumero',    label: 'Número' },
      { id: 'inputBairro',    erroId: 'erroBairro',    label: 'Bairro' },
      { id: 'inputCidade',    erroId: 'erroCidade',    label: 'Cidade' },
      { id: 'inputEstado',    erroId: 'erroEstado',    label: 'Estado' },
    ];

    let valido = true;
    campos.forEach(c => {
      const el = document.getElementById(c.id);
      const val = el?.value?.trim();
      this.setError(c.erroId, '');

      if (!val) {
        this.setError(c.erroId, `${c.label} é obrigatório.`);
        el?.classList.add('error');
        valido = false;
      } else if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        this.setError(c.erroId, 'E-mail inválido.');
        el?.classList.add('error');
        valido = false;
      } else {
        el?.classList.remove('error');
      }
    });

    return valido;
  },

  // ---- FINALIZAR ----
  async finalizar() {
    if (!this.validar()) {
      Toast.show('Preencha todos os campos obrigatórios.', 'error');
      document.querySelector('.form-input.error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const items = Cart.get();
    if (items.length === 0) {
      Toast.show('Seu carrinho está vazio.', 'error');
      return;
    }

    const dados = {
      nome:        `${document.getElementById('inputNome').value.trim()} ${document.getElementById('inputSobrenome').value.trim()}`,
      email:       document.getElementById('inputEmail').value.trim(),
      telefone:    document.getElementById('inputTelefone').value.trim(),
      cep:         document.getElementById('inputCep').value.trim(),
      endereco:    document.getElementById('inputEndereco').value.trim(),
      numero:      document.getElementById('inputNumero').value.trim(),
      complemento: document.getElementById('inputComplemento').value.trim(),
      bairro:      document.getElementById('inputBairro').value.trim(),
      cidade:      document.getElementById('inputCidade').value.trim(),
      estado:      document.getElementById('inputEstado').value.trim(),
      frete:       freteAtual.toUpperCase(),
      frete_valor: freteValor,
    };

    // INTEGRAÇÃO SUPABASE AQUI — salvar pedido antes de redirecionar
    // try {
    //   const order = await Orders.create({ user_id: null, ...dados, total: Cart.subtotal() + freteValor }, items);
    //   console.log('Pedido salvo:', order.id);
    // } catch (err) { console.error('Erro ao salvar pedido:', err); }

    // Montar mensagem WhatsApp
    const linhasProdutos = items.map(i =>
      `• ${i.nome}${i.tamanho ? ` (Tam: ${i.tamanho})` : ''}${i.cor ? ` / ${i.cor}` : ''} x${i.quantidade} — ${formatCurrency(i.preco * i.quantidade)}`
    ).join('\n');

    const total = formatCurrency(Cart.subtotal() + freteValor);

    const mensagem = `Olá! Gostaria de realizar um pedido 🛍️

*Produtos:*
${linhasProdutos}

*Frete:* ${dados.frete} — ${formatCurrency(freteValor)}
*Total: ${total}*

*Dados para entrega:*
Nome: ${dados.nome}
Telefone: ${dados.telefone}
E-mail: ${dados.email}
Endereço: ${dados.endereco}, ${dados.numero}${dados.complemento ? ` — ${dados.complemento}` : ''}
Bairro: ${dados.bairro} — ${dados.cidade}/${dados.estado}
CEP: ${dados.cep}`;

    const btn = document.getElementById('btnFinalizar');
    btn.disabled = true;
    btn.textContent = 'Abrindo WhatsApp...';

    // Aguarda um instante para o usuário ver o feedback
    setTimeout(() => {
      // INTEGRAÇÃO MERCADO PAGO AQUI — redirecionar para pagamento online
      window.open(
        `https://wa.me/5521966179458?text=${encodeURIComponent(mensagem)}`,
        '_blank'
      );

      // Limpa carrinho e redireciona para confirmação
      Cart.clear();
      window.location.href = 'checkout-sucesso.html';
    }, 800);
  }
};

window.Checkout = Checkout;

document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('cartUpdated', () => Checkout.renderSummary());
  Checkout.init();
});