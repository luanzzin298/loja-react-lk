import { createContext, useState, useEffect, useMemo, useContext } from 'react';

// Criamos o context
export const CartContext = createContext();

/**
 * Hook personalizado para facilitar o uso do Contexto
 * Evita ter que importar useContext e CartContext em todo arquivo
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart deve ser usado dentro de um CartProvider');
  }
  return context;
};

export function CartProvider({ children }) {
  // Inicializa o estado buscando do LocalStorage para persistência
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('@MarketFlow:cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Persiste o carrinho sempre que ele mudar
  useEffect(() => {
    localStorage.setItem('@MarketFlow:cart', JSON.stringify(cart));
  }, [cart]);

  /**
   * Cálculos derivados usando useMemo (Otimização de Performance)
   * O total é recalculado apenas quando o 'cart' muda.
   */
  const { total, totalItems } = useMemo(() => {
    const values = cart.reduce(
      (acc, item) => {
        acc.total += item.preco * item.quantidade;
        acc.totalItems += item.quantidade;
        return acc;
      },
      { total: 0, totalItems: 0 }
    );
    return values;
  }, [cart]);

  // Adicionar Item
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        // Validação básica de estoque (opcional aqui, mas boa prática)
        if (existingItem.quantidade >= product.estoque) return prevCart;

        return prevCart.map((item) =>
          item.id === product.id 
            ? { ...item, quantidade: item.quantidade + 1 } 
            : item
        );
      }
      
      return [...prevCart, { ...product, quantidade: 1 }];
    });
  };

  // Remover ou decrementar
  const removeFromCart = (productId) => {
    setCart((prevCart) => {
      const item = prevCart.find((i) => i.id === productId);
      if (!item) return prevCart;

      if (item.quantidade > 1) {
        return prevCart.map((i) =>
          i.id === productId ? { ...i, quantidade: i.quantidade - 1 } : i
        );
      }

      return prevCart.filter((i) => i.id !== productId);
    });
  };

  // Remover item completamente (Independente da quantidade)
  const deleteItem = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Objeto de valor exposto no Contexto
  const value = {
    cart,
    total,
    totalItems,
    addToCart,
    removeFromCart,
    deleteItem,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}