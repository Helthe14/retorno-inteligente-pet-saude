import React from 'react';
import { Appointment, ClinicSettings } from '../types';
import {
  getTodayDateString,
  sanitizeDate,
  sanitizeTime,
  sanitizeString,
  findSensitiveClinicalTerms,
  formatReminderLabel,
} from '../services/calendarService';
import {
  Calendar,
  User,
  Clock,
  MapPin,
  FileText,
  ChevronRight,
  ChevronLeft,
  Tag,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  Building,
  Bell,
} from 'lucide-react';

interface FormProps {
  settings: ClinicSettings;
  onSubmit: (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => void;
}

const NEUTRAL_REASON_PRESETS = [
  'Consulta na UBS',
  'Retorno na UBS',
  'Atendimento na UBS',
  'Atendimento Agendado',
  'Acolhimento na UBS',
];

export default function Form({ settings, onSubmit }: FormProps) {
  const availableUbsList = Array.isArray(settings.ubsList) ? settings.ubsList : [];

  const getFutureDateString = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const resolveInitialUbs = React.useCallback(
    (defaultLoc: string, list: string[]) => {
      const trimmed = (defaultLoc || '').trim();
      if (!trimmed) return { selected: '', custom: '' };
      if (list.includes(trimmed)) {
        return { selected: trimmed, custom: '' };
      }
      return { selected: 'Outro', custom: trimmed };
    },
    []
  );

  const initialUbs = resolveInitialUbs(settings.defaultLocation, availableUbsList);

  const [patientName, setPatientName] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [date, setDate] = React.useState('');
  const [time, setTime] = React.useState('');
  const [selectedUbs, setSelectedUbs] = React.useState(initialUbs.selected);
  const [customLocation, setCustomLocation] = React.useState(initialUbs.custom);
  const [notes, setNotes] = React.useState('');

  const [isReviewing, setIsReviewing] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(null);

  // Sync automatically whenever the default UBS or registered UBS list changes in Settings
  React.useEffect(() => {
    const resolved = resolveInitialUbs(settings.defaultLocation, availableUbsList);
    setSelectedUbs(resolved.selected);
    setCustomLocation(resolved.custom);
  }, [settings.defaultLocation, settings.ubsList, availableUbsList, resolveInitialUbs]);

  const todayStr = getTodayDateString();
  const hasMultipleWordsInName = patientName.trim().split(/\s+/).filter(Boolean).length > 1;

  const resolvedLocation =
    selectedUbs === 'Outro'
      ? sanitizeString(customLocation, 200)
      : sanitizeString(selectedUbs, 200);

  const isUsingConfiguredDefault =
    Boolean(settings.defaultLocation) && resolvedLocation === settings.defaultLocation;

  const formatDatePreview = (dateStr: string) => {
    if (!dateStr || !dateStr.includes('-')) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    const weekday = d.toLocaleDateString('pt-BR', { weekday: 'long' });
    const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year} (${capWeekday})`;
  };

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanPatientName = sanitizeString(patientName, 80);
    const cleanTitle = sanitizeString(title, 120);
    const validDate = sanitizeDate(date);
    const validTime = sanitizeTime(time);
    const cleanNotes = sanitizeString(notes, 350);

    if (!cleanPatientName) {
      setValidationError('Informe o primeiro nome do paciente.');
      return;
    }

    if (!cleanTitle) {
      setValidationError('Selecione ou informe um motivo neutro para a consulta.');
      return;
    }

    const sensitiveInTitle = findSensitiveClinicalTerms(cleanTitle);
    if (sensitiveInTitle.length > 0) {
      setValidationError(
        `O motivo da consulta contém termo clínico sensível (${sensitiveInTitle.join(', ')}). Utilize um título neutro, como "Consulta na UBS" ou "Retorno na UBS".`
      );
      return;
    }

    if (!validDate) {
      setValidationError('Informe uma data válida no calendário.');
      return;
    }

    if (validDate < getTodayDateString()) {
      setValidationError(
        'A data do agendamento não pode estar no passado. Escolha a data de hoje ou uma data futura.'
      );
      return;
    }

    if (!validTime) {
      setValidationError('Informe um horário válido no formato HH:MM.');
      return;
    }

    if (!resolvedLocation) {
      setValidationError(
        'Selecione a Unidade Básica de Saúde (UBS) ou informe o nome do local de atendimento.'
      );
      return;
    }

    if (cleanNotes) {
      const sensitiveInNotes = findSensitiveClinicalTerms(cleanNotes);
      if (sensitiveInNotes.length > 0) {
        setValidationError(
          `As orientações contêm termo clínico sensível (${sensitiveInNotes.join(', ')}). Registre apenas orientações administrativas (ex.: documento com foto, cartão do SUS, horário de chegada).`
        );
        return;
      }
    }

    setIsReviewing(true);
  };

  const handleConfirmGenerate = () => {
    const cleanPatientName = sanitizeString(patientName, 80);
    const cleanTitle = sanitizeString(title, 120);
    const validDate = sanitizeDate(date);
    const validTime = sanitizeTime(time);
    const cleanNotes = sanitizeString(notes, 350);
    const cleanEstablishment = sanitizeString(settings.clinicName, 120);

    if (!cleanPatientName || !cleanTitle || !validDate || !validTime || !resolvedLocation) {
      setIsReviewing(false);
      setValidationError('Verifique os campos obrigatórios antes de gerar o QR Code.');
      return;
    }

    onSubmit({
      patientName: cleanPatientName,
      title: cleanTitle,
      date: validDate,
      time: validTime,
      location: resolvedLocation,
      establishment: cleanEstablishment || undefined,
      notes: cleanNotes,
      reminder1Minutes: settings.firstReminderMinutes,
      reminder2Minutes: settings.secondReminderMinutes,
    });
  };

  if (isReviewing) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-sans">
            Revisar Dados do Retorno
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            Confira todas as informações antes de gerar o QR Code para o paciente.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="bg-[#044C8C]/5 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex items-center gap-2">
            <CheckCircle2 className="h-4.5 w-4.5 text-[#044C8C] dark:text-[#1D92D1]" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              Etapa de Confirmação
            </span>
          </div>

          <div className="p-5 md:p-6 space-y-4">
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Primeiro Nome do Paciente
                </dt>
                <dd className="font-bold text-slate-900 dark:text-slate-100 break-words sm:text-right">
                  {sanitizeString(patientName, 80)}
                </dd>
              </div>

              {settings.clinicName && (
                <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Estabelecimento / Instituição
                  </dt>
                  <dd className="font-semibold text-slate-800 dark:text-slate-200 break-words sm:text-right">
                    {settings.clinicName}
                  </dd>
                </div>
              )}

              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Local / Unidade de Saúde
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100 break-words sm:text-right max-w-md">
                  {resolvedLocation}
                </dd>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Motivo da Consulta
                </dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100 break-words sm:text-right">
                  {sanitizeString(title, 120)}
                </dd>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Data e Horário
                </dt>
                <dd className="font-bold text-[#044C8C] dark:text-[#1D92D1] sm:text-right">
                  {formatDatePreview(date)} às {time}
                </dd>
              </div>

              <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Alertas Configurados
                </dt>
                <dd className="text-xs font-medium text-slate-700 dark:text-slate-300 sm:text-right">
                  {[
                    settings.firstReminderMinutes > 0
                      ? `1º: ${formatReminderLabel(settings.firstReminderMinutes)}`
                      : null,
                    settings.secondReminderMinutes > 0
                      ? `2º: ${formatReminderLabel(settings.secondReminderMinutes)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' • ') || 'Nenhum alerta configurado'}
                </dd>
              </div>

