# CRUD de Tarefas – Fundamentos Node.js

API HTTP simples para gerenciar tarefas (CRUD completo + importação em massa via CSV) construída apenas com os módulos nativos do Node.js. O projeto persiste os dados em `db.json` e expõe rotas REST para criação, listagem, atualização, exclusão e alteração do status das tarefas.

## Tecnologias principais

- Node.js 18+ (HTTP nativo, `fetch` no script de importação e módulos ES)
- TypeScript + tsx (ambiente de desenvolvimento)
- `csv-parse` para leitura de arquivos CSV no importador

## Pré-requisitos

- Node.js `>= 18`
- npm (instalado junto com o Node)

## Instalação

```bash
git clone <repo>
cd crud-tarefas-fundametos-nodejs
npm install
```

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia a API em modo desenvolvimento com reload automático. |
| `npm run build` | Gera a saída compilada em `dist/`. |
| `npm start` | Executa a versão compilada (`dist/src/server.js`). |
| `npm run import:csv -- <caminho-opcional>` | Importa tarefas a partir de um arquivo CSV (detalhes abaixo). |

## Execução da API

```bash
# Ambiente de desenvolvimento
npm run dev

# Produção/local após build
npm run build
npm start
```

A API fica disponível, por padrão, em `http://localhost:3333`. O host/porta podem ser sobrescritos via variáveis de ambiente (`HOST`, `PORT`).

Os dados são persistidos em `db.json`. Caso queira recomeçar “do zero”, basta remover esse arquivo antes de iniciar o servidor.

## Referência da API

Todas as rotas recebem/retornam JSON e exigem `Content-Type: application/json` quando há corpo.

### `GET /tasks`

- Retorna todas as tarefas.
- Query params opcionais: `title`, `description` (filtragem por substring, case-insensitive).

### `POST /tasks`

Cria uma nova tarefa.

```json
{
  "title": "Revisar aula",
  "description": "Conferir os desafios pendentes"
}
```

Campos são obrigatórios. A API retorna o objeto criado com `id`, `created_at`, `updated_at` e `completed_at`.

### `PUT /tasks/:id`

Atualiza título e/ou descrição. Pelo menos um dos campos deve ser enviado; ambos passam pelo mesmo payload do `POST`. Retorna a tarefa atualizada ou `404` caso o `id` não exista.

### `DELETE /tasks/:id`

Remove a tarefa informada. Retorna `204 No Content` em caso de sucesso.

### `PATCH /tasks/:id/complete`

Alterna o status de conclusão. Quando a tarefa é marcada como concluída, o campo `completed_at` recebe a data atual; ao desfazer, volta para `null`.

## Importação de tarefas via CSV

Há um script que lê um CSV e dispara requisições `POST /tasks` para cada linha. O arquivo padrão é `tasks.csv` (no diretório raiz), mas qualquer caminho pode ser informado.

```bash
# usa tasks.csv
npm run import:csv

# informa outro arquivo
npm run import:csv -- ./examples/minhas-tarefas.csv
```

O script executa automaticamente o build antes da importação (`preimport:csv`). Mantenha a API em execução e, se ela não estiver ouvindo em `http://localhost:3333`, defina `API_URL` com a URL correta (ex.: `API_URL=http://localhost:5555 npm run import:csv`).

Formato esperado do CSV:

```csv
title,description
Estudar Node.js,Revisar fundamentos de HTTP e streams.
Planejar backlog,Organizar tarefas priorizadas com base na complexidade.
```

Linhas sem `title` ou `description` são ignoradas automaticamente.

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `HOST` | Endereço onde a API será exposta (padrão `0.0.0.0`). |
| `PORT` | Porta usada pela API (padrão `3333`). |
| `API_URL` | Base URL utilizada pelo script `import:csv` (padrão `http://localhost:3333`). |

## Dicas úteis

- O arquivo `client.http` contém exemplos de requisições que podem ser usados no VS Code ou em qualquer REST client compatível.
- `examples/` guarda CSVs ou artefatos auxiliares que você pode reutilizar ao testar a importação.
