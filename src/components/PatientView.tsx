import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Appointment } from '../types';
import {
  generateGoogleCalendarLink,
  generateICSEventContent,
  encodeAppointmentData,
  getConfiguredReminders,
  formatReminderLabel,
} from '../services/calendarService';
import InstitutionalNotice from './InstitutionalNotice';
import {
  Calendar,
  FileText,
  CloudDownload,
  Map,
  Share2,
  ExternalLink,
  Printer,
  Sun,
  Moon,
  Bell,
  Star,
} from 'lucide-react';

interface PatientViewProps {
  appointment: Appointment;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onBackToAdmin?: () => void;
  durationMinutes?: number;
}

export default function PatientView({
  appointment,
  darkMode,
  onToggleDarkMode,
  onBackToAdmin,
  durationMinutes = 30,
}: PatientViewProps) {
  const [copiedLink, setCopiedLink] = React.useState(false);

  const googleLink = generateGoogleCalendarLink(appointment, durationMinutes);
  const encodedParam = encodeAppointmentData(appointment);
  const cleanAppUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const patientCardUrl = `${cleanAppUrl}?p=${encodedParam}`;

  const handleDownloadICS = () => {
    try {
      const icsSnippet = generateICSEventContent(appointment, durationMinutes);
      const blob = new Blob([icsSnippet], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Retorno_${appointment.patientName.replace(/\s+/g, '_')}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to download system ICS', e);
    }
  };

  const formatLocaleDate = (dateStr: string): { formatted: string; dayName: string } => {
    if (!dateStr || !dateStr.includes('-')) {
      return { formatted: '--/--/----', dayName: 'Data inválida' };
    }
    try {
      const [year, month, day] = dateStr.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      const dayName = d.toLocaleDateString('pt-BR', { weekday: 'long' });
      const capitalizedDayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);

      return {
        formatted: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
        dayName: capitalizedDayName,
      };
    } catch {
      return { formatted: '--/--/----', dayName: 'Data inválida' };
    }
  };

  const handleCopyDetails = () => {
    const textMsg = `Lembrete de retorno (${appointment.title}) para ${formatLocaleDate(appointment.date).formatted} às ${appointment.time}. Local: ${appointment.location}.`;
    navigator.clipboard.writeText(textMsg);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const dateData = formatLocaleDate(appointment.date);

  const configuredReminders = getConfiguredReminders(appointment);
  const reminderLabels = configuredReminders.map((m) => formatReminderLabel(m));

  return (
    <>
      {/* Screen View layout (Hidden during window printing) */}
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 md:p-6 flex flex-col justify-between font-sans selection:bg-[#F26F22]/10 transition-colors duration-300 relative print:hidden">
        <div className="absolute top-0 inset-x-0 h-48 bg-gradient-to-b from-[#1D92D1]/10 to-transparent pointer-events-none" />

        {onBackToAdmin && (
          <div className="absolute top-4 left-4 z-40">
            <button
              type="button"
              onClick={onBackToAdmin}
              className="px-3 py-1.5 rounded-full border border-slate-200/80 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-[11px] font-bold text-[#044C8C] dark:text-[#1D92D1] hover:text-[#F26F22] shadow-sm hover:scale-105 active:scale-95 transition-all outline-none cursor-pointer flex items-center gap-1"
            >
              ← Painel / Histórico
            </button>
          </div>
        )}

        {onToggleDarkMode && (
          <div className="absolute top-4 right-4 z-40">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="p-2.5 rounded-full border border-slate-200/80 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-slate-700 dark:text-slate-200 shadow-sm hover:scale-105 active:scale-95 transition-all outline-none cursor-pointer"
              title={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            >
              {darkMode ? (
                <Sun className="h-4.5 w-4.5 text-amber-400" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-[#044C8C]" />
              )}
            </button>
          </div>
        )}

        {/* Main Patient viewport centered content */}
        <div className="max-w-md w-full mx-auto space-y-6 pt-10 md:pt-8 flex-1">
          {/* Official Institutional Identity Header */}
          <div className="text-center space-y-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 dark:border-slate-700 flex items-center justify-center gap-5">
              <img
                src="/assets/aistudio/Bras_o_UFRR_Bras_o_UFRR_cor_eb15e5ce.png"
                alt="Brasão oficial da Universidade Federal de Roraima (UFRR)"
                className="h-20 sm:h-24 w-auto object-contain"
              />
              <div className="h-14 w-px bg-slate-200" aria-hidden="true" />
              <img
                src="/assets/aistudio/pet-saude_09afd5d1.png"
                alt="Logomarca oficial do PET-Saúde — Informação e Saúde Digital"
                className="h-20 sm:h-24 w-auto object-contain"
              />
            </div>

            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-slate-50 mt-2">
              Olá, {appointment.patientName}!
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-xs mx-auto">
              Este cartão de lembrete foi gerado no protótipo <strong>Retorno UBS</strong> (UFRR • PET-Saúde: Informação e Saúde Digital). Confira os detalhes abaixo.
            </p>
          </div>

          {/* Digital Ticket Appointment Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md relative overflow-hidden">
            <div className="bg-gradient-to-r from-[#044C8C] via-[#095bad] to-[#1D92D1] p-5 md:p-6 text-white space-y-1 text-center relative">
              <span className="text-[10px] font-bold tracking-widest uppercase text-white bg-[#F26F22] px-2.5 py-0.5 rounded-full inline-block mb-1 shadow-sm">
                LEMBRETE DE ATENDIMENTO
              </span>
              <h2 className="text-lg md:text-xl font-extrabold break-words">{appointment.title}</h2>
              <p className="text-xs opacity-90 font-semibold">
                {appointment.establishment || 'UFRR • PET-Saúde: Informação e Saúde Digital'}
              </p>
            </div>

            <div className="p-5 md:p-6 space-y-5">
              {/* Appointment Main Info Grid */}
              <div className="grid grid-cols-2 gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="text-center">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Dia
                  </span>
                  <span className="text-sm md:text-base font-extrabold text-[#044C8C] dark:text-[#1D92D1] block mt-1">
                    {dateData.formatted}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block mt-0.5">
                    {dateData.dayName.split(',')[0]}
                  </span>
                </div>

                <div className="text-center border-l border-slate-100 dark:border-slate-800 px-2">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Horário
                  </span>
                  <span className="text-sm md:text-base font-extrabold text-[#044C8C] dark:text-[#1D92D1] block mt-1">
                    {appointment.time}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block mt-0.5">
                    Duração estimada: {durationMinutes} min
                  </span>
                </div>
              </div>

              {/* Location & Maps Action */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                  Local de Atendimento
                </span>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed break-words">
                  {appointment.location || 'Unidade Básica de Saúde'}
                </p>

                {appointment.location && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(appointment.location)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#044C8C] dark:text-[#1D92D1] hover:underline font-bold"
                  >
                    <Map className="h-3.5 w-3.5" />
                    <span>Ver rota no mapa / GPS</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Administrative Notes */}
              {appointment.notes && (
                <div className="bg-slate-50 dark:bg-slate-950/70 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <FileText className="h-3.5 w-3.5 text-[#F26F22]" />
                    <span>Orientações Administrativas</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                    {appointment.notes}
                  </p>
                </div>
              )}

              {/* Multi-alert instructions for patient */}
              {reminderLabels.length > 0 && (
                <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900/50 text-sky-950 dark:text-sky-100 text-[11px] leading-relaxed space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-[#044C8C] dark:text-[#1D92D1]">
                    <Bell className="h-4 w-4 shrink-0" />
                    <span>Alertas recomendados: {reminderLabels.join(' e ')}</span>
                  </div>
                  <p>
                    <strong>No Google Agenda:</strong> ao abrir o evento pelo botão abaixo, o aplicativo costuma aplicar apenas o lembrete padrão de <strong>30 minutos antes</strong>. Para ativar também o aviso de <strong>{reminderLabels[0]}</strong>:
                  </p>
                  <ol className="list-decimal list-inside space-y-0.5 pl-1">
                    <li>Toque em <strong>&ldquo;Adicionar notificação&rdquo;</strong> no evento;</li>
                    <li>Escolha <strong>{reminderLabels[0]}</strong> (e mantenha o aviso de 30 minutos);</li>
                    <li>Toque em <strong>Salvar</strong>.</li>
                  </ol>
                  <p className="text-[10px] opacity-85">
                    No arquivo <strong>.ics</strong> (iPhone / Apple / Outlook / Samsung), os alarmes já vão configurados separadamente (sujeito às permissões de notificação do aparelho).
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Calendar Synchronize Actions — Google Agenda highlighted first */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-center">
              Adicione ao seu calendário pessoal
            </h3>

            {/* Primary Google Calendar CTA */}
            <a
              href={googleLink}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] text-white rounded-2xl transition-all font-bold text-xs shadow-md"
            >
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <span className="block text-sm font-extrabold">Abrir no Google Agenda</span>
                  <span className="block text-[10px] font-medium opacity-90">
                    Opção principal recomendada para Android e Google
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold shrink-0">
                <Star className="h-3 w-3 fill-current" /> Principal
              </span>
            </a>

            {/* Compatible alternatives below */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadICS}
                className="flex items-center justify-center gap-2 py-3 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl hover:border-[#1D92D1] transition-all text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer shadow-sm"
              >
                <CloudDownload className="h-4.5 w-4.5 text-[#1D92D1]" />
                <span>Baixar Calendário (.ics)</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center justify-center gap-2 py-3 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl hover:border-[#044C8C] dark:hover:border-[#1D92D1] transition-all text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer shadow-sm"
                id="btn-imprimir-resumo"
              >
                <Printer className="h-4.5 w-4.5 text-[#F26F22]" />
                <span>Imprimir / PDF</span>
              </button>
            </div>
          </div>

          {/* Share button */}
          <div className="flex justify-center gap-4 text-xs font-semibold pb-8">
            <button
              type="button"
              onClick={handleCopyDetails}
              className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-[#044C8C] dark:hover:text-[#1D92D1] transition-colors cursor-pointer outline-none font-bold"
            >
              <Share2 className="h-4 w-4" />
              <span>{copiedLink ? 'Copiado para Área de Transferência!' : 'Copiar dados do lembrete'}</span>
            </button>
          </div>
        </div>

        <footer className="max-w-md w-full mx-auto pt-2 pb-4 print:hidden">
          <InstitutionalNotice compact />
        </footer>
      </div>

      {/* Printable Sheet */}
      <div className="hidden print:block bg-white text-black p-8 font-sans h-full max-w-xl mx-auto border-4 border-double border-[#044C8C] rounded-2xl space-y-6">
        <div className="flex items-center justify-between border-b-2 border-slate-300 pb-4">
          <div className="text-left space-y-1">
            <h1 className="text-xl font-extrabold tracking-tight text-[#044C8C]">PET-Saúde Digital UFRR</h1>
            <p className="text-[10px] font-bold tracking-wider uppercase text-[#1D92D1]">
              Lembrete de Agendamento de Retorno na UBS
            </p>
          </div>
          <div className="h-14 w-12 border border-[#044C8C] p-0.5 rounded flex items-center justify-center">
            <span className="text-[8px] font-bold text-center text-[#044C8C]">
              UFRR
              <br />
              PET
            </span>
          </div>
        </div>

        <div className="space-y-4 text-left text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-slate-200 pb-3">
            {appointment.establishment && (
              <div>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">
                  Estabelecimento
                </span>
                <span className="text-xs font-semibold text-slate-800 block break-words">
                  {appointment.establishment}
                </span>
              </div>
            )}
            <div>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">
                Unidade de Saúde
              </span>
              <span className="text-xs font-semibold text-slate-800 block break-words">
                {appointment.location || 'Unidade Básica de Saúde'}
              </span>
            </div>
          </div>

          <div className="border-b border-slate-200 pb-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">
              Paciente
            </span>
            <span className="text-base font-extrabold text-slate-900">{appointment.patientName}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-2">
            <div>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">
                Motivo do Atendimento
              </span>
              <span className="text-sm font-extrabold text-slate-900">{appointment.title}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">
                Data e Horário
              </span>
              <span className="text-sm font-extrabold text-[#044C8C]">
                {dateData.formatted} às {appointment.time}
              </span>
            </div>
          </div>

          {appointment.notes && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Orientações Administrativas
              </span>
              <p className="text-xs text-slate-700 break-words">{appointment.notes}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center pt-4 border-t border-slate-200 text-center space-y-2">
          <div className="p-2.5 bg-white border border-slate-300 rounded-xl inline-block">
            <QRCodeCanvas value={patientCardUrl} size={120} level="M" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-900">Acesse seu Cartão Digital de Retorno</p>
            <p className="text-[9px] text-slate-600 max-w-sm leading-relaxed mx-auto font-medium">
              Escaneie este QR Code com a câmera do celular para salvar o compromisso no seu calendário Android ou iPhone.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-dashed border-slate-200 text-center text-[9px] text-slate-500 font-semibold space-y-1">
          <p>Retorno UBS • Universidade Federal de Roraima (UFRR) • PET-Saúde: Informação e Saúde Digital</p>
          <p className="font-normal">
            Este é um protótipo de aplicativo web para criar lembretes de retornos de consulta. Trata-se de tecnologia digital que ainda não foi testada e validada, tendo sido elaborada por estudantes de graduação no contexto do PET-Saúde Digital.
          </p>
        </div>
      </div>
    </>
  );
}
