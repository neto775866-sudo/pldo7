import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';
import { Calendar, TrendingUp, TrendingDown, DollarSign, FileText, Settings as SettingsIcon, Trash2, Edit2, X, Check } from 'lucide-react';
import { WorkSession, UserSettings, DAYS_OF_WEEK } from '../types';
import { updateUserSettings } from '../storage';
import { generateWeeklyReport } from '../pdfService';

interface DashboardProps {
  userId: string;
  username: string;
  sessions: WorkSession[];
  settings: UserSettings;
  onSettingsChange: (newSettings: UserSettings) => void;
  onUpdateSession: (session: WorkSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  userId, 
  username, 
  sessions, 
  settings, 
  onSettingsChange,
  onUpdateSession,
  onDeleteSession
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempWeeklyCost, setTempWeeklyCost] = useState(settings.weeklyCost.toString());
  const [tempPaymentDay, setTempPaymentDay] = useState(settings.paymentDay);
  
  // Edit State
  const [editingSession, setEditingSession] = useState<WorkSession | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');

  // --- Calculations ---

  const todayStr = new Date().toISOString().split('T')[0];

  // Daily Totals for the last 7 days
  const last7DaysData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const daySessions = sessions.filter(s => s.date === dateStr);
      const total = daySessions.reduce((acc, curr) => acc + curr.amountEarned, 0);
      
      // Determine label (Day of week)
      const dayName = i === 0 ? 'Hoje' : DAYS_OF_WEEK[d.getDay()].substring(0, 3);

