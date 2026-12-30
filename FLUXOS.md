# Fluxos do Power Automate (opcional)

Com estes dois fluxos, o item **Dar acesso** do aplicativo coloca e retira pessoas com um clique: a pessoa entra no grupo do SharePoint e recebe o aplicativo ao mesmo tempo. Sem eles, use `tela-projetos.pa.yaml` e dê acesso pela tela do SharePoint, como explica o `GUIA-DO-CLAUDE.md`.

Os fluxos rodam com a permissão de quem os criou. Essa pessoa precisa ser proprietária do site do SharePoint e do aplicativo. Todos os conectores são padrão.

Crie os dois **dentro do aplicativo**, no menu **Power Automate** do Power Apps, com estes nomes exatos. Os nomes dos campos aparecem em português e podem variar um pouco.

## 1. Acessos-Listar

Mostra quem já tem acesso.

1. **Gatilho:** Power Apps (V2). Adicionar uma entrada de **Texto** chamada `grupo`.
2. **Ação:** SharePoint, **Enviar uma solicitação HTTP para o SharePoint**.
   - Endereço do site: o site das listas.
   - Método: `GET`
   - Uri: `_api/web/sitegroups?$filter=startswith(Title,'GRUPO')&$expand=Users&$select=Title,Users/Title,Users/Email`, trocando `GRUPO` pela entrada `grupo` (conteúdo dinâmico).
   - Cabeçalhos: `Accept` com o valor `application/json;odata=nometadata`
3. **Ação:** Power Apps, **Responder a um aplicativo ou fluxo do Power Apps**. Saída de **Texto** chamada `lista`, com a expressão `string(body('NOME_DA_AÇÃO_ANTERIOR'))`.

## 2. Acessos-Gerir

Coloca ou retira uma pessoa.

1. **Gatilho:** Power Apps (V2), com quatro entradas de **Texto**, **nesta ordem**: `email`, `acao`, `grupo` e `appid`.
2. **Ação:** Usuários do Office 365, **Obter perfil de usuário (V2)**, com `email`. Se o e-mail não existir, o fluxo para aqui e o aplicativo avisa.
3. **Condição:** `acao` é igual a `add`.

**Se sim:**

4. **Enviar uma solicitação HTTP para o SharePoint**
   - Método: `POST`
   - Uri: `_api/web/sitegroups/getbyname('GRUPO')/users`
   - Cabeçalhos: `Accept` e `Content-Type`, os dois com `application/json;odata=nometadata`
   - Corpo: `{"LoginName": "i:0#.f|membership|EMAIL"}`
5. **Power Apps para Criadores**, ação **Editar Atribuição de Função do Aplicativo**
   - Ambiente: o do aplicativo. Aplicativo: `appid`.
   - Em `put`: função `CanView`, tipo `User`, id da pessoa vindo da ação 2 e notificação `DoNotNotify`.

**Se não:**

4. **Enviar uma solicitação HTTP para o SharePoint**
   - Método: `POST`
   - Uri: `_api/web/sitegroups/getbyname('GRUPO')/users/removeByLoginName(@v)?@v='i%3A0%23.f%7Cmembership%7CEMAIL'`
   - Cabeçalho: `Accept` com `application/json;odata=nometadata`
5. A mesma ação **Editar Atribuição de Função do Aplicativo**, desta vez em `delete`, com o id da pessoa.

**Depois da condição:**

6. **Responder a um aplicativo ou fluxo do Power Apps**, com uma saída de texto `resultado` e o valor `ok`.

Em todos os endereços, `GRUPO` e `EMAIL` são as entradas do gatilho, inseridas como conteúdo dinâmico.

## 3. Ligar ao aplicativo

1. Com os dois fluxos no aplicativo, cole `tela-projetos-com-acessos.pa.yaml` no lugar da tela anterior, já com os seus ajustes.
2. Preencha `varLinkApp` em `btnConfig`: é do link que o aplicativo tira o próprio código, usado como `appid`.
3. Teste com **um colega avisado**: dê o acesso, peça que ele abra o aplicativo, retire o acesso e confira no grupo do SharePoint. Só depois divulgue.

Grupos usados: `Projetos`.