              {notes.trim() && (
                <div className="py-3 space-y-1">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Orientações Administrativas
                  </dt>
                  <dd className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 break-words">
                    {sanitizeString(notes, 350)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex items-start gap-2.5 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 rounded-xl text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
              <Bell className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <p>
                Confira se nenhum dado clínico sensível foi inserido. As informações acima serão incorporadas ao QR Code e aos links de calendário do paciente.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsReviewing(false)}
                className="flex-1 py-3 px-4 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Voltar para Corrigir</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmGenerate}
                className="flex-1 py-3 px-4 bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] text-white font-bold text-sm rounded-xl shadow-md shadow-[#044C8C]/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Confirmar e Gerar QR Code</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-sans">
          Agendar Novo Retorno
        </h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
          Preencha ativamente os dados abaixo e revise antes de gerar o QR Code para o paciente.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        {(settings.clinicName || settings.professionalName || settings.defaultLocation) && (
          <div className="bg-[#1D92D1]/5 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Building className="h-4 w-4 text-[#044C8C] dark:text-[#1D92D1] shrink-0" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 break-words">
                {settings.clinicName || settings.defaultLocation}
              </span>
            </div>
            {settings.professionalName && (
              <span className="text-[11px] bg-[#044C8C]/10 dark:bg-[#1D92D1]/20 px-2.5 py-0.5 rounded-full font-semibold text-[#044C8C] dark:text-[#1D92D1]">
                {settings.professionalName}
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleProceedToReview} className="p-5 md:p-6 space-y-5" noValidate>
          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200 text-xs leading-relaxed"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Patient first name */}
          <div>
            <label
              htmlFor="patient-first-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Nome do Paciente (Apenas Primeiro Nome) *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              <input
                id="patient-first-name"
                required
                type="text"
                maxLength={80}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Ex: Maria"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Informe apenas o primeiro nome do paciente. Não insira sobrenome nem documentos pessoais.
            </p>
            {hasMultipleWordsInName && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                Atenção: para proteger a privacidade do paciente no QR Code, evite informar sobrenomes (use apenas o primeiro nome).
              </p>
            )}
          </div>

          {/* Neutral consultation reason */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="appointment-reason"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Motivo da Consulta (Título Neutro) *
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Tag className="h-3 w-3" /> Opções neutras sugeridas
              </span>
            </div>

            <div className="relative">
              <input
                id="appointment-reason"
                required
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Selecione uma opção abaixo ou informe um título neutro"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {NEUTRAL_REASON_PRESETS.map((preset) => {
                const isSelected = title === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTitle(preset)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#044C8C] dark:bg-[#1D92D1] border-[#044C8C] dark:border-[#1D92D1] text-white font-semibold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Utilize termos genéricos que não revelem especialidade, exames ou condição clínica.
            </p>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="appointment-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Data do Retorno *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  id="appointment-date"
                  required
                  type="date"
                  min={todayStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all dark:[color-scheme:dark]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDate(getFutureDateString(7))}
                  className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md hover:bg-[#044C8C]/10 dark:hover:bg-[#1D92D1]/20 hover:text-[#044C8C] dark:hover:text-[#1D92D1] transition-colors cursor-pointer"
                >
                  +7 dias
                </button>
                <button
                  type="button"
                  onClick={() => setDate(getFutureDateString(14))}
                  className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md hover:bg-[#044C8C]/10 dark:hover:bg-[#1D92D1]/20 hover:text-[#044C8C] dark:hover:text-[#1D92D1] transition-colors cursor-pointer"
                >
                  +14 dias
                </button>
                <button
                  type="button"
                  onClick={() => setDate(getFutureDateString(30))}
                  className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md hover:bg-[#044C8C]/10 dark:hover:bg-[#1D92D1]/20 hover:text-[#044C8C] dark:hover:text-[#1D92D1] transition-colors cursor-pointer"
                >
                  +30 dias
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="appointment-time"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Horário *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  id="appointment-time"
                  required
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all dark:[color-scheme:dark]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['08:00', '10:30', '13:00', '14:30', '16:00'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={`text-[11px] px-2 py-1 rounded-md border transition-all cursor-pointer ${
                      time === slot
                        ? 'bg-teal-600 border-teal-600 text-white font-medium'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Location / UBS selection fed from Settings */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="appointment-ubs"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Unidade Básica de Saúde (UBS) de Atendimento *
              </label>
              {isUsingConfiguredDefault && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                  Carregada das Configurações
                </span>
              )}
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              <select
                id="appointment-ubs"
                required
                value={selectedUbs}
                onChange={(e) => setSelectedUbs(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all cursor-pointer"
              >
                <option value="">
                  {availableUbsList.length === 0
                    ? 'Nenhuma UBS cadastrada — selecione "Outro local" ou cadastre em Configurações'
                    : 'Selecione a Unidade de Saúde...'}
                </option>
                {availableUbsList.map((ubs) => (
                  <option key={ubs} value={ubs}>
                    {ubs}
                  </option>
                ))}
                <option value="Outro">Outro local / Digitar nome da unidade</option>
              </select>
            </div>

            {selectedUbs === 'Outro' && (
              <div>
                <input
                  required
                  type="text"
                  maxLength={200}
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Digite o nome completo da UBS ou local de atendimento"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            )}

            {resolvedLocation && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 break-words">
                <strong className="text-slate-700 dark:text-slate-200">Unidade selecionada:</strong>{' '}
                {resolvedLocation}
              </p>
            )}
          </div>

          {/* Optional administrative notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="appointment-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Observações / Orientações Administrativas (Opcional)
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{notes.length}/350</span>
            </div>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              <textarea
                id="appointment-notes"
                rows={3}
                maxLength={350}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Comparecer 15 minutos antes na recepção com documento com foto e Cartão do SUS."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Campo opcional. Informe apenas orientações administrativas necessárias ao comparecimento (não registre sintomas, exames, medicações ou diagnósticos).
            </p>
          </div>

          {/* Privacy & Clinical Data Minimization Notice */}
          <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 rounded-xl text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <p>
              <strong>Privacidade & Minimização de Dados:</strong> Os dados deste retorno são codificados no QR Code e no link do cartão digital. Utilize apenas o <strong>primeiro nome</strong>, título neutro e orientações administrativas, sem informações clínicas sensíveis.
            </p>
          </div>

          {/* Review step trigger */}
          <button
            type="submit"
            className="w-full mt-2 py-3.5 bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] text-white font-bold text-sm tracking-wide rounded-xl shadow-lg shadow-[#044C8C]/10 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Revisar Dados Antes de Gerar QR Code</span>
            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
}
