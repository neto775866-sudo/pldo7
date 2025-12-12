import React, { useState } from 'react';
import { saveUser, getUserByUsername, setCurrentUserId } from '../storage';
import { User } from '../types';

interface AuthProps {
  onLoginSuccess: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const user = getUserByUsername(username);
      if (user && user.passwordHash === password) { // Simple "hash" comparison
        setCurrentUserId(user.id);
        onLoginSuccess(user);
      } else {
        setError('Credenciais inválidas. Tente novamente ou crie uma conta.');
      }
    } else {
      if (getUserByUsername(username)) {
        setError('Este nome de usuário já existe.');
        return;
      }
      
      const newUser: User = {
        id: crypto.randomUUID(),
        username,
        passwordHash: password,
        settings: { weeklyCost: 500, paymentDay: 1 } // Default Monday, 500
      };
      
      saveUser(newUser);
      setCurrentUserId(newUser.id);
      onLoginSuccess(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-2 bg-red-600"></div>
      <div className="absolute top-2 left-0 w-full h-4 bg-yellow-400"></div>
      <div className="absolute top-6 left-0 w-full h-2 bg-red-600"></div>

      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700 relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center border-4 border-yellow-400 shadow-lg mx-auto mb-4">
             <span className="text-4xl font-bold text-yellow-100">E</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2"><span className="text-red-500">ESPANHA</span></h1>
          <p className="text-slate-400 text-sm uppercase tracking-widest">Acesso ao Sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Usuário</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg p-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              placeholder="Digite seu usuário"
            />
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg p-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-900 text-red-300 text-sm rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition-all transform hover:scale-[1.02]"
          >
            {isLogin ? 'Entrar no Sistema' : 'Criar Nova Conta'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-yellow-500 hover:text-yellow-400 text-sm font-medium transition-colors"
          >
            {isLogin ? 'Não tem conta? Crie agora' : 'Já tem conta? Faça login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;