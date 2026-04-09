import { useState } from 'react';
import { supabase } from '../lib/supabase';
import Swal from 'sweetalert2';

export default function ProductForm({ onProductAdded }) {
  const initialState = { codigo: '', nome: '', preco: '', estoque: '', observacao: '' };
  const [formData, setFormData] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const codigoFormatado = formData.codigo.trim();
      const quantidadeAdicionada = parseInt(formData.estoque, 10);

      // 1. Verifica se o produto já existe
      const { data: existingProduct } = await supabase
        .from('produtos')
        .select('*')
        .eq('codigo', codigoFormatado)
        .maybeSingle();

      const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });

      if (existingProduct) {
        // 2A. Reposição: Soma estoque atual + novo
        const { error } = await supabase
          .from('produtos')
          .update({
            estoque: existingProduct.estoque + quantidadeAdicionada,
            preco: parseFloat(formData.preco) // Atualiza o preço também
          })
          .eq('codigo', codigoFormatado);
        if (error) throw error;
        Toast.fire({ icon: 'success', title: 'Estoque atualizado!' });
      } else {
        // 2B. Cadastro Novo
        const { error } = await supabase.from('produtos').insert([{
          ...formData,
          preco: parseFloat(formData.preco),
          estoque: quantidadeAdicionada
        }]);
        if (error) throw error;
        Toast.fire({ icon: 'success', title: 'Produto cadastrado!' });
      }

      setFormData(initialState);
      if (onProductAdded) onProductAdded();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Erro', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-container">
      <header className="section-header"><h2>Novo Produto / Reposição</h2></header>
      <form onSubmit={handleSubmit} className="professional-form">
        <div className="form-row-grid">
          <div className="input-group">
            <label>Código do Produto</label>
            <input name="codigo" value={formData.codigo} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>Nome do Produto</label>
            <input name="nome" value={formData.nome} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-grid">
          <div className="input-group">
            <label>Preço</label>
            <input name="preco" type="number" step="0.01" value={formData.preco} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>Quantidade</label>
            <input name="estoque" type="number" value={formData.estoque} onChange={handleChange} required />
          </div>
        </div>
        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar / Repor Estoque'}
        </button>
      </form>
    </div>
  );
}