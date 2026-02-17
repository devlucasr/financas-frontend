# 💰 Dashboard Financeiro Profissional

Dashboard web completo para análise e visualização de dados financeiros do Bot WhatsApp.

![Next.js](https://img.shields.io/badge/Next.js-14.0-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)

## 📊 Funcionalidades

### 🏠 Visão Geral
- ✅ Cards com totais (Entradas, Gastos, Saldo, Taxa de Economia)
- ✅ Gráficos de pizza (Gastos por categoria e forma de pagamento)
- ✅ Tabela com últimas 10 transações
- ✅ Navegação entre meses

### 📈 Análise Detalhada
- ✅ Distribuição de gastos por categoria
- ✅ Distribuição de entradas por origem
- ✅ Análise de formas de pagamento
- ✅ Top 5 categorias com barras de progresso
- ✅ Listagem completa com percentuais

### 📜 Histórico Completo
- ✅ Todas as transações do mês
- ✅ Filtros por tipo (Todas, Entradas, Gastos)
- ✅ Exportação para CSV
- ✅ Totalizadores dinâmicos

### 📊 Comparativo Mensal
- ✅ Gráfico de barras com evolução (3, 6 ou 12 meses)
- ✅ Médias de entradas, gastos e saldo
- ✅ Variação percentual vs mês anterior
- ✅ Taxa de economia mensal
- ✅ Tabela detalhada com todos os meses

## 🎨 Design

- ✨ Interface moderna e profissional
- 📱 100% Responsivo (mobile, tablet, desktop)
- 🎯 UI/UX otimizada para análise financeira
- 🌈 Cores semânticas (verde = entrada, vermelho = gasto, azul = saldo)
- ⚡ Carregamento rápido e transições suaves

## 🚀 Instalação

### 1. Navegue para o diretório

```bash
cd dashboard
```

### 2. Instale as dependências

```bash
npm install
# ou
yarn install
# ou
pnpm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env.local`:

```env
# Mesmas credenciais do bot WhatsApp
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

### 4. Execute o dashboard

```bash
npm run dev
```

Acesse: **http://localhost:3000**

## 📁 Estrutura do Projeto

```
dashboard/
├── app/                      # Páginas Next.js 14 (App Router)
│   ├── layout.tsx           # Layout com sidebar e navegação
│   ├── page.tsx             # Página principal (Visão Geral)
│   ├── analise/             # Análise detalhada
│   ├── historico/           # Histórico completo
│   ├── comparativo/         # Comparativo mensal
│   └── globals.css          # Estilos globais (Tailwind)
│
├── components/              # Componentes React reutilizáveis
│   ├── StatCard.tsx         # Card de estatística
│   ├── CategoryPieChart.tsx # Gráfico de pizza
│   ├── MonthlyComparisonChart.tsx # Gráfico de barras
│   ├── TransactionsTable.tsx      # Tabela de transações
│   └── MonthSelector.tsx          # Seletor de mês
│
├── lib/                     # Bibliotecas e utilitários
│   ├── supabase.ts         # Cliente Supabase
│   ├── api.ts              # Funções de API (queries)
│   └── utils.ts            # Funções auxiliares
│
├── types/                   # Tipos TypeScript
│   └── index.ts            # Interfaces e Enums
│
└── public/                  # Arquivos estáticos
```

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Descrição |
|-----------|-----------|
| **Next.js 14** | Framework React com App Router |
| **TypeScript** | Tipagem estática |
| **Tailwind CSS** | Estilização moderna |
| **Recharts** | Biblioteca de gráficos |
| **Supabase** | Backend e banco PostgreSQL |
| **Lucide React** | Ícones modernos |
| **date-fns** | Manipulação de datas |

## 📊 Gráficos Disponíveis

### Gráfico de Pizza
- Gastos por categoria
- Gastos por forma de pagamento
- Entradas por origem
- Mostra percentual e valor

### Gráfico de Barras
- Comparação mensal (Entradas vs Gastos vs Saldo)
- Evolução temporal
- Formato compacto com tooltip

### Barras de Progresso
- Top 5 categorias
- Percentual visual
- Cores customizadas

## 🎯 Páginas Detalhadas

### 1. Visão Geral (`/`)
Dashboard principal com visão consolidada do mês atual:
- 4 cards principais (Entradas, Gastos, Saldo, Economia)
- 2 gráficos de pizza
- Últimas 10 transações
- Seletor de mês

### 2. Análise (`/analise`)
Análise aprofundada por categoria:
- Distribuição visual de gastos
- Distribuição de entradas
- Formas de pagamento
- Top 5 categorias
- Listagem completa com detalhes

### 3. Histórico (`/historico`)
Listagem completa de transações:
- Filtros por tipo
- Exportação CSV
- Totalizadores
- Tabela completa

### 4. Comparativo (`/comparativo`)
Análise temporal:
- Gráfico de evolução
- Médias do período
- Variações percentuais
- Tabela comparativa

## 💡 Funcionalidades Avançadas

### Exportação CSV
```javascript
// Exporta transações do mês atual
const handleExport = () => {
  // Gera arquivo CSV com todas as transações
  // Inclui: Data, Tipo, Categoria, Forma, Valor, Usuário
};
```

### Navegação entre Meses
```javascript
// Navega entre meses facilmente
<MonthSelector 
  currentMonth={currentMonth}
  onMonthChange={setCurrentMonth}
/>
```

### Filtros Dinâmicos
```javascript
// Filtra transações por tipo
setFilter('all' | 'GASTO' | 'ENTRADA')
```

## 🔗 Integração com o Bot

O dashboard se conecta **diretamente** ao mesmo banco Supabase do bot WhatsApp:
- ✅ Dados em tempo real
- ✅ Mesmas credenciais
- ✅ Sincronização automática
- ✅ Sem necessidade de API intermediária

## 🚀 Deploy em Produção

### Opção 1: Vercel (Recomendado)

```bash
# 1. Instale a CLI da Vercel
npm i -g vercel

# 2. Faça deploy
cd dashboard
vercel

# 3. Configure as variáveis de ambiente no painel da Vercel
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Opção 2: Netlify

```bash
# 1. Build do projeto
npm run build

# 2. Deploy da pasta .next
netlify deploy --prod
```

### Opção 3: Docker

```dockerfile
# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build e run
docker build -t dashboard-financeiro .
docker run -p 3000:3000 dashboard-financeiro
```

## 📱 Responsividade

O dashboard é **100% responsivo**:

- **Desktop** (1920px+): 4 colunas de cards, gráficos lado a lado
- **Laptop** (1024px - 1920px): 2-3 colunas adaptáveis
- **Tablet** (768px - 1024px): 2 colunas, sidebar colapsável
- **Mobile** (< 768px): 1 coluna, navegação em hambúrguer

## 🎨 Customização

### Cores

Edite `app/globals.css` para personalizar o tema:

```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Cor principal */
  --secondary: 210 40% 96.1%;    /* Cor secundária */
  /* ... */
}
```

### Gráficos

Customize cores em `components/CategoryPieChart.tsx`:

```typescript
const COLORS = [
  '#10b981', // verde
  '#3b82f6', // azul
  '#f59e0b', // âmbar
  // ... adicione mais cores
];
```

## 🐛 Troubleshooting

### Erro de conexão com Supabase
```bash
# Verifique se as credenciais estão corretas
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Gráficos não aparecem
```bash
# Reinstale dependências
rm -rf node_modules
npm install
```

### Build falha
```bash
# Limpe cache e rebuild
rm -rf .next
npm run build
```

## 📈 Melhorias Futuras

- [ ] Dark mode
- [ ] Filtros avançados (por usuário, período customizado)
- [ ] Metas mensais e alertas
- [ ] Relatórios em PDF
- [ ] Previsões com ML
- [ ] Notificações push
- [ ] Multi-usuário com autenticação

## 📄 Licença

MIT - Você pode usar e modificar livremente

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir funcionalidades
- Enviar pull requests

## 📞 Suporte

Precisa de ajuda? Entre em contato!

---

**Desenvolvido com ❤️ para análise financeira pessoal**

🎉 **Comece agora:** `cd dashboard && npm install && npm run dev`

