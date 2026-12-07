export interface Appointment {
  id: string;
  patientName: string; // Apenas primeiro nome
  title: string; // Motivo neutro da consulta
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string; // Unidade de Saúde / Local
  establishment?: string; // Estabelecimento ou instituição (opcional)
  notes: string; // Orientações administrativas opcionais
  reminder1Minutes?: number; // Primeiro lembrete no calendário (.ics)
  reminder2Minutes?: number; // Segundo lembrete no calendário (.ics)
  createdAt: number;
}

export interface ClinicSettings {
  clinicName: string; // Estabelecimento / Instituição (opcional)
  professionalName: string; // Identificação do profissional (opcional)
  defaultLocation: string; // Nome completo da UBS selecionada como padrão
  ubsList: string[]; // Lista personalizável de UBS disponíveis na estação
  defaultDurationMinutes: number;
  firstReminderMinutes: number; // Padrão: 1440 (1 dia antes)
  secondReminderMinutes: number; // Padrão: 30 (30 minutos antes), 0 = desativado
  customAppUrl?: string;
}
