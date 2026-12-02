# Steel Ball Run Archives

Enciclopédia de fãs em português sobre o mangá de Hirohiko Araki. Inclui fichas de personagens e Stands, mapa das nove etapas, linha do tempo, guia do Spin, comparação e favoritos locais.

[Abrir o site](https://steel-ball-run-archives.vercel.app/)

## Desenvolvimento

Requer Node.js 24 e npm.

```sh
npm ci
npm run dev
```

`npm run typecheck` verifica o TypeScript. `npm run build` gera os arquivos estáticos em `dist/`. Use `npm run preview` para conferir o build.

## Publicação

- **Vercel**. Importe o repositório como Vite. O comando é `npm run build` e a pasta de saída é `dist`. Para URLs canônicas, imagem social absoluta e sitemap, informe a URL pública do projeto em `VITE_SITE_URL`.
- **GitHub Pages**. Em **Settings → Pages**, selecione **GitHub Actions** como origem. O fluxo em `.github/workflows/pages.yml` usa o caminho e a URL atribuídos pelo Pages. Para simular o caminho deste projeto em máquina local, rode `npm run build:gh` e `npm run preview`, depois acesse `/steel-ball-run-jojo/`.

Cada ficha tem um documento HTML de entrada com metadados próprios. Fontes, imagens e trilha são servidas pelo próprio site.

## Catálogo

- `src/data/characters.ts` reúne as fichas principais.
- `src/data/supporting-entries.json` reúne coadjuvantes, competidores menores, grupos e montarias identificáveis.
- `src/data/stands.ts` e `src/data/race.ts` reúnem os Stands, etapas e eventos.
- Registre a fonte para cada ficha e a origem dos retratos em `src/data/image-credits.json`. Personagens citados sem retrato identificado no mangá aparecem com uma indicação no lugar da imagem.
