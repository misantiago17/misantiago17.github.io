# misantiago17.github.io

Site pessoal e portfólio de Michelle Santiago, publicado pelo GitHub Pages em https://misantiago17.github.io.

Site estático, sem build: abra `index.html` no navegador ou rode `python3 -m http.server` na pasta.

## Estrutura

```
index.html        Conteúdo do site, uma <section> por parte (início, sobre, experiência, habilidades, projetos, playables, contato)
css/style.css     Todos os estilos, na mesma ordem das seções do HTML; cada seção traz suas regras de celular no fim
script.js         Menu mobile, link ativo no menu, botão de voltar ao topo, player de playables e capas em vídeo (data-youtube)
assets/images/    Fotos
assets/icons/     Ícones de tecnologias (SVG)
playables/        Playable ads em HTML5, exibidos no player
sw.js             Desinstala o service worker de versões antigas do site. Pode ser apagado a partir de jun/2027
```

## Como atualizar

- **Novo jogo no portfólio:** copie um `<article class="project">` dentro de `#projetos` em `index.html` e troque imagem, textos e links.
- **Novo playable:** coloque o `.html` em `playables/` e acrescente uma linha na lista `PLAYABLES` no topo de `script.js`.
- **Experiência:** cada emprego é um `<li>` dentro de `.timeline` em `#experiencia`.
- **Currículo em PDF:** substitua `assets/cv-michelle-santiago.pdf` pela versão nova (mesmo nome).
- **Capa em vídeo:** num `.project-cover`, use `data-youtube="ID" data-start="seg" data-end="seg"` e a classe `project-cover-video` (ver Kingdom Brawl).
