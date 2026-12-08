# Retorno UBS — Protótipo PET-Saúde Digital | UFRR

> **IMPORTANTE: ESTE PROJETO É UM PROTÓTIPO ACADÊMICO.**
>
> Este é um protótipo de aplicativo web para criar lembretes de retornos de consulta. Trata-se de tecnologia digital que ainda não foi testada e validada, tendo sido elaborada por estudantes de graduação no contexto do PET-Saúde Digital.

## 1. Identificação do projeto

**Nome:** Retorno UBS  
**Instituição:** Universidade Federal de Roraima (UFRR)  
**Programa:** Programa de Educação pelo Trabalho para a Saúde — PET-Saúde(GT01): Informação e Saúde Digital  
**Área:** Saúde Digital  
**Tipo de tecnologia:** Protótipo de aplicativo web (Single Page Application)  
**Situação:** Protótipo acadêmico em desenvolvimento, ainda não testado e validado em ambiente assistencial.

**Repositório:** https://github.com/Helthe14/retorno-inteligente-pet-saude  
**Aplicação:** https://retorno-ubs.ai.studio/

## 2. Apresentação

O Retorno UBS é um protótipo de aplicativo web desenvolvido por estudantes de graduação da Universidade Federal de Roraima (UFRR), no contexto do PET-Saúde: Informação e Saúde Digital.

A proposta surgiu da necessidade de explorar formas simples de organizar e compartilhar lembretes de retornos de consultas, buscando apoiar a continuidade do cuidado nas Unidades Básicas de Saúde (UBS).

A aplicação permite gerar lembretes digitais de consulta por meio de QR Code, links codificados, link direto para o Google Agenda e arquivo de calendário no formato `.ics`.

Por se tratar de tecnologia experimental em desenvolvimento, o projeto **não deve ser considerado um produto final nem uma solução pronta para implantação ou uso assistencial**.

## 3. Objetivo

Desenvolver e explorar uma solução digital experimental para criar e compartilhar lembretes de retornos de consulta de maneira acessível, sem depender de servidor de banco de dados próprio no fluxo atual do protótipo.

## 4. Funcionalidades implementadas

Na versão atual do protótipo, encontram-se implementados os seguintes recursos:

- **Cadastro e revisão de lembretes (`Form.tsx`):** preenchimento ativo de primeiro nome do paciente, motivo neutro da consulta (como *Consulta na UBS*, *Retorno na UBS*, *Atendimento na UBS*), data (com validação de calendário e bloqueio de datas passadas), horário, UBS de atendimento e orientações administrativas opcionais, com verificação contra termos clínicos sensíveis e etapa de revisão antes da geração do QR Code.
- **Configurações da unidade (`Settings.tsx`):** menu suspenso de Unidade de Saúde com lista inicial de UBS de Boa Vista (RR), permitindo selecionar a unidade padrão, cadastrar novas unidades, editar e remover itens, além de configurar estabelecimento opcional, identificação opcional do profissional/equipe, duração do evento e antecedência de dois alertas (padrão inicial: 1 dia antes e 30 minutos antes).
- **Geração de QR Codes (`QRView.tsx`):** exibição prioritária do **QR Code do Google Agenda** como opção principal, com alternativa de **QR Code do Cartão Digital** logo abaixo, download da imagem PNG, cópia de link e compartilhamento via Web Share API do navegador (com fallback para cópia de link).
- **Cartão digital do paciente (`PatientView.tsx`):** página de visualização acessada pelo parâmetro `?p=`, exibindo os dados do lembrete, botão principal para **Abrir no Google Agenda**, download de arquivo **`.ics`**, link de localização/rota no Google Maps, cópia de resumo textual e layout preparado para impressão/PDF.
- **Painel local de lembretes gerados (`HistoryList.tsx`):** listagem dos lembretes armazenados localmente no navegador, com pesquisa por texto, contagem local (total gerado e registros com data hoje ou futura), reabertura do QR Code e exclusão com confirmação na interface.
- **Tema claro/escuro e identificação institucional (`App.tsx`, `InstitutionalNotice.tsx`):** alternância persistente entre modo claro e escuro, aviso obrigatório de protótipo visível na interface e exibição das logomarcas oficiais da UFRR e do PET-Saúde: Informação e Saúde Digital.

> **Observação:** Funcionalidades presentes em versões anteriores ou concepções iniciais — como envio direto por WhatsApp, simulação de confirmação de presença pelo paciente ou métricas de comparecimento/adesão — foram removidas por não haver backend nem fluxo real de confirmação. Não há envio automático de mensagens por WhatsApp, SMS ou servidor.

## 5. Tecnologias utilizadas

Dependências diretamente utilizadas pelo código-fonte da aplicação (`src/`):

| Tecnologia | Versão declarada (`package.json`) | Versão instalada (`package-lock.json`) | Finalidade |
|---|---|---|---|
| React | `^19.0.1` | `19.2.6` | Construção da interface |
| React DOM | `^19.0.1` | `19.2.6` | Renderização no navegador |
| TypeScript | `~5.8.2` | `5.8.3` | Tipagem estática |
| Vite | `^6.2.3` | `6.4.5` | Servidor de desenvolvimento e build |
| `@vitejs/plugin-react` | `^5.0.4` | `5.2.0` | Integração React no Vite |
| Tailwind CSS / `@tailwindcss/vite` | `^4.1.14` | `4.3.0` | Estilização da interface |
| `lucide-react` | `^0.546.0` | `0.546.0` | Ícones de interface |
| `qrcode.react` | `^4.2.0` | `4.2.0` | Geração de QR Codes em `<canvas>` |
| `@types/node` | `^22.14.0` | `22.19.19` | Tipagens Node para `vite.config.ts` e `tsc` |

