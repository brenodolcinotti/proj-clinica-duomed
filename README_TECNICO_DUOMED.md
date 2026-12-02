# DuoMed — Documentação Técnica

**Projeto:** Sistema de Agendamento para Clínica Médica  
**Aplicativo:** React Native com Expo  
**Backend:** Java com Spring Boot — MedPro  
**Banco de dados:** MySQL  
**Repositório DuoMed:** https://github.com/brenodolcinotti/proj-clinica-duomed  
**Repositório MedPro:** https://github.com/brenodolcinotti/medpro  

---

## 1. Apresentação

O DuoMed é um projeto acadêmico de aplicativo móvel desenvolvido para apoiar a rotina de uma clínica médica. O sistema reúne funcionalidades para gerenciamento de médicos, pacientes e consultas, além de recursos de autenticação, lembretes, sinais vitais, localização e comunicação.

A aplicação móvel foi desenvolvida utilizando React Native com Expo. Sua arquitetura utiliza serviços separados para atender às diferentes funcionalidades do sistema.

O backend MedPro, desenvolvido em Java com Spring Boot, é responsável pela autenticação de usuários e pelo gerenciamento de médicos e pacientes. Os dados de consultas, horários e sinais vitais continuam sendo disponibilizados pelo JSON Server.

O projeto também possui uma API auxiliar em Node.js para operações relacionadas à clínica e ao fluxo de SMS.

## 2. Arquitetura do sistema

A arquitetura atual do DuoMed é composta pelos seguintes serviços:

| Serviço | Tecnologia | Responsabilidade |
|---|---|---|
| Aplicativo móvel | React Native e Expo | Interface e funcionalidades utilizadas pelo usuário |
| Backend MedPro | Java e Spring Boot | Login, autenticação JWT, médicos e pacientes |
| Banco de dados | MySQL | Persistência dos dados gerenciados pelo MedPro |
| JSON Server | Node.js | Consultas, horários, especialidades e sinais vitais |
| API auxiliar da clínica | Node.js | Operações auxiliares e solicitações de SMS |
| Gateway SMS | Node.js | Processamento simulado ou integração configurada com Twilio |

A comunicação entre os serviços é realizada por requisições HTTP.

### 2.1 Distribuição dos dados

A responsabilidade pelos dados está dividida da seguinte forma:

- **MedPro:** usuários, médicos e pacientes.
- **MySQL:** armazenamento persistente das informações administradas pelo MedPro.
- **JSON Server:** consultas, horários, especialidades e sinais vitais.
- **API auxiliar:** operações complementares da clínica e encaminhamento das solicitações de SMS.

Essa separação permite que o aplicativo utilize serviços específicos de acordo com a funcionalidade acessada.

## 3. Funcionalidades

As principais funcionalidades implementadas no aplicativo incluem:

- Login e gerenciamento de sessão.
- Autenticação por token JWT.
- Armazenamento seguro do token no dispositivo.
- Opção de autenticação biométrica.
- Cadastro, consulta, edição e exclusão de médicos.
- Cadastro, consulta, edição e exclusão de pacientes.
- Agendamento, consulta, edição e cancelamento de consultas.
- Consulta e gerenciamento de horários.
- Lembretes locais de consultas.
- Solicitações de SMS por meio de gateway local.
- Registro manual de sinais vitais.
- Demonstração de leitura de sinais vitais por Bluetooth em modo simulado.
- Tela de mapa e recursos de localização.
- Rotinas auxiliares de processamento e sincronização da agenda.

A disponibilidade de recursos do dispositivo, como biometria, notificações, mapas e Bluetooth, depende das permissões, configurações e compatibilidade do aparelho.

## 4. Tecnologias utilizadas

