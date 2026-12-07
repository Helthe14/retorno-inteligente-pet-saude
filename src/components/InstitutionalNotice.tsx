import React from 'react';

interface InstitutionalNoticeProps {
  compact?: boolean;
}

export default function InstitutionalNotice({ compact = false }: InstitutionalNoticeProps) {
  return (
    <section
      aria-label="Aviso sobre o protótipo e identificação institucional"
      className={`w-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs ${
        compact ? 'p-4 space-y-3.5' : 'p-5 md:p-6 space-y-4'
      }`}
    >
      {/* Mandatory prototype notice */}
      <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 p-3.5 md:p-4 text-left space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
            Aviso sobre o protótipo
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
            Protótipo Acadêmico
          </span>
        </div>
        <p className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
          Este é um protótipo de aplicativo web para criar lembretes de retornos de consulta. Trata-se de tecnologia digital que ainda não foi testada e validada, tendo sido elaborada por estudantes de graduação no contexto do PET-Saúde Digital.
        </p>
      </div>

      {/* Official institutional logos & attribution */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
        <div className="flex items-center justify-center gap-3 shrink-0">
          <div className="bg-white rounded-xl border border-slate-200/80 p-2 shadow-xs flex items-center justify-center">
            <img
              src="/assets/aistudio/Bras_o_UFRR_Bras_o_UFRR_cor_eb15e5ce.png"
              alt="Brasão oficial da Universidade Federal de Roraima (UFRR)"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-2 shadow-xs flex items-center justify-center">
            <img
              src="/assets/aistudio/pet-saude_09afd5d1.png"
              alt="Logomarca oficial do PET-Saúde — Informação e Saúde Digital"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>
        </div>

        <div className="text-center sm:text-left space-y-1 flex-1 min-w-0">
          <p className="text-xs font-extrabold text-[#044C8C] dark:text-slate-100">
            Retorno UBS
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
            Protótipo de aplicativo web para criação de lembretes de retornos de consulta.
          </p>
          <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug">
            Universidade Federal de Roraima (UFRR)
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
            Programa de Educação pelo Trabalho para a Saúde — PET-Saúde: Informação e Saúde Digital.
          </p>
        </div>
      </div>
    </section>
  );
}
