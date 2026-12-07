import React from 'react';
import { ClinicSettings } from '../types';
import { DEFAULT_UBS_LIST } from '../constants/ubs';
import {
  Building,
  User,
  MapPin,
  Clock,
  Moon,
  Sun,
  Check,
  RefreshCw,
  Globe,
  Bell,
  Plus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';

interface SettingsProps {
  settings: ClinicSettings;
  onSaveSettings: (settings: ClinicSettings) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const defaultSettings: ClinicSettings = {
  clinicName: '',
  professionalName: '',
  defaultLocation: '',
  ubsList: DEFAULT_UBS_LIST,
  defaultDurationMinutes: 30,
  firstReminderMinutes: 1440, // 1 dia antes (24 horas)
  secondReminderMinutes: 30, // 30 minutos antes
  customAppUrl: '',
};

const FIRST_REMINDER_OPTIONS = [
  { value: 0, label: 'Desativado' },
  { value: 720, label: '12 horas antes da consulta' },
  { value: 1440, label: '1 dia antes da consulta (24h - Padrão)' },
  { value: 2880, label: '2 dias antes da consulta (48h)' },
];

const SECOND_REMINDER_OPTIONS = [
  { value: 0, label: 'Desativado' },
  { value: 15, label: '15 minutos antes da consulta' },
  { value: 30, label: '30 minutos antes da consulta (Padrão)' },
  { value: 60, label: '1 hora antes da consulta' },
  { value: 120, label: '2 horas antes da consulta' },
  { value: 180, label: '3 horas antes da consulta' },
  { value: 240, label: '4 horas antes da consulta' },
  { value: 360, label: '6 horas antes da consulta' },
];

export default function Settings({
  settings,
  onSaveSettings,
  darkMode,
  onToggleDarkMode,
}: SettingsProps) {
  const [localSettings, setLocalSettings] = React.useState<ClinicSettings>(settings);
  const [justSaved, setJustSaved] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);

  // UBS list management state
  const [newUbsName, setNewUbsName] = React.useState('');
  const [ubsFeedback, setUbsFeedback] = React.useState<string | null>(null);
  const [showManageList, setShowManageList] = React.useState(false);
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [editingValue, setEditingValue] = React.useState('');

  React.useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const showSavedFlash = () => {
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const persistImmediately = (nextSettings: ClinicSettings) => {
    setLocalSettings(nextSettings);
    onSaveSettings(nextSettings);
  };

  const handleSelectDefaultUbs = (value: string) => {
    setUbsFeedback(null);
    const updated: ClinicSettings = {
      ...localSettings,
      defaultLocation: value,
    };
    persistImmediately(updated);
  };

  const handleAddUbs = () => {
    const cleanName = newUbsName.replace(/[<>]/g, '').trim().slice(0, 200);
    if (!cleanName) {
      setUbsFeedback('Digite o nome completo da UBS antes de adicionar.');
      return;
    }

    const exists = localSettings.ubsList.some(
      (u) => u.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      setUbsFeedback('Esta unidade já está cadastrada na lista.');
      return;
    }

    const updatedList = [...localSettings.ubsList, cleanName];
    const updated: ClinicSettings = {
      ...localSettings,
      ubsList: updatedList,
      defaultLocation: cleanName,
    };
    persistImmediately(updated);
    setNewUbsName('');
    setUbsFeedback('Unidade adicionada e selecionada como padrão.');
  };

  const handleStartEditUbs = (index: number) => {
    setEditingIndex(index);
    setEditingValue(localSettings.ubsList[index] || '');
    setUbsFeedback(null);
  };

  const handleSaveEditUbs = (index: number) => {
    const cleanName = editingValue.replace(/[<>]/g, '').trim().slice(0, 200);
    if (!cleanName) {
      setUbsFeedback('O nome da UBS não pode ficar vazio.');
      return;
    }

    const duplicate = localSettings.ubsList.some(
      (u, idx) => idx !== index && u.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setUbsFeedback('Já existe outra unidade com este nome.');
      return;
    }

    const oldName = localSettings.ubsList[index];
    const updatedList = localSettings.ubsList.map((u, idx) => (idx === index ? cleanName : u));
    const updatedDefault =
      localSettings.defaultLocation === oldName ? cleanName : localSettings.defaultLocation;

    const updated: ClinicSettings = {
      ...localSettings,
      ubsList: updatedList,
      defaultLocation: updatedDefault,
    };
    persistImmediately(updated);
    setEditingIndex(null);
    setEditingValue('');
    setUbsFeedback('Nome da unidade atualizado.');
  };

  const handleRemoveUbs = (index: number) => {
    const removedName = localSettings.ubsList[index];
    const updatedList = localSettings.ubsList.filter((_, idx) => idx !== index);
    const updatedDefault =
      localSettings.defaultLocation === removedName ? '' : localSettings.defaultLocation;

    const updated: ClinicSettings = {
      ...localSettings,
      ubsList: updatedList,
      defaultLocation: updatedDefault,
    };
    persistImmediately(updated);
    if (editingIndex === index) {
      setEditingIndex(null);
      setEditingValue('');
    }
    setUbsFeedback('Unidade removida da lista.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: ClinicSettings = {
      ...localSettings,
      clinicName: (localSettings.clinicName || '').replace(/[<>]/g, '').trim().slice(0, 120),
      professionalName: (localSettings.professionalName || '').replace(/[<>]/g, '').trim().slice(0, 120),
      defaultLocation: (localSettings.defaultLocation || '').replace(/[<>]/g, '').trim().slice(0, 200),
      ubsList: Array.isArray(localSettings.ubsList) ? localSettings.ubsList : [],
      defaultDurationMinutes: Math.max(5, Math.min(480, Number(localSettings.defaultDurationMinutes) || 30)),
      firstReminderMinutes: Number(localSettings.firstReminderMinutes) || 0,
      secondReminderMinutes: Number(localSettings.secondReminderMinutes) || 0,
      customAppUrl: (localSettings.customAppUrl || '').trim().slice(0, 300),
    };
    persistImmediately(cleaned);
    showSavedFlash();
  };

  const handleResetDefaults = () => {
    persistImmediately(defaultSettings);
    setConfirmReset(false);
    setEditingIndex(null);
    setUbsFeedback(null);
    showSavedFlash();
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-sans">
            Configurações da Unidade
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            Selecione sua UBS padrão e personalize os alertas salvos localmente neste navegador.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="flex items-center gap-2 self-start md:self-center px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {darkMode ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span className="text-slate-700 dark:text-slate-200">Modo Claro</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-[#044C8C]" />
              <span className="text-slate-700 dark:text-slate-200">Modo Escuro</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Unidade de Saúde Selector & CRUD Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#044C8C] dark:text-[#1D92D1]" />
              <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                Unidade de Saúde
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowManageList((prev) => !prev)}
              className="text-xs font-semibold text-[#044C8C] dark:text-[#1D92D1] hover:underline cursor-pointer"
            >
              {showManageList
                ? 'Ocultar gerenciamento da lista'
                : `Gerenciar unidades (${localSettings.ubsList.length})`}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="settings-ubs-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                UBS de Trabalho (Padrão para Novos Agendamentos)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <select
                  id="settings-ubs-select"
                  value={localSettings.defaultLocation}
                  onChange={(e) => handleSelectDefaultUbs(e.target.value)}
                  className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all cursor-pointer"
                >
                  <option value="">
                    {localSettings.ubsList.length === 0
                      ? 'Nenhuma UBS cadastrada — adicione uma unidade abaixo'
                      : 'Selecione uma UBS'}
                  </option>
                  {localSettings.ubsList.map((ubs) => (
                    <option key={ubs} value={ubs}>
                      {ubs}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {localSettings.defaultLocation ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block">
                  Unidade selecionada como padrão
                </span>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 break-words leading-relaxed">
                  {localSettings.defaultLocation}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Será preenchida automaticamente nos próximos agendamentos, sem alterar os registros anteriores.
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selecione uma unidade acima para evitar redigitar o local em cada atendimento.
              </p>
            )}

            {/* Add new UBS */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <label
                htmlFor="add-ubs-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Cadastrar Nova UBS na Lista
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="add-ubs-input"
                  type="text"
                  maxLength={200}
                  value={newUbsName}
                  onChange={(e) => setNewUbsName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddUbs();
                    }
                  }}
                  placeholder="Digite o nome completo da UBS (ex: UBS Bairro - Cidade, UF)"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={handleAddUbs}
                  className="px-4 py-2 rounded-xl bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar UBS</span>
                </button>
              </div>
              {ubsFeedback && (
                <p className="text-[11px] font-medium text-[#044C8C] dark:text-[#1D92D1]">
                  {ubsFeedback}
                </p>
              )}
            </div>

            {/* Editable / Removable UBS List */}
            {showManageList && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Unidades Cadastradas ({localSettings.ubsList.length})
                  </span>
                </div>

                {localSettings.ubsList.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    Nenhuma unidade cadastrada. Use o campo acima para adicionar uma UBS.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                    {localSettings.ubsList.map((ubs, index) => {
                      const isDefault = localSettings.defaultLocation === ubs;
                      const isEditing = editingIndex === index;

                      return (
                        <li
                          key={`${ubs}-${index}`}
                          className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          {isEditing ? (
                            <div className="flex-1 flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                maxLength={200}
                                value={editingValue}
                                onChange={(e) => setEditingValue(e.target.value)}
                                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-[#044C8C]"
                              />
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditUbs(index)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
                                >
                                  Salvar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingIndex(null);
                                    setEditingValue('');
                                  }}
                                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Cancelar edição"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex-1 min-w-0 flex items-start gap-2">
                                <span className="text-slate-800 dark:text-slate-200 font-medium break-words">
                                  {ubs}
                                </span>
                                {isDefault && (
                                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                    Padrão
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                                {!isDefault && (
                                  <button
                                    type="button"
                                    onClick={() => handleSelectDefaultUbs(ubs)}
                                    className="px-2 py-1 text-[11px] font-semibold text-[#044C8C] dark:text-[#1D92D1] hover:bg-[#044C8C]/10 rounded-lg transition-colors cursor-pointer"
                                  >
                                    Usar padrão
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleStartEditUbs(index)}
                                  className="p-1.5 text-slate-500 hover:text-[#044C8C] dark:hover:text-[#1D92D1] rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                  title="Editar unidade"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveUbs(index)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                                  title="Remover unidade"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Establishment & Professional optional personalization */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Building className="h-4 w-4 text-[#044C8C] dark:text-[#1D92D1]" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              Identificação Opcional do Estabelecimento
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Nome do Estabelecimento ou Instituição (Opcional)
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  maxLength={120}
                  value={localSettings.clinicName}
                  onChange={(e) => setLocalSettings({ ...localSettings, clinicName: e.target.value })}
                  placeholder="Ex: Rede de Atenção Primária"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Identificação do Profissional / Equipe (Opcional)
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  maxLength={120}
                  value={localSettings.professionalName}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, professionalName: e.target.value })
                  }
                  placeholder="Ex: Equipe de Saúde da Família 02"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Reminders Configuration card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Bell className="h-4 w-4 text-[#F26F22]" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              Configuração de Múltiplos Alertas da Consulta
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Primeiro Alerta (Padrão: 1 dia antes)
              </label>
              <select
                value={localSettings.firstReminderMinutes ?? 1440}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    firstReminderMinutes: parseInt(e.target.value, 10),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all cursor-pointer"
              >
                {FIRST_REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Segundo Alerta (Padrão: 30 minutos antes)
              </label>
              <select
                value={localSettings.secondReminderMinutes ?? 30}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    secondReminderMinutes: parseInt(e.target.value, 10),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all cursor-pointer"
              >
                {SECOND_REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Duration & Custom Domain card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              Duração e Endereço Base (Opcional)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Duração Padrão (min)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  type="number"
                  min="5"
                  max="480"
                  value={localSettings.defaultDurationMinutes || 30}
                  onChange={(e) =>
                    setLocalSettings({
                      ...localSettings,
                      defaultDurationMinutes: parseInt(e.target.value, 10) || 30,
                    })
                  }
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                URL Base para QR Code (Opcional)
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
                <input
                  type="url"
                  value={localSettings.customAppUrl || ''}
                  onChange={(e) => setLocalSettings({ ...localSettings, customAppUrl: e.target.value })}
                  placeholder="Deixe em branco para usar o endereço atual do navegador"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#044C8C] dark:focus:ring-[#1D92D1] transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          {confirmReset ? (
            <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 px-3 py-2 rounded-xl">
              <span className="text-xs font-medium text-red-700 dark:text-red-300">
                Restaurar configurações iniciais?
              </span>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
              >
                Sim, restaurar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Restaurar Padrões
            </button>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold rounded-xl text-white bg-[#044C8C] hover:bg-[#033c70] dark:bg-[#1D92D1] dark:hover:bg-[#1579af] transition-all shadow-md shadow-[#044C8C]/10 flex items-center gap-2 cursor-pointer"
          >
            {justSaved ? (
              <>
                <Check className="h-4.5 w-4.5 text-emerald-300" />
                <span>Salvo com sucesso!</span>
              </>
            ) : (
              <span>Salvar Configurações</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
