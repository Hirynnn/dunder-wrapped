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

Sem credenciais configuradas, o botão usa um perfil demonstrativo.

### Spotify

1. Crie um aplicativo no Spotify Developer Dashboard.
2. Cadastre como Redirect URI o endereço configurado em `VITE_SPOTIFY_REDIRECT_URI` (em desenvolvimento local, `http://127.0.0.1:5173/callback`; em produção, use o endereço HTTPS do site). Abra o site usando exatamente a mesma origem do Redirect URI: protocolo, host e porta devem coincidir. Por exemplo, `127.0.0.1` e `localhost` são origens diferentes.
3. Configure `VITE_SPOTIFY_CLIENT_ID` e `VITE_SPOTIFY_REDIRECT_URI`.
4. No Spotify Development Mode, cada conta de teste precisa estar na allowlist do app.
5. No celular, abra o site em um navegador e use a opção de login móvel; o Spotify retornará para esse mesmo navegador.

### Last.fm

1. Crie uma chave de API em [last.fm/api/account/create](https://www.last.fm/api/account/create).
2. Configure `VITE_LASTFM_API_KEY`.
3. O usuário informa seu nome de usuário; o perfil Last.fm precisa ser público e ter histórico de músicas.
4. A consulta de faixas públicas não exige login Last.fm nem API secret.

### Importar histórico do Spotify

1. Solicite o histórico estendido na página de privacidade da sua conta Spotify e baixe o arquivo de dados.
2. Na página inicial, selecione o ZIP exportado ou um JSON do histórico.
3. O histórico é processado localmente no navegador e não é enviado a um servidor. São aceitos os formatos JSON antigo e estendido do Spotify, com limite de 100 MB.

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