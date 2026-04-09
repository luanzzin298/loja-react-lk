import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false); // Estado para alternar Telas
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (isRegistering) {
      // LÓGICA DE CADASTRO
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setMessage({ type: 'error', text: error.message });
      } else {
        setMessage({ 
          type: 'success', 
          text: 'Conta criada! Se o e-mail de confirmação estiver ativo, verifique sua caixa de entrada.' 
        });
      }
    } else {
      // LÓGICA DE LOGIN
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage({ type: 'error', text: 'Credenciais inválidas ou e-mail não confirmado.' });
      }
    }
    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-glass-box">
        <div className="login-header">
          <svg className="login-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2>Mercado Irmãos <span>L&K</span></h2>
          <p>{isRegistering ? 'Crie sua nova conta' : 'Acesso restrito ao sistema'}</p>
        </div>

        <form onSubmit={handleAuth} className="login-form">
          {message.text && (
            <div className={`login-alert ${message.type}`}>
              {message.text}
            </div>
          )}
          
          <div className="input-group">
            <label>E-mail</label>
            <input 
              type="email" 
              placeholder="seu@email.com"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="input-group">
            <label>Senha</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Processando...' : (isRegistering ? 'Cadastrar Usuário' : 'Entrar no Sistema')}
          </button>
        </form>

        <div className="login-toggle">
          {isRegistering ? (
            <p>Já tem uma conta? <button onClick={() => setIsRegistering(false)}>Faça Login</button></p>
          ) : (
            <p>Não tem acesso? <button onClick={() => setIsRegistering(true)}>Novo Usuário</button></p>
          )}
        </div>

        <div className="login-footer">
          Desenvolvido por Luan e Kauã
        </div>
      </div>
    </div>
  );
}