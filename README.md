# Dunder Wrapped

Uma experiência web inspirada em _The Office_ que relaciona hábitos musicais do Spotify a personagens da série.

## Executar localmente

```bash
npm install
npm run dev
```

Sem credenciais configuradas, o botão usa um perfil demonstrativo. Para integrar a API:

1. Crie um aplicativo no Spotify Developer Dashboard.
2. Cadastre `http://127.0.0.1:5173/callback` como Redirect URI.
3. Copie `.env.example` para `.env` e informe `VITE_SPOTIFY_CLIENT_ID`.
4. Reinicie o servidor Vite.

```bash
cp .env.example .env
```

## Scripts

- `npm run dev` inicia o ambiente local.
- `npm run build` gera a versão de produção.
- `npm test` executa os testes do algoritmo.
- `npm run preview` serve o build local.

## Privacidade

O MVP não envia dados musicais para um servidor próprio nem persiste o histórico. O fluxo usa Authorization Code com PKCE e solicita somente `user-top-read` e `user-read-recently-played`. Os tokens permanecem apenas na sessão do navegador.

## Retratos

Os cartões usam retratos individuais dos atores, hospedados no Wikimedia Commons; não são capturas de tela da série. O crédito de cada retrato aparece no resultado e abre a página original do arquivo, onde estão indicados autor e licença de reutilização.

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, Framer Motion e i18next.