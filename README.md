# Sistema de Controle de Solicitações

Sistema pra cadastrar, listar, mudar status e ver resumo de solicitações. Simples, funcional e rodável em qualquer lugar.

**Stack:**
- C# com .NET 8 (Minimal API, sem Controllers)
- JavaScript puro no front (HTML + CSS + JS)
- Banco em memória (EF InMemory) — não precisa instalar nada extra

## Pré-requisitos

Só precisa de:
- .NET 8 SDK — https://dotnet.microsoft.com/download/dotnet/8.0
- Um navegador qualquer (Chrome, Firefox, Edge, etc)
- Python 3 se quiser servir o frontend fácil (ou pode fazer com Node também)

## Como rodar

### Backend (API)

Abre um terminal na pasta do projeto:

```bash
cd backend
dotnet restore
dotnet run
```

A API sobe em **http://localhost:5000**. Pronto. Já vem com 3 solicitações de exemplo pra facilitar os testes.

### Frontend (Interface)

Abre OUTRO terminal (deixa o backend rodando):

```bash
cd frontend
python -m http.server 8080
```

Abre **http://localhost:8080** no navegador. Pronto.

Quer documentação da API? Acessa **http://localhost:5000/swagger** direto no navegador. Vem automático do .NET.

## Os endpoints

```
GET    /solicitacoes          → lista tudo
GET    /solicitacoes/resumo   → resumo (total, pendentes, concluídas)
POST   /solicitacoes          → cria uma nova
PUT    /solicitacoes/{id}     → muda o status
DELETE /solicitacoes/{id}     → deleta
GET    /swagger               → docs interativa
```

## Estrutura de dados

Cada solicitação é assim:

```json
{
  "id": 1,
  "titulo": "Compra notebook",
  "solicitante": "João",
  "status": "Pendente"
}
```

Status válido: `Pendente`, `Em Andamento`, `Concluída`, `Cancelada`.

## O que tá implementado

- Validação de campo obrigatório (título, solicitante, status) — acontece tanto na API quanto no front.
- Status só aceita os valores acima — mandar qualquer outra coisa retorna erro 400.
- Resumo dinâmico no topo da tela: mostra total, quantas pendentes e quantas concluídas. Atualiza sozinho quando você cria ou muda um status.
- Filtro por status na tabela — você seleciona e vê só as solicitações daquele status.
- Edição inline de status — clica num select na tabela e muda direto, sem formulário extra.

## Testando rápido via curl

Se quiser testar sem abrir a interface:

```bash
# Listar
curl http://localhost:5000/solicitacoes

# Criar uma
curl -X POST http://localhost:5000/solicitacoes \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Compra mouse","solicitante":"Maria","status":"Pendente"}'

# Muda status
curl -X PUT http://localhost:5000/solicitacoes/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"Concluída"}'

# Ver resumo
curl http://localhost:5000/solicitacoes/resumo
```

## Regras de negócio

- Título e status são obrigatórios. Tentar salvar sem eles vai retornar erro.
- A API valida também no servidor, então mesmo que o JavaScript falhe, a API protege.
- Cada solicitação recebe um ID automático (vai incrementando).

## Bônus (implementado)

No topo da página tem um resumo dinâmico em três cards:
- Total de solicitações cadastradas
- Quantas estão pendentes
- Quantas já foram concluídas

Quando você cria uma solicitação ou muda o status de uma, esses números atualizam automático.

## Tecnicamente falando

Minimal API em vez de Controllers — menos boilerplate, mais direto. EF InMemory em vez de banco em disco — zero config, funciona na hora. Frontend em HTML/JS puro — sem build, sem dependências, fácil de auditar. Validação acontece nos dois lados: front pra melhorar UX, API pra garantir segurança.

As respostas conceituais (as 6 perguntas da avaliação) tão no arquivo `RESPOSTAS.md`.
