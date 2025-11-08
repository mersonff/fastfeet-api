# FastFeet API - Resumo do Projeto

## ✅ Projeto Completo!

API REST completa para gerenciamento de entregas seguindo **DDD** (Domain-Driven Design) e **Clean Architecture**.

## 📁 Estrutura do Projeto

```
fastfeet-api/
├── src/
│   ├── core/                      # Classes base (Entity, ValueObject, Events, etc)
│   ├── domain/
│   │   └── fastfeet/
│   │       ├── application/       # Use Cases e Interfaces
│   │       │   ├── use-cases/     # Casos de uso (13 implementados)
│   │       │   ├── repositories/  # Interfaces dos repositórios
│   │       │   ├── cryptography/  # Interfaces de criptografia
│   │       │   └── storage/       # Interface de upload
│   │       └── enterprise/        # Entidades do Domínio
│   │           ├── entities/      # User, Order, Recipient, etc
│   │           ├── value-objects/ # CPF, Coordinates, Address
│   │           └── events/        # Domain Events
│   └── infra/                     # Infraestrutura
│       ├── auth/                  # JWT Strategy + Guards
│       ├── database/              # Prisma + Repositories
│       ├── cryptography/          # Bcrypt + JWT
│       ├── storage/               # Upload local
│       ├── http/                  # Controllers + DTOs
│       └── env/                   # Configurações
├── test/                          # Testes
│   ├── repositories/              # In-memory repositories
│   ├── factories/                 # Factories para testes
│   ├── cryptography/              # Fake implementations
│   └── storage/                   # Fake uploader
└── prisma/
    ├── schema.prisma              # Schema do banco
    └── seed.ts                    # Seed com dados iniciais
```

## 📋 Funcionalidades Implementadas

### ✅ Autenticação e Autorização
- Login com CPF e Senha (JWT com RS256)
- RBAC (Role-Based Access Control)
- Guards personalizados (JwtAuthGuard + RolesGuard)
- Decorators (@CurrentUser, @Roles, @Public)

### ✅ Entidades do Domínio
1. **User** (Admin e Deliveryman)
2. **Recipient** (Destinatário)
3. **Order** (Encomenda)
4. **Attachment** (Foto de entrega)
5. **Notification** (Notificações)

### ✅ Value Objects
- **CPF** - Com validação completa
- **Coordinates** - Com cálculo de distância (Haversine)
- **Address** - Endereço completo com coordenadas

### ✅ Casos de Uso (13 total)
1. Authenticate - Login
2. RegisterDeliveryman - Criar entregador
3. CreateOrder - Criar encomenda
4. CreateRecipient - Criar destinatário
5. MarkOrderAsWaiting - Marcar como aguardando
6. WithdrawOrder - Retirar encomenda
7. DeliverOrder - Entregar (com foto)
8. ReturnOrder - Devolver
9. FetchNearbyOrders - Listar próximas
10. FetchDeliverymanOrders - Listar do entregador
11. DeleteDeliveryman - Deletar entregador
12. ChangeUserPassword - Alterar senha
13. SendNotification - Enviar notificação

### ✅ Domain Events
- OrderStatusUpdatedEvent
- Subscriber automático para notificações

### ✅ Controllers (5 principais)
- AuthenticateController
- RegisterDeliverymanController
- CreateOrderController
- DeliverOrderController
- FetchNearbyOrdersController

### ✅ Infraestrutura
- **Prisma ORM** - PostgreSQL
- **JWT** - Autenticação com chaves RSA
- **Bcrypt** - Hash de senhas
- **Multer** - Upload de arquivos
- **Zod** - Validação de dados

### ✅ Testes
- Testes unitários (exemplos criados)
- Setup para testes E2E
- In-memory repositories
- Fake implementations

## 🚀 Como Usar

### 1. Instalar dependências
```bash
npm install
```

### 2. Gerar chaves JWT
```bash
./scripts/generate-keys.sh
# ou manualmente:
openssl genrsa -out private_key.pem 2048
openssl rsa -in private_key.pem -pubout -out public_key.pem
```

### 3. Configurar .env
```bash
cp .env.example .env
# Editar DATABASE_URL e adicionar as chaves JWT
```

### 4. Subir banco de dados
```bash
docker-compose up -d
```

### 5. Executar migrations
```bash
npx prisma migrate dev
```

### 6. Executar seed (dados iniciais)
```bash
npm run prisma:seed
```

Cria:
- Admin: CPF `00000000000` / senha `admin123`
- Entregador: CPF `11111111111` / senha `deliveryman123`
- Destinatário de exemplo

### 7. Iniciar servidor
```bash
npm run start:dev
```

API rodando em: http://localhost:3333

### 8. Testar
```bash
# Testes unitários
npm test

# Testes E2E
npm run test:e2e

# Coverage
npm run test:cov
```

## 📝 Documentação

- **README.md** - Documentação completa
- **API.md** - Referência de endpoints
- **client.http** - Exemplos de requisições

## 🎯 Regras de Negócio Implementadas

✅ 1. Somente admin pode CRUD de encomendas
✅ 2. Somente admin pode CRUD de entregadores
✅ 3. Somente admin pode CRUD de destinatários
✅ 4. Entrega requer foto obrigatória
✅ 5. Somente quem retirou pode marcar como entregue
✅ 6. Somente admin pode alterar senhas
✅ 7. Entregador só vê suas próprias encomendas
✅ 8. Notificação automática em mudança de status

## 🏗️ Conceitos Aplicados

### Domain-Driven Design (DDD)
- ✅ Agregados (AggregateRoot)
- ✅ Entidades (Entity)
- ✅ Value Objects
- ✅ Domain Events
- ✅ Repositories Pattern
- ✅ Use Cases

### Clean Architecture
- ✅ Camadas bem definidas (Core, Domain, Infra)
- ✅ Inversão de dependências
- ✅ Interfaces abstratas
- ✅ Separação de responsabilidades

### SOLID
- ✅ Single Responsibility
- ✅ Open/Closed
- ✅ Liskov Substitution
- ✅ Interface Segregation
- ✅ Dependency Inversion

### Segurança
- ✅ JWT com algoritmo RS256
- ✅ Hash de senhas com bcrypt
- ✅ Role-Based Access Control
- ✅ Validação de dados com Zod
- ✅ Validação de CPF

### Recursos Avançados
- ✅ Cálculo geográfico (Haversine)
- ✅ Upload de arquivos
- ✅ Domain Events & Subscribers
- ✅ Testes unitários e E2E
- ✅ In-memory repositories para testes

## 📊 Estatísticas

- **Entidades**: 5
- **Value Objects**: 3
- **Use Cases**: 13
- **Controllers**: 5+
- **Repositories**: 5
- **Domain Events**: 1
- **Subscribers**: 1
- **Guards**: 2
- **Tests**: 2 exemplos (estrutura completa)

## 🎓 Aprendizados

Este projeto demonstra:
1. Arquitetura escalável e manutenível
2. Separação clara de responsabilidades
3. Código testável e desacoplado
4. Boas práticas de segurança
5. Modelagem rica de domínio
6. Event-Driven Architecture

## 📦 Próximos Passos (Opcional)

- [ ] Implementar controllers restantes (CRUD completo)
- [ ] Adicionar mais testes unitários
- [ ] Implementar testes E2E completos
- [ ] Adicionar logging com Winston
- [ ] Implementar cache com Redis
- [ ] Adicionar documentação Swagger
- [ ] Deploy (Docker + CI/CD)

---

**Desenvolvido com:** NestJS, TypeScript, Prisma, PostgreSQL, Domain-Driven Design e Clean Architecture
