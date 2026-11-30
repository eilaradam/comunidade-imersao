# Central da Lara · protótipo

Protótipo visual da plataforma única das alunas. Ele não usa banco de dados: tudo o que você clica fica salvo só no seu navegador.

## Abrir
```
cd ~/plataforma-alunas/prototipo && python3 -m http.server 4321
```
Depois é só abrir http://127.0.0.1:4321

## Como testar
- **Ver como** (no canto de baixo, à direita): troca entre Aluna da Turma 05 (tem o módulo de Edição), Aluna nova (não tem nenhum módulo) e Admin. O botão ↺ zera tudo.
- **Desbloquear:** o botão de compra simula uma compra aprovada. A seção ganha cor com a animação. No sistema real, esse botão abre o checkout da Kiwify, e o webhook (que já existe no projeto da Isa) libera o módulo.
- **Links diretos:** `?p=nova` abre como aluna nova, e `?m=portfolio` já abre o modal de compra.

## Arquivos
- `js/dados.js` tem os módulos, aulas, preços, vagas e prompts. É tudo exemplo, pode editar à vontade.
- `js/app.js` tem as telas e o comportamento.
- `estilo.css` tem o visual, no padrão da área de membros da Kiwify (fundo #09090B, menu creme #FFF6CA e cor de destaque #D87058).
