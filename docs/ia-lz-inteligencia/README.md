# LZ Inteligência — especificação inicial

## Objetivo

Adicionar ao IMPLANTA um assistente consultivo chamado **LZ Inteligência — Assistente do IMPLANTA**, disponível para todos os usuários autenticados e sempre limitado aos dados que cada usuário já pode consultar no sistema.

## Decisões aprovadas

- Acesso: todos os perfis autenticados, respeitando rigorosamente as permissões atuais.
- Identidade: LZ Inteligência — Assistente do IMPLANTA.
- Escopo inicial: localizar projetos e apresentar consultas e resumos.
- Operação: somente leitura; não criar, editar, excluir, homologar, liberar Go Live ou registrar informações.
- Custo adicional autorizado: R$ 0,00.
- Proibido: mensalidade, créditos pagos, cobrança automática, ativação de billing ou fallback para serviço pago.
- Ao esgotar qualquer franquia gratuita: interromper a funcionalidade dependente dessa franquia e aguardar renovação, sem migrar para modalidade paga.

## Base técnica

- Base de código: commit de produção `d1908edbfe2655e0f0db210eba5c799217cb2c66`.
- Branch de trabalho: `feat/lz-inteligencia-consultiva-2026-12-23`.
- Aplicação: TanStack Start + React + TypeScript.
- Dados e autenticação: Supabase.
- Hospedagem: Vercel.

## Princípios de segurança

1. Nunca expor service-role keys, segredos ou credenciais de provedores no navegador.
2. Não usar cliente Supabase com service role para responder perguntas de usuários.
3. Consultas devem ocorrer sob a sessão autenticada do próprio usuário e respeitar RLS e as regras de acesso a cliente, projeto e unidade de negócio.
4. Não criar uma rota pública para consulta de dados operacionais.
5. Não enviar dados de clientes, projetos, documentos ou Diário de Bordo a provedores externos no MVP gratuito.
6. Não executar SQL livre, comandos ou ações solicitadas em linguagem natural.
7. Respostas devem distinguir fatos consultados de informações ausentes e informar a data/hora da consulta.
8. A IA não pode inventar percentual, status, data, homologação ou situação de projeto.

## Fontes de informação

- Projetos e clientes.
- MAPA: módulos, submódulos, treinamentos e homologações.
- Cronograma e etapas.
- Diário de Bordo.
- Go Live.
- Handoff e documentação de suporte, quando o perfil já tiver permissão de consulta.

O MAPA continua sendo a fonte de verdade para o progresso e a homologação dos módulos.

## Estratégia de custo zero

O MVP deve começar sem chamadas a APIs de IA pagas ou gratuitas externas e sem dependência de crédito de terceiros. Primeiro, implementar busca e consultas estruturadas no servidor com respostas/resumos determinísticos, sempre baseados nos dados retornados pelo Supabase com as permissões do usuário.

Uma eventual etapa de linguagem generativa deverá avaliar inferência local no dispositivo (por exemplo, WebGPU) ou execução local controlada. Ela só poderá ser habilitada se:
- não exigir mensalidade, créditos pagos ou cobrança automática;
- não transmitir dados operacionais a terceiros;
- informar os requisitos de hardware/navegador e o tamanho do download;
- oferecer alternativa de consulta estruturada quando o dispositivo não for compatível.

Não assumir que uma franquia gratuita de API é permanente ou ilimitada.

## Entregas do MVP

1. Item de menu e página própria da LZ Inteligência.
2. Campo de pergunta e sugestões de consultas.
3. Busca de projetos por nome, cliente e analista, conforme acesso do usuário.
4. Resumo de projeto com dados de MAPA, cronograma, Diário e Go Live, conforme permissões.
5. Resumo da carteira visível ao usuário.
6. Respostas com links internos para abrir o projeto e suas telas.
7. Mensagens claras para pergunta não suportada, ausência de dados, falta de permissão ou limite gratuito.
8. Testes com perfis distintos e validação de que a IA não ultrapassa o acesso do usuário.

## Fora do escopo inicial

- Alterar dados ou executar ações.
- Criar relatórios PDF.
- Enviar e-mails ou mensagens.
- Análise preditiva ou classificação automática de risco.
- Consultar arquivos privados sem as permissões atuais.
- Treinar modelos com dados da HPro ou dos clientes.

## Regra de implantação

Desenvolvimento isolado nesta branch. Não alterar a produção, não modificar tabelas existentes e não fazer deploy automático para produção. Qualquer mudança de banco, ativação de provedor externo, custo ou ampliação de escopo exige aprovação explícita antes de executar.


## Implementação inicial nesta branch

- Página autenticada em `/lz-inteligencia`.
- Entrada no menu principal e atalho flutuante em telas autenticadas.
- Busca por palavras-chave nos campos de projeto visíveis ao usuário.
- Resumo da carteira com contagens de projetos visíveis e finalizados.
- Histórico das últimas 20 perguntas salvo localmente no navegador, separado por usuário e limitado aos cinco atalhos mais recentes na interface. O histórico não sincroniza entre dispositivos nesta primeira versão.
- Consultas feitas pelo cliente Supabase autenticado; não usar service role. As políticas RLS existentes continuam sendo aplicadas.
- Esta entrega é um assistente consultivo determinístico, não um modelo generativo. Não há chamadas externas, consumo de créditos ou envio de dados a terceiros.
- O resumo apresentado usa campos gerais do projeto e informa que não substitui a conferência do MAPA; a integração aprofundada com MAPA, Diário, cronograma e Go Live permanece como próxima evolução.


## Evolução consultiva — análise gerencial (em homologação)

- Branch isolada criada a partir do commit de produção `c9d643e92b8eae384feef40788f776e8c774222b`.
- Resumo de projeto passou a consultar os contadores oficiais do MAPA (`projectMapCounters`) para módulos, submódulos e etapas concluídas/homologadas.
- Resume etapas por status e identifica datas de prazo vencidas apenas quando o campo contém data ISO válida.
- Acrescenta sinais de Go Live bloqueado e próximos marcos quando cadastrados.
- Informa quantidade de registros de Diário de Bordo disponíveis, sem inferir conteúdo que não foi efetivamente lido.
- Inclui prioridade sugerida baseada somente nos sinais consultados; não altera dados.
- Limitação: leitura qualitativa do conteúdo dos registros do Diário, comparação planejado x realizado e percentual de avanço ponderado ainda não estão implementados; não apresentar como concluídos.
- Sem serviços externos, IA generativa, custos, créditos ou alterações de banco. Produção permanece intocada.
