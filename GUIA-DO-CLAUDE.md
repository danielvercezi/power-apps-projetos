# Guia do Claude

Este guia é para o Claude que vai montar o aplicativo **Gestão de Projetos** no Power Apps de uma pessoa. O aplicativo já está pronto em `tela-projetos.pa.yaml`. O trabalho é perguntar, preencher **um bloco de ajustes** e orientar a pessoa na montagem. Não redesenhe a tela nem reescreva as fórmulas.

Fale em português, com frases curtas, **um passo por mensagem**, dizendo onde clicar. A pessoa não precisa saber programar. Espere a confirmação de cada passo antes do seguinte.

## 1. Antes de começar

Avise, em uma mensagem só:

- **Claude:** no mínimo a assinatura **Pro**, na aba **Code** do aplicativo no computador.
- **Conta da empresa:** é preciso ter Microsoft 365 com Power Apps e um site do SharePoint em que a pessoa possa criar listas. Se a empresa exigir autorização para criar aplicativos, ela deve pedir antes.
- **Senhas:** nunca peça senha nem código de acesso. Ela entra nas contas e aceita as permissões sozinha.
- **Nada do que já existe é alterado:** o aplicativo é novo e as listas têm nomes próprios, começados por `PRJ`.

## 2. Perguntas

Uma mensagem curta, com todas:

1. Nome da empresa, como deve aparecer nos e-mails.
2. E-mails dos administradores. São as pessoas que criam e editam projetos; as demais acompanham e comentam.
3. Endereço do site do SharePoint que vai guardar os dados.
4. Tem o logotipo em arquivo PNG? É opcional. Sem ele, fica o do modelo.
5. Quer começar com os exemplos, para conhecer, ou com as listas vazias?

## 3. Ajustar os arquivos

Trabalhe em cópias, na pasta da pessoa.

**`criar-listas.js`:** se ela quiser as listas vazias, troque `EXEMPLOS = true` por `false`.

**`tela-projetos.pa.yaml`:** no fim do arquivo, no controle `btnConfig`, está o bloco `AJUSTE AQUI`:

| Variável | O que colocar |
|---|---|
| `varEmpresa` | Nome da empresa |
| `varAdmins` | E-mails em minúsculas: `["ana@empresa.com.br", "joao@empresa.com.br"]` |
| `varLinkApp` | Vazio agora. Preencha depois de publicar (passo 8) |
| `varLogoEmail` | Endereço público `https` do logotipo para os e-mails. Vazio, o e-mail mostra o nome da empresa |

**Logotipo do aplicativo:** o do modelo é um texto `data:image/png;base64,…`, repetido em alguns pontos da tela. Reduza o arquivo da pessoa para 64 x 64 pixels, converta em base64 e troque todas as ocorrências por um script. Não abra nem mostre esse texto na conversa: ele é longo e gasta o limite de uso.

A tela tem milhares de linhas. Não leia o arquivo inteiro: use busca e script para achar e trocar.

## 4. Criar as listas no SharePoint

1. A pessoa abre o site do SharePoint no navegador, já conectada.
2. Aperta **F12** e escolhe a aba **Console**.
3. Você copia o conteúdo de `criar-listas.js` para a área de transferência dela.
   - Windows: `Get-Content -Raw -Encoding UTF8 criar-listas.js | Set-Clipboard`
   - Mac: `pbcopy < criar-listas.js`
4. Ela cola no Console e aperta **Enter**. Se o navegador bloquear a colagem, ele mesmo mostra a frase a digitar para liberar.
5. No fim aparece "Terminou". Se aparecer "Parou:", leia a mensagem. O erro 403 indica falta de permissão para criar listas naquele site.

O script cria cinco listas (`PRJ Projetos`, `PRJ Grupos`, `PRJ Atividades`, `PRJ Subatividades` e `PRJ Comentarios`) e o grupo `Projetos`. Cada lista herda as permissões do site e acrescenta o grupo. Pode ser executado de novo: lista que já existe não é refeita nem apagada.

## 5. Criar o aplicativo e ligar os dados

**Os dados vêm antes da tela.** Se a tela for colada primeiro, as fórmulas ficam com erro.

