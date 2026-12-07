# Spec-Driven Development — Webapp de Louvores e Escala de Culto (IBR)

> **Instrução para a IA executora:** Implemente o projeto descrito abaixo seguindo estritamente as decisões de arquitetura, modelagem, regras de negócio e critérios de aceite. Não introduza complexidade desnecessária (como PWA, service workers, cache offline customizado ou área administrativa nesta fase).

---

## 1. Objetivo e Escopo

Construir um webapp mobile-first para o ministério de música da igreja, acessado diretamente pelo navegador do celular (iOS e Android), sem fluxo de instalação.

### Funcionalidades Core
1. **Tela Inicial (`/` — Culto Mais Recente):**
   - Busca e exibe automaticamente o culto mais recente cadastrado na coleção `services` (ordenado por `date` decrescente).
   - Lista os louvores na sequência definida (`items` ordenado por `order`: `1`, `2`, `3`...), mostrando ordem no culto, número/código próprio do louvor e título.
   - Ao tocar em um louvor da escala, navega para a tela de visualização do louvor.
   - Disponibiliza na própria tela inicial (ou barra de navegação fixa/superior sempre visível) acesso rápido e intuitivo para **buscar qualquer louvor** do repertório completo.
2. **Busca de Louvores:**
   - Permite buscar louvores pelo **número/índice próprio** (`code`/`id`, ex.: `"1"`, `"581"`) ou por trecho do **título** (`title`, case-insensitive e sem exigir acentuação exata se possível).
   - Exibe resultados ordenados numericamente pelo código próprio quando sem filtro, ou filtrados conforme digitação.
3. **Tela de Detalhe do Louvor (`/louvor/:id`):**
   - Exibe o número/código próprio (`code`), o título (`title`), a letra completa com quebras de linha e estrofes preservadas, e um botão principal destacado para abrir a cifra externamente no Cifra Club (`chordsUrl` com `target="_blank" rel="noopener noreferrer"`).
   - Se `mediaUrl` estiver preenchido, exibe um botão secundário discreto para ouvir/assistir a referência externa.
4. **Fora de Escopo (Fase 1):**
   - Área administrativa / CRUD pelo navegador (dados serão inseridos via script de carga e Console do Firebase).
   - PWA / Service Worker / persistência offline complexa.
   - Parser de cifras ou transposição de tom no app (cifras abrem direto no Cifra Club).

---

## 2. Stack, Arquitetura e Estrutura do Repositório

- **Front-end:** React + Vite + TypeScript + Tailwind CSS.
- **SDK / Banco / Hospedagem:** Firebase JS SDK (`firebase/app`, `firebase/firestore`), Cloud Firestore (somente leitura pública) e Firebase Hosting.
- **Identidade Visual:**
  - Fundo principal branco (`#FFFFFF`).
  - Superfícies, cards e bordas em tons de cinza (`#F4F4F5`, `#E4E4E7`, `#52525B`, texto principal `#18181B`).
  - Cor de destaque primária em vermelho (`#DC2626` / hover `#B91C1C`) para botões principais (ex.: "Abrir cifra"), badges do número do louvor e estados ativos.
  - Tipografia limpa, tamanho confortável para leitura em palco no celular (mínimo `16px`/`18px` para letras) e bom contraste.
- **Organização no Repositório:**
  - Manter intactos os arquivos legados na raiz (`songs.json`, `letras/*.html`, `index.html`, `style.css`, `assets/`).
  - Criar o novo webapp dentro da subpasta `webapp/`.
  - Criar scripts de migração/carga dentro da subpasta `scripts/`.

```text
/
├── assets/
├── letras/
├── songs.json                 # Fonte original de dados para carga inicial
├── webapp/                    # Aplicação React + Vite + Tailwind
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── ...
├── scripts/
│   └── seed-songs.mjs         # Script de importação de songs.json -> Firestore
├── firestore.rules            # Regras de segurança (somente leitura pública)
├── firebase.json              # Configuração do Firebase Hosting + Firestore Rules
└── .github/
    └── workflows/
        └── deploy-webapp.yml  # CI/CD automático para Firebase Hosting
```

---

## 3. Modelagem de Dados (Cloud Firestore)

### Coleção `songs`
Cada documento usa como **Document ID** o próprio `id` string do `songs.json` (ex.: `"1"`, `"10"`, `"581"`).

```json
{
  "code": "1",
  "title": "Digno é o Senhor - Aline Barros",
  "lyrics": "Graças eu Te dou, Pai\nPelo preço que pagou\n...\n\nPelos cravos em Tuas mãos\n...",
  "chordsUrl": "https://www.cifraclub.com.br/aline-barros/digno-o-senhor--/",
  "mediaUrl": "https://www.youtube.com/watch?v=stKPXkcW5v8&list=RDstKPXkcW5v8&start_radio=1"
}
```

### Coleção `services`
Armazena os planejamentos de culto. O app consulta o documento mais recente ordenando por `date` descendente (`orderBy("date", "desc"), limit(1)`).

```json
{
  "date": "2026-12-06",
  "title": "Culto da Noite",
  "items": [
    {
      "order": 1,
      "songId": "1",
      "code": "1",
      "title": "Digno é o Senhor - Aline Barros"
    }
  ]
}
```

### Regras de Segurança (`firestore.rules`)
Como não há backend nem autenticação de usuários nesta fase, o banco deve ficar estritamente **somente leitura** para clientes públicos:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /songs/{songId} {
      allow read: if true;
      allow write: if false;
    }
    match /services/{serviceId} {
      allow read: if true;
      allow write: if false;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 4. Regras Críticas de Renderização de Letras

- Em louvores, quebras de linha (`\n`) indicam a cadência e respiração da frase cantada — **não devem ser tratadas como parágrafos corridos** nem refluídas como texto comum.
- Linhas em branco (`\n\n`) separam estrofes/blocos musicais.
- **Armazenamento:** salvar `lyrics` no Firestore como uma única `string` preservando `\n` e `\n\n` originais do `songs.json`.
- **Exibição no React:**
  - Dividir `lyrics` em estrofes usando `lyrics.trim().split(/\r?\n\s*\r?\n/)`.
  - Renderizar cada estrofe em seu próprio bloco (`<div className="mb-5 last:mb-0">`) com `whitespace-pre-line` e `leading-relaxed` para manter fielmente cada quebra de linha cantada.

---

## 5. Entregáveis e Detalhes de Implementação

### 5.1. Webapp (`webapp/`)
- Configurar Vite + React + TypeScript + Tailwind CSS.
- Configurar cliente Firebase (`webapp/src/lib/firebase.ts`) lendo variáveis de ambiente `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
- Criar `webapp/.env.example` documentando todas as variáveis (sem valores secretos reais).
- Implementar estados claros de carregamento (*loading*), estado vazio (ex.: "Nenhum culto cadastrado ainda") e tratamento de erro amigável caso falhe a conexão com o Firestore.
- Garantir botão "Voltar" consistente na tela de detalhe do louvor (retornando para a tela anterior/início sem perder contexto).

### 5.2. Script de Carga Inicial (`scripts/seed-songs.mjs`)
- Ler `../songs.json` (relativo a `scripts/`).
- Usar `firebase-admin` (com credencial via `GOOGLE_APPLICATION_CREDENTIALS` ou arquivo `serviceAccountKey.json` ignorado no `.gitignore`).
- Gravar/atualizar documentos na coleção `songs` utilizando `WriteBatch` (respeitando o limite de 500 operações por batch), mapeando:
  - `docId` = `String(item.id)`
  - `code` = `String(item.id)`
  - `title` = `item.title`
  - `lyrics` = `item.lyrics`
  - `chordsUrl` = `item.chords || ""`
  - `mediaUrl` = `item.media || ""`
- Exibir log de progresso e total importado ao finalizar.

### 5.3. Configuração Firebase (`firebase.json` e `.gitignore`)
- Configurar `firebase.json` na raiz apontando:
  - `hosting.public`: `"webapp/dist"`
  - `hosting.rewrites`: `[{ "source": "**", "destination": "/index.html" }]` (suporte a rotas SPA)
  - `firestore.rules`: `"firestore.rules"`
- Garantir no `.gitignore` que `.env`, `.env.local`, `webapp/dist`, `node_modules` e `serviceAccountKey.json` não sejam versionados.

### 5.4. CI/CD (`.github/workflows/deploy-webapp.yml`)
- Disparar em `push` na branch `main` com filtro de caminhos (`paths: ['webapp/**', 'firebase.json', 'firestore.rules']`) e `workflow_dispatch`.
- Etapas:
  1. Checkout do repositório.
  2. Setup Node.js (LTS).
  3. Instalar dependências (`npm ci` em `webapp/`).
  4. Injetar variáveis `VITE_FIREBASE_*` a partir de GitHub Secrets e rodar `npm run build` em `webapp/`.
  5. Deploy no Firebase Hosting (e rules) usando `FirebaseExtended/action-hosting-deploy@v0` com `FIREBASE_SERVICE_ACCOUNT` via GitHub Secrets.

---

## 6. Critérios de Aceite

1. `npm install` e `npm run build` executam com sucesso dentro de `webapp/` sem erros de TypeScript ou build.
2. A tela inicial (`/`) exibe o culto mais recente com seus louvores ordenados por `order` e oferece acesso imediato à busca de louvores por código ou título.
3. A tela do louvor renderiza estrofes separadas e preserva cada quebra de linha (`\n`) cantada exatamente como no `songs.json`, com botão funcional para abrir a cifra no Cifra Club em nova aba.
4. `firestore.rules` permite leitura pública em `songs` e `services` e nega qualquer operação de escrita pública.
5. O script `scripts/seed-songs.mjs` lê o `songs.json` existente no repositório e popula a coleção `songs` em lote sem erros.
6. `firebase.json` e `.github/workflows/deploy-webapp.yml` estão configurados para publicar o build de `webapp/dist` no Firebase Hosting.