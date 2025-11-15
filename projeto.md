# Desafio Node.js – API de Gerenciamento de Tarefas

Nesse desafio você irá desenvolver uma **API em Node.js** responsável por realizar o gerenciamento completo de tarefas (**CRUD completo + importação via CSV**).

O principal objetivo é consolidar conhecimentos sobre rotas HTTP, armazenamento, filtros, atualizações parciais e leitura de arquivos utilizando streams.

---

## 📌 Estrutura da Tarefa

Cada tarefa deve conter:

* **id** – Identificador único
* **title** – Título da tarefa
* **description** – Descrição detalhada
* **completed_at** – Data de conclusão (inicia como `null`)
* **created_at** – Data de criação
* **updated_at** – Data da última atualização

Esses campos devem ser manipulados automaticamente pela aplicação conforme cada operação.

---

## 📌 Regras das Rotas da API

### **POST /tasks**

* Cria uma nova tarefa.
* Recebe `title` e `description` no corpo.
* Preenche automaticamente: `id`, `created_at`, `updated_at`, `completed_at`.
* (Sugestão extra) Validar se `title` e `description` existem.

---

### **GET /tasks**

* Lista todas as tarefas.
* Permite filtrar por **title** e **description** usando query params.

Exemplo:

```
/tasks?title=Estudar&description=JS
```

---

### **PUT /tasks/:id**

* Atualiza `title` e/ou `description`.
* Validar se o `id` existe.
* Atualizar `updated_at`.

---

### **DELETE /tasks/:id**

* Remove uma tarefa específica.
* Validar se o `id` existe.

---

### **PATCH /tasks/:id/complete**

* Alterna o status da tarefa como **completa/não completa**.
* Manipula o campo `completed_at`:

  * se não estiver concluída → atribui data atual
  * se estiver concluída → volta para `null`
* Validar se o `id` existe.

---

## 📌 Importação de CSV (import-csv.js)

A importação será feita através de um **script separado**, não por rota HTTP.

### Como deve funcionar:

1. Ler o arquivo CSV utilizando a biblioteca **csv-parse**.
2. Ignorar a primeira linha (cabeçalho).
3. Para cada linha do CSV, enviar uma requisição HTTP para:

```
POST /tasks
```

4. Preencher automaticamente `title` e `description`.

### Exemplo do CSV sugerido:

```
title,description
Task 01,Descrição da Task 01
Task 02,Descrição da Task 02
Task 03,Descrição da Task 03
Task 04,Descrição da Task 04
Task 05,Descrição da Task 05
```

### Observações:

* Utilize **async iterator** (`for await`) conforme exemplos em aula.
* Esse script não deve travar a API.

---

## 🔧 Indo além (opcional)

* Validar `title` e `description` no POST e PUT.
* Retornar mensagens claras quando um `id` inexistente for passado.
* Criar filtros adicionais.
* Adicionar paginação.

---

# ✔ Checklist de Entrega

Use este checklist para organizar sua entrega.

## Tarefas

Use este checklist para ajudar a organizar a sua entrega

* [ ] Desenvolver a rota `POST /tasks` para criar uma nova tarefa
* [ ] Desenvolver a rota `GET /tasks` para listar todas as tarefas
* [ ] Implementar a funcionalidade de busca por `title` e `description` na rota `GET /tasks`
* [ ] Desenvolver a rota `PUT /tasks/:id` para atualizar uma tarefa
* [ ] Adicionar a validação de existência do `id` na rota `PUT /tasks/:id`
* [ ] Desenvolver a rota `DELETE /tasks/:id` para remover uma tarefa
* [ ] Adicionar a validação de existência do `id` na rota `DELETE /tasks/:id`
* [ ] Desenvolver a rota `PATCH /tasks/:id/complete` para marcar uma tarefa como concluída/pendente
* [ ] Adicionar a validação de existência do `id` na rota `PATCH /tasks/:id/complete`
* [ ] Criar um script separado para a importação de tarefas
* [ ] Utilizar a biblioteca `csv-parse` para ler o arquivo CSV
* [ ] Implementar a lógica de enviar requisição para `POST /tasks` para cada linha do CSV no script de importação
