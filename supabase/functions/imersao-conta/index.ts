// Porteira da Comunidade Imersão.
// - action "status":   diz se o e-mail está na lista das alunas e se já tem conta.
// - action "preparar": garante conta + perfil antes do link mágico (login sem senha).
// - action "criar":    pede a conta. NÃO cria conta já confirmada: manda um convite
//                      pro e-mail, e só quem abre esse e-mail cria a senha e entra.
// Roda com service_role, então o gate acontece no servidor: o cliente nunca decide quem entra.
//
// Por que não confirmar na hora: estar na lista só prova que o e-mail é de
// uma compradora, não que quem está digitando é a dona dele. Se a conta
// nascesse confirmada com a senha de quem pediu, um estranho entraria como
// a aluna (ou como admin que ainda não criou conta). A senha agora só é
// criada depois do clique no e-mail.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });

/** E-mail de verdade, sem curinga (%, *, espaço, aspas...). */
const EMAIL_OK = /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

/** Protege os curingas do ilike: % e _ passam a valer só como letra. */
const semCuringa = (s: string) => s.replace(/[\\%_]/g, (c) => '\\' + c);

const MSG_CONFIRMAR =
  'Enviamos um link pro seu e-mail. Abra o e-mail e clique no link pra criar sua senha e entrar.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  try {
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } },
    );

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');
    const email = String(body.email || '').trim().toLowerCase();

    if (!email || email.length > 254 || !EMAIL_OK.test(email)) {
      return json({ error: 'E-mail inválido.' }, 400);
    }
    const padrao = semCuringa(email);

    // Está na lista das pagantes?
    const { data: aluna, error: erroLista } = await admin
      .from('imersao_alunas')
      .select('nome, email, ativo')
      .ilike('email', padrao)
      .eq('ativo', true)
      .maybeSingle();

    if (erroLista) return json({ error: 'Erro ao consultar a lista.' }, 500);

    // A Lara não está na lista de alunas, mas entra.
    const { data: adm } = await admin
      .from('usuarios')
      .select('nome')
      .ilike('email', padrao)
      .eq('role', 'admin')
      .maybeSingle();

    if (!aluna && !adm) {
      return json({
        na_lista: false,
        mensagem: 'Esse e-mail não está na lista da turma. Use o mesmo e-mail da compra ou fale com a Lara.',
      });
    }

    const nomeDela = aluna?.nome || adm?.nome || '';

    // Já existe conta para esse e-mail?
    const { data: lista } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    let usuario = lista?.users?.find((u) => (u.email || '').toLowerCase() === email);
    const jaTemConta = !!usuario;
    const confirmada = !!usuario?.email_confirmed_at;

    const garantirPerfil = async (id: string) => {
      const { data: perfil } = await admin
        .from('imersao_perfis')
        .select('usuario_id')
        .eq('usuario_id', id)
        .maybeSingle();
      if (!perfil) {
        await admin.from('imersao_perfis').insert({
          usuario_id: id,
          nome: nomeDela || email.split('@')[0],
        });
      }
    };

    if (action === 'status') {
      // Conta antiga: existe no Supabase (painel do Manager Club, por exemplo) mas nunca
      // entrou na comunidade. A senha dela é a do painel antigo, que ninguém lembra.
      // Nesse caso a tela precisa oferecer "criar senha nova" de cara.
      let contaAntiga = false;
      if (usuario) {
        const { data: perfil } = await admin
          .from('imersao_perfis')
          .select('usuario_id')
          .eq('usuario_id', usuario.id)
          .maybeSingle();
        contaAntiga = !perfil;
      }

      return json({ na_lista: true, tem_conta: jaTemConta, conta_antiga: contaAntiga, nome: nomeDela });
    }

    if (action === 'preparar') {
      // Login por link mágico: garante que a conta e o perfil existem ANTES
      // de mandar o link. A conta nasce SEM confirmação: quem confirma é o
      // próprio link mágico, quando a dona do e-mail clica nele.
      if (!usuario) {
        const { data: criado, error: erroCriar } = await admin.auth.admin.createUser({
          email,
          email_confirm: false,
          user_metadata: { nome: nomeDela, origem: 'comunidade_imersao' },
        });
        if (erroCriar || !criado?.user) {
          return json({ error: 'Não consegui preparar a conta.' }, 500);
        }
        usuario = criado.user;
      }
      await garantirPerfil(usuario.id);
      return json({ na_lista: true, nome: nomeDela });
    }

    if (action === 'criar') {
      if (jaTemConta && confirmada) {
        return json({ error: 'Você já tem conta. É só entrar com a sua senha.' }, 409);
      }

      // Convite por e-mail: a conta fica sem senha e sem confirmação até a
      // dona do e-mail clicar no link. A senha digitada aqui é ignorada de
      // propósito (quem digitou pode não ser a dona do e-mail).
      const { data: convite, error: erroConvite } = await admin.auth.admin.inviteUserByEmail(email, {
        data: { nome: nomeDela, origem: 'comunidade_imersao' },
      });

      if (erroConvite || !convite?.user) {
        return json({ error: 'Não consegui mandar o e-mail agora. Tente de novo em alguns minutos.' }, 500);
      }

      await garantirPerfil(convite.user.id);

      return json({ ok: true, confirmar_email: true, mensagem: MSG_CONFIRMAR });
    }

    return json({ error: 'Ação desconhecida.' }, 400);
  } catch (_e) {
    return json({ error: 'Erro inesperado.' }, 500);
  }
});