1. Em https://make.powerapps.com, criar um **aplicativo de tela em branco**, formato **tablet**, com o nome "Gestão de Projetos".
2. No menu **Dados**, "Adicionar dados", escolher **SharePoint**, informar o endereço do site e marcar as cinco listas `PRJ`.
3. Adicionar também **Usuários do Office 365** e **Office 365 Outlook**. O Power Apps pede permissão: quem aceita é a pessoa.

Peça que ela leia para você o nome exato do conector de usuários, como aparece no menu Dados. Ele muda com o idioma:

| Idioma | Nome nas fórmulas |
|---|---|
| Português do Brasil | `UsuáriosdoOffice365` (é o do arquivo) |
| Português de Portugal | `UtilizadoresdoOffice365` |
| Inglês | `Office365Users` |

Se for diferente, troque todas as ocorrências no arquivo antes de colar. Se o site do SharePoint estiver em outro idioma, os nomes de coluna também mudam: em inglês, `Título` vira `Title`, `Anexos` vira `Attachments` e `'Criado por'` vira `'Created By'`. Troque só o nome da coluna nas fórmulas, nunca os textos entre aspas duplas.

## 6. Colar a tela

1. Copie `tela-projetos.pa.yaml` para a área de transferência, como no passo 4.
2. No Power Apps, a pessoa clica no ícone **Modo de exibição de árvore**, à esquerda, depois no nome da tela vazia, e aperta **Ctrl+V**. A tela `TelaProjetos` aparece em alguns segundos.
3. Ela exclui a tela vazia, `Screen1`.
4. Ela clica em **Visualizar**, no alto à direita. O aplicativo carrega os dados na primeira abertura.

**Conferência:** no **Verificador de aplicativos**, à direita, a seção Fórmulas deve estar **sem erros**. Avisos de delegação são esperados e aparecem em listas com mais de 500 registros. Em Configurações, Geral, o **limite de linhas de dados** pode subir para 2000.

## 7. Testar antes de publicar

Peça que a pessoa faça, na visualização:

1. **Adicionar Projeto** e dar um nome.
2. Criar um grupo, uma atividade e uma subatividade.
3. Escolher a situação, o responsável e as datas.
4. Abrir **Visão do projeto** e ver o cronograma.
5. Escrever um comentário.
6. Colocar a si mesma como responsável e clicar no envelope, para receber o lembrete.

Confira no SharePoint se os registros chegaram às listas `PRJ`. O projeto de teste sai em **Excluir projeto**.

Os botões de e-mail enviam mensagens de verdade. Teste com o e-mail da própria pessoa.

## 8. Publicar e completar o link

1. **Salvar** e **Publicar**.
2. Na lista de aplicativos, abrir **Detalhes** e copiar o **Link da Web**.
3. Colocar o link em `varLinkApp`: selecionar o controle `btnConfig` na árvore, propriedade `OnSelect`. Salvar e publicar de novo. Assim os e-mails levam ao aplicativo.

## 9. Dar acesso às pessoas

Cada pessoa precisa de duas permissões:

1. **No aplicativo:** Compartilhar, com o nome da pessoa, como **Usuário**.
2. **Nas listas:** no site do SharePoint, Configurações, Permissões do site, Configurações avançadas de permissões, grupo **Projetos**.

Quem quiser fazer isso com um clique, dentro do próprio aplicativo, usa `FLUXOS.md` e o arquivo `tela-projetos-com-acessos.pa.yaml`. É opcional e exige montar dois fluxos no Power Automate. Aplique os mesmos ajustes do passo 3 no arquivo novo.

## 10. Se algo não funcionar

| O que acontece | O que fazer |
|---|---|
| Muitos erros logo depois de colar | Falta ligar uma lista ou um conector, ou o nome dele é outro. Confira o passo 5 e cole de novo |
| "O nome não é válido: UsuáriosdoOffice365" | O conector tem outro nome. Veja a tabela do passo 5 |
| Os botões de adicionar não aparecem | O e-mail da pessoa não está em `varAdmins`, ou foi escrito com maiúsculas |
| Tela sem dados na edição | Clique em Visualizar: os dados carregam ao abrir a tela |
| Uma pessoa abre e não vê nada | Falta a permissão nas listas (passo 9) |
| A foto de alguém não aparece | A pessoa não tem foto no Microsoft 365. O aplicativo mostra as iniciais |