As bibliotecas de execução no navegador permanecem em `dependencies` (`react`, `react-dom`, `lucide-react`, `qrcode.react`), enquanto ferramentas de desenvolvimento, tipagem e compilação permanecem em `devDependencies` (`vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `@types/node`).

## 6. Funcionamento técnico

A aplicação funciona inteiramente no navegador do usuário (client-side), sem banco de dados centralizado e sem API própria de backend.

### 6.1. Integração com calendários

- **Google Agenda:** utiliza geração de URL pública (`https://calendar.google.com/calendar/render?action=TEMPLATE`), não havendo integração via API REST ou OAuth do Google Calendar. Por limitação desse formato de URL, o link não configura múltiplos alertas personalizados diretamente (aplicando o padrão da conta do usuário, normalmente 30 minutos antes); por isso, a interface orienta o paciente sobre como adicionar manualmente o alerta de 1 dia antes.
- **Arquivo iCalendar (`.ics`):** gerado localmente no navegador segundo a especificação RFC 5545, incluindo dois blocos `BEGIN:VALARM ... END:VALARM` separados (por padrão, `TRIGGER:-PT1440M` e `TRIGGER:-PT30M`). A preservação e o disparo dos avisos dependem do aplicativo de calendário e das permissões de notificação do dispositivo do paciente.

### 6.2. Armazenamento e codificação de dados

- As configurações da unidade (`ri_clinic_settings`), a preferência de tema (`ri_dark_mode`) e o histórico de lembretes gerados (`ri_appointments`) são gravados apenas no `localStorage` do navegador do dispositivo utilizado.
- Os dados exibidos no Cartão Digital são serializados em JSON e codificados em Base64url no parâmetro de consulta `?p=`. **Codificação Base64url não é criptografia** e qualquer pessoa com acesso ao link ou QR Code consegue ler o conteúdo codificado.

## 7. Privacidade e segurança

Por tratar de contexto de saúde, o protótipo adota práticas de minimização de dados e sanitização na entrada/decodificação:

- Solicita apenas o **primeiro nome** do paciente, motivo neutro da consulta e orientações administrativas opcionais.
- Possui filtro local para alertar e bloquear termos clínicos sensíveis comuns no formulário (como códigos CID, prontuário, diagnósticos, patologias ou medicações).
- Valida datas reais de calendário, horários e caracteres permitidos ao decodificar o parâmetro `?p=`, limpando o parâmetro da barra de endereços via `window.history.replaceState` ao retornar ao painel.
- Não armazena nem expõe chaves de API, credenciais ou dados de pacientes no repositório.
- **Importante:** A arquitetura atual baseada em `localStorage` e parâmetros na URL **não constitui garantia de segurança nem conformidade automática com a LGPD**. Em computadores compartilhados, o histórico local permanece acessível a outros usuários do mesmo perfil de navegador. Recomenda-se utilizar apenas dados fictícios durante testes e demonstrações.

## 8. Limitações do protótipo

- Não foi testado nem validado em ambiente real de atendimento nas UBS.
- Não possui comprovação de efetividade na redução de faltas às consultas.
- Não realiza envio automático de notificações por WhatsApp, SMS, e-mail ou servidor.
- Não possui sincronização entre dispositivos nem controle de acesso/autenticação.
- O link direto do Google Agenda não permite configurar múltiplos alarmes via URL.
- A compatibilidade real de leitura de QR Codes e importação de `.ics` varia conforme o aparelho, sistema operacional e aplicativo de agenda do paciente.

## 9. Como executar o projeto localmente

### Pré-requisitos

- Node.js 18 ou superior (recomendado Node.js 20+)
- npm
- Git

### 9.1. Clonar e acessar o repositório

```bash
git clone https://github.com/Helthe14/retorno-inteligente-pet-saude.git
cd retorno-inteligente-pet-saude
```

### 9.2. Instalar as dependências

```bash
npm install
```

### 9.3. Executar em desenvolvimento

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

### 9.4. Verificar tipagem e gerar build de produção

```bash
npm run lint
npm run build
```

Os arquivos estáticos compilados serão gerados na pasta `dist/`.

## 10. Organização do repositório

```text
retorno-inteligente-pet-saude/
│
├── public/
│   └── assets/
│       └── aistudio/              # Logomarcas oficiais (UFRR e PET-Saúde)
├── src/
│   ├── components/                # Componentes React da interface
│   │   ├── BrandLogo.tsx
│   │   ├── Form.tsx
│   │   ├── HistoryList.tsx
│   │   ├── InstitutionalNotice.tsx
│   │   ├── PatientView.tsx
│   │   ├── QRView.tsx
│   │   └── Settings.tsx
│   ├── constants/
│   │   └── ubs.ts                 # Lista inicial de UBS de Boa Vista (RR)
│   ├── services/
│   │   └── calendarService.ts     # Sanitização, Base64url, Google Agenda e .ics
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile                     # Configuração opcional de build multi-stage (Nginx)
├── index.html
├── metadata.json
├── nginx-custom.conf              # Configuração Nginx opcional com cabeçalhos HTTP
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 11. Documentação técnica complementar

A documentação técnica em PDF será elaborada a partir das especificações verificadas no código-fonte e disponibilizada após revisão e validação pelos professores responsáveis.

## 12. Identidade institucional

O protótipo apresenta na própria interface (`InstitutionalNotice.tsx` e `PatientView.tsx`) o aviso obrigatório de protótipo e as logomarcas oficiais da **Universidade Federal de Roraima (UFRR)** e do **PET-Saúde — Informação e Saúde Digital**, respeitando suas proporções e cores originais.

## 13. Compartilhamento e validação

O código-fonte, a documentação técnica e o link de acesso ao protótipo serão submetidos aos professores responsáveis para avaliação, validação e eventual encaminhamento ao PET-Saúde Digital nacional.

---

**Universidade Federal de Roraima (UFRR)**  
**Programa de Educação pelo Trabalho para a Saúde — PET-Saúde: Informação e Saúde Digital**  

*Protótipo acadêmico desenvolvido por estudantes de graduação.*
