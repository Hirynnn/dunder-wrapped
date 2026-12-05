# Dunder Wrapped

Uma experiência web inspirada em _The Office_ que relaciona hábitos musicais do Spotify ou Last.fm a personagens da série.

## Visão do site

### Tela inicial

![Tela inicial do Dunder Wrapped, com opções para conectar Spotify, analisar Last.fm e importar o histórico](docs/screenshots/landing-page.png)

### Resultado da análise

![Relatório personalizado com personagem, comentários e métricas musicais](docs/screenshots/result-page.png)

## Executar localmente

```bash
npm install
npm run dev
```

Use o botão de demonstração para testar sem conectar uma conta.

### Spotify

1. Crie um aplicativo no Spotify Developer Dashboard.
2. Em **Environment Variables** do projeto na Vercel, configure `SPOTIFY_CLIENT_ID` e `SPOTIFY_REDIRECT_URI`. Use como Redirect URI `https://seu-dominio/api/spotify/callback`.
3. Cadastre exatamente o valor de `SPOTIFY_REDIRECT_URI` no Spotify Developer Dashboard.
4. No Spotify Development Mode, cada conta de teste precisa estar na allowlist do app.
5. Faça um novo deploy depois de configurar as variáveis.

O fluxo OAuth usa funções da Vercel: o verificador PKCE fica em um cookie `HttpOnly`, e o token de acesso é mantido nesse cookie por até 60 segundos antes de ser entregue ao navegador. Para executar as funções localmente, use `vercel dev` com as variáveis em `.env.local`; `npm run dev` inicia somente o frontend.

### Last.fm

1. Crie uma chave de API em [last.fm/api/account/create](https://www.last.fm/api/account/create).
2. Configure `VITE_LASTFM_API_KEY`.
3. O usuário informa seu nome de usuário; o perfil Last.fm precisa ser público e ter histórico de músicas.
4. A consulta de faixas públicas não exige login Last.fm nem API secret.

### Importar histórico do Spotify

1. Solicite o histórico estendido na página de privacidade da sua conta Spotify e baixe o arquivo de dados.
2. Na página inicial, selecione o ZIP exportado ou um JSON do histórico.
3. O histórico é processado localmente no navegador e não é enviado a um servidor. São aceitos os formatos JSON antigo e estendido do Spotify, com limite de 100 MB.

Copie `.env.example` para `.env.local` e preencha as variáveis para usar `vercel dev`. No deploy, configure as mesmas variáveis no painel da Vercel.

```bash
cp .env.example .env
```

A classificação do Spotify também considera afinidades com famílias amplas de gêneros associadas a cada personagem. Essa pontuação tem peso limitado para complementar, sem substituir, os outros hábitos musicais.

## Scripts

- `npm run dev` inicia o ambiente local.
- `npm run build` gera a versão de produção.
- `npm test` executa os testes do algoritmo.
- `npm run preview` serve o build local.

## Privacidade

O app não armazena histórico musical em servidor próprio. O Spotify usa Authorization Code com PKCE e solicita somente `user-top-read` e `user-read-recently-played`. Uma função da Vercel realiza a troca do código e mantém o token de acesso em cookie `HttpOnly` por até 60 segundos; o navegador recebe o token em memória para consultar os dados diretamente no Spotify. A opção Last.fm consulta faixas públicas pelo nome de usuário.

## Retratos

Os cartões usam retratos individuais dos atores, hospedados no Wikimedia Commons; não são capturas de tela da série. O crédito de cada retrato aparece no resultado e abre a página original do arquivo, onde estão indicados autor e licença de reutilização.

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, Framer Motion e i18next.