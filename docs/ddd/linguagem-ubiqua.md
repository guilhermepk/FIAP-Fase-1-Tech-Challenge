# Linguagem Ubíqua e Glossário

## 1. Linguagem Ubíqua

A linguagem ubíqua é o vocabulário único e compartilhado entre o time, a
documentação e o código. Ela é definida **por bounded context**: um mesmo termo
pode ter significados diferentes em contextos diferentes, e isso é intencional.

### Bounded Contexts

| Contexto | Domínio | Responsabilidade |
|---|---|---|
| Ordem de Serviço | Principal | Criação, itens, diagnóstico, orçamento, aprovação, acompanhamento e finalização da OS. |
| Cliente e Veículo | Suporte | Cadastro, atualização e consulta de clientes e veículos. |
| Serviço | Suporte | Tipo de serviço (catálogo). |
| Peças e Insumos | Suporte | Peça/insumo, controle de disponibilidade e reserva de peças. |
| Autenticação | Genérico | Login, autenticação, controle de acesso, permissão, recuperação de senha. |
| Notificação | Genérico | Notificação do cliente, atualização de status, aviso de aprovação e de conclusão. |

Cliente e Veículo fornece dados à OS (consulta de veículos e clientes); Serviço
informa o tipo de serviço à OS; Peças e Insumos troca com a OS (solicita peça /
retorna disponibilidade); a OS dispara eventos de atualização para Notificação;
Autenticação protege OS, Serviço e Peças e Insumos.

### Termos ambíguos

O mesmo termo tem leituras diferentes conforme o contexto, e os dois coexistem:

- **Peça**: no contexto de Peças e Insumos é o item de catálogo com estoque; na Ordem de Serviço é o `PartItem` (linha que referencia a peça por id, com snapshot de nome/valor).
- **Serviço**: no contexto de Serviço é o item de catálogo; na Ordem de Serviço é o `ServiceItem` (linha que referencia o serviço por id).

## 2. Glossário

### 2.1. Ordem de Serviço

| Termo | Definição | Elemento (DDD) |
|---|---|---|
| Ordem de Serviço (OS) | Registro que formaliza a solicitação e o acompanhamento dos serviços realizados em um veículo. | Agregado raiz `ServiceOrder` |
| Diagnóstico | Processo de identificação dos problemas apresentados pelo veículo. | VO `Diagnosis` |
| Observações técnicas | Informações registradas pelo mecânico durante a avaliação do veículo. | VO (parte de `Diagnosis`) |
| Serviço | Atividade disponibilizada pela oficina para manutenção ou reparo de veículos. | Ref. ao agregado `Service` |
| Serviço selecionado | Serviço escolhido para compor uma Ordem de Serviço. | Estado transitório |
| Item de Serviço | Representação de um serviço específico incluído na Ordem de Serviço. | Entidade `ServiceItem` (filha da OS) |
| Item de Peça | Representação de uma peça ou insumo utilizado na Ordem de Serviço. | Entidade `PartItem` (filha da OS) |
| Status da OS | Situação atual da Ordem de Serviço dentro do processo de atendimento. | VO `OrderStatus` (enum) |
| Orçamento | Documento que apresenta os serviços e peças previstos e seus respectivos valores. | VO `Quote` |
| Valor da OS | Valor total calculado com base nos itens que compõem a Ordem de Serviço. | VO (parte de `Quote`) |
| Orçamento enviado | Orçamento disponibilizado ao cliente para avaliação. | Evento `QuoteSent` |
| Aprovação do orçamento | Confirmação do cliente de que autoriza a execução dos itens apresentados. | Evento `QuoteApproved` |
| Rejeição do orçamento | Decisão do cliente de não autorizar a execução proposta. | Evento `QuoteRejected` |
| Alteração do orçamento | Solicitação de mudança nos serviços ou peças apresentados. | Evento `QuoteChanged` |
| Orçamento finalizado | Orçamento com serviços e peças definidos e valores calculados, pronto para ser apresentado ao cliente. | Estado de `Quote` |
| Orçamento entregue | Orçamento disponibilizado ao cliente para análise e aprovação, permitindo aprovar, rejeitar ou solicitar alterações. | Estado de `Quote` |

### 2.2. Cliente

| Termo | Definição | Elemento (DDD) |
|---|---|---|
| Cliente | Pessoa que solicita os serviços da oficina. | Agregado raiz `Customer` |
| Cliente novo | Cliente que ainda não possui cadastro no sistema. | Estado transitório |
| Cliente existente | Cliente que já possui cadastro no sistema. | Estado transitório |
| Cadastro do cliente | Processo de registrar os dados de um novo cliente. | Caso de uso `RegisterCustomer` |
| Dados cadastrais | Informações de identificação e contato do cliente. | VOs `Document` + `Contact` |

