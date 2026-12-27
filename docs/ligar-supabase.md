# Ligar o Supabase e o login com Google

Serve para testar no computador, com o banco e o login de verdade. Não publica nada.

Os nomes dos menus foram conferidos na documentação do Supabase em 27/12/2026.

## 1. Criar o banco

1. Em https://supabase.com, crie um projeto novo. Guarde a senha do banco com você.
2. Abra **SQL Editor**, cole o conteúdo inteiro de `supabase/instalacao.sql` e clique em **Run**, uma vez só.

O arquivo cria as tabelas, as permissões e o calendário de 2027. Se for colado de novo, ele avisa que o banco já foi montado e não muda nada.

## 2. Criar o login no Google

1. No Supabase, abra **Authentication**, **Sign In / Providers**, **Google**. Copie o endereço de retorno que aparece ali (Callback URL).
2. Em https://console.cloud.google.com, crie um projeto e abra **Google Auth Platform**.
3. Em **Audience**, escolha **External** e clique em **Publish app**, para qualquer pessoa com conta Google poder entrar.
4. Em **Clients**, crie um do tipo **Web application**:
   - em **Authorized JavaScript origins**, coloque `http://localhost:5173`
   - em **Authorized redirect URIs**, cole o endereço de retorno que você copiou
5. Copie o Client ID e o Client Secret para a página do Google dentro do Supabase, ligue e salve. O Client Secret fica só ali.
6. No Supabase, em **Authentication**, **URL Configuration**, coloque `http://localhost:5173` em Site URL e `http://localhost:5173/entrar` em Redirect URLs.

## 3. Ligar o site

1. Copie `.env.example` com o nome `.env`.
2. Preencha com o endereço do projeto e a chave publicável (`sb_publishable_`). O endereço aparece no botão **Connect** do Supabase, e a chave em **Settings**, **API Keys**. A chave secreta (`sb_secret_` ou `service_role`) nunca entra aqui.
3. Rode `npm install` e `npm run dev`.

## 4. Liberar a primeira pessoa da Liderança

1. Entre no site uma vez com o Google. Todo mundo começa como Membro.
2. No **SQL Editor**, rode com o seu e-mail:

```sql
insert into usuarios_papeis (usuario_id, papel)
select id, 'eevadm' from usuarios where email = 'pessoa@exemplo.com';
```

3. Recarregue o site. Daqui em diante, os acessos mudam em Liderança, aba Acessos.

## Quando o banco mudar

Cada mudança é um arquivo novo em `supabase/migrations`. Em um banco que já existe, cole só os arquivos novos, na ordem do nome. O `instalacao.sql` é só para um projeto vazio.

Fonte: https://supabase.com/docs/guides/auth/social-login/auth-google
