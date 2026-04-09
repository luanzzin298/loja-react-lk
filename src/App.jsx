import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';
import { CartProvider } from './context/CartContext';

// Componentes
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import Login from './components/Login'; // <-- Novo Componente

// Estilos
import './styles.css';

/**
 * Root Component - MarketFlow Dashboard
 */
export default function App() {
  // --- ESTADOS DE AUTENTICAÇÃO ---
  const [session, setSession] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // --- ESTADOS DE PRODUTOS ---
  const [produtos, setProdutos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Gerenciamento de Sessão (Login/Logout)
  useEffect(() => {
    // Verifica a sessão inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthLoading(false);
    });

    // Escuta mudanças de auth (login, logout, token expirado)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Fetch centralizado
  const fetchProdutos = useCallback(async () => {
    // Só busca produtos se estiver logado
    if (!session) return; 

    try {
      setIsLoading(true);
      setError(null);

      const { data, error: supabaseError } = await supabase
        .from('produtos')
        .select('*')
        .order('nome', { ascending: true });

      if (supabaseError) throw supabaseError;

      setProdutos(data || []);
    } catch (err) {
      console.error('[FETCH_ERROR]:', err.message);
      setError('Não foi possível carregar o inventário. Tente novamente mais tarde.');
    } finally {
      setIsLoading(false);
    }
  }, [session]); // Depende da sessão agora

  // 3. Lifecycle dos Produtos
  useEffect(() => {
    if (session) {
      fetchProdutos();
    }
  }, [session, fetchProdutos]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // --- RENDERIZAÇÃO CONDICIONAL ---
  if (isAuthLoading) {
    return <div className="loading-screen">Carregando sistema...</div>;
  }

  if (!session) {
    return <Login />;
  }

  // --- RENDERIZAÇÃO DO DASHBOARD (Logado) ---
  return (
    <CartProvider>
      <div className="app-wrapper">
        <nav className="navbar">
          <div className="navbar-container">
            <div className="brand">
              <svg 
                className="header-logo-icon" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5"
              >
                <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <div className="brand-text">
                <h1>Mercado Irmãos <span>L&K</span></h1>
                <span className="brand-tag">Desenvolvido por Luan e Kauã</span>
              </div>
            </div>
            
            {/* NOVO: Botão de Sair no cabeçalho */}
            <div className="user-controls">
              <button onClick={handleLogout} className="btn-logout" title="Sair do sistema">
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Sair</span>
              </button>
            </div>
          </div>
        </nav>

        <main className="dashboard-grid">
          <div className="operations-area">
            <section className="dashboard-section animate-in">
              <div className="section-header">
                <span className="section-icon">➕</span>
                <h2>Gestão de Inventário</h2>
              </div>
              <div className="glass-container">
                <ProductForm onProductAdded={fetchProdutos} />
              </div>
            </section>

            <section className="dashboard-section animate-in delay-1 ">
              <div className="section-header">
                <span className="section-icon">📦</span>
                <h2>Produtos no Catálogo</h2>
                <button onClick={fetchProdutos} className="btn-refresh" title="Atualizar">
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>

              {error && (
                <div className="error-alert">
                  <p>{error}</p>
                </div>
              )}

              <div className="list-container">
                <ProductList produtos={produtos} loading={isLoading} />
              </div>
            </section>
          </div>

          <aside className="checkout-area">
            <div className="sticky-wrapper">
              <Cart onVendaConcluida={fetchProdutos} />
            </div>
          </aside>
        </main>
      </div>
    </CartProvider>
  );
}