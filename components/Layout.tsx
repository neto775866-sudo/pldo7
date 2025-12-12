import React from 'react';
import { LogOut } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  username?: string;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, username, onLogout }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans">
      {/* Spanish Flag Stripe Top */}
      <div className="h-2 w-full bg-red-600"></div>
      <div className="h-4 w-full bg-yellow-400"></div>
      <div className="h-2 w-full bg-red-600"></div>

      {/* Header */}
      <header className="bg-slate-800 border-b border-red-900/50 p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* Bull/Spain inspired simple logo representation */}
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center border-2 border-yellow-400 shadow-[0_0_10px_rgba(239,68,68,0.5)]">
               <span className="text-2xl font-bold text-yellow-100">E</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">
                <span className="text-red-500">ESPANHA</span>
              </h1>
              <p className="text-xs text-yellow-500 font-semibold tracking-wider uppercase">Controle Financeiro</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {username && (
              <>
                <div className="hidden md:block text-right">
                  <p className="text-sm text-slate-400">Olá,</p>
                  <p className="font-semibold text-yellow-500">{username}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-red-900/30 rounded-full transition-colors text-red-400 hover:text-red-200"
                  title="Sair"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full p-4 md:p-6 space-y-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} ESPANHA. Força e Tradição.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;