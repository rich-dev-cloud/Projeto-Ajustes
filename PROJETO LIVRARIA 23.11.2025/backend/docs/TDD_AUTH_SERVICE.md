# TDD – Serviço de Autenticação (auth.service)

Documentação do ciclo **Red-Green-Refactor** aplicado ao `auth.service`, incluindo o bug corrigido, o teste que falhava e as melhorias.

---

## 1. Contexto

- **Arquivo do serviço:** `src/services/auth.service.js`
- **Arquivo de testes:** `src/services/auth.service.test.js`
- **Runner:** Jest (`npm test`)

O objetivo foi garantir, via TDD, que o fluxo de **registro de usuário** chame o banco corretamente, usando parâmetros na query de verificação de e-mail.

---

## 2. Ciclo Red (teste falha primeiro)

### 2.1 Requisito definido

> Ao registrar um usuário, o serviço deve consultar se já existe usuário com aquele e-mail **passando o e-mail como parâmetro** na query (`$1`), e não concatenando na string SQL.

Isso evita SQL injection e garante que o driver use prepared statements.

### 2.2 Teste escrito primeiro

Foi criado o teste em `auth.service.test.js`:

```javascript
it("deve consultar se já existe usuário com o email usando parâmetro", async () => {
  db.query
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({
      rows: [{ id: 1, nome: "Maria", email: "maria@email.com", role: "cliente", criado_em: new Date() }],
    });

  await authService.registrarUsuario({
    nome: "Maria",
    email: "maria@email.com",
    senha: "senha123",
  });

  expect(db.query).toHaveBeenCalledWith(
    "SELECT id FROM usuarios WHERE email = $1",
    ["maria@email.com"]
  );
});
```

- **Mocks:** `db` e `bcrypt` são mockados para isolar o serviço (sem banco real).
- **Asserção:** verifica que a **primeira** chamada a `db.query` foi exatamente com a string SQL e o array `["maria@email.com"]`.

### 2.3 Estado do código que fazia o teste falhar (Red)

No serviço, a verificação de e-mail existente estava assim:

```javascript
const userExists = await db.query(
  "SELECT id FROM usuarios WHERE email = $1",
  // faltava o segundo argumento [email]
);
```

Ou seja, o placeholder `$1` não recebia o parâmetro. O Jest mostrou:

- **Expected:** `"SELECT id FROM usuarios WHERE email = $1"`, `["maria@email.com"]`
- **Received:** a primeira chamada tinha apenas 1 argumento; a segunda chamada (INSERT) é que tinha dois argumentos.

Com isso, o teste **falhava** (Red), evidenciando o bug.

---

## 3. Ciclo Green (código mínimo para o teste passar)

### 3.1 Correção aplicada

Foi adicionado o segundo argumento na chamada do `SELECT`:

```javascript
const userExists = await db.query(
  "SELECT id FROM usuarios WHERE email = $1",
  [email]
);
```

### 3.2 Resultado

- O teste passou (Green).
- O registro de usuário continua funcionando; a única mudança é que a query de verificação de e-mail passa a usar parâmetro corretamente.

---

## 4. Refatoramento e melhorias

### 4.1 Melhoria de segurança

- **Antes:** a query usava `$1` mas o driver não recebia o valor em um array de parâmetros, o que poderia levar a comportamento indefinido ou concatenação incorreta de valores.
- **Depois:** o e-mail é sempre passado como parâmetro, garantindo prepared statements e reduzindo risco de SQL injection.

### 4.2 Melhoria de confiabilidade

- O teste documenta o contrato: “a verificação de e-mail deve usar parâmetro”.
- Qualquer alteração futura que remova o `[email]` fará o teste falhar, preservando o comportamento correto.

### 4.3 Estrutura do teste (boas práticas)

- **Arrange:** mocks configurados (`db.query` retorna “nenhum usuário” e depois “um usuário inserido”; `bcrypt.hash` retorna hash fake).
- **Act:** chamada a `authService.registrarUsuario(...)`.
- **Assert:** verificação da primeira chamada a `db.query` com a string e o array esperados.

Nenhum refactor adicional foi necessário no serviço além da correção do parâmetro; o código já estava enxuto.

---

## 5. Resumo das alterações nos arquivos

| Arquivo | Alteração |
|---------|-----------|
| `package.json` | Script `"test": "jest"` e dependência `jest` em `devDependencies`. |
| `src/services/auth.service.js` | Inclusão do segundo argumento `[email]` na chamada `db.query` do `SELECT` em `registrarUsuario`. |
| `src/services/auth.service.test.js` | Criação do arquivo com o teste “deve consultar se já existe usuário com o email usando parâmetro” e mocks de `db` e `bcrypt`. |

---

## 6. Como rodar os testes

```bash
cd backend
npm install   # se ainda não tiver instalado
npm test      # execução única
```

Saída esperada:

```
PASS src/services/auth.service.test.js
  auth.service - registrarUsuario
    ✓ deve consultar se já existe usuário com o email usando parâmetro
```

---

## 7. Próximos passos sugeridos (TDD)

Para novos requisitos no `auth.service`:

1. **Red:** escrever um teste que falhe para o novo comportamento.
2. **Green:** implementar o mínimo no serviço para o teste passar.
3. **Refactor:** melhorar nomes, extrair constantes ou funções, mantendo os testes verdes.

Exemplos de testes futuros: e-mail já cadastrado retorna 400, login com credenciais inválidas retorna 401, `buscarPerfil` com id inexistente retorna 404, etc.
