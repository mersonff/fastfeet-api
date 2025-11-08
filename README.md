# FastFeet API

API REST para gerenciamento de entregas da transportadora FastFeet, desenvolvida com NestJS seguindo os princípios de Domain-Driven Design (DDD) e Clean Architecture.

## Funcionalidades

### Autenticação e Usuários
- ✅ Login com CPF e Senha (JWT)
- ✅ CRUD de entregadores (apenas admin)
- ✅ Alteração de senha (apenas admin)
- ✅ RBAC (Role-Based Access Control) - Admin e Entregador

### Destinatários
- ✅ CRUD de destinatários (apenas admin)
- ✅ Armazenamento de endereço com coordenadas geográficas

### Encomendas
- ✅ CRUD de encomendas (apenas admin)
- ✅ Marcar encomenda como "aguardando" (disponível para retirada)
- ✅ Retirar encomenda (entregador)
- ✅ Marcar encomenda como "entregue" (apenas quem retirou + foto obrigatória)
- ✅ Marcar encomenda como "devolvida"
- ✅ Listar encomendas próximas à localização do entregador
- ✅ Listar entregas de um entregador (apenas as próprias)

### Notificações
- ✅ Notificação automática ao destinatário a cada alteração no status da encomenda
- ✅ Sistema de Domain Events

### Recursos Técnicos
- ✅ Upload de fotos de comprovação de entrega
- ✅ Cálculo de proximidade geográfica usando fórmula de Haversine
- ✅ Validação de CPF
- ✅ Testes unitários
- ✅ Testes E2E

## Tecnologias

- **NestJS** - Framework Node.js
- **TypeScript** - Linguagem
- **Prisma ORM** - ORM para PostgreSQL
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Bcrypt** - Hash de senhas
- **Zod** - Validação de dados
- **Vitest** - Testes
- **Multer** - Upload de arquivos

## Arquitetura

O projeto segue **Clean Architecture** e **Domain-Driven Design (DDD)**:

```
src/
├── core/                    # Camada de núcleo (base classes, errors, events)
├── domain/                  # Camada de domínio
│   └── fastfeet/
│       ├── application/     # Casos de uso e interfaces
│       │   ├── use-cases/
│       │   ├── repositories/
│       │   ├── cryptography/
│       │   └── storage/
│       └── enterprise/      # Entidades e regras de negócio
│           ├── entities/
│           ├── value-objects/
│           └── events/
└── infra/                   # Camada de infraestrutura
    ├── auth/               # JWT e guards
    ├── database/           # Prisma e repositories
    ├── cryptography/       # Bcrypt e JWT
    ├── storage/            # Upload local
    ├── http/               # Controllers e DTOs
    └── env/                # Configurações
```

## Instalação

### 1. Clone o repositório

```bash
cd fastfeet-api
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

### 4. Gere as chaves JWT

```bash
# Gerar chave privada
openssl genrsa -out private_key.pem 2048

# Gerar chave pública
openssl rsa -in private_key.pem -pubout -out public_key.pem

# Converter para base64 e adicionar no .env
# Linux/Mac:
echo "JWT_PRIVATE_KEY=\"$(cat private_key.pem | base64 -w 0)\"" >> .env
echo "JWT_PUBLIC_KEY=\"$(cat public_key.pem | base64 -w 0)\"" >> .env
```

### 5. Inicie o banco de dados

```bash
docker-compose up -d
```

### 6. Execute as migrations

```bash
npx prisma migrate dev
```

### 7. (Opcional) Crie um usuário admin

Execute no Prisma Studio ou crie um seed:

```bash
npx prisma studio
```

Crie um usuário com:
- CPF: qualquer CPF válido (ex: 12345678901)
- Senha: `admin123` (hash bcrypt)
- Role: `ADMIN`

### 8. Inicie o servidor

```bash
npm run start:dev
```

A API estará rodando em `http://localhost:3333`

## Endpoints

### Autenticação

#### POST /sessions
Login com CPF e senha

```json
{
  "cpf": "12345678901",
  "password": "123456"
}
```

**Resposta:**
```json
{
  "access_token": "eyJhbGc..."
}
```

### Entregadores (Admin only)

#### POST /deliverymen
Criar entregador

```json
{
  "name": "João Silva",
  "cpf": "12345678901",
  "password": "123456"
}
```

### Encomendas

#### POST /orders (Admin only)
Criar encomenda

```json
{
  "recipientId": "uuid"
}
```

#### GET /nearby/orders?latitude=-23.550520&longitude=-46.633308&page=1
Listar encomendas próximas (Deliveryman only)

#### PATCH /orders/:id/deliver (Deliveryman only)
Marcar como entregue (com foto)

```bash
POST /orders/:id/deliver
Content-Type: multipart/form-data

photo: [arquivo de imagem]
```

## Testes

### Testes Unitários

```bash
npm test
```

### Testes E2E

```bash
npm run test:e2e
```

### Coverage

```bash
npm run test:cov
```

## Regras de Negócio

1. ✅ Somente admin pode realizar CRUD de encomendas
2. ✅ Somente admin pode realizar CRUD de entregadores
3. ✅ Somente admin pode realizar CRUD de destinatários
4. ✅ Somente admin pode alterar senha de usuários
5. ✅ Para marcar encomenda como entregue é obrigatório enviar foto
6. ✅ Somente o entregador que retirou pode marcar como entregue
7. ✅ Entregador só pode listar suas próprias encomendas
8. ✅ Notificação enviada ao destinatário a cada mudança de status

## Conceitos Aplicados

- **Domain-Driven Design (DDD)**
  - Agregados, Entidades e Value Objects
  - Domain Events
  - Repositories Pattern

- **Clean Architecture**
  - Separação em camadas (Core, Domain, Infra)
  - Inversão de dependências
  - Use Cases

- **SOLID Principles**
  - Single Responsibility
  - Open/Closed
  - Liskov Substitution
  - Interface Segregation
  - Dependency Inversion

- **Security**
  - JWT com RS256
  - Password hashing com bcrypt
  - Role-Based Access Control (RBAC)
  - Validação de dados com Zod

## Licença

MIT
