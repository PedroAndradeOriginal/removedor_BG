# Removedor de Fundo em Lote

Aplicação web simples para remover fundos claros (APENAS FUNDOS CLAROS) de imagens diretamente no navegador. Permite selecionar ou arrastar várias imagens, processá-las em lote e baixar cada resultado em PNG com transparência.

https://pedroandradeoriginal.github.io/removedor_BG/

## Recursos

- Seleção de várias imagens de uma vez
- Arrastar e soltar arquivos
- Fila de processamento com prévias
- Barra de progresso
- Remoção de itens antes do processamento
- Download individual ou de todos os PNGs
- Prevenção de arquivos duplicados na fila
- Saída PNG transparente em `1920 × 1080`
- Layout responsivo
- Processamento local, sem enviar imagens para um servidor

## Tecnologias

- HTML5
- CSS3
- JavaScript
- Bootstrap 5 via CDN
- Canvas API

## Como usar

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` em um navegador moderno.
3. Clique na área de upload ou arraste imagens até ela.
4. Clique em **Remover fundos**.
5. Baixe cada imagem separadamente ou clique em **Baixar PNGs** para baixar todos os resultados.

Ao baixar vários arquivos, o navegador pode solicitar autorização para permitir múltiplos downloads.

## Executar com servidor local

Embora seja possível abrir o HTML diretamente, você também pode usar um servidor local:

```bash
npx serve .
```

Depois, acesse o endereço exibido no terminal.

## Como funciona

A aplicação lê os pixels de cada imagem utilizando a Canvas API. Pixels muito claros são convertidos em transparência, com uma transição parcial nas bordas para produzir um resultado mais suave.

Todo o processamento acontece no navegador. As imagens selecionadas não são enviadas para serviços externos.

## Limitações

O algoritmo foi projetado para imagens com fundo branco ou cinza-claro. Ele não utiliza inteligência artificial e pode remover partes claras do objeto principal.

Para obter os melhores resultados, utilize imagens com:

- Fundo claro e uniforme
- Bom contraste entre o objeto e o fundo
- Iluminação consistente

## Estrutura

```text
├── index.html  # Interface da aplicação
├── style.css   # Estilos e layout responsivo
├── script.js   # Upload, processamento e downloads
└── README.md   # Documentação
```

## Compatibilidade

Recomenda-se utilizar uma versão recente do Chrome, Edge, Firefox ou Safari.

## Licença

Este projeto pode ser utilizado e modificado livremente. Adicione uma licença ao repositório caso queira definir termos específicos de distribuição.