| Tecnologia ou biblioteca | Utilização |
|---|---|
| JavaScript | Linguagem principal do aplicativo |
| React | Biblioteca de interface |
| React Native | Desenvolvimento móvel |
| Expo | Ambiente de desenvolvimento do aplicativo |
| Java | Linguagem do backend MedPro |
| Spring Boot | Framework do backend |
| Spring Security | Autenticação e autorização |
| JWT | Autenticação por token |
| BCrypt | Codificação segura de senhas |
| MySQL | Banco de dados do MedPro |
| Maven | Gerenciamento e execução do backend |
| React Navigation | Navegação entre telas |
| `expo-secure-store` | Armazenamento seguro local do token |
| `expo-local-authentication` | Autenticação biométrica |
| `expo-notifications` | Notificações e lembretes locais |
| `expo-image-picker` | Seleção de imagens |
| `expo-location` | Recursos de localização |
| `expo-background-task` e `expo-task-manager` | Tarefas em segundo plano |
| `expo-sms` | Integração com o recurso de SMS do dispositivo |
| `react-native-maps` | Exibição de mapas |
| `@react-native-picker/picker` | Componentes de seleção |
| JSON Server | API REST local para dados que ainda não foram migrados |
| Jest e jest-expo | Testes automatizados |
| React Native Testing Library | Testes de componentes |

As versões específicas das dependências JavaScript devem ser consultadas em `front/package.json`. As versões do backend devem ser verificadas no `pom.xml` do projeto MedPro.

## 5. Estrutura dos repositórios

O projeto está organizado em dois repositórios independentes.

### 5.1 Repositório DuoMed

```text
proj-clinica-duomed/
├── README.md
├── README_TECNICO_DUOMED.md
├── docs/
│   ├── MANUAL_DE_USO_DUOMED.docx
│   └── INTEGRACAO_MEDPRO_DUOMED.md
├── back/
│   └── (pasta sem arquivos nesta versão)
└── front/
    ├── assets/
    ├── scripts/
    │   ├── teste-bluetooth.js
    │   ├── teste-mapas.js
    │   ├── teste-processamento.js
    │   ├── teste-sincronizacao.js
    │   └── teste-sms.js
    ├── servidor/
    │   ├── .env.example
    │   ├── api-clinica.js
    │   ├── gateway-sms.js
    │   └── gateway-sms-twilio.js
    ├── src/
    │   ├── components/
    │   ├── screens/
    │   └── services/
    ├── db_clinica.json
    ├── app.config.js
    ├── App.js
    ├── package.json
    └── package-lock.json
```

### 5.2 Repositório MedPro

O backend Java é mantido em um repositório separado:

