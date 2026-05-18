# Respostas — Avaliação Conceitual

## 1. O que é automação de processos de negócios?

Basicamente, é usar tecnologia pra fazer tarefas repetitivas que antes uma pessoa fazia manualmente. O objetivo é ganhar tempo, reduzir erro e liberar a galera pra trabalho que exige pensamento mesmo.

Na prática, você mapeia um processo (quem faz o quê, em que ordem, com quais regras), e depois implementa isso em código. Pode ser um script Python que roda toda noite, ou uma plataforma inteira de BPM, ou uma integração via APIs entre vários sistemas. Exemplos comuns: aprovação de solicitação de compra, geração de nota fiscal, conciliação bancária, onboarding de cliente, aquele negócio que todo mês é igual e ninguém gosta de fazer.

## 2. Considerações de segurança na automação

Os pontos que sempre considero quando tô projetando algo assim:

Controle de acesso — autenticação forte, ninguém com permissão de fazer tudo, credenciais guardadas em um cofre (Key Vault, secrets manager) e não hardcoded no código.

Auditoria — registra quem fez o quê e quando. Sem log não dá pra investigar nada depois.

Proteção de dados — HTTPS sempre, criptografia quando o dado é sensível, atenção à LGPD se tiver dado pessoal.

Validação de entrada — trata todo input como suspeito. Evita SQL injection, XSS, essas coisas.

Tratamento de erro — nunca vaza stack trace ou senha pro usuário final. Erro genérico é melhor que erro informativo demais.

Segregação de ambiente — dev, homolog e prod com credenciais diferentes. Código que tá em testes não tá em produção.

Dependências atualizadas — dependency scanning, coisas assim. Uma lib com CVE descobre rápido.

Mas tem um ponto que geralmente ninguém menciona: validar o próprio processo antes de automatizar. Se você automatiza algo errado, só piora. Garantir que o desenho do processo tá certo é parte da segurança.

## 3. Exemplo de automação na prática

Pensa em uma empresa que precisa fazer solicitação de compra. Sem automação é assim: colaborador manda e-mail pro gestor, gestor encaminha pro financeiro, financeiro encaminha pro time de compras, ninguém sabe onde tá a solicitação, vira bagunça.

Com automação, o colaborador entra num formulário web, preenche título da compra, quem está solicitando e o status inicial, clica em enviar. O sistema cria a solicitação no banco, notifica o gestor automaticamente (pode ser por e-mail, push notification, o que for), e a partir daí cada um que recebe a notificação aprova ou rejeita com um clique. Um painel mostra em tempo real quantas estão pendentes, quantas em andamento, quantas concluídas. É exatamente o que implementei nesse teste.

## 4. Vantagens e desvantagens da automação

Vantagens são óbvias: você faz em minutos o que levava horas, elimina erro humano em tarefa repetitiva, consegue processar muito mais volume sem contratar na mesma proporção, tudo segue o mesmo fluxo então fica padronizado, dá pra rastrear tudo, e funciona 24/7 sem parar.

Desvantagens — tem investimento inicial alto (dev, infra, treinamento), toda vez que o processo muda você precisa mexer na automação, é rígido demais pra situação que exige julgamento humano, risco de bug se replicar em larga escala (um erro afeta milhares de execuções antes de pegar), e tem o lado humano — galera que fazia aquele trabalho pode ficar resistindo.

A automação vale a pena quando o processo é bem definido, tá acontecendo repetido todo dia, e tem muito volume. Se é algo raro ou que precisa de análise mesmo, não compensa.

## 5. Automação que eu já trabalhei

Trabalho atualmente com automação pra captação de ativos judiciais — basicamente, identificar processos com potencial de aquisição de crédito em tribunais estaduais (TJGO, TJSP, TJDFT). Fazer isso manualmente seria inviável: tem milhares de processos novos por mês em cada tribunal.

O que eu montei faz:
1. Coleta com scripts Python que consultam os portais dos tribunais e a API do DataJud.
2. Filtra por regras de negócio (governo como parte, valor acima de um piso, citação confirmada, foro específico).
3. Estrutura os que passaram no filtro em SQLite e exporta formatado em Excel pra o time comercial.
4. Gera relatório com sumário executivo no topo e detalhes em anexo.

Os desafios que enfrentei foram reais:

Site instável — cada tribunal tem layout diferente e muda sem avisar. Resolvi separando a camada de coleta da camada de regra de negócio, usando seletores que resistem a mudança e tratamento defensivo de erro com log detalhado. Isso salvou.

Rate limit — os portais bloqueiam se você faz muitas requisições rápido. Coloquei delay variável e rotação de sessão pra contornar.

Dados incompletos — muitos processos vêm sem campo preenchido. Criei níveis de qualidade: "pronto pra contato" vs "candidato aguardando complemento", então o time comercial não fica perdendo tempo com lead que tá faltando informação.

Comunicação com quem não é técnico — o gestor não quer saber de seletor CSS, quer saber quantos leads bons tem agora. Mudei minha forma de entregar: resumo executivo primeiro, detalhes em anexo se quiser aprofundar.

A lição que tirei disso é que automação não é só código. É desenho de processo. A qualidade depende muito mais do mapeamento certo das regras do que da linguagem que você escolhe.

## 6. Experiência com C# e JavaScript

Sim, mexo com os dois.

JavaScript é o que mais uso na prática. Já fiz interface com HTML+JS puro em coisas mais simples e com React/Next.js em projetos maiores — incluindo dashboard de BI com Recharts e shadcn/ui, e apps consumindo API REST. Confortável com fetch, async/await, manipulação de DOM, validação de form, componentes. Esse front do teste foi feito em JS puro mesmo.

C# aprendi na faculdade (Computação no CEUB) em disciplinas de POO e desenvolvimento web. Mexi com classes, herança, interface, LINQ, async/await, e construção de API com ASP.NET Core e Entity Framework. Pro esse desafio escolhi Minimal API com EF InMemory porque entrega um CRUD limpo, com tipagem forte, validação clara e documentação automática via Swagger sem ter que configurar muita coisa.

Vejo o C# como base sólida pra automação corporativa — o ecossistema .NET conecta bem com SQL Server, Active Directory, Office 365 e tudo mais que tem no ambiente de empresa. Tenho interesse genuíno em aprofundar em integrações e RPA dentro do .NET.