      data.push({
        date: dateStr,
        name: dayName,
        value: total,
        fullDay: DAYS_OF_WEEK[d.getDay()]
      });
    }
    return data;
  }, [sessions]);

  // Today's Stats
  const todaySessions = sessions.filter(s => s.date === todayStr);
  const todayTotal = todaySessions.reduce((acc, s) => acc + s.amountEarned, 0);
  const todayDuration = todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);

  // Week Analysis (Current Week starting Sunday)
  const currentWeekStart = new Date();
  currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay());
  const currentWeekStartStr = currentWeekStart.toISOString().split('T')[0];
  
  const currentWeekSessions = sessions.filter(s => s.date >= currentWeekStartStr);
  const currentWeekTotal = currentWeekSessions.reduce((acc, s) => acc + s.amountEarned, 0);
  const currentWeekProfit = currentWeekTotal - settings.weeklyCost;

  // Best/Worst Day in History
  const daysMap = sessions.reduce((acc, s) => {
    acc[s.date] = (acc[s.date] || 0) + s.amountEarned;
    return acc;
  }, {} as Record<string, number>);

  const bestDay = (Object.entries(daysMap) as [string, number][]).sort((a, b) => b[1] - a[1])[0];
  const worstDay = (Object.entries(daysMap) as [string, number][]).sort((a, b) => a[1] - b[1])[0];

  // Average
  const totalDays = Object.keys(daysMap).length;
  const grandTotal = (Object.values(daysMap) as number[]).reduce((a, b) => a + b, 0);
  const averageDaily = totalDays > 0 ? grandTotal / totalDays : 0;

  // Sorted sessions for history list (newest first)
  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [sessions]);

  // --- Handlers ---

  const handleSaveSettings = () => {
    const newSettings = {
      weeklyCost: parseFloat(tempWeeklyCost),
      paymentDay: tempPaymentDay
    };
    updateUserSettings(userId, newSettings);
    onSettingsChange(newSettings);
    setIsSettingsOpen(false);
  };

  const handleDownloadPDF = () => {
    // Generate report for current week view (Last 7 days simplified for this demo)
    const start = last7DaysData[0].date;
    const end = last7DaysData[6].date;
    const reportSessions = sessions.filter(s => s.date >= start && s.date <= end);
    const total = reportSessions.reduce((acc, s) => acc + s.amountEarned, 0);

    generateWeeklyReport(username, start, end, reportSessions, total, settings.weeklyCost);
  };

  const startEditing = (session: WorkSession) => {
    setEditingSession(session);
    setEditAmount(session.amountEarned.toString());
    setEditDate(session.date);
  };

  const saveEdit = () => {
    if (editingSession) {
      const updated = {
        ...editingSession,
        amountEarned: parseFloat(editAmount),
        date: editDate
      };
      onUpdateSession(updated);
      setEditingSession(null);
    }
  };

  const deleteItem = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro?')) {
      onDeleteSession(id);
    }
  };

  // Format Currency Helper
  const fmt = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  return (
    <div className="space-y-6">
      
      {/* Settings Panel Toggle */}
      <div className="flex justify-between items-center bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center gap-3">
          <Calendar className="text-red-500" />
          <div>
            <p className="text-sm text-slate-400">Dia de Pagamento Semanal</p>
            <p className="font-bold text-white">{DAYS_OF_WEEK[settings.paymentDay]}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm text-slate-400">Custo Fixo Semanal</p>
            <p className="font-bold text-red-400">{fmt(settings.weeklyCost)}</p>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            <SettingsIcon size={20} className="text-white" />
          </button>
        </div>
      </div>

      {isSettingsOpen && (
        <div className="bg-slate-800 p-6 rounded-lg border border-yellow-500/50 animation-fade-in">
          <h3 className="text-lg font-bold text-white mb-4">Configurar Custos Fixos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Valor Fixo Semanal (R$)</label>
              <input 
                type="number" 
                value={tempWeeklyCost} 
                onChange={e => setTempWeeklyCost(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Dia do Pagamento</label>
              <select 
                value={tempPaymentDay} 
                onChange={e => setTempPaymentDay(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white"
              >
                {DAYS_OF_WEEK.map((day, idx) => (
                  <option key={idx} value={idx}>{day}</option>
                ))}
              </select>
            </div>
          </div>
          <button 
            onClick={handleSaveSettings}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 px-4 rounded transition-colors w-full"
          >
            Salvar Configurações
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Today */}
        <div className="bg-slate-800 p-6 rounded-xl border-l-4 border-yellow-500 shadow-lg">
          <h3 className="text-slate-400 text-sm font-medium uppercase mb-2">Hoje ({DAYS_OF_WEEK[new Date().getDay()]})</h3>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-3xl font-bold text-white">{fmt(todayTotal)}</p>
              <p className="text-xs text-slate-500 mt-1">{Math.floor(todayDuration / 60)} min trabalhados</p>
            </div>
            <div className="bg-yellow-500/10 p-2 rounded-lg">
              <TrendingUp className="text-yellow-500" size={24} />
            </div>
          </div>
        </div>

        {/* Current Week Profit */}
        <div className="bg-slate-800 p-6 rounded-xl border-l-4 border-blue-500 shadow-lg">
          <h3 className="text-slate-400 text-sm font-medium uppercase mb-2">Lucro da Semana</h3>
          <div className="flex justify-between items-end">
            <div>
              <p className={`text-3xl font-bold ${currentWeekProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {fmt(currentWeekProfit)}
              </p>
              <p className="text-xs text-slate-500 mt-1">Bruto: {fmt(currentWeekTotal)} - Custo: {fmt(settings.weeklyCost)}</p>
            </div>
            <div className={`bg-opacity-10 p-2 rounded-lg ${currentWeekProfit >= 0 ? 'bg-green-500' : 'bg-red-500'}`}>
              <DollarSign className={currentWeekProfit >= 0 ? 'text-green-400' : 'text-red-400'} size={24} />
            </div>
          </div>
        </div>

        {/* Average */}
        <div className="bg-slate-800 p-6 rounded-xl border-l-4 border-purple-500 shadow-lg">
          <h3 className="text-slate-400 text-sm font-medium uppercase mb-2">Média Diária</h3>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-3xl font-bold text-white">{fmt(averageDaily)}</p>
              <p className="text-xs text-slate-500 mt-1">Baseado em {totalDays} dias ativos</p>
            </div>
            <div className="bg-purple-500/10 p-2 rounded-lg">
              <TrendingUp className="text-purple-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="w-2 h-6 bg-red-600 rounded-sm"></span>
            Desempenho (Últimos 7 dias)
          </h3>
          <button 
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors border border-slate-600 hover:border-slate-500"
          >
            <FileText size={16} />
            Baixar PDF
          </button>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7DaysData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
              <YAxis stroke="#94a3b8" tick={{fontSize: 12}} tickFormatter={(val) => `R$${val}`} />
              <Tooltip 
                cursor={{fill: '#1e293b'}}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                itemStyle={{ color: '#fbbf24' }}
                formatter={(value: number) => [fmt(value), 'Faturamento']}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {last7DaysData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.date === todayStr ? '#ef4444' : '#fbbf24'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed History List */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="w-2 h-6 bg-yellow-500 rounded-sm"></span>
            Histórico Detalhado
          </h3>
        </div>
        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-900 text-xs uppercase font-medium text-slate-500">
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Duração</th>
                <th className="px-6 py-4">Valor</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {sortedSessions.map((session) => (
                <tr key={session.id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(session.startTime).toLocaleDateString('pt-BR')}
                    <span className="block text-xs text-slate-500">
                      {new Date(session.startTime).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {Math.floor(session.durationSeconds / 3600)}h {Math.floor((session.durationSeconds % 3600) / 60)}m
                  </td>
                  <td className="px-6 py-4 font-bold text-white">
                    {fmt(session.amountEarned)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => startEditing(session)}
                        className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-full transition-colors"
                        title="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteItem(session.id)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sortedSessions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    Nenhum registro encontrado. Comece a trabalhar para ver seus dados aqui!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-800 rounded-lg border border-slate-600 w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-6">Editar Registro</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Data</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-8">
              <button
                onClick={() => setEditingSession(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={saveEdit}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg transition-colors"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm mb-1">Melhor Dia Registrado</p>
          <div className="flex justify-between items-center">
            <span className="text-green-400 text-xl font-bold">{bestDay ? fmt(bestDay[1]) : '---'}</span>
            <span className="text-slate-300 text-sm">{bestDay ? new Date(bestDay[0]).toLocaleDateString('pt-BR') : ''}</span>
          </div>
        </div>
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm mb-1">Pior Dia Registrado</p>
          <div className="flex justify-between items-center">
            <span className="text-red-400 text-xl font-bold">{worstDay ? fmt(worstDay[1]) : '---'}</span>
            <span className="text-slate-300 text-sm">{worstDay ? new Date(worstDay[0]).toLocaleDateString('pt-BR') : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;