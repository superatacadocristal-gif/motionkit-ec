# EdyMotion 1.3.0-beta para EffectCraft

**by Edy Bastos — 11/2026** · MIT

Painel independente inspirado no fluxo de biblioteca/aplicação/edição do Animation Composer. Implementação e elementos próprios. O EdyTools é mantido separado.

## Instalação

- **Script:** Arquivo > Scripts > Instalar painel ScriptUI; selecione `EdyMotion.jsx`.
- **Windows:** extraia o ZIP e execute `INSTALAR-EDYMOTION.cmd`.

Abra **Janela > EdyMotion.jsx**. Feche e reabra o programa se um painel antigo já estiver carregado. O instalador só atualiza EdyMotion.jsx e guarda backup das versões anteriores dele.

## Escolher e aplicar

1. Selecione uma camada no EffectCraft e abra **Animar > Objetos** ou **Textos**.
2. Escolha Entrada, Saída, Ambos ou Destaques. A entrada começa no início da camada. A saída termina no fim. Os destaques usam a posição da agulha.
3. Passe o mouse sobre um preset. A amostra toca abaixo da grade por dois ciclos, sem mexer na camada, na agulha ou na seleção. Mova o mouse para outra opção para comparar. A dica aparece no rodapé.
4. Clique na opção desejada. O botão **Aplicar** mostra o nome escolhido, mesmo se você passar o mouse sobre outra opção. **Ver prévia** repete a seleção. A primeira opção fica selecionada ao trocar de página.
5. Ajuste duração, intensidade e, quando disponível, direção. Clique em **Aplicar**. Use Ctrl+Z para desfazer.

As prévias são ilustrações de movimento com tempo adaptado à leitura rápida. A aparência, o desfoque e a ordem de Sorteio podem variar no seu texto. O controle **Mais > Movimento dos menus** afeta só a interface. Os ciclos de prévia param ao sair do botão ou ao terminar a demonstração.

## Biblioteca de 67 presets

**Objetos e texto inteiro** compartilham 37 famílias de entrada e saída e 14 destaques. Use os filtros de categoria para ir direto ao tipo de movimento desejado.

- **Impacto** reúne Carimbo, Estilingue, Freada, Queda livre, Falha digital e Contratempo.
- **Câmera** reúne Aproximação, Plano aberto, Panorâmica, Chicote, Travelling e Órbita. O movimento é uma transformação 2D da camada.
- **Fluido** reúne Tarja, Maré, Arremesso, Folha, Pêndulo e Escadinha.
- **Destaques** ganhou Clique, Sino, Batimento, Levitar, Abalo, Vitrine, Pirueta e Olhe aqui.

**Textos** oferece mais 16 estilos com seletores nativos. Selecione **Letras** ou **Palavras** no filtro. Para ajustar depois, edite as chaves do seletor na timeline. **Mais > Texto em série** também permite combinar um estilo com outra divisão de texto.

- **Letras** inclui Cascata, Foco, Decodificar, Onda, Respiro, Giro de letras, Sorteio, Rastro, Digitação e Dissolver.
- **Palavras** inclui Estalo, Arrancada, Gravidade, Dobra, Balanço e Subida.

Em **Mais > Texto em série**, **Remover sequências** apaga as sequências EdyMotion das camadas selecionadas, incluindo entrada e saída. Os demais animadores são mantidos. Se a camada tiver apenas sequências, o atalho também fica em **Editar**.

## Outras ferramentas

- **Favoritos e presets pessoais** — a estrela marca a opção atual. O marcador ao lado da categoria filtra os favoritos. O disquete salva o preset, modo, duração, força e direção em **Meus > Presets**. Até 100 combinações pessoais.
- **Editar:** selecione camadas animadas pelo EdyMotion. Altere duração, mova o início para a agulha ou remova a última aplicação. Registros acompanham os comentários da camada no projeto. Edições manuais nos canais registrados impedem remoção/retiming automático para não sobrescrever seu trabalho; nesse caso use as ações de keyframes. Não apague os blocos `[EdyMotion:v1]` se quiser continuar editando pelo painel. Contadores e elementos criados têm seus próprios controles na timeline.
- **Criar:** título, tarja de identificação, oferta, chamada, lista e fundo, com texto, duração e cor HEX. Cria camadas de texto e formas editáveis na agulha; edite conteúdo e fontes no EffectCraft. Lista aceita itens separados por `|`.
- **Meus** reúne presets pessoais e até 500 referências de mídia local. Adicionar arquivo pede o caminho completo e importa o item no painel Projeto; Importar selecionado o insere na composição a partir da agulha. Remover da lista mantém o arquivo e os itens do projeto. Caminhos absolutos precisam ser atualizados se os arquivos forem movidos. O suporte a formatos depende do importador instalado no EffectCraft.
- **Mais:** curvas de velocidade, âncora/alinhamento, escada de camadas, renomeação, duplicação de composições, controlador nulo e organizador do projeto.
- **Ações de keyframes:** inverter, clonar na agulha, alinhar início/fim à agulha, deslocar em segundos e copiar/colar easing. Aceita propriedades numéricas; recusa expressões, chaves móveis e colisões com chaves não selecionadas. Preserva interpolação e tangentes suportadas.

- **Mais > Transições:** Cortina (quatro direções e cor HEX), Flash branco e Escurecer. No corte, selecione dois clipes visuais consecutivos, sem lacuna; o início do segundo define o corte. Na agulha permite criar em qualquer ponto que comporte a duração. Cria uma forma independente acima dos clipes, sem alterar seus tempos ou transformações. A forma cobre o corte e depois revela o próximo clipe; não é uma dissolução entre os vídeos. Duração mínima de quatro frames. Para ajustar depois, edite as chaves e os limites da camada criada; Ctrl+Z desfaz.

## Escopo e compatibilidade

Testado no **EffectCraft 0.27.0 para Windows**. Esta é uma versão beta própria, não uma cópia integral do produto Mister Horse nem compatibilidade com os pacotes dele. Não inclui os catálogos pagos, MOGRT, fontes animadas, animações 3D, transições de filme/glitch, áudio comercial ou importação de projetos After Effects. Não executa plugins `.aex` nem arquivos proprietários do Animation Composer.

Todas as abas e ferramentas cabem na área útil de 280 × 560 px. A janela mínima mede 292 × 572 px. O painel acompanha o tema do EffectCraft, com destaque laranja no escuro e azul no claro.

## Verificação e código

`node build.cjs` recompila os módulos de `src/` em um JSX instalável. `node test.cjs` executa testes no motor real, com configuração isolada e arquivos sintéticos. A versão 1.3 passou em **2.503 verificações**. A suíte cobre aplicação em camadas, posição dos quadros-chave, seletores de texto, edição, busca, favoritos, prévia sem alterar a seleção e retorno ao repouso. Os testes de layout abrangem 280 × 560 e 380 × 700 px.

Os módulos separam ferramentas de chaves, criação/mídia, registros das aplicações, interface e inicialização. A base de animações e utilitários vem do histórico MotionKit/EdyTools, preservado no repositório. O agendador usa identificador por instância, sem colidir com EdyTools.

## Referências estudadas

Para a versão 1.3, consultamos as [prévias da AEJuice](https://aejuice.com/blog/animation-presets-after-effects/), as [referências de movimentos de câmera da Motion Bro](https://motionbro.com/products/seamless-camera-transitions/) e os [seletores de texto da Adobe](https://helpx.adobe.com/after-effects/using/animating-text.html).

Referências das versões anteriores

- [Animation Composer](https://misterhorse.com/animation-composer-for-after-effects): organização da biblioteca, edição e ferramentas.
- [Keyframe Actions](https://misterhorse.com/keyframe-actions): operações sobre chaves.
- [Keyframe Wingman](https://misterhorse.com/keyframe-wingman): controle de easing.
- [Transition Shifter](https://misterhorse.com/transition-shifter): deslocamento e escalonamento.
- [Anchor Point Mover](https://misterhorse.com/anchor-point-mover): posicionamento de âncora.

Essas referências orientam o fluxo de trabalho. O código, os modelos e os ícones do EdyMotion são próprios ou derivados da base MIT deste repositório.
