# Crivo: site e atualização

Site de apresentação do **Crivo** (ferramentas do QA) e porta de atualização do app desktop.
O código do Crivo fica num repositório privado; aqui só ficam o site, o `versao.json` e, nas
**Releases**, o zip de cada versão.

No ar em: **https://larissafaustino.github.io/crivo-site/** (o Crivo lê
`https://larissafaustino.github.io/crivo-site/versao.json`).

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| `index.html` | Página de apresentação |
| `novidades.html` | O que mudou em cada versão (lê `novidades.json`) |
| `versao.json` | **Lido pelo Crivo ao abrir** para saber se há versão nova |
| `novidades.json` | Histórico de versões mostrado na página de novidades |
| `img/telas/` | Prints do app, só com dados fictícios |
| `css/`, `js/` | Estilo e comportamento do site (sem framework, sem build) |

## versao.json

```json
{
  "produto": "Crivo",
  "versao": "0.4.0",
  "data": "2026-12-20",
  "versaoMinima": "0.3.0",
  "url": "https://github.com/<dono>/crivo-site/releases/download/v0.4.0/Crivo-0.4.0.zip",
  "sha256": "<hash do zip>",
  "tamanho": 52428800,
  "novidades": ["O Crivo avisa quando há versão nova e se atualiza sozinho"]
}
```

- `versao`: última versão publicada. Se for maior que a do app, o Crivo avisa.
- `versaoMinima`: abaixo dela, a atualização é obrigatória (ex.: mudou a estrutura do banco).
- `url`, `sha256`, `tamanho`: o zip da Release. O app só instala se o SHA-256 bater.
  Com `url` vazia, o site mostra "Download em breve" e o app não oferece atualização.
- `novidades`: até 3 frases curtas para o aviso no app, escritas para quem usa.

A ideia é que o script de liberação do Crivo preencha esses arquivos sozinho (em construção).
Até lá, edite à mão.

## Ver o site no computador

Qualquer servidor estático serve. Abrir o `index.html` direto pelo arquivo não carrega a versão
(o navegador bloqueia a leitura do `versao.json`).

## Publicar

- **GitHub Pages:** Settings › Pages › Deploy from a branch › `main` / `(root)`.
- **Cloudflare Pages:** conectar o repositório, sem comando de build, pasta de saída `/`.

Os links são relativos: o site funciona tanto em `usuario.github.io/crivo-site/` quanto na raiz de
um domínio próprio. Se o endereço mudar, troque no Crivo o endereço do `versao.json`
(configuração no banco), sem precisar gerar outra versão do app.
