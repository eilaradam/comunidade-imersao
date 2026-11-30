# Lê os CSVs de vendas (Kiwify e Hotmart) + lista da Turma 05 e gera o SQL de importação.
# O SQL gerado TEM e-mails: salve fora do repositório (o repositório é público).
# Uso: python3 importar_csv.py ~/Downloads > /caminho/fora/do/repo/importacao.sql
import csv, glob, sys, os, datetime, json
pasta = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/Downloads')
def ler(f):
    raw = open(f, encoding='utf-8-sig', errors='replace').read(); first = raw.split('\n', 1)[0]
    d = ';' if first.count(';') > first.count(',') else ','
    return list(csv.DictReader(raw.splitlines(), delimiter=d))
def num(s):
    s = (s or '').replace('R$', '').strip()
    if not s: return None
    if ',' in s and '.' in s: s = s.replace('.', '').replace(',', '.')
    elif ',' in s: s = s.replace(',', '.')
    try: return round(float(s), 2)
    except: return None
def data(s):
    s = (s or '').strip()
    for fmt in ('%d/%m/%Y %H:%M:%S', '%d/%m/%Y %H:%M', '%Y-%m-%d %H:%M:%S', '%Y-%m-%dT%H:%M:%S', '%d/%m/%Y', '%Y-%m-%d'):
        try: return datetime.datetime.strptime(s[:19], fmt).strftime('%Y-%m-%d %H:%M:%S-03')
        except: pass
    return None
MAPA = {'Imersão | Portfolio Claude': 'portfolio', 'Turma 2 | Imersão Claude': 'portfolio', 'Portfólio de Impacto para UGCs': 'portfolio',
        'Imersão Black Friday UGC | Camila Bertolin e Lara Dan': 'portfolio', 'Combo Black Friday | Camila Bertolin e Lara Dam': 'portfolio',
        'Automação Instagram | Claude': 'direct', 'Manager Club': 'manager', 'Turma 05 | Edição com Claude': 'edicao'}
PAGO = {'paid', 'Completo', 'Aprovado', 'Atrasado'}
vendas, pessoas = {}, {}
for f in glob.glob(os.path.join(pasta, 'sales_*.csv')):
    for x in ler(f):
        if 'ID da venda' in x:
            v = dict(plat='kiwify', id=x['ID da venda'], prod=x['Produto'], status=x['Status'], email=x['Email'], nome=x.get('Cliente'), ig=x.get('instagram'), valor=num(x.get('Total com acréscimo')), data=data(x.get('Data de Criação')))
        elif 'Código da transação' in x:
            v = dict(plat='hotmart', id=x['Código da transação'], prod=x['Produto'], status=x['Status da transação'], email=x['Email do(a) Comprador(a)'], nome=x.get('Comprador(a)'), ig=x.get('Instagram'), valor=num(x['Valor de compra com impostos']), data=data(x['Data da transação']))
        else:
            v = dict(plat='hotmart', id=x['Transação'], prod=x['Nome do Produto'], status=x['Status'], email=x['Email'], nome=x.get('Nome'), ig=x.get('Instagram'), valor=num(x['Preço Total']), data=data(x['Data de Venda']))
        v['email'] = (v['email'] or '').strip().lower()
        if not v['id'] or not v['email']: continue
        vendas[(v['plat'], v['id'])] = v
        if v['nome'] or v['ig']: pessoas[v['email']] = (v['nome'] or '').strip().title() or None, (v['ig'] or '').strip() or None, v['plat']
t5 = os.path.join(pasta, 'emails_alunas_turma05.csv')
turma05 = []
if os.path.exists(t5):
    for r in ler(t5):
        e = (r.get('email') or '').strip().lower()
        if e: turma05.append(e); pessoas.setdefault(e, ((r.get('nome') or '').strip().title() or None, None, 'turma05'))
q = lambda s: 'null' if s is None or s == '' else "'" + str(s).replace("'", "''") + "'"
out = ['-- IMPORTAÇÃO (contém e-mails: NÃO commitar)', 'begin;']
out.append('insert into pessoas (email,nome,instagram,origem) values\n' + ',\n'.join(f"({q(e)},{q(n)},{q(i)},{q(o)})" for e, (n, i, o) in pessoas.items()) + '\non conflict (email) do update set nome=coalesce(pessoas.nome, excluded.nome), instagram=coalesce(pessoas.instagram, excluded.instagram);')
out.append('insert into vendas (plataforma,venda_id,data,email,produto_nome,produto_id,status,pago,valor) values\n' + ',\n'.join(
    f"({q(v['plat'])},{q(v['id'])},{q(v['data'])},{q(v['email'])},{q(v['prod'])},{q(MAPA.get(v['prod']))},{q(v['status'])},{'true' if v['status'] in PAGO else 'false'},{v['valor'] if v['valor'] is not None else 'null'})" for v in vendas.values())
    + '\non conflict (plataforma,venda_id) do update set status=excluded.status, pago=excluded.pago;')
acessos = {(v['email'], MAPA[v['prod']]) for v in vendas.values() if v['status'] in PAGO and v['prod'] in MAPA}
acessos |= {(e, 'edicao') for e in turma05}
out.append("insert into acessos (email,produto_id,origem,ativo) values\n" + ',\n'.join(f"({q(e)},{q(p)},'legado',true)" for e, p in sorted(acessos)) + '\non conflict (email,produto_id) do nothing;')
out.append('commit;')
print('\n'.join(out))
print(json.dumps({'pessoas': len(pessoas), 'vendas': len(vendas), 'acessos': len(acessos)}), file=sys.stderr)
