# FastFeet API - Documentação de Endpoints

## Autenticação

Todos os endpoints (exceto `/sessions`) requerem autenticação via JWT Bearer Token.

```
Authorization: Bearer <token>
```

## Endpoints

### 1. Autenticação

#### POST /sessions
Login com CPF e senha.

**Acesso:** Público

**Body:**
```json
{
  "cpf": "12345678901",
  "password": "123456"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 2. Entregadores

#### POST /deliverymen
Registrar novo entregador.

**Acesso:** Admin

**Body:**
```json
{
  "name": "João Silva",
  "cpf": "12345678901",
  "password": "123456"
}
```

**Response:**
```json
{
  "message": "Deliveryman registered successfully"
}
```

#### GET /deliverymen
Listar entregadores.

**Acesso:** Admin

**Query Params:**
- `page`: número da página (padrão: 1)

**Response:**
```json
{
  "deliverymen": [
    {
      "id": "uuid",
      "name": "João Silva",
      "cpf": "12345678901",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### GET /deliverymen/:id
Buscar entregador por ID.

**Acesso:** Admin

**Response:**
```json
{
  "id": "uuid",
  "name": "João Silva",
  "cpf": "12345678901",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### PUT /deliverymen/:id
Atualizar entregador.

**Acesso:** Admin

**Body:**
```json
{
  "name": "João Silva Santos"
}
```

#### DELETE /deliverymen/:id
Deletar entregador.

**Acesso:** Admin

**Response:**
```json
{
  "message": "Deliveryman deleted successfully"
}
```

---

### 3. Destinatários

#### POST /recipients
Criar novo destinatário.

**Acesso:** Admin

**Body:**
```json
{
  "name": "Maria Santos",
  "email": "maria@example.com",
  "street": "Rua das Flores",
  "number": "123",
  "complement": "Apto 45",
  "neighborhood": "Centro",
  "city": "São Paulo",
  "state": "SP",
  "zipCode": "01234567",
  "latitude": -23.550520,
  "longitude": -46.633308
}
```

**Response:**
```json
{
  "message": "Recipient created successfully",
  "recipientId": "uuid"
}
```

#### GET /recipients
Listar destinatários.

**Acesso:** Admin

**Query Params:**
- `page`: número da página (padrão: 1)

#### GET /recipients/:id
Buscar destinatário por ID.

**Acesso:** Admin

#### PUT /recipients/:id
Atualizar destinatário.

**Acesso:** Admin

#### DELETE /recipients/:id
Deletar destinatário.

**Acesso:** Admin

---

### 4. Encomendas

#### POST /orders
Criar nova encomenda.

**Acesso:** Admin

**Body:**
```json
{
  "recipientId": "uuid"
}
```

**Response:**
```json
{
  "message": "Order created successfully",
  "orderId": "uuid"
}
```

#### GET /orders
Listar todas as encomendas.

**Acesso:** Admin

**Query Params:**
- `page`: número da página (padrão: 1)

#### GET /orders/:id
Buscar encomenda por ID.

**Acesso:** Admin ou Entregador (se for sua encomenda)

**Response:**
```json
{
  "id": "uuid",
  "recipientId": "uuid",
  "deliverymanId": "uuid",
  "status": "WAITING",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### PATCH /orders/:id/waiting
Marcar encomenda como aguardando (disponível para retirada).

**Acesso:** Admin

**Response:**
```json
{
  "message": "Order marked as waiting"
}
```

#### PATCH /orders/:id/withdraw
Retirar encomenda.

**Acesso:** Entregador

**Response:**
```json
{
  "message": "Order withdrawn successfully"
}
```

#### PATCH /orders/:id/deliver
Marcar encomenda como entregue (com foto).

**Acesso:** Entregador (somente quem retirou)

**Content-Type:** multipart/form-data

**Body:**
- `photo`: arquivo de imagem (jpg, jpeg, png, webp) - máx 5MB

**Response:**
```json
{
  "message": "Order delivered successfully"
}
```

**Validações:**
- Arquivo deve ser uma imagem
- Tamanho máximo de 5MB
- Somente o entregador que retirou pode marcar como entregue

#### PATCH /orders/:id/return
Marcar encomenda como devolvida.

**Acesso:** Admin

**Response:**
```json
{
  "message": "Order returned successfully"
}
```

#### DELETE /orders/:id
Deletar encomenda.

**Acesso:** Admin

---

### 5. Encomendas Próximas

#### GET /nearby/orders
Listar encomendas próximas à localização do entregador.

**Acesso:** Entregador

**Query Params:**
- `latitude`: latitude (obrigatório)
- `longitude`: longitude (obrigatório)
- `page`: número da página (padrão: 1)

**Exemplo:**
```
GET /nearby/orders?latitude=-23.550520&longitude=-46.633308&page=1
```

**Response:**
```json
{
  "orders": [
    {
      "id": "uuid",
      "recipientId": "uuid",
      "status": "WAITING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Nota:** Retorna encomendas em um raio de 10km da localização informada.

---

### 6. Minhas Encomendas

#### GET /deliverymen/me/orders
Listar encomendas do entregador autenticado.

**Acesso:** Entregador

**Query Params:**
- `page`: número da página (padrão: 1)

**Response:**
```json
{
  "orders": [
    {
      "id": "uuid",
      "recipientId": "uuid",
      "status": "WITHDRAWN",
      "withdrawnAt": "2024-01-01T00:00:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 7. Usuários

#### PATCH /users/:id/password
Alterar senha de um usuário.

**Acesso:** Admin

**Body:**
```json
{
  "newPassword": "newpassword123"
}
```

**Response:**
```json
{
  "message": "Password changed successfully"
}
```

---

## Status da Encomenda

As encomendas possuem 4 status possíveis:

- `WAITING`: Aguardando retirada (disponível para entregadores)
- `WITHDRAWN`: Retirada pelo entregador
- `DELIVERED`: Entregue ao destinatário
- `RETURNED`: Devolvida

## Notificações

O sistema envia notificações automáticas ao destinatário sempre que o status da encomenda é alterado:

- **WAITING**: "Sua encomenda está aguardando retirada."
- **WITHDRAWN**: "Sua encomenda foi retirada para entrega."
- **DELIVERED**: "Sua encomenda foi entregue."
- **RETURNED**: "Sua encomenda foi devolvida."

## Erros

A API retorna erros no seguinte formato:

```json
{
  "message": "Error message",
  "statusCode": 400,
  "errors": {
    "field": ["error detail"]
  }
}
```

### Códigos de Status HTTP

- `200` - OK
- `201` - Created
- `400` - Bad Request (validação falhou)
- `401` - Unauthorized (não autenticado)
- `403` - Forbidden (sem permissão)
- `404` - Not Found
- `409` - Conflict (recurso já existe)

## Regras de Negócio

1. ✅ Somente usuários do tipo admin podem realizar operações de CRUD nas encomendas
2. ✅ Somente usuários do tipo admin podem realizar operações de CRUD dos entregadores
3. ✅ Somente usuários do tipo admin podem realizar operações de CRUD dos destinatários
4. ✅ Para marcar uma encomenda como entregue é obrigatório o envio de uma foto
5. ✅ Somente o entregador que retirou a encomenda pode marcar ela como entregue
6. ✅ Somente o admin pode alterar a senha de um usuário
7. ✅ Não é possível um entregador listar as encomendas de outro entregador
8. ✅ Destinatário recebe notificação a cada alteração no status da encomenda