```text
medpro/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/medpro/medpro/
│       │       ├── config/
│       │       ├── controller/
│       │       ├── enums/
│       │       ├── model/
│       │       ├── repository/
│       │       ├── security/
│       │       └── service/
│       └── resources/
│           ├── application.properties
│           └── db/
│               └── migration/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

A estrutura acima apresenta a organização principal do backend. Os arquivos e pacotes específicos podem variar conforme a evolução do projeto.

## 6. Requisitos para execução

Para executar o ambiente de desenvolvimento, são necessários:

- Node.js e npm instalados.
- Git instalado.
- Java Development Kit (JDK) compatível com o projeto MedPro.
- Maven Wrapper disponibilizado no repositório MedPro.
- MySQL instalado e em execução.
- Expo Go instalado em um aparelho compatível.
- Computador e celular conectados à mesma rede local para testes por Wi-Fi.
- Portas dos serviços liberadas no firewall.

## 7. Instalação dos projetos

### 7.1 Clonar o DuoMed

```powershell
git clone https://github.com/brenodolcinotti/proj-clinica-duomed.git
cd proj-clinica-duomed
```

### 7.2 Instalar as dependências do aplicativo

```powershell
cd front
npm install
```

O arquivo `package-lock.json` registra a árvore de dependências utilizada pelo npm e deve ser mantido no repositório.

### 7.3 Clonar o MedPro

Em outro diretório do computador:

```powershell
git clone https://github.com/brenodolcinotti/medpro.git
cd medpro
```

O backend utiliza Maven Wrapper, permitindo executar os comandos Maven sem precisar instalar o Maven globalmente.

## 8. Configuração do banco de dados MySQL

O MedPro utiliza MySQL para armazenar os dados administrados pelo backend.

Antes de iniciar o serviço, é necessário:

1. Instalar e iniciar o MySQL.
2. Criar ou configurar o banco de dados utilizado pelo MedPro.
3. Verificar as configurações de conexão no arquivo `application.properties`.
4. Configurar as credenciais de acesso ao banco.
5. Configurar a chave secreta utilizada na geração e validação dos tokens JWT.

O endereço de conexão utilizado no ambiente de desenvolvimento é:

```text
jdbc:mysql://localhost:3306/medpro_api
```

As credenciais do banco e os segredos JWT devem ser fornecidos por configuração de ambiente, conforme a implementação do backend.

A variável `MEDPRO_JWT_SECRET` é utilizada para fornecer o segredo JWT no ambiente de desenvolvimento. Seu valor não deve ser publicado no GitHub.

As migrações do banco são controladas pelo Flyway, que aplica as alterações estruturais previstas no projeto durante a inicialização do backend.

## 9. Configuração das URLs do aplicativo

O arquivo `front/.env` define os endereços dos serviços utilizados pelo aplicativo.

Exemplo:

```env
EXPO_PUBLIC_API_HOST=IP_DO_COMPUTADOR
EXPO_PUBLIC_JSON_SERVER_URL=http://IP_DO_COMPUTADOR:3000
EXPO_PUBLIC_MEDPRO_URL=http://IP_DO_COMPUTADOR:8080
EXPO_PUBLIC_CLINICA_API_URL=http://IP_DO_COMPUTADOR:3001
```

Substitua `IP_DO_COMPUTADOR` pelo endereço IPv4 atual do computador.

Para consultar o endereço:

```powershell
ipconfig
```

Identifique o IPv4 da interface de rede utilizada pelo computador e configure o mesmo endereço nas variáveis do arquivo `.env`.

**Importante:** o endereço IP pode mudar conforme a rede utilizada. Sempre confira o IPv4 antes de iniciar os testes em outra rede.

Depois de modificar o `.env`, reinicie o Expo para que as novas configurações sejam carregadas.

O arquivo `.env` não deve conter senhas do banco, segredos JWT ou outras credenciais privadas. As variáveis `EXPO_PUBLIC_` são incorporadas ao aplicativo e, portanto, não devem armazenar segredos.

## 10. Inicialização dos serviços

O ambiente de desenvolvimento utiliza serviços independentes. Cada serviço deve ser iniciado em seu próprio terminal e permanecer ativo durante os testes.

### 10.1 MySQL

Inicie o serviço MySQL no computador.

O backend MedPro depende do banco estar disponível para estabelecer a conexão e executar as migrações.

### 10.2 Backend MedPro — porta 8080

Entre na pasta do projeto:

```cmd
cd C:\Users\50046864830\medpro
```

Inicie o backend:

```cmd
mvnw.cmd spring-boot:run
```

O Spring Boot inicia o servidor HTTP na porta `8080`.

Endereço local:

```text
http://localhost:8080
```

O backend disponibiliza as funcionalidades de autenticação, médicos e pacientes.

A inicialização correta deve apresentar uma mensagem semelhante a:

```text
Tomcat started on port 8080
Started MedproApplication
```

Mantenha esse terminal aberto durante os testes.

### 10.3 JSON Server — porta 3000

Entre na pasta `front` do DuoMed:

```cmd
cd C:\Users\50046864830\proj-clinica-duomed\front
```

Execute:

```cmd
npx json-server db_clinica.json --host 0.0.0.0 --port 3000
```

O JSON Server disponibiliza os dados mantidos no arquivo `db_clinica.json`.

Entre os recursos utilizados pelo aplicativo estão:

- Consultas.
- Horários.
- Especialidades.
- Sinais vitais.

Endereço local:

```text
http://localhost:3000
```

O serviço deve aceitar conexões da rede local para permitir o acesso pelo celular.

### 10.4 API auxiliar da clínica — porta 3001

Em outro terminal, entre na pasta `front`:

```cmd
cd C:\Users\50046864830\proj-clinica-duomed\front
```

Execute:

```cmd
node servidor\api-clinica.js
```

A API auxiliar disponibiliza operações complementares da clínica, incluindo:

```text
GET /health
POST /consultas/:id/sms
```

Endereço local para verificação:

```text
http://localhost:3001/health
```

A API consulta os dados necessários no JSON Server e encaminha solicitações de SMS para o gateway configurado.

### 10.5 Gateway SMS — porta 3002

O projeto possui uma implementação de gateway simulado:

```text
front/servidor/gateway-sms.js
```

Para iniciar o gateway, caso ele seja utilizado separadamente no ambiente de desenvolvimento, execute em outro terminal, na pasta `front`:

```cmd
node servidor\gateway-sms.js
```

O gateway simulado recebe solicitações e retorna respostas demonstrativas.

**Ele não envia mensagens reais para telefones.**

O repositório também contém `gateway-sms-twilio.js`, destinado à integração com o serviço Twilio. O envio real depende da configuração da conta, das credenciais e das variáveis de ambiente necessárias.

### 10.6 Aplicativo Expo

Em outro terminal, entre na pasta `front`:

```cmd
cd C:\Users\50046864830\proj-clinica-duomed\front
```

Inicie o aplicativo:

```cmd
npx expo start --go --clear
```

O Expo exibirá um QR Code.

Abra o Expo Go no celular e leia o código para carregar o aplicativo.

O computador e o celular devem estar conectados à mesma rede quando for utilizada a conexão local por Wi-Fi.

## 11. Portas e serviços

| Serviço | Porta | Responsabilidade |
|---|---:|---|
| MySQL | 3306 | Banco de dados |
| MedPro | 8080 | Backend Java |
| JSON Server | 3000 | Consultas, horários e sinais vitais |
| API auxiliar | 3001 | Operações auxiliares e SMS |
| Gateway SMS | 3002 | Processamento de solicitações SMS |
| Expo / Metro | 8081 por padrão | Desenvolvimento do aplicativo |

O MySQL pode utilizar uma configuração diferente de porta, dependendo da instalação.

## 12. Autenticação e gerenciamento de sessão

O aplicativo utiliza autenticação por JWT para acessar os recursos protegidos do backend MedPro.

O fluxo de autenticação funciona da seguinte maneira:

1. O usuário informa seu login e senha no aplicativo.
2. O aplicativo envia os dados para `POST /login`.
3. O MedPro valida as credenciais.
4. Se os dados estiverem corretos, o backend gera um token JWT.
5. O aplicativo recebe o token e o armazena localmente utilizando `expo-secure-store`.
6. Nas requisições protegidas, o aplicativo envia o token no cabeçalho `Authorization`.

Exemplo:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

O token não deve ser inserido manualmente no código-fonte nem compartilhado publicamente.

### 12.1 Primeiro acesso

O MedPro disponibiliza a rota:

```http
POST /usuarios/bootstrap
```

Essa rota permite cadastrar o primeiro usuário administrador do sistema.

O cadastro inicial é permitido uma única vez, conforme a regra implementada no backend.

Depois da criação do primeiro usuário, os acessos seguintes devem utilizar o login normal.

### 12.2 Segurança das senhas

As senhas dos usuários são armazenadas utilizando BCrypt.

O Spring Security é responsável pela configuração de autenticação e autorização das rotas protegidas.

### 12.3 Autenticação biométrica

O aplicativo também disponibiliza autenticação biométrica por meio do `expo-local-authentication`.

A disponibilidade desse recurso depende do hardware, das configurações de segurança e do cadastro biométrico do aparelho.

A biometria é um recurso local do dispositivo e não substitui a validação das credenciais pelo backend.

## 13. Integração entre DuoMed e MedPro

A integração é realizada principalmente pelo arquivo:

```text
front/src/services/api.js
```

Esse serviço direciona as requisições para o backend correto.

A separação atual é:

| Recurso | Serviço utilizado |
|---|---|
| Login | MedPro |
| Primeiro acesso | MedPro |
| Médicos | MedPro |
| Pacientes | MedPro |
| Consultas | JSON Server |
| Horários | JSON Server |
| Especialidades | JSON Server |
| Sinais vitais | JSON Server |
| Solicitações de SMS | API auxiliar da clínica |

O aplicativo utiliza as seguintes variáveis para definir os endereços:

- `EXPO_PUBLIC_JSON_SERVER_URL`
- `EXPO_PUBLIC_MEDPRO_URL`
- `EXPO_PUBLIC_CLINICA_API_URL`

Essa organização permite que cada funcionalidade utilize o serviço responsável por seus respectivos dados.

## 14. Consultas e lembretes

O gerenciamento de consultas permanece no JSON Server.

O aplicativo permite:

- Consultar consultas cadastradas.
- Agendar consultas.
- Editar informações.
- Cancelar consultas.
- Consultar horários disponíveis.

O sistema também possui notificações locais para lembrar o usuário de suas consultas.

A configuração implementada prevê lembrete com antecedência de 60 minutos em relação ao horário da consulta.

O cancelamento de uma consulta também contempla o cancelamento do lembrete associado, conforme a implementação do serviço de notificações.

As notificações dependem das permissões concedidas pelo usuário e do comportamento do sistema operacional.

## 15. Comunicação por SMS

O fluxo de SMS utiliza a API auxiliar da clínica e um gateway configurado.

O processo ocorre da seguinte maneira:

1. O aplicativo solicita o envio de uma mensagem relacionada a uma consulta.
2. A API auxiliar recebe a solicitação em `POST /consultas/:id/sms`.
3. A API consulta os dados da consulta e do paciente.
4. O número do paciente é preparado para o envio.
5. A API encaminha a solicitação ao gateway.
6. O gateway retorna o resultado do processamento.

A implementação simulada não comprova a entrega de mensagens reais.

A integração com Twilio depende de credenciais válidas e de configuração específica do serviço.

## 16. Sinais vitais e Bluetooth

O aplicativo possui recursos para registrar sinais vitais manualmente e demonstrar leituras por Bluetooth.

A funcionalidade de Bluetooth possui modo simulado para demonstrar o fluxo de comunicação.

Os dados simulados são fictícios e não representam medições clínicas reais.

A integração com equipamentos físicos depende de dispositivos compatíveis, permissões, protocolos suportados e testes específicos.

Os valores apresentados em modo de demonstração não devem ser utilizados para diagnóstico ou tomada de decisão em saúde.

## 17. Mapa e localização

O aplicativo utiliza recursos de localização do Expo e possui uma tela de mapa implementada com `react-native-maps`.

A configuração dinâmica do Expo está localizada em:

```text
front/app.config.js
```

A chave do Google Maps pode ser fornecida por meio da variável:

```text
GOOGLE_MAPS_API_KEY
```

A chave não deve ser inserida diretamente no código-fonte nem publicada no repositório.

O funcionamento dos mapas depende da configuração do provedor, das permissões de localização e do ambiente de execução.

## 18. Organização da camada de serviços

A pasta:

```text
front/src/services/
```

concentra os serviços responsáveis pela comunicação e integração utilizados pelas telas.

Entre suas responsabilidades estão:

- Comunicação HTTP com o JSON Server.
- Comunicação HTTP com o MedPro.
- Comunicação com a API auxiliar.
- Gerenciamento de sessão e token JWT.
- Regras de lembretes e notificações.
- Regras de SMS.
- Integração e simulação de Bluetooth.
- Consulta de CEP.
- Recursos de localização.
- Tarefas em segundo plano.

Essa separação facilita a manutenção, a reutilização de regras e a realização de testes.

## 19. Testes automatizados

Os testes automatizados do aplicativo utilizam Jest, `jest-expo` e React Native Testing Library.

O diretório dos testes é:

```text
front/src/__tests__/
```

Foram identificados os seguintes arquivos:

- `api.test.js`
- `ConsultaIntegracao.test.js`
- `JornadaE2E.test.js`
- `Lembretes.test.js`
- `localizacaoCore.test.js`
- `Login.test.js`
- `MapaClinica.test.js`
- `MedicoForm.test.js`
- `regrasCore.test.js`
- `SinaisVitais.test.js`

Para executar os testes, entre na pasta `front` e utilize:

```cmd
npm.cmd test -- --runInBand
```

O parâmetro `--runInBand` executa os testes em sequência no mesmo processo, o que pode facilitar a execução em ambientes Windows.

### 19.1 Scripts auxiliares

O projeto também possui scripts auxiliares:

```cmd
npm run test:processamento
npm run test:sincronizacao
npm run test:mapas
npm run test:sms
npm run test:bluetooth
```

Esses comandos executam os respectivos arquivos localizados em `front/scripts/`.

A existência dos arquivos e scripts não representa, por si só, a aprovação dos testes. Os resultados devem ser verificados pela saída apresentada durante a execução.

Testes automatizados não comprovam isoladamente a entrega de SMS real, o funcionamento com equipamentos Bluetooth físicos, a precisão clínica dos sinais vitais ou a segurança de produção.

## 20. Configuração e distribuição Android

A configuração do Expo está no arquivo:

```text
front/app.config.js
```

Esse arquivo define informações como nome, versão, orientação, ícones, splash screen, configurações de Android e iOS e plugins.

Para gerar uma versão de distribuição Android, é necessário configurar o processo de build, as credenciais e os recursos exigidos pelo ambiente de distribuição.

A configuração de desenvolvimento com Expo Go não equivale à geração de um APK ou AAB.

Chaves privadas, arquivos de assinatura e credenciais não devem ser versionados no GitHub.

## 21. Segurança, privacidade e limitações

O DuoMed é um projeto acadêmico e não deve ser considerado, sem avaliação adicional, um sistema pronto para uso clínico em produção.

Cuidados importantes:

- Utilizar dados fictícios durante apresentações e testes.
- Não inserir credenciais, tokens ou chaves privadas no repositório.
- Manter o segredo JWT protegido.
- Utilizar autenticação e autorização adequadas nas rotas do backend.
- Não considerar o gateway simulado como serviço de entrega de SMS.
- Não utilizar sinais vitais simulados para decisões de saúde.
- Verificar permissões de localização e notificações.
- Revisar segurança, privacidade, backups e transporte seguro antes de qualquer uso com dados reais.

### 21.1 Limitações conhecidas

| Área | Situação |
|---|---|
| Backend | MedPro separado do repositório principal do DuoMed |
| Banco de dados | MySQL utilizado pelo MedPro |
| Dados de consultas | Permanecem no JSON Server |
| Médicos e pacientes | Gerenciados pelo MedPro |
| Autenticação | Utiliza JWT |
| Primeiro acesso | Cadastro inicial permitido uma única vez |
| SMS simulado | Não envia mensagens reais |
| Twilio | Depende de configuração e credenciais |
| Bluetooth | Possui modo de demonstração simulado |
| Notificações | Dependem das permissões e do sistema operacional |
| Mapas | Dependem de permissões e configuração do provedor |
| Rede local | O IP do computador pode mudar |
| Segurança de produção | Exige avaliação adicional |

### 21.2 Migração dos dados

Os registros antigos de médicos e pacientes que estavam armazenados em `front/db_clinica.json` não são importados automaticamente para o MySQL.

É necessário cadastrar novamente esses registros no MedPro ou realizar uma migração específica.

Também é importante revisar os identificadores `pacienteId` e `medicoId` das consultas antigas, pois os IDs do banco MySQL podem ser diferentes dos IDs anteriormente utilizados pelo JSON Server.

## 22. Documentos relacionados

O repositório possui documentação complementar:

```text
docs/MANUAL_DE_USO_DUOMED.docx
docs/INTEGRACAO_MEDPRO_DUOMED.md
```

O manual de uso apresenta orientações para navegação e utilização das funcionalidades do aplicativo.

O documento de integração descreve os procedimentos específicos para configuração do MedPro, banco de dados, comunicação entre serviços e execução do ambiente.

Este README possui foco técnico na arquitetura, tecnologias, instalação, configuração, execução, testes e limitações.

---

**DuoMed — Sistema de Agendamento para Clínica Médica**

Documentação técnica do projeto acadêmico.