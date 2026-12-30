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

A solução foi construída como um **Monólito Modular** estruturado com **Clean Architecture** e **Domain-Driven Design (DDD)**. A arquitetura segue a Regra de Dependência, isolando completamente as regras de negócio (Core Domain) de frameworks, banco de dados e detalhes de entrega (API REST).

### Camadas da Clean Architecture

- **Domain (Enterprise Business Rules):** Contém as Entidades, Agregados, Value Objects, Eventos de Domínio, Enums e interfaces (contratos) de repositórios. Não depende de nenhuma outra camada ou biblioteca externa.
- **Application (Application Business Rules):** Contém os Casos de Uso (Use Cases), DTOs de entrada/saída, Ports (interfaces para serviços externos) e a orquestração das regras de negócio e transações.
- **Infrastructure (Frameworks & Drivers):** Implementa os repositórios (ORM/banco de dados), autenticação JWT, serviços externos e configurações do framework.
- **Presentation / API (Interface Adapters):** Controllers RESTful, validação inicial de entrada, tratamento global de exceções, presenters/mappers e configuração do Swagger/OpenAPI.

### Modelagem DDD (Bounded Contexts e Agregados)

- **Core Domain — Gestão de Ordens de Serviço:**
  - **Agregado `OrdemDeServico` (Aggregate Root):** Encapsula entidades internas como `ItemDeServico`, `ItemDePeca` e `Orcamento`, garantindo consistência transacional no cálculo de valores e nas transições de status.
- **Supporting Domain — Cadastros e Estoque:**
  - **Agregado `Cliente`:** Ciclo de vida independente, contendo o Value Object `CPF/CNPJ`.
  - **Agregado `Veiculo`:** Ciclo de vida independente, contendo o Value Object `Placa`.
  - **Agregado `Peca` (ItemEstoque):** Gerencia disponibilidade e o Value Object `QuantidadeEmEstoque`.

> A `OrdemDeServico` referencia `Cliente` e `Veiculo` apenas por identificador/dados de referência, evitando acoplamento desnecessário entre transações de cadastro e o fluxo de execução da OS.

## 4. Tecnologias Utilizadas

- **Linguagem:** **_!!! A SER ESCOLHIDA !!!_**
- **Framework Web:** **_!!! A SER ESCOLHIDO !!!_**
- **Banco de Dados:** `PostgreSQL xx` (versão a ser escolhida, ex: `16`)
- **Autenticação / Segurança:** `JWT (JSON Web Token)`
- **Documentação da API:** `Swagger / OpenAPI`
- **Containerização:** `Docker & Docker Compose`
- **Testes & Cobertura:** **_!!! A SER ESCOLHIDO, DEPENDE DA LINGUAGEM !!!_**`[ex.: JUnit + Mockito + JaCoCo / Jest / Pytest]`
- **Análise de Vulnerabilidades:** **_!!! A SER ESCOLHIDO !!!_** `[ex.: Trivy / SonarQube / Snyk / OWASP Dependency-Check]`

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

1. Clone o repositório:

   ```sh
   git clone https://github.com/guilhermepk/FIAP-Fase-1-Tech-Challenge
   cd FIAP-Fase-1-Tech-Challenge
   ```

2. Suba a aplicação e o banco de dados:

   ```sh
   docker compose up --build
   ```

3. A API estará disponível em:
   `http://localhost:[PORTA]`

## 8. Instruções para Execução dos Testes

O projeto possui testes unitários e de integração cobrindo os principais fluxos, atendendo ao requisito mínimo de **80% de cobertura** nos domínios críticos.

Execute o comando abaixo para rodar a suíte de testes e gerar o relatório de cobertura:

```bash
# Substituir pelo comando da stack escolhida:
# Ex. Java/Maven: ./mvnw test jacoco:report
# Ex. Node.js: npm run test:cov
# Ex. .NET: dotnet test --collect:"XPlat Code Coverage"
# Ex. pytest
[COMANDO_DE_TESTES]
```

- O relatório de análise de vulnerabilidades encontra-se em: `COLOCAR O CAMINHO GERADO [ex.: docs/security/relatorio-vulnerabilidades.pdf ou .md ou .html]`

## 9. Acesso ao Swagger / Documentação da API

Com a aplicação em execução, acesse a documentação interativa da API pelo navegador:

**Swagger UI:** `http://localhost:[PORTA]/swagger`

## 10. Usuários, Credenciais de Demonstração e Autenticação

### Credenciais de Demonstração (Ambiente Local)

- **E-mail / Usuário:** `admin@oficina.com`
- **Senha:** `SenhaDeDemo123!`

### Como autenticar

1. Acesse o Swagger UI ou utilize um cliente HTTP (Postman, Insomnia, curl).
2. Faça uma requisição `POST` para o endpoint de login `/auth/login` enviando as credenciais no body como JSON.
3. A API retornará um cabeçalho `Set-Cookie` contendo o token JWT em um cookie `HttpOnly`.
4. Tanto o `navegador` quanto `Postman/Insomnia`, gerenciam cookies automaticamente, portanto, as próximas requisições para os endpoints protegidos já estarão autenticadas.
5. **Para encerrar a sessão:** faça uma requisição `POST` para `/auth/logout` (que invalida/remove o cookie).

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
├── src/
│   ├── _common/                     # Kernel compartilhado
│   ├── vehicles/                    # Agregado
│   │   ├── presentation/            # Endpoints RESTful e DTOs
│   │   ├── application/             # Casos de uso / serviços de aplicação
│   │   ├── domain/                  # Entidades, Agregados, Value Objects e regras de negócio
│   │   └── infrastructure/          # Banco de dados, repositórios, segurança JWT e configs
├── tests/
│   ├── integration/                # Testes de integração
│   └── unit/                       # Testes unitários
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
