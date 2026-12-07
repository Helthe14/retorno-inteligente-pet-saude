import React from 'react';
import { Appointment } from '../types';
import { getTodayDateString } from '../services/calendarService';
import {
  Search,
  Calendar,
  Trash2,
  ChevronRight,
  MapPin,
  AlertCircle,
  Clock,
} from 'lucide-react';

interface HistoryListProps {
  appointments: Appointment[];
  onSelectAppointment: (appointment: Appointment) => void;
  onDeleteAppointment: (id: string) => void;
}

export default function HistoryList({
  appointments,
  onSelectAppointment,
  onDeleteAppointment,
}: HistoryListProps) {
  const [search, setSearch] = React.useState('');
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const filtered = appointments.filter((app) => {
    const q = search.toLowerCase();
    return (
      app.patientName.toLowerCase().includes(q) ||
      (app.title || '').toLowerCase().includes(q) ||
      (app.location || '').toLowerCase().includes(q) ||
      (app.establishment || '').toLowerCase().includes(q)
    );
  });

  const todayStr = getTodayDateString();
  const totalCount = appointments.length;
  const upcomingCount = appointments.filter((a) => a.date && a.date >= todayStr).length;

  const formatDateLabel = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="space-y-6">
      {/* Search and Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-sans">
            Painel de Lembretes Gerados
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            Histórico local dos cartões de retorno gerados neste navegador.
          </p>
        </div>

        {/* Quick Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nome, local..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Real local-only metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">
              Total de Lembretes Gerados
            </span>
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono mt-1 block">
              {totalCount}
            </span>
          </div>
          <div className="p-2.5 bg-[#044C8C]/10 dark:bg-[#1D92D1]/15 text-[#044C8C] dark:text-[#1D92D1] rounded-xl">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">
              Com Data Hoje ou Futura
            </span>
            <span className="text-2xl font-bold text-teal-700 dark:text-teal-400 font-mono mt-1 block">
              {upcomingCount}
            </span>
          </div>
          <div className="p-2.5 bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 rounded-xl">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400 space-y-2">
            <AlertCircle className="h-8 w-8 text-slate-300 dark:text-slate-700 mx-auto" />
            <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-200">
              Nenhum lembrete encontrado
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {search
                ? 'Tente buscar com termos diferentes ou limpe o campo de pesquisa.'
                : 'Os cartões de retorno gerados neste dispositivo aparecerão listados aqui.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((app) => {
              const isConfirming = confirmDeleteId === app.id;
              return (
                <div
                  key={app.id}
                  className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Left block Info */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 break-words">
                        {app.patientName}
                      </h4>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                        {app.title}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#044C8C] dark:text-[#1D92D1] shrink-0" />
                        <span>
                          {formatDateLabel(app.date)} às {app.time}
                        </span>
                      </span>
                      {app.location && (
                        <span className="flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                          <span className="break-words">{app.location}</span>
                        </span>
                      )}
                    </div>

                    {app.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 break-words italic">
                        &quot;{app.notes}&quot;
                      </p>
                    )}
                  </div>

                  {/* Right block: QR trigger & inline Delete confirmation */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-2.5 py-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAppointment(app.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[11px] font-bold text-white bg-red-600 hover:bg-red-700 px-2 py-1 rounded-lg cursor-pointer transition-colors"
                        >
                          Remover
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 px-2 py-1 rounded-lg cursor-pointer transition-colors"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onSelectAppointment(app)}
                          className="px-3 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#044C8C] dark:hover:text-[#1D92D1] bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                          title="Ver QR Code do paciente"
                        >
                          <span>QR Code</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(app.id)}
                          className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          title="Remover do histórico local"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