### 2.3. Veículo

| Termo | Definição | Elemento (DDD) |
|---|---|---|
| Veículo | Automóvel pertencente a um cliente e que será atendido pela oficina. | Agregado raiz `Vehicle` |
| Placa | Identificador de registro do veículo. | VO `LicensePlate` |
| Modelo | Marca e modelo do veículo. | VO `Model` |
| Ano | Ano de fabricação/modelo do veículo. | VO (parte de `VehicleData`) |
| Veículo cadastrado | Veículo registrado e vinculado a um cliente. | Estado transitório |
| Veículo selecionado | Veículo escolhido para abertura da Ordem de Serviço. | Estado transitório |

### 2.4. Serviços

| Termo | Definição | Elemento (DDD) |
|---|---|---|
| Serviço (catálogo) | Serviço de catálogo mantido pela oficina. | Agregado raiz `Service` |
| Tipo do serviço | Descrição do tipo de serviço a ser executado. | Atributo de `Service` (`serviceType`) |
| Valor do serviço | Preço de catálogo do serviço. | VO `Price` (em `Service`) |

### 2.5. Peças e Insumos

| Termo | Definição | Elemento (DDD) |
|---|---|---|
| Peça | Componente utilizado na manutenção ou reparação de um veículo. | Agregado raiz `Part` |
| Insumo | Material utilizado na execução de um serviço. | Agregado raiz `Part` |
| Estoque | Quantidade disponível de determinada peça ou insumo. | VO/entidade `Stock` (em `Part`) |
| Disponibilidade | Condição que indica se existe quantidade suficiente para atender à solicitação. | Método de `Part` (`isAvailable()`) |

## 3. Atores do domínio

| Ator | Responsabilidade |
|---|---|
| Cliente | Solicita serviços, consulta orçamentos e aprova ou rejeita propostas. |
| Atendente | Realiza o cadastro do cliente, identifica veículos e abre Ordens de Serviço. |
| Mecânico | Realiza diagnósticos, registra observações técnicas e seleciona serviços e peças. |
| Sistema | Executa operações automatizadas, calcula valores e envia notificações. |

## 4. Estados da Ordem de Serviço

| Enum | Nome (PT) | Descrição |
|---|---|---|
| RECEIVED | Recebida | OS criada, aguardando início do diagnóstico. |
| IN_DIAGNOSIS | Em diagnóstico | Veículo em avaliação pelo mecânico. |
| AWAITING_APPROVAL | Aguardando aprovação | Orçamento disponibilizado ao cliente para avaliação. |
| IN_PROGRESS | Em execução | Cliente aprovou e os serviços estão sendo executados. |
| FINISHED | Finalizada | Serviços concluídos. |
| DELIVERED | Entregue | Veículo devolvido ao cliente. |

A aprovação e a rejeição não são status, são eventos (seção 5). A aprovação leva
`AWAITING_APPROVAL → IN_PROGRESS`.

## 5. Eventos de domínio

| Evento | Contexto | Quando ocorre |
|---|---|---|
| ServiceOrderCreated | Ordem de Serviço | Uma nova OS é aberta para um veículo. |
| QuoteGenerated | Ordem de Serviço | O orçamento é calculado a partir dos itens da OS. |
| QuoteSent | Ordem de Serviço | O orçamento é disponibilizado ao cliente. |
| QuoteApproved | Ordem de Serviço | O cliente autoriza a execução. Dispara IN_PROGRESS e a reserva das peças. |
| QuoteRejected | Ordem de Serviço | O cliente não autoriza a execução. |
| ServiceOrderStatusChanged | Ordem de Serviço | O status da OS muda, disparando notificação ao cliente. |
| PartCreated | Peças e Insumos | Uma peça/insumo é cadastrada. |
| StockRecordCreated | Peças e Insumos | Ficha de estoque zerada é criada ao cadastrar o item. |
| PartReserved | Peças e Insumos | Peça reservada para a OS (disparada pela aprovação do orçamento). |
| PartReservationCancelled | Peças e Insumos | A reserva de uma peça da OS é cancelada. |
| StockWithdrawalConfirmed | Peças e Insumos | A baixa definitiva da peça no estoque é confirmada. |
| StockUpdated | Peças e Insumos | O saldo da ficha de estoque é atualizado (entrada/saída). |
| SupplyConsumed | Peças e Insumos | Um insumo é consumido na execução de um serviço. |

## 6. Políticas / regras de negócio

- Sempre que um item for cadastrado, criar uma ficha de estoque zerada.
- A reserva da peça é disparada pela aprovação do orçamento.
- Sempre que um item for reservado, debitar do estoque.
- Se o estoque ficar abaixo do mínimo, disparar um pedido de reposição.
