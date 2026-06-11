// ============================================================
// supabase.js — Configuração e cliente Supabase
// ============================================================

// ⚠️ SUBSTITUA com seus valores reais do Supabase Dashboard
const SUPABASE_URL = 'https://SEU_PROJETO.supabase.co';
const SUPABASE_ANON_KEY = 'SUA_ANON_KEY_AQUI';

// Importa cliente via CDN (adicionar no HTML antes deste script)
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

let _supabase = null;

function getSupabase() {
  if (_supabase) return _supabase;
  if (typeof window.supabase === 'undefined') {
    console.error('Supabase SDK não carregado. Adicione o script CDN no HTML.');
    return null;
  }
  _supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return _supabase;
}

// Exporta como global
window.SupabaseClient = getSupabase;

// ============================================================
// HELPERS DE AUTENTICAÇÃO
// ============================================================
const Auth = {
  async signUp(email, password, nome, telefone) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw error;

    // Cria perfil na tabela users
    if (data.user) {
      await sb.from('users').insert({
        id: data.user.id,
        nome,
        email,
        telefone: telefone || null
      });
    }
    return data;
  },

  async signIn(email, password) {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const sb = getSupabase();
    const { error } = await sb.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email) {
    const sb = getSupabase();
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login.html?reset=true`
    });
    if (error) throw error;
  },

  async getUser() {
    const sb = getSupabase();
    const { data: { user } } = await sb.auth.getUser();
    return user;
  },

  onAuthChange(callback) {
    const sb = getSupabase();
    return sb.auth.onAuthStateChange(callback);
  }
};

window.Auth = Auth;

// ============================================================
// HELPERS DE PRODUTOS
// ============================================================
const Products = {
  async getAll({ categoria, busca, ordenar, page = 1, perPage = 12 } = {}) {
    const sb = getSupabase();
    let query = sb
      .from('products')
      .select(`*, categories(nome, slug)`, { count: 'exact' })
      .eq('ativo', true);

    if (categoria) query = query.eq('categories.slug', categoria);
    if (busca) query = query.ilike('nome', `%${busca}%`);

    switch (ordenar) {
      case 'preco_asc':  query = query.order('preco', { ascending: true }); break;
      case 'preco_desc': query = query.order('preco', { ascending: false }); break;
      case 'novos':      query = query.order('created_at', { ascending: false }); break;
      default:           query = query.order('created_at', { ascending: false });
    }

    const from = (page - 1) * perPage;
    query = query.range(from, from + perPage - 1);

    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count, pages: Math.ceil(count / perPage) };
  },

  async getById(id) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('products')
      .select('*, categories(nome, slug)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async getBySlug(slug) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('products')
      .select('*, categories(nome, slug)')
      .eq('slug', slug)
      .eq('ativo', true)
      .single();
    if (error) throw error;
    return data;
  },

  async getFeatured(limit = 8) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('products')
      .select('*, categories(nome, slug)')
      .eq('ativo', true)
      .eq('destaque', true)
      .limit(limit);
    if (error) throw error;
    return data;
  },

  async getRecent(limit = 8) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('products')
      .select('*, categories(nome, slug)')
      .eq('ativo', true)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
};

window.Products = Products;

// ============================================================
// HELPERS DE PEDIDOS
// ============================================================
const Orders = {
  async create(orderData, items) {
    const sb = getSupabase();

    // Insere pedido
    const { data: order, error: orderError } = await sb
      .from('orders')
      .insert(orderData)
      .select()
      .single();
    if (orderError) throw orderError;

    // Insere itens
    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.id,
      nome_produto: item.nome,
      quantidade: item.quantidade,
      preco: item.preco,
      tamanho: item.tamanho || null,
      cor: item.cor || null
    }));

    const { error: itemsError } = await sb.from('order_items').insert(orderItems);
    if (itemsError) throw itemsError;

    // Decrementa estoque
    for (const item of items) {
      await sb.rpc('decrement_stock', {
        product_id: item.id,
        amount: item.quantidade
      });
    }

    return order;
  },

  async getByUser(userId) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('orders')
      .select('*, order_items(*, products(nome, imagens))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
};

window.Orders = Orders;

// ============================================================
// HELPERS DE CATEGORIAS
// ============================================================
const Categories = {
  async getAll() {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .eq('ativo', true)
      .order('nome');
    if (error) throw error;
    return data;
  }
};

window.Categories = Categories;

// ============================================================
// HELPERS DE NEWSLETTER
// ============================================================
const Newsletter = {
  async subscribe(email) {
    const sb = getSupabase();
    const { error } = await sb.from('newsletter').insert({ email });
    if (error && error.code === '23505') throw new Error('E-mail já cadastrado.');
    if (error) throw error;
  }
};

window.Newsletter = Newsletter;