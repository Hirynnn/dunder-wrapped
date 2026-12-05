# Dunder Wrapped

Uma experiência web inspirada em _The Office_ que relaciona hábitos musicais do Spotify ou Last.fm a personagens da série.

## Executar localmente

```bash
npm install
npm run dev
```

Sem credenciais configuradas, o botão usa um perfil demonstrativo.

### Spotify

1. Crie um aplicativo no Spotify Developer Dashboard.
2. Cadastre `http://127.0.0.1:5173/callback` como Redirect URI.
3. Configure `VITE_SPOTIFY_CLIENT_ID` e `VITE_SPOTIFY_REDIRECT_URI`.
4. No Spotify Development Mode, cada conta de teste precisa estar na allowlist do app.

### Last.fm

1. Crie uma chave de API em [last.fm/api/account/create](https://www.last.fm/api/account/create).
2. Configure `VITE_LASTFM_API_KEY`.
3. O usuário informa seu nome de usuário; o perfil Last.fm precisa ser público e ter histórico de músicas.
4. A consulta de faixas públicas não exige login Last.fm nem API secret.

Copie `.env.example` para `.env`, preencha os valores e reinicie o servidor Vite.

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

O MVP não envia dados musicais para um servidor próprio nem persiste o histórico. O Spotify usa Authorization Code com PKCE e solicita somente `user-top-read` e `user-read-recently-played`. A opção Last.fm consulta faixas públicas pelo nome de usuário. As chamadas são feitas pelo navegador diretamente aos serviços.

## Retratos

Os cartões usam retratos individuais dos atores, hospedados no Wikimedia Commons; não são capturas de tela da série. O crédito de cada retrato aparece no resultado e abre a página original do arquivo, onde estão indicados autor e licença de reutilização.

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, Framer Motion e i18next.