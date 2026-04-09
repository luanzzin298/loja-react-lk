import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext'; // Ajuste o caminho se necessário

export default function ProductList({ produtos, termoBusca = '' }) {
  // Puxando a função correta (em inglês, igual está no seu CartContext)
  const { addToCart } = useContext(CartContext); 

  // Filtra os produtos pelo Nome ou pelo Código
  const produtosFiltrados = produtos.filter((produto) => {
    const busca = termoBusca.toLowerCase();
    const nomeBate = produto.nome.toLowerCase().includes(busca);
    const codigoBate = produto.codigo && produto.codigo.toLowerCase().includes(busca);
    
    return nomeBate || codigoBate;
  });

  return (
    <div className="product-list-container">
      {/* Verifica se tem produtos após o filtro */}
      {produtosFiltrados.length > 0 ? (
        <div className="products-grid">
          {produtosFiltrados.map((produto) => {
            const isEsgotado = produto.estoque <= 0;

            return (
              <div key={produto.id} className="product-item-card glass-card animate-in">
                
                <div className="product-main-details">
                  {/* Código Discreto */}
                  <span className="product-code-discreet">
                    {produto.codigo ? `REF: ${produto.codigo}` : 'S/N'}
                  </span>
                  
                  <h3>{produto.nome}</h3>
                  <span className="product-price">
                    R$ {Number(produto.preco).toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <div className="product-meta">
                  <span className={`stock-badge ${!isEsgotado ? 'in' : 'out'}`}>
                    {!isEsgotado ? `${produto.estoque} em estoque` : 'Esgotado'}
                  </span>
                </div>

                {/* BOTÃO CORRIGIDO AQUI 👇 */}
                <button 
                  className="btn-add-cart"
                  onClick={() => addToCart(produto)} 
                  disabled={isEsgotado}
                >
                  {isEsgotado ? (
                    'Indisponível'
                  ) : (
                    <>
                      <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Adicionar
                    </>
                  )}
                </button>

              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State Profissional */
        <div className="no-results-state glass-card">
          <div className="empty-icon">🔍</div>
          <h3>Nenhum produto encontrado</h3>
          <p>
            Não encontramos resultados para "<strong>{termoBusca}</strong>".<br />
            <span>Verifique a ortografia ou limpe a busca para ver o catálogo completo.</span>
          </p>
        </div>
      )}
    </div>
  );
}