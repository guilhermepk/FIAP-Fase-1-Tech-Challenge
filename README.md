# Sistema Integrado de Atendimento e Execução de Serviços — Oficina Mecânica

> **Tech Challenge — Fase 1** | Pós-Tech FIAP (SOAT — Software Architecture)

Leia o edital do desafio [clicando aqui](./docs/Fase%201%20-%20Tech%20Challenge.pdf).

Projeto feito por:

- [Fernanda Mattielo](https://github.com/DevFernanda);
- [Guilherme Prigol Kramer](https://github.com/guilhermepk);
- [Renan Facchin](https://github.com/RenanFachin);
- [William Di Biasi Bogik](https://github.com/williamcms).

## 1. Objetivo do Projeto

Desenvolver a primeira versão (MVP) do back-end para um sistema integrado de atendimento e execução de serviços de uma oficina mecânica de médio porte, substituindo controles manuais e planilhas por uma solução organizada, segura e rastreável. O projeto aplica **Domain-Driven Design (DDD)**, boas práticas de **Qualidade de Software** e **Segurança**, garantindo eficiência na priorização de atendimentos, controle de peças e acompanhamento de serviços em tempo real.

## 2. Descrição Resumida da Solução

A aplicação é uma API RESTful responsável por gerenciar todo o ciclo de vida de uma **Ordem de Serviço (OS)**, desde a identificação do cliente e do veículo até a entrega final, além de prover a gestão administrativa de cadastros e estoque.

### Principais Funcionalidades

- **Criação da Ordem de Serviço (OS):**
  - Identificação do cliente por CPF ou CNPJ (com validação).
  - Cadastro de veículo com placa (com validação), marca, modelo e ano.
  - Inclusão de serviços solicitados (ex.: alinhamento, troca de óleo).
  - Inclusão de peças e insumos necessários.
  - Geração automática do orçamento com base nos serviços e peças.
  - Disponibilização/envio do orçamento e registro de aprovação ou rejeição pelo cliente.
- **Acompanhamento da OS:**
  - Controle de fluxo e regras de transição entre os status: `Recebida` → `Em diagnóstico` → `Aguardando aprovação` → `Em execução` → `Finalizada` → `Entregue`.
  - Consulta pública/autenticada via API para que o cliente acompanhe o progresso.
- **Gestão Administrativa:**
  - CRUD de clientes, veículos, serviços e peças/insumos (com controle de estoque).
  - Listagem e detalhamento de Ordens de Serviço.
  - Monitoramento/cálculo do tempo médio de execução dos serviços.

## 3. Arquitetura Utilizada

A solução é um **Monólito Modular** em camadas, construído com **NestJS** e modelado com **Domain-Driven Design (DDD)**. Cada módulo de negócio (`customers`, `vehicles`, `services`, `parts`, `service-orders`, `users`) fica em sua própria pasta e é dividido internamente nas mesmas quatro camadas. O que é transversal a todos os módulos fica fora deles: autenticação (`auth`), tratamento de erros (`common`) e banco de dados (`database`).

### Camadas de cada módulo

- **Domain:** entidades, agregados, value objects, enums e regras de negócio do módulo.
- **Application:** casos de uso / services que orquestram as regras de negócio e as transações.
- **Infrastructure:** entidades do TypeORM, repositórios e integrações externas.
- **Presentation:** controllers REST, DTOs de entrada/saída e documentação Swagger.

### Modelagem DDD (Bounded Contexts e Agregados)

- **Core Domain — Gestão de Ordens de Serviço:**
  - **Agregado `OrdemDeServico` (Aggregate Root):** Encapsula entidades internas como `ItemDeServico`, `ItemDePeca` e `Orcamento`, garantindo consistência transacional no cálculo de valores e nas transições de status.
- **Supporting Domain — Cadastros e Estoque:**
  - **Agregado `Cliente`:** Ciclo de vida independente, contendo o Value Object `CPF/CNPJ`.
  - **Agregado `Veiculo`:** Ciclo de vida independente, contendo o Value Object `Placa`.
  - **Agregado `Peca` (ItemEstoque):** Gerencia disponibilidade e o Value Object `QuantidadeEmEstoque`.

> A `OrdemDeServico` referencia `Cliente` e `Veiculo` apenas por identificador/dados de referência, evitando acoplamento desnecessário entre transações de cadastro e o fluxo de execução da OS.

## 4. Tecnologias Utilizadas

- **Linguagem:** `TypeScript` (Node.js 24)
- **Framework Web:** `NestJS 12`
- **Banco de Dados:** `PostgreSQL 16`
- **ORM / Migrations:** `TypeORM 1.1`
- **Autenticação / Segurança:** `JWT (JSON Web Token)` em cookie `HttpOnly`, senhas com `scrypt`, perfis de acesso (`ADMIN` e `CUSTOMER`)
- **Documentação da API:** `Swagger / OpenAPI` (`@nestjs/swagger`)
- **Containerização:** `Docker & Docker Compose`
- **Testes & Cobertura:** `Vitest` + `Supertest`, cobertura com `istanbul` (mínimo de 80% exigido no CI)
- **Dados de demonstração:** `Faker.js`
- **Análise de Vulnerabilidades:** `Trivy 0.77`
- **CI:** `GitHub Actions` (lint, build, testes com cobertura e Trivy)

## 5. Decisão e Justificativa do Banco de Dados

O banco de dados escolhido foi o `PostgreSQL`.

**Justificativa:**

- Banco relacional, já que o domínio da oficina possui relacionamentos fortes e exige integridade referencial rigorosa (ex.: associação entre OS, clientes, veículos, serviços e baixa de estoque);
- Facilidade de execução em container via Docker e ampla compatibilidade com ORMs e migrations;
- Banco amplamente conhecido por ser confiável e robusto, sendo um dos mais usados no mundo;
- Gratuito.

## 6. Pré-requisitos

Para executar o projeto localmente no seu computador, você precisará de:

- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/)

## 7. Instruções para Execução via Docker Compose

### Passo a passo

1. **Clone o repositório:**

   ```sh
   git clone https://github.com/guilhermepk/FIAP-Fase-1-Tech-Challenge
   cd FIAP-Fase-1-Tech-Challenge
   ```

2. **Crie o arquivo `.env`** a partir do exemplo e preencha o `JWT_SECRET` com um valor aleatório longo (por exemplo, gerado com `openssl rand -hex 32`). Sem ele, o `docker compose up` para com um aviso:

   ```sh
   cp .env.example .env
   ```

3. **Suba o banco de dados e a API:**

   ```sh
   docker compose up --build -d --wait
   ```

   O `--wait` faz o comando só terminar quando a API estiver no ar.

4. **Migrations:** não é preciso rodar nada. Elas são aplicadas automaticamente toda vez que a API sobe, criando ou atualizando as tabelas. Para conferir quais já foram aplicadas (`[X]` = aplicada):

   ```sh
   docker compose exec api node node_modules/typeorm/cli.js migration:show -d dist/database/data-source.js
   ```

5. **Popule o banco com os dados de demonstração** (admin, 10 usuários, 10 clientes e seus veículos). Pode ser executado mais de uma vez, sem duplicar nada:

   ```sh
   docker compose exec api node dist/database/seed.js
   ```

6. **Acesse a API:**
   - API: `http://localhost:3000`
   - Swagger: `http://localhost:3000/swagger`
   - Login: veja as credenciais na [seção 10](#10-usuários-credenciais-de-demonstração-e-autenticação).

### Comandos úteis

| Comando                               | O que faz                                                                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `docker compose logs -f api`          | Acompanha os logs da API                                                                                   |
| `docker compose up --build -d --wait` | Recria a imagem depois de alterar o código                                                                 |
| `docker compose down`                 | Para os containers (os dados do banco são mantidos)                                                        |
| `docker compose down -v`              | Para os containers e **apaga o banco**. Na próxima subida as migrations rodam do zero; rode o seed de novo |

### Desenvolvimento local (fora do Docker)

Roda só o PostgreSQL no Docker e a API na sua máquina, com reload automático. Se o container da API estiver no ar, pare-o antes (`docker compose stop api`), pois ele usa a mesma porta 3000.

```sh
npm install
cp .env.example .env         # preencha o JWT_SECRET
docker compose up -d db      # apenas o PostgreSQL
npm run db:seed              # aplica as migrations e cria os dados de demonstração
npm run start:dev            # API com reload em http://localhost:3000
```

### Criando uma nova migration

1. Crie ou altere a entidade (`*.entity.ts`).
2. Com o banco no ar, gere a migration a partir da diferença entre as entidades e o banco:

   ```sh
   npm run migration:generate -- src/database/migrations/NomeDaMigration
   ```

3. Revise o arquivo gerado em `src/database/migrations/`.
4. Aplique: basta subir a API de novo (`npm run start:dev` ou `docker compose up --build -d --wait`).
5. Para desfazer a última migration aplicada:

   ```sh
   npm run migration:revert
   ```

## 8. Instruções para Execução dos Testes

O projeto possui testes unitários e de integração cobrindo os principais fluxos, atendendo ao requisito mínimo de **80% de cobertura** nos domínios críticos.

Execute o comando abaixo para rodar a suíte de testes e gerar o relatório de cobertura:

```bash
npm install
npm run test:cov
```

- O comando falha se a cobertura ficar abaixo de 80%. O relatório HTML fica em `coverage/index.html`.
- O mesmo comando roda no CI a cada push e pull request ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)). O relatório de cobertura fica disponível como artefato da execução.
- O relatório de análise de vulnerabilidades encontra-se em: [`docs/security/README.md`](./docs/security/README.md)

## 9. Acesso ao Swagger / Documentação da API

Com a aplicação em execução, acesse a documentação interativa da API pelo navegador:

**Swagger UI:** `http://localhost:3000/swagger`

## 10. Usuários, Credenciais de Demonstração e Autenticação

### Credenciais de Demonstração (Ambiente Local)

Criadas pelo seed (passo 5 da seção 7):

| Perfil                  | E-mail              | Senha               |
| ----------------------- | ------------------- | ------------------- |
| Administrador (`ADMIN`) | `admin@oficina.com` | `SenhaDeAcesso123!` |

O seed também cria 10 usuários fictícios com perfil `CUSTOMER` (gerados com Faker, todos com a mesma senha), 10 clientes com CPF válido e 1 ou 2 veículos para cada cliente.

As rotas exigem login por padrão. Para liberar uma rota sem login, use `@Public()`; para restringir uma rota a um perfil, use `@Roles(Role.ADMIN)`.

### Como autenticar

1. Acesse o Swagger UI ou utilize um cliente HTTP (Postman, Insomnia, curl).
2. Faça uma requisição `POST` para o endpoint de login `/auth/login` enviando as credenciais no body como JSON: `{ "email": "admin@oficina.com", "password": "SenhaDeAcesso123!" }`.
3. A API retornará um cabeçalho `Set-Cookie` contendo o token JWT em um cookie `HttpOnly`.
4. Tanto o `navegador` quanto `Postman/Insomnia`, gerenciam cookies automaticamente, portanto, as próximas requisições para os endpoints protegidos já estarão autenticadas.
5. Para conferir o usuário logado e o perfil, faça `GET /auth/me`.
6. **Para encerrar a sessão:** faça uma requisição `POST` para `/auth/logout` (que remove o cookie).

## 11. Estrutura dos Principais Diretórios

```text
.
├── docs/
│   ├── ddd/
│   │   ├── event-storming.pdf      # Fluxos de criação/acompanhamento da OS e estoque
│   │   ├── diagramas.pdf           # Diagramas de domínio, classes e arquitetura
│   │   └── linguagem-ubiqua.md     # Glossário e termos do domínio
│   ├── security/                   # Relatório de análise de vulnerabilidades
│   └── Fase 1 - Tech Challenge.pdf
├── .github/workflows/ci.yml        # CI: lint, build, testes com cobertura e Trivy
├── src/
│   ├── _common/                     # Kernel compartilhado
│   ├── vehicles/                    # Agregado
│   │   ├── presentation/            # Endpoints RESTful e DTOs
│   │   ├── application/             # Casos de uso / serviços de aplicação
│   │   ├── domain/                  # Entidades, Agregados, Value Objects e regras de negócio
│   │   └── infrastructure/          # Banco de dados, repositórios, segurança JWT e configs
<<<<<<< HEAD
│   ├── main.ts                     # Bootstrap da API e configuração do Swagger
│   ├── app.module.ts               # Módulo raiz: registra os módulos de feature
│   ├── auth/                       # Login JWT, guard global, @Public() e @Roles()
│   ├── common/                     # Tratamento global de erros
│   ├── database/                   # Conexão TypeORM, migrations e seed
│   ├── customers/                  # Módulos de negócio, cada um com:
│   ├── vehicles/                   #   presentation/   controllers e DTOs
│   ├── services/                   #   application/    casos de uso / services
│   ├── parts/                      #   domain/         entidades e regras de negócio
│   ├── service-orders/             #   infrastructure/ entidades TypeORM e repositórios
│   └── users/
=======
│   ├── vehicles/                       # Agregado
│   │   ├── presentation/               # Endpoints RESTful e DTOs
│   │   ├── application/                # Casos de uso / serviços de aplicação
│   │   ├── domain/                     # Entidades, Agregados, Value Objects e regras de negócio
│   │   └── infrastructure/             # Banco de dados, repositórios, segurança JWT e configs
├── tests/
│   ├── integration/                # Testes de integração
│   └── unit/                       # Testes unitários
>>>>>>> 4cd668ef2e2871c57c4938afdfd0f544aaa7891b
├── Dockerfile                      # Build da imagem da aplicação
├── docker-compose.yml              # Orquestração do ambiente completo
└── README.md
```

## 12. Documentação DDD

- **Link externo (Miro):** https://miro.com/welcomeonboard/REZ0UkxJdjNBTDFpT3BWVGJXNzlNRzEyVFdiR2NkQ3B4UkNaZk5aZWJPVHJaTWVLa3VEaThBRmF4UDNiQzNoTldTSlArQzZjclFkYTRMTjVrZnc0ZW5yd0dEdmprQzV6Y1JQL0cvZ01ZRHQxamNrV3NwMjdldm12TFNiUW9jNDdzVXVvMm53MW9OWFg5bkJoVXZxdFhRPT0hdjE=?share_link_id=376550605454
- **Arquivos versionados no repositório (`docs/ddd/`):**
  - Event Storming (criação da OS, acompanhamento da OS e gestão de peças/insumos)
  - Diagramas de domínio e relação com o código
  - Linguagem Ubíqua e glossário do domínio

## 13. Vídeo da Entrega

- **Link no YouTube:** `[LINK_DO_VIDEO_NO_YOUTUBE]`
