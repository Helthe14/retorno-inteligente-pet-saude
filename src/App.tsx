import React from 'react';
import { Appointment, ClinicSettings } from './types';
import { decodeAppointmentData } from './services/calendarService';
import Form from './components/Form';
import QRView from './components/QRView';
import HistoryList from './components/HistoryList';
import Settings, { defaultSettings } from './components/Settings';
import PatientView from './components/PatientView';
import InstitutionalNotice from './components/InstitutionalNotice';
import { Calendar, History, Settings as SettingsIcon, Plus, Sun, Moon } from 'lucide-react';

const LEGACY_FICTITIOUS_CLINIC = 'Secretaria Municipal de Saúde';
const LEGACY_FICTITIOUS_PROF = 'Dr. Carlos Medeiros';

export default function App() {
  const [currentTab, setCurrentTab] = React.useState<'novo' | 'historico' | 'ajustes'>('novo');
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [settings, setSettings] = React.useState<ClinicSettings>(defaultSettings);
  const [darkMode, setDarkMode] = React.useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem('ri_dark_mode');
      if (savedTheme !== null) {
        return savedTheme === 'true';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [activeAppointment, setActiveAppointment] = React.useState<Appointment | null>(null);
  const [patientAppointment, setPatientAppointment] = React.useState<Appointment | null>(null);
  const [appUrl, setAppUrl] = React.useState('');
  const [corruptedLink, setCorruptedLink] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramData = params.get('p');
    if (paramData) {
      const decoded = decodeAppointmentData(paramData);
      if (decoded) {
        setPatientAppointment(decoded);
      } else {
        setCorruptedLink(true);
      }
    }

    // Load & migrate Clinic settings safely, stripping legacy fictitious defaults
    try {
      const savedSettings = localStorage.getItem('ri_clinic_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as Partial<ClinicSettings> & { defaultNotes?: string };
        const cleanClinicName =
          parsed.clinicName === LEGACY_FICTITIOUS_CLINIC ? '' : (parsed.clinicName ?? '');
        const cleanProfName =
          parsed.professionalName === LEGACY_FICTITIOUS_PROF ? '' : (parsed.professionalName ?? '');

        const migratedUbsList = Array.isArray(parsed.ubsList)
          ? parsed.ubsList
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .map((item) => item.replace(/[<>]/g, '').trim().slice(0, 200))
          : [...defaultSettings.ubsList];

        const cleanDefaultLoc = (parsed.defaultLocation ?? '').replace(/[<>]/g, '').trim().slice(0, 200);
        if (
          !Array.isArray(parsed.ubsList) &&
          cleanDefaultLoc &&
          !migratedUbsList.includes(cleanDefaultLoc)
        ) {
          migratedUbsList.push(cleanDefaultLoc);
        }

        const migrated: ClinicSettings = {
          clinicName: cleanClinicName,
          professionalName: cleanProfName,
          defaultLocation: cleanDefaultLoc,
          ubsList: migratedUbsList,
          defaultDurationMinutes:
            typeof parsed.defaultDurationMinutes === 'number' && parsed.defaultDurationMinutes >= 5
              ? parsed.defaultDurationMinutes
              : defaultSettings.defaultDurationMinutes,
          firstReminderMinutes:
            typeof parsed.firstReminderMinutes === 'number'
              ? parsed.firstReminderMinutes
              : defaultSettings.firstReminderMinutes,
          secondReminderMinutes:
            typeof parsed.secondReminderMinutes === 'number'
              ? parsed.secondReminderMinutes
              : defaultSettings.secondReminderMinutes,
          customAppUrl: parsed.customAppUrl ?? '',
        };
        setSettings(migrated);
      }
    } catch (e) {
      console.warn('Failed to read clinic settings from localStorage:', e);
    }

    // Load Appointment list safely
    try {
      const savedApps = localStorage.getItem('ri_appointments');
      if (savedApps) {
        const parsedApps = JSON.parse(savedApps);
        if (Array.isArray(parsedApps)) {
          setAppointments(parsedApps);
        }
      }
    } catch (e) {
      console.warn('Failed to read appointments list from localStorage:', e);
    }

    setAppUrl(window.location.origin);
  }, []);

  // Synchronize HTML .dark class and persist in localStorage
  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('ri_dark_mode', String(darkMode));
    } catch (e) {
      console.warn('Failed to save dark mode preference to localStorage:', e);
    }
  }, [darkMode]);

  const handleSaveAppointments = (updated: Appointment[]) => {
    setAppointments(updated);
    try {
      localStorage.setItem('ri_appointments', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save appointments list to localStorage:', e);
    }
  };

  const handleCreateAppointment = (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newApp: Appointment = {
      ...appointmentData,
      id: `app_${Date.now()}`,
      createdAt: Date.now(),
    };

    const updatedList = [newApp, ...appointments];
    handleSaveAppointments(updatedList);
    setActiveAppointment(newApp);
  };

  const handleDeleteAppointment = (id: string) => {
    const updated = appointments.filter((a) => a.id !== id);
    handleSaveAppointments(updated);
    if (activeAppointment?.id === id) {
      setActiveAppointment(null);
    }
  };

  const handleSaveSettings = (updatedSettings: ClinicSettings) => {
    setSettings(updatedSettings);
    try {
      localStorage.setItem('ri_clinic_settings', JSON.stringify(updatedSettings));
    } catch (e) {
      console.warn('Failed to save clinic settings to localStorage:', e);
    }
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  if (corruptedLink && !patientAppointment) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 transition-colors duration-300">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-sm">
          <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto text-xl">
            ⚠️
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Convite Não Encontrado ou Inválido
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            O link de retorno acessado está incompleto ou contém parâmetros inválidos. Por favor, solicite à sua Unidade Básica de Saúde um novo QR Code.
          </p>
          <button
            type="button"
            onClick={() => {
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('p');
                window.history.replaceState({}, '', url.pathname);
              } catch (e) {
                console.error(e);
              }
              setCorruptedLink(false);
            }}
            className="px-5 py-2.5 bg-[#044C8C] dark:bg-[#1D92D1] text-white rounded-xl text-xs font-semibold hover:bg-[#033c70] dark:hover:bg-[#1579af] transition-colors cursor-pointer"
          >
            Acessar Sistema Principal
          </button>
        </div>
      </div>
    );
  }

  if (patientAppointment) {
    return (
      <PatientView
        appointment={patientAppointment}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        durationMinutes={settings.defaultDurationMinutes}
        onBackToAdmin={() => {
          try {
            const url = new URL(window.location.href);
            url.searchParams.delete('p');
            window.history.replaceState({}, '', url.pathname);
          } catch (e) {
            console.error('Failed to clean URL parameter:', e);
          }
          setPatientAppointment(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans flex flex-col justify-between transition-colors duration-300 selection:bg-orange-100 dark:selection:bg-slate-800 pb-24 md:pb-8 relative">
      {/* Decorative top brand gradient */}
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-[#1D92D1]/5 via-[#F26F22]/5 to-transparent pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 pt-5 md:pt-10 space-y-6 flex-1 z-10">
        {/* Clinician Hub Header */}
        <header className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-[#044C8C] dark:bg-[#1D92D1] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-col">
                <span className="font-extrabold text-base md:text-lg tracking-tight text-[#044C8C] dark:text-white leading-tight">
                  Retorno UBS
                </span>
                <span className="text-[10px] md:text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide mt-0.5 truncate">
                  UFRR • PET-Saúde: Informação e Saúde Digital
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-full text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F26F22]" />
              <span className="font-bold text-[10px] text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                Protótipo Acadêmico
              </span>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              {darkMode ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#044C8C]" />
                  <span className="hidden sm:inline">Escuro</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Inner views based on tab and QR state */}
        <main className="md:grid md:grid-cols-4 md:gap-8 items-start">
          {/* Side Nav rail for Desktops */}
          <aside className="hidden md:block col-span-1 space-y-2 sticky top-6">
            <button
              type="button"
              onClick={() => {
                setActiveAppointment(null);
                setCurrentTab('novo');
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all outline-none cursor-pointer ${
                currentTab === 'novo' && !activeAppointment
                  ? 'bg-[#044C8C] dark:bg-[#1D92D1] text-white shadow-sm shadow-[#044C8C]/10 border-l-4 border-[#F26F22]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800'
              }`}
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Novo Retorno</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveAppointment(null);
                setCurrentTab('historico');
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all outline-none cursor-pointer ${
                currentTab === 'historico' && !activeAppointment
                  ? 'bg-[#044C8C] dark:bg-[#1D92D1] text-white shadow-sm shadow-[#044C8C]/10 border-l-4 border-[#F26F22]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800'
              }`}
            >
              <History className="h-4.5 w-4.5" />
              <span>Painel / Histórico</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveAppointment(null);
                setCurrentTab('ajustes');
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all outline-none cursor-pointer ${
                currentTab === 'ajustes' && !activeAppointment
                  ? 'bg-[#044C8C] dark:bg-[#1D92D1] text-white shadow-sm shadow-[#044C8C]/10 border-l-4 border-[#F26F22]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800'
              }`}
            >
              <SettingsIcon className="h-4.5 w-4.5" />
              <span>Configurações</span>
            </button>

            {/* Micro branding guide */}
            <div className="pt-6 px-4 space-y-2.5 border-t border-slate-200 dark:border-slate-800 mt-4 text-left">
              <span className="text-[10px] font-bold text-[#044C8C] dark:text-[#1D92D1] uppercase tracking-wider block">
                Como Funciona?
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                1. Preencha e revise os dados do retorno.
                <br />
                2. Gere o QR Code e o Cartão Digital.
                <br />
                3. O paciente lê o código para salvar a data na agenda do celular.
              </p>
            </div>
          </aside>

          {/* Core dynamic Workspace window */}
          <section className="col-span-3 space-y-6">
            {activeAppointment ? (
              <QRView
                appointment={activeAppointment}
                durationMinutes={settings.defaultDurationMinutes}
                onBack={() => {
                  setActiveAppointment(null);
                  setCurrentTab('novo');
                }}
                appUrl={settings.customAppUrl?.trim() || appUrl || window.location.origin}
              />
            ) : (
              <>
                {currentTab === 'novo' && (
                  <Form settings={settings} onSubmit={handleCreateAppointment} />
                )}

                {currentTab === 'historico' && (
                  <HistoryList
                    appointments={appointments}
                    onSelectAppointment={(app) => setActiveAppointment(app)}
                    onDeleteAppointment={handleDeleteAppointment}
                  />
                )}

                {currentTab === 'ajustes' && (
                  <Settings
                    settings={settings}
                    onSaveSettings={handleSaveSettings}
                    darkMode={darkMode}
                    onToggleDarkMode={toggleDarkMode}
                  />
                )}
              </>
            )}
          </section>
        </main>
      </div>

      {/* Persistent Bottom Tab navigation for mobile screens */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 flex items-center justify-around py-3 px-4 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setActiveAppointment(null);
            setCurrentTab('novo');
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer outline-none ${
            currentTab === 'novo' && !activeAppointment
              ? 'text-[#044C8C] dark:text-[#1D92D1] font-bold'
              : 'text-slate-500 dark:text-slate-400 font-medium'
          }`}
        >
          <Plus className="h-5 w-5" />
          <span className="text-[10px]">Novo Retorno</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveAppointment(null);
            setCurrentTab('historico');
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer outline-none ${
            currentTab === 'historico' && !activeAppointment
              ? 'text-[#044C8C] dark:text-[#1D92D1] font-bold'
              : 'text-slate-500 dark:text-slate-400 font-medium'
          }`}
        >
          <History className="h-5 w-5" />
          <span className="text-[10px]">Histórico</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveAppointment(null);
            setCurrentTab('ajustes');
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer outline-none ${
            currentTab === 'ajustes' && !activeAppointment
              ? 'text-[#044C8C] dark:text-[#1D92D1] font-bold'
              : 'text-slate-500 dark:text-slate-400 font-medium'
          }`}
        >
          <SettingsIcon className="h-5 w-5" />
          <span className="text-[10px]">Ajustes</span>
        </button>
      </nav>

      {/* Institutional Footer (visible on mobile and desktop) */}
      <footer className="w-full max-w-4xl mx-auto px-4 md:px-6 mt-10 pt-4 pb-4 z-10">
        <InstitutionalNotice />
      </footer>
    </div>
  );
}
