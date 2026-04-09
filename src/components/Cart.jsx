import { useState } from 'react';
import Swal from 'sweetalert2';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabase';

export default function Cart({ onVendaConcluida }) {
  const { cart, total, totalItems, clearCart, removeFromCart, addToCart, deleteItem } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Novos estados para pagamento
  const [metodoSelecionado, setMetodoSelecionado] = useState('pix');
  const [parcelas, setParcelas] = useState(1);

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const handleFinalizarVenda = async () => {
    if (cart.length === 0) return;
    
    setIsProcessing(true);
    try {
      // Atualiza o estoque no banco
      const updates = cart.map(item => {
        return supabase
          .from('produtos')
          .update({ estoque: item.estoque - item.quantidade })
          .eq('id', item.id);
      });

      await Promise.all(updates);

      // Monta a mensagem de sucesso dependendo do método
      let msgPagamento = `Pagamento via ${metodoSelecionado.toUpperCase()} registrado.`;
      if (metodoSelecionado === 'credito') {
        msgPagamento = `Pagamento via CRÉDITO (${parcelas}x de ${formatCurrency(total / parcelas)}) registrado.`;
      }

      Swal.fire({ 
        icon: 'success', 
        title: 'Venda Concluída!', 
        text: msgPagamento,
        confirmButtonColor: '#4f46e5'
      });
      
      clearCart();
      setParcelas(1); // Reseta as parcelas
      if (onVendaConcluida) onVendaConcluida();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro ao processar', confirmButtonColor: '#ef4444' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="sticky-wrapper">
      <div className="cart-header">
        <h2>Carrinho ({totalItems})</h2>
        {cart.length > 0 && (
          <button className="btn-clear-cart" onClick={clearCart}>
            🗑️ Limpar
          </button>
        )}
      </div>
      
      {cart.length === 0 ? (
        <div className="empty-cart-state">
          <span className="empty-icon">🛒</span>
          <p>Seu carrinho está vazio</p>
        </div>
      ) : (
        <ul className="cart-list">
          {cart.map(item => (
            <li key={item.id} className="cart-item">
              <div className="item-details">
                <span className="item-name">{item.nome}</span>
                <span className="item-subtotal">{formatCurrency(item.preco * item.quantidade)}</span>
              </div>
              
              <div className="item-controls">
                <div className="qty-selector">
                  <button className="qty-btn" onClick={() => removeFromCart(item.id)}>-</button>
                  <span>{item.quantidade}</span>
                  <button className="qty-btn" onClick={() => addToCart(item)} disabled={item.quantidade >= item.estoque}>+</button>
                </div>
                
                <button className="btn-delete" onClick={() => deleteItem(item.id)} title="Remover item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="cart-footer">
        {cart.length > 0 && (
          <div className="payment-section">
            <h4>Forma de Pagamento</h4>
            
            {/* Grid agora com 4 opções em 2 colunas */}
            <div className="payment-grid payment-grid-2x2">
              <div 
                className={`payment-card ${metodoSelecionado === 'pix' ? 'selected' : ''}`}
                onClick={() => setMetodoSelecionado('pix')}
              >
                <span className="payment-icon">💠</span>
                <span className="payment-name">PIX</span>
              </div>
              <div 
                className={`payment-card ${metodoSelecionado === 'credito' ? 'selected' : ''}`}
                onClick={() => { setMetodoSelecionado('credito'); setParcelas(1); }}
              >
                <span className="payment-icon">💳</span>
                <span className="payment-name">Crédito</span>
              </div>
              <div 
                className={`payment-card ${metodoSelecionado === 'debito' ? 'selected' : ''}`}
                onClick={() => setMetodoSelecionado('debito')}
              >
                <span className="payment-icon">💳</span>
                <span className="payment-name">Débito</span>
              </div>
              <div 
                className={`payment-card ${metodoSelecionado === 'dinheiro' ? 'selected' : ''}`}
                onClick={() => setMetodoSelecionado('dinheiro')}
              >
                <span className="payment-icon">💵</span>
                <span className="payment-name">Dinheiro</span>
              </div>
            </div>

            {/* ÁREA DINÂMICA: Exibe opções dependendo do método selecionado */}
            <div className="payment-dynamic-area">
              
              {/* Opções PIX */}
              {metodoSelecionado === 'pix' && (
                <div className="pix-details animate-in">
                  <div className="qr-code-box">
                    {/* Imagem gerada via API usando o valor da compra como exemplo */}
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=00020126580014BR.GOV.BCB.PIX0136suachavepix@email.com5204000053039865404${total.toFixed(2)}5802BR5913Seu Nome6008SuaCidade62070503***6304`} 
                      alt="QR Code PIX" 
                    />
                  </div>
                  <p className="pix-instruction">Escaneie para pagar <strong>{formatCurrency(total)}</strong></p>
                </div>
              )}

              {/* Opções Crédito (Parcelas) */}
              {metodoSelecionado === 'credito' && (
                <div className="credito-details animate-in">
                  <label>Quantidade de Parcelas</label>
                  <select 
                    value={parcelas} 
                    onChange={(e) => setParcelas(Number(e.target.value))}
                    className="installments-select"
                  >
                    {[...Array(12)].map((_, i) => {
                      const num = i + 1;
                      const valorParcela = total / num;
                      return (
                        <option key={num} value={num}>
                          {num}x de {formatCurrency(valorParcela)} {num === 1 ? '(À vista)' : 'sem juros'}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
            </div>
            
          </div>
        )}

        <div className="total-row">
          <span>Total</span>
          <span className="total-amount">{formatCurrency(total)}</span>
        </div>
        
        <button 
          className="btn-submit" 
          onClick={handleFinalizarVenda} 
          disabled={cart.length === 0 || isProcessing}
        >
          {isProcessing ? (
             <>
               <span className="spinner"></span>
               Processando...
             </>
          ) : (
            'Finalizar Venda'
          )}
        </button>
      </div>
    </div>
  );
}