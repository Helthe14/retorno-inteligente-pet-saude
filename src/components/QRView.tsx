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
import {
  Download,
  Share2,
  Copy,
  Check,
  ArrowLeft,
  Calendar,
  Sparkles,
  CloudDownload,
  Bell,
  ExternalLink,
  Star,
} from 'lucide-react';

interface QRViewProps {
  appointment: Appointment;
  onBack: () => void;
  appUrl: string;
  durationMinutes?: number;
}

export default function QRView({
  appointment,
  onBack,
  appUrl,
  durationMinutes = 30,
}: QRViewProps) {
  // Google Agenda QR Code is prioritized and displayed first by default
  const [qrMode, setQrMode] = React.useState<'direct_google' | 'patient_card'>('direct_google');
  const [copiedType, setCopiedType] = React.useState<'active' | 'card' | null>(null);

  const directGoogleUrl = generateGoogleCalendarLink(appointment, durationMinutes);
  const encodedParam = encodeAppointmentData(appointment);

  const cleanAppUrl = (appUrl || window.location.origin).replace(/\/+$/, '');
  const patientCardUrl = `${cleanAppUrl}?p=${encodedParam}`;

  const currentUrl = qrMode === 'direct_google' ? directGoogleUrl : patientCardUrl;

  const formatLocaleDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const handleDownloadQR = () => {
    const canvas = document.getElementById('rt-qr-code') as HTMLCanvasElement;
    if (!canvas) return;

    const suffix = qrMode === 'direct_google' ? 'GoogleAgenda' : 'CartaoDigital';
    const link = document.createElement('a');
    link.download = `Retorno-${appointment.patientName.replace(/\s+/g, '_')}-${suffix}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyLink = (urlToCopy: string, type: 'active' | 'card') => {
    navigator.clipboard.writeText(urlToCopy);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Retorno UBS - ${appointment.patientName}`,
          text: `Lembrete de atendimento para ${formatLocaleDate(appointment.date)} às ${appointment.time} em ${appointment.location}.`,
          url: currentUrl,
        });
      } catch (err) {
        console.warn('Share error or dismissed', err);
      }
    } else {
      handleCopyLink(currentUrl, 'active');
    }
  };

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
      console.error('Failed to download ICS', e);
    }
  };

  const configuredReminders = getConfiguredReminders(appointment);
  const reminderSummary = configuredReminders.map((m) => formatReminderLabel(m));

  return (
    <div className="space-y-6">
      {/* Header action */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#044C8C] dark:hover:text-[#1D92D1] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar ao Formulário
      </button>

      {/* Main Card — Google Agenda QR highlighted first */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-[#044C8C]/30 dark:border-[#1D92D1]/40 p-5 md:p-8 shadow-md text-center max-w-xl mx-auto relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#044C8C] via-[#1D92D1] to-emerald-500" />

        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] bg-[#044C8C] dark:bg-[#1D92D1] text-white font-bold px-3 py-1 rounded-full shadow-xs">
            <Star className="h-3 w-3 fill-current" />
            {qrMode === 'direct_google'
              ? 'OPÇÃO PRINCIPAL • GOOGLE AGENDA'
              : 'OPÇÃO ALTERNATIVA • CARTÃO DIGITAL'}
          </span>
        </div>

        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {qrMode === 'direct_google'
            ? 'QR Code do Google Agenda'
            : 'QR Code do Cartão Digital'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
          {qrMode === 'direct_google'
            ? 'Peça para o paciente apontar a câmera do celular para abrir e salvar o agendamento diretamente no Google Agenda.'
            : 'Abre o cartão completo do paciente no navegador com rota GPS, opção para Google Agenda e download de arquivo .ics.'}
        </p>

        {/* Mode Tabs: Google Agenda FIRST and visually highlighted */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-slate-950 rounded-xl mt-5 mb-6 max-w-md mx-auto border border-slate-200/70 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setQrMode('direct_google')}
            className={`py-2 px-2 text-[11px] md:text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              qrMode === 'direct_google'
                ? 'bg-[#044C8C] dark:bg-[#1D92D1] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>1. Google Agenda (Principal)</span>
          </button>

          <button
            type="button"
            onClick={() => setQrMode('patient_card')}
            className={`py-2 px-2 text-[11px] md:text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              qrMode === 'patient_card'
                ? 'bg-white dark:bg-slate-800 shadow-sm text-[#044C8C] dark:text-[#1D92D1]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>2. Cartão Digital</span>
          </button>
        </div>

        {/* Highlighted QR Code Container */}
        <div
          className={`p-6 md:p-7 rounded-2xl inline-block border-2 shadow-inner mb-6 transition-colors ${
            qrMode === 'direct_google'
              ? 'bg-[#044C8C]/5 dark:bg-slate-950 border-[#044C8C]/30 dark:border-[#1D92D1]/40'
              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
          }`}
        >
          <QRCodeCanvas
            id="rt-qr-code"
            value={currentUrl}
            size={200}
            level="M"
            includeMargin={true}
            style={{ width: '200px', height: '200px' }}
            bgColor="#ffffff"
            fgColor="#0f172a"
          />
          <p className="mt-3 text-[11px] font-bold text-[#044C8C] dark:text-[#1D92D1]">
            {qrMode === 'direct_google'
              ? 'Leitura direta para Google Agenda'
              : 'Cartão digital multiplataforma'}
          </p>
        </div>

        {/* Primary Action Buttons (Download QR / Copy active link / Share) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-md mx-auto mb-6">
          <button
            type="button"
            onClick={handleDownloadQR}
            className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-3 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            title="Salvar imagem do QR Code para impressão ou entrega"
          >
            <Download className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
            <span>Baixar QR</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopyLink(currentUrl, 'active')}
            className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-3 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            {copiedType === 'active' ? (
              <>
                <Check className="h-4.5 w-4.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Link Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                <span>
                  {qrMode === 'direct_google' ? 'Copiar Link Google' : 'Copiar Link Cartão'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-3 bg-[#044C8C]/10 dark:bg-[#1D92D1]/15 text-[#044C8C] dark:text-[#1D92D1] rounded-xl hover:bg-[#044C8C]/15 dark:hover:bg-[#1D92D1]/25 transition-all text-xs font-semibold cursor-pointer"
          >
            <Share2 className="h-4.5 w-4.5" />
            <span>Compartilhar</span>
          </button>
        </div>

        {/* Appointment details — full wrapping without truncation */}
        <div className="bg-slate-50 dark:bg-slate-950/70 rounded-xl p-4 text-left border border-slate-200/80 dark:border-slate-800 max-w-md mx-auto text-xs space-y-2.5 mb-5">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
              Paciente:
            </span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold break-words sm:text-right">
              {appointment.patientName}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
              Motivo:
            </span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold break-words sm:text-right">
              {appointment.title}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
            <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
              Data e Hora:
            </span>
            <span className="text-[#044C8C] dark:text-[#1D92D1] font-bold sm:text-right">
              {formatLocaleDate(appointment.date)} às {appointment.time}
            </span>
          </div>

          {appointment.establishment && (
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
                Estabelecimento:
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold break-words sm:text-right">
                {appointment.establishment}
              </span>
            </div>
          )}

          {appointment.location && (
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
                Local / UBS:
              </span>
              <span className="text-slate-900 dark:text-slate-100 font-semibold break-words sm:text-right leading-relaxed">
                {appointment.location}
              </span>
            </div>
          )}

          {reminderSummary.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 pt-1 border-t border-slate-200/70 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 font-medium font-mono uppercase text-[10px] shrink-0">
                Alertas Configurados:
              </span>
              <span className="text-slate-700 dark:text-slate-300 font-semibold sm:text-right">
                {reminderSummary.join(' • ')}
              </span>
            </div>
          )}
        </div>

        {/* Google Calendar multiple reminders guidance */}
        {reminderSummary.length > 0 && (
          <div className="text-left max-w-md mx-auto mb-6 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <Bell className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Sobre os 2 alertas no Google Agenda</span>
            </div>
            <p>
              Por limitação técnica do link de criação do Google Agenda, o evento abre inicialmente com a notificação padrão da conta do paciente (geralmente 30 minutos antes).
            </p>
            <p>
              <strong>Oriente o paciente:</strong> ao salvar no Google Agenda, toque em <strong>&ldquo;Adicionar notificação&rdquo;</strong> e inclua o alerta de <strong>{reminderSummary[0]}</strong> mantendo o segundo aviso de <strong>{reminderSummary[1] || '30 minutos antes'}</strong>.
            </p>
          </div>
        )}

        {/* Compatible Calendar Alternatives Section Below */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 text-left max-w-md mx-auto space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Alternativas de Calendário Compatíveis
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={directGoogleUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] text-white text-xs font-bold transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span>Testar no Google Agenda</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadICS}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <CloudDownload className="h-4 w-4 text-[#1D92D1] shrink-0" />
              <span>Baixar arquivo .ics</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Arquivo <code>.ics</code> (Apple/iPhone, Outlook, Samsung) já inclui os dois alarmes RFC 5545.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setQrMode(qrMode === 'direct_google' ? 'patient_card' : 'direct_google')
                }
                className="font-semibold text-[#044C8C] dark:text-[#1D92D1] hover:underline cursor-pointer"
              >
                {qrMode === 'direct_google'
                  ? 'Ver QR do Cartão Digital'
                  : 'Voltar ao QR do Google Agenda'}
              </button>

              <button
                type="button"
                onClick={() => handleCopyLink(patientCardUrl, 'card')}
                className="font-semibold text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
              >
                {copiedType === 'card' ? 'Link do Cartão copiado!' : 'Copiar link do Cartão'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
