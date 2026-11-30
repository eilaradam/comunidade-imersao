# Central da Lara · versão real

- Site publicado: https://eilaradam.github.io/central-alunas/ (repositório `eilaradam/central-alunas`, cópia da pasta `app/`)
- Banco: Supabase `central-alunas` (ref ybclqkhosmywpgsazovl, São Paulo), na org "comunidade" da conta da Isa
- Kiwify → webhook "Central da Lara" → função `kiwify-webhook` (código em `functions/`)

## Pastas
- `app/` — o site (HTML/JS puro). Para publicar uma mudança: copiar para ~/central-alunas e dar push.
- `sql/` — tudo o que foi aplicado no banco, em ordem (001 a 006).
- `functions/kiwify-webhook/` — o porteiro da Kiwify (publicado pelo editor do painel, Verify JWT desligado).
- `gerar/` — scripts: catálogo a partir do protótipo; importador de CSV de vendas (Kiwify/Hotmart).
  O SQL/CSV gerado pelo importador TEM e-mails: nunca salvar no repositório (é público).

## Ligar um produto vendido a um módulo
Na tabela `produtos`, coluna `nomes_externos`, coloque o nome EXATO do produto na Kiwify/Hotmart.
A tela de Admin mostra "Vendas sem módulo ligado" quando falta alguma ligação.
