# TDD – Serviço de Pedidos (pedidos.service)

Documentação do ciclo **Red-Green-Refactor** aplicado ao `pedidos.service`, incluindo o teste que falhava inicialmente e as configurações de mocks.

---

## 1. Contexto

- **Arquivo do serviço:** `src/services/pedidos.service.js`
- **Arquivo de testes:** `src/services/pedidos.service.test.js`
- **Runner:** Jest (`npm test`)

O objetivo foi garantir, via TDD, que o fluxo de **criação de pedido** funcione corretamente com mocks isolados, simulando transações e consultas ao banco.

---

## 2. Ciclo Red (teste falha primeiro)

### 2.1 Requisito definido

> Ao criar um pedido, o serviço deve simular a criação de um pedido com itens, validando estoque, calculando total e retornando o pedido criado, tudo com mocks para isolamento.

Isso garante que o serviço seja testável sem depender de um banco real.

### 2.2 Teste escrito primeiro

Foi criado o teste em `pedidos.service.test.js`:

```javascript
it("deve criar um pedido com sucesso", async () => {
  // Este teste inicialmente falha porque os mocks não estão configurados
  const usuarioId = 1;
  const itensPayload = [
    { livroId: 1, quantidade: 2 },
    { livroId: 2, quantidade: 1 },
  ];

  const result = await pedidosService.criarPedido(usuarioId, itensPayload);

  expect(result).toEqual({
    id: 1,
    usuario_id: 1,
    status: "pendente",
    total: 50.0,
    criado_em: expect.any(Date),
    atualizado_em: expect.any(Date),
  });
});
```

- **Mocks:** `db` é mockado para isolar o serviço (sem banco real).
- **Asserção:** verifica que o resultado da criação do pedido corresponde ao objeto esperado.

### 2.3 Estado do código que fazia o teste falhar (Red)

O teste falhava porque os mocks não estavam configurados, resultando em:

- `db.pool.connect()` retornava `undefined`.
- Chamadas a `client.query` e `client.release()` falhavam com `TypeError: Cannot read properties of undefined`.

Com isso, o teste **falhava** (Red), evidenciando a necessidade de mocks para transações.

---

## 3. Ciclo Green (código mínimo para o teste passar)

### 3.1 Configuração dos mocks aplicada

Foi configurado o mock do cliente no `beforeEach`:

```javascript
let mockClient;

beforeEach(() => {
  jest.clearAllMocks();
  mockClient = {
    query: jest.fn(),
    release: jest.fn(),
  };
  db.pool.connect.mockResolvedValue(mockClient);
});
```

E no teste, os `mockResolvedValueOnce` foram adicionados para simular cada query:

```javascript
mockClient.query.mockResolvedValueOnce(); // BEGIN
mockClient.query.mockResolvedValueOnce({
  // SELECT livros
  rows: [
    { id: 1, titulo: "Livro 1", preco: 20.0, estoque: 10 },
    { id: 2, titulo: "Livro 2", preco: 10.0, estoque: 5 },
  ],
});
// ... outros mocks para INSERT e UPDATE
```

### 3.2 Resultado

- O teste passou (Green).
- O serviço continua funcionando; os mocks garantem isolamento para testes.

---

## 4. Refatoramento e melhorias

### 4.1 Melhoria de testabilidade

- **Antes:** teste falhava por falta de mocks, tornando difícil testar lógica de transações.
- **Depois:** mocks configurados simulam o pool e cliente, permitindo testes isolados e rápidos.

### 4.2 Melhoria de confiabilidade

- O teste documenta o contrato: “criarPedido deve retornar um pedido com id, status, total, etc.”.
- Verificações adicionais de chamadas (`expect(db.pool.connect).toHaveBeenCalledTimes(1)`) garantem que o fluxo correto seja seguido.

### 4.3 Estrutura do teste (boas práticas)

- **Arrange:** mocks configurados para simular banco.
- **Act:** chamada a `pedidosService.criarPedido(...)`.
- **Assert:** verificação do resultado e das chamadas.

Nenhum refactor adicional foi necessário no serviço; o código já estava bem estruturado para transações.

---

## 5. Resumo das alterações nos arquivos

| Arquivo                                | Alteração                                                                                                         |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/services/pedidos.service.test.js` | Criação do arquivo com teste “deve criar um pedido com sucesso”, mocks de `db.pool.connect` e `mockClient.query`. |

---

## 6. Como rodar os testes

```bash
cd backend
npm test
```

Saída esperada:

```
PASS src/services/pedidos.service.test.js
  pedidos.service - criarPedido
    ✓ deve criar um pedido com sucesso
```

---

## 7. Próximos passos sugeridos (TDD)

Para novos requisitos no `pedidos.service`:

1. **Red:** escrever um teste que falhe para o novo comportamento (ex.: listar pedidos, atualizar status).
2. **Green:** implementar o mínimo no serviço para o teste passar.
3. **Refactor:** melhorar nomes, extrair funções, mantendo os testes verdes.
