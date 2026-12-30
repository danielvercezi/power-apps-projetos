# Gestão de Projetos no Power Apps

Um aplicativo para gerenciar os projetos e as atividades de uma área, com grupos, subatividades, responsáveis, cronograma, comentários e lembrete por e-mail. Foi inspirado nas ferramentas de gestão por assinatura, como o Monday, e funciona dentro do Microsoft 365 da sua empresa: os dados ficam no SharePoint, os e-mails saem pelo Outlook e as permissões passam pelo Power Automate.

Conteúdo do módulo Power Apps com IA da [Biblioteca Executiva](https://analyticscorp.com.br/), da Corp Analytics.

![Lista de atividades do projeto](imagens/atividades.jpg)

## Antes de começar

- **Microsoft 365 da empresa** com Power Apps, SharePoint e Outlook. O aplicativo usa apenas conectores padrão.
- **Claude: no mínimo a assinatura Pro**, com o [aplicativo no computador](https://claude.ai/download), na aba **Code**.
- **Um site do SharePoint** em que você possa criar listas. Na dúvida, crie um site de equipe novo só para o aplicativo.
- **Autorização da empresa** para criar aplicativos, se a sua política interna exigir.

## Como montar o seu

1. Abra o aplicativo do Claude no computador e entre na aba **Code**.
2. Escolha uma pasta vazia, por exemplo "App de Projetos".
3. Cole esta frase:

```text
Quero montar o aplicativo de Gestão de Projetos no Power Apps da minha empresa. Baixe os arquivos de https://github.com/danielvercezi/power-apps-projetos, leia o GUIA-DO-CLAUDE.md e siga o passo a passo comigo: pergunte os dados da empresa, ajuste os arquivos e me oriente em cada clique.
```

4. Responda às perguntas: nome da empresa, administradores e endereço do site.
5. Siga as orientações na tela. São três momentos: criar as listas, colar a tela e publicar.

## O que o aplicativo faz

| Recurso | Como funciona |
|---|---|
| **Projetos** | "Adicionar Projeto" no menu. O nome se edita na própria tela |
| **Grupos** | Etapas do projeto, como Levantamento, Construção e Entrega |
| **Atividades e subatividades** | Situação, quem faz, responsável, início e fim, com edição direto na linha |
| **Responsável** | A busca usa as pessoas da própria empresa, com foto |
| **Visão do projeto** | Cronograma por grupo, com a linha de hoje e o que está atrasado |
| **Comentários** | Conversa por atividade, com anexo. Digite @ e o nome para avisar alguém por e-mail |
| **Lembrete** | O envelope ao lado do responsável envia a cobrança com a atividade e o prazo |
| **Atividades de rotina** | Para o que se repete e não é projeto, como o fechamento mensal |

![Visão do projeto, com o cronograma](imagens/cronograma.jpg)

![Comentários de uma atividade](imagens/comentarios.jpg)

## Quem pode o quê

- **Administradores**, definidos por você no código, criam, editam e excluem projetos.
- **Demais pessoas** acompanham os projetos e comentam.
- As listas ficam no seu SharePoint. Quem criou este modelo não tem acesso aos seus dados.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `GUIA-DO-CLAUDE.md` | O passo a passo que o Claude segue com você |
| `criar-listas.js` | Cria as cinco listas no SharePoint, com exemplos para conhecer o aplicativo |
| `tela-projetos.pa.yaml` | A tela completa, pronta para colar no Power Apps |
| `tela-projetos-com-acessos.pa.yaml` | A mesma tela com o item "Dar acesso", que depende dos dois fluxos |
| `FLUXOS.md` | Opcional: os dois fluxos do Power Automate que dão e retiram acesso |

As imagens usam uma empresa e pessoas de exemplo.
