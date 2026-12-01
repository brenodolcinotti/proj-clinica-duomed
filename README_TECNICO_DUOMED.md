# DuoMed — Documentação técnica

**Projeto:** Sistema de Agendamento para Clínica Médica  
**Aplicativo:** React Native com Expo  
**Repositório:** https://github.com/brenodolcinotti/proj-clinica-duomed  
**Diretório do aplicativo:** `front/`

---

## 1. Apresentação

O DuoMed é um projeto acadêmico de aplicativo móvel voltado ao apoio da Arotina de uma clínica médica. O sistema reúne recursos para gerenciamento de médicos, pacientes e consultas, além de funcionalidades de lembretes, sinais vitais, localização e comunicação.

O aplicativo móvel e os serviços auxiliares estão organizados dentro da pasta `front/`. A pasta `back/` permanece vazia nesta versão do repositório. Portanto, a API de dados utilizada pelo aplicativo é executada por meio do JSON Server, e os servidores auxiliares de clínica e SMS estão em `front/servidor/`.

## 2. Funcionalidades

As funcionalidades implementadas no aplicativo incluem:

- Login e gerenciamento de sessão.
- Armazenamento local do token de sessão.
- Opção de autenticação biométrica do dispositivo.
- Cadastro, consulta, edição e exclusão de médicos.
- Cadastro, consulta, edição e exclusão de pacientes.
- Agendamento, consulta, edição e cancelamento de consultas.
- Lembretes locais de consultas.
- Envio de solicitações de SMS por gateway local simulado.
- Registro manual de sinais vitais.
- Demonstração de leitura de sinais vitais por Bluetooth em modo simulado.
- Tela de mapa e recursos de localização.
- Rotinas auxiliares de processamento e sincronização da agenda.

A disponibilidade de recursos de dispositivo, como biometria, notificações, mapas e Bluetooth, depende das permissões, da configuração e da compatibilidade do aparelho.

## 3. Tecnologias utilizadas

| Tecnologia ou biblioteca | Utilização |
|---|---|
| JavaScript | Linguagem principal do projeto |
| React 19.3.0 | Biblioteca da interface |
| React Native 0.88.1 | Desenvolvimento do aplicativo móvel |
| Expo ~58.1.0 | Ambiente e ferramentas para desenvolvimento móvel |
| React Navigation | Navegação entre telas |
| `expo-secure-store` | Armazenamento seguro local do token |
| `expo-local-authentication` | Autenticação biométrica do dispositivo |
| `expo-notifications` | Notificações e lembretes locais |
| `expo-image-picker` | Seleção de imagens |
| `expo-location` | Recursos de localização |
| `expo-background-task` e `expo-task-manager` | Tarefas em segundo plano |
| `expo-sms` | Integração com o recurso de SMS do dispositivo |
| `react-native-maps` | Exibição de mapas |
| `@react-native-picker/picker` | Componentes de seleção |
| JSON Server 1.0.0-beta.15 | API REST local para os dados |
| Jest e jest-expo | Execução dos testes automatizados |
| React Native Testing Library | Testes de componentes React Native |

As versões acima correspondem às dependências declaradas em `front/package.json`.

## 4. Estrutura do repositório

A estrutura relevante do projeto está organizada da seguinte forma:

```text
proj-clinica-duomed/
├── README.md
├── README_TECNICO_DUOMED.md
├── docs/
│   └── MANUAL_DE_USO_DUOMED.docx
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
    ├── jest.config.json
    ├── package.json
    └── package-lock.json
```

A pasta `front/src/` contém as telas, componentes e serviços do aplicativo. A pasta `front/servidor/` contém os servidores auxiliares. A pasta `back/` está vazia e não deve ser confundida com a localização atual desses servidores.

## 5. Requisitos para execução

Para executar o projeto em ambiente de desenvolvimento, são necessários:

- Node.js e npm instalados.
- Git instalado para clonar o repositório.
- Um computador para executar os serviços locais.
- Expo Go em um aparelho compatível ou ambiente de emulação configurado.
- Computador e aparelho conectados à mesma rede local quando o teste for feito por Wi-Fi.
- Permissões de rede e firewall liberadas para as portas utilizadas.

## 6. Instalação

Clone o repositório:

```powershell
git clone https://github.com/brenodolcinotti/proj-clinica-duomed.git
cd proj-clinica-duomed
```

Entre na pasta do aplicativo e instale as dependências:

```powershell
cd front
npm install
```

O arquivo `package-lock.json` registra a árvore de dependências utilizada pelo npm. Recomenda-se mantê-lo no repositório para que as instalações sejam reproduzíveis.

## 7. Inicialização dos serviços

O DuoMed utiliza serviços locais separados. Para executar o ambiente completo, abra terminais independentes e mantenha os serviços ativos durante o uso.

### 7.1 JSON Server — porta 3000

O arquivo de dados é:

```text
front/db_clinica.json
```

O aplicativo acessa o JSON Server diretamente pela URL configurada em `front/src/services/api.js`. Para iniciar o servidor, estando dentro da pasta `front`, execute:

```powershell
npx json-server db_clinica.json --host 0.0.0.0 --port 3000
```

O endereço local do serviço é:

```text
http://localhost:3000
```

O servidor deve aceitar conexões da rede local para que um aparelho físico possa acessá-lo pelo endereço IPv4 do computador.

### 7.2 API auxiliar da clínica — porta 3001

O arquivo está localizado em:

```text
front/servidor/api-clinica.js
```

Essa API fornece a rota de verificação `GET /health` e a rota `POST /consultas/:id/sms`. Para iniciá-la, em outro terminal na pasta `front`, execute:

```powershell
node servidor/api-clinica.js
```

O servidor escuta na porta `3001`, vinculado a `0.0.0.0`. A rota de verificação pode ser acessada localmente por:

```text
http://localhost:3001/health
```

A API auxiliar consulta os dados no JSON Server pela URL `http://127.0.0.1:3000` e encaminha solicitações de SMS para o gateway na porta `3002`.

### 7.3 Gateway de SMS simulado — porta 3002

O arquivo está localizado em:

```text
front/servidor/gateway-sms.js
```

Em outro terminal, na pasta `front`, execute:

```powershell
node servidor/gateway-sms.js
```

O gateway simulado utiliza a porta `3002`. Ele serve para demonstrar o fluxo de solicitação e resposta de SMS. **Ele não envia mensagens reais.** O próprio serviço informa que nenhuma mensagem sai do ambiente simulado e que o custo apresentado é fictício.

### 7.4 Gateway Twilio

O repositório também contém:

```text
front/servidor/gateway-sms-twilio.js
```

Esse arquivo contém uma implementação destinada à integração com Twilio. A existência do arquivo não significa que a conta, as credenciais ou o envio real estejam configurados. A integração real depende das variáveis de ambiente e das credenciais fornecidas pelo serviço.

O arquivo `.env.example` é apenas um modelo de configuração. Credenciais, tokens e chaves privadas não devem ser inseridos no código nem enviados ao Git.

### 7.5 Aplicativo Expo

Em outro terminal, ainda dentro da pasta `front`, execute:

```powershell
npx expo start
```

Para iniciar limpando o cache do Metro:

```powershell
npx expo start --clear
```

O Expo exibirá um QR Code. Abra o Expo Go no celular e faça a leitura do código. O computador e o celular devem estar na mesma rede quando for utilizada a conexão local.

## 8. Endereços, portas e configuração de rede

Os serviços identificados utilizam as seguintes portas:

| Serviço | Porta | Endereço/uso |
|---|---:|---|
| JSON Server | 3000 | API de dados acessada pelo aplicativo |
| API auxiliar da clínica | 3001 | Rotas auxiliares, incluindo solicitação de SMS |
| Gateway SMS simulado | 3002 | Recebe solicitações da API auxiliar |
| Expo / Metro | 8081 por padrão | Servidor de desenvolvimento do aplicativo |

### Endereço da API de dados no aplicativo

No arquivo `front/src/services/api.js`, a URL-base está configurada atualmente como:

```javascript
export const BASE_URL = 'http://10.0.0.210:3000';
```

O endereço `10.0.0.210` corresponde ao IP local registrado durante a configuração do ambiente de desenvolvimento. Esse endereço pode mudar quando o computador se conecta a outra rede ou recebe um novo IP pelo roteador.

Para executar em outra rede, consulte o IPv4 atual do computador com:

```powershell
ipconfig
```

Depois, atualize a URL-base em `front/src/services/api.js` para o IPv4 atual, mantendo a porta `3000`. O celular e o computador devem estar conectados à mesma rede Wi-Fi, e o firewall deve permitir a comunicação.

**Importante:** `localhost` e `127.0.0.1` dentro do celular apontam para o próprio celular. Para o aplicativo acessar o JSON Server que está no computador, deve ser utilizado o IPv4 do computador. Já a API auxiliar e o gateway usam `127.0.0.1` entre si porque são processos executados na mesma máquina.

## 9. Organização da camada de serviços

A pasta `front/src/services/` concentra funcionalidades de comunicação e integração utilizadas pelas telas. Essa separação evita concentrar toda a lógica de acesso a serviços externos diretamente nos componentes visuais.

Entre as responsabilidades presentes no projeto estão:

- Comunicação HTTP com a API de dados.
- Gerenciamento de sessão e token.
- Regras para lembretes e notificações.
- Regras de SMS.
- Integração e simulação de Bluetooth.
- Consulta de CEP.
- Recursos de localização.
- Tarefas em segundo plano.

A separação facilita a manutenção, a reutilização de regras e a realização de testes sem depender, em todos os casos, da interface ou de um dispositivo físico.

## 10. Sessão e autenticação

O aplicativo utiliza token de sessão nas requisições à API. O serviço de sessão mantém o token no armazenamento local seguro por meio do Expo Secure Store.

O projeto também disponibiliza autenticação biométrica do aparelho por meio do Expo Local Authentication. A autenticação biométrica depende da disponibilidade e das configurações do dispositivo.

A implementação da API auxiliar de SMS contém uma validação de token demonstrativo local. O comentário do próprio arquivo esclarece que esse mecanismo não representa autenticação de produção. Portanto, não deve ser considerado suficiente para proteger um sistema clínico real.

## 11. Consultas e lembretes

O aplicativo permite gerenciar consultas e possui serviço de notificações locais para lembretes. A configuração registrada no projeto prevê lembrete com antecedência de 60 minutos em relação à consulta.

As notificações dependem das permissões concedidas pelo usuário e das configurações do sistema operacional. Desativar notificações no aparelho pode impedir a exibição do lembrete, sem significar que a consulta tenha sido cancelada.

O fluxo de cancelamento de consulta também contempla o cancelamento do lembrete associado, conforme a implementação do serviço de lembretes.

## 12. Comunicação por SMS

O fluxo auxiliar de SMS é composto por:

1. O aplicativo solicita o envio de uma mensagem para uma consulta.
2. A API auxiliar recebe a solicitação na rota `POST /consultas/:id/sms`.
3. A API consulta a consulta e o paciente no JSON Server.
4. O número do paciente é normalizado e o texto da mensagem é montado pelas regras de SMS.
5. A API encaminha a solicitação ao gateway configurado na porta `3002`.
6. O gateway responde com o resultado do processamento.

O gateway `gateway-sms.js` é simulado e não entrega mensagens a telefones. O arquivo `gateway-sms-twilio.js` existe para integração com Twilio, mas o envio real depende de configuração e credenciais válidas. Não se deve apresentar uma resposta do gateway simulado como confirmação de entrega.

## 13. Sinais vitais e Bluetooth

O aplicativo possui uma tela para registro manual de sinais vitais e uma demonstração de leitura por Bluetooth. O modo simulado utiliza dados fictícios para demonstrar o fluxo de funcionamento.

Os valores simulados não são medições clínicas e não devem ser utilizados para diagnóstico, tratamento ou tomada de decisão em saúde. A conexão com equipamentos reais exige dispositivo compatível, permissões, protocolo suportado e validação em aparelho físico.

## 14. Mapa e localização

O projeto utiliza recursos de localização do Expo e possui tela de mapa com `react-native-maps`. A configuração dinâmica do Expo está em `front/app.config.js`.

A chave do Google Maps é opcional na configuração e, quando necessária, é lida pela variável de ambiente:

```text
GOOGLE_MAPS_API_KEY
```

A chave não deve ser gravada diretamente no código ou versionada no repositório. O funcionamento do mapa depende da configuração do provedor, das permissões de localização e do ambiente em que o aplicativo é executado.

## 15. Testes automatizados

Os testes automatizados do aplicativo utilizam Jest, `jest-expo` e React Native Testing Library. O diretório dos testes de interface e integração é:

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

Para executar a suíte Jest, abra o terminal na pasta `front` e utilize:

```powershell
npm.cmd test -- --runInBand
```

O parâmetro `--runInBand` executa os testes em sequência no mesmo processo, o que pode facilitar a execução em ambientes Windows.

### Scripts auxiliares de teste

O `package.json` também define os seguintes scripts:

```powershell
npm run test:processamento
npm run test:sincronizacao
npm run test:mapas
npm run test:sms
npm run test:bluetooth
```

Esses comandos executam, respectivamente, os arquivos auxiliares `scripts/teste-processamento.js`, `scripts/teste-sincronizacao.js`, `scripts/teste-mapas.js`, `scripts/teste-sms.js` e `scripts/teste-bluetooth.js`.

A existência dos arquivos e scripts identifica os cenários preparados para teste, mas não substitui a execução da suíte. O resultado deve ser interpretado a partir da saída apresentada pelo Jest ou pelo script executado. Não há neste documento uma contagem de testes aprovados como resultado atual, pois a saída de uma execução final não foi fornecida.

Testes automatizados não comprovam, isoladamente, entrega de SMS real, funcionamento com equipamento Bluetooth físico, funcionamento de notificações em todos os dispositivos, precisão clínica dos sinais vitais, segurança de produção ou funcionamento de um APK final.

## 16. Configuração e distribuição Android

A configuração do Expo está no arquivo `front/app.config.js`. O arquivo define nome, slug, versão, orientação, ícones, splash screen, configurações de Android/iOS e plugins.

No momento da inspeção do projeto, não foi encontrado `front/eas.json`. Por isso, esta versão da documentação não afirma que exista um perfil EAS Build configurado nem que um APK de preview tenha sido gerado.

Para distribuição Android, o projeto precisa ter a configuração de build EAS adequada e as credenciais necessárias. A chave do Google Maps, quando utilizada no build, deve ser fornecida por variável de ambiente. Segredos e arquivos de assinatura não devem ser versionados.

## 17. Segurança, privacidade e limitações

O DuoMed é um projeto acadêmico e não deve ser considerado, sem uma avaliação adicional, um sistema pronto para uso clínico em produção.

Cuidados importantes:

- Utilizar dados fictícios durante apresentações e testes.
- Não inserir credenciais, tokens ou chaves privadas no repositório.
- Não tratar o token demonstrativo da API auxiliar como autenticação de produção.
- Não considerar o gateway simulado como serviço de entrega de SMS.
- Não utilizar sinais vitais simulados para decisões de saúde.
- Verificar permissões de localização, notificações e recursos do dispositivo.
- Revisar autenticação, autorização, proteção de dados, backups e transporte seguro antes de qualquer uso com dados reais.

### Limitações identificadas nesta versão

| Área | Situação documentada |
|---|---|
| Pasta `back/` | Está vazia; os servidores auxiliares estão em `front/servidor/` |
| Dados | JSON Server utiliza o arquivo `front/db_clinica.json` |
| Endereço de rede | A URL do aplicativo contém um IP local que pode mudar conforme a rede |
| API auxiliar | Utiliza token demonstrativo local, não adequado como autenticação de produção |
| SMS simulado | Não envia mensagens reais |
| Twilio | Arquivo de integração presente; configuração e envio real não comprovados |
| Bluetooth | Há modo de demonstração simulado; não comprova integração clínica com hardware real |
| Notificações | Dependem das permissões e do comportamento do sistema operacional |
| Mapas | Dependem de permissões e configuração do provedor de mapas |
| EAS Build | Não foi encontrado `eas.json` na pasta `front` durante a inspeção |
| Segurança de produção | Não foi realizada auditoria completa de segurança nesta documentação |

## 18. Documentos relacionados

O repositório contém o manual de uso em:

```text
docs/MANUAL_DE_USO_DUOMED.docx
```

O manual é destinado às pessoas que utilizam o aplicativo e apresenta orientações de navegação e uso das funcionalidades. Este README tem foco técnico: estrutura, tecnologias, instalação, execução, serviços, testes e limitações.

---

**DuoMed — Sistema de Agendamento para Clínica Médica**  
Documentação técnica do projeto acadêmico.


## 19. Atualização: integração com o backend MedPro

A partir da branch **feature/medpro-backend-integration**, os módulos de login, médicos e pacientes utilizam o backend Java MedPro do repositório https://github.com/brenodolcinotti/medpro. Os dados dessas três áreas não são mais gravados no JSON Server.

O serviço front/src/services/api.js agora utiliza três endereços configuráveis:
- EXPO_PUBLIC_JSON_SERVER_URL para consultas, horários e dados que ainda permanecem no JSON Server.
- EXPO_PUBLIC_MEDPRO_URL para login, médicos e pacientes no Spring Boot.
- EXPO_PUBLIC_CLINICA_API_URL para a API auxiliar de SMS.

Copie front/.env.example para front/.env e informe o IPv4 do computador. Reinicie o Expo depois de alterar as URLs.

O login agora recebe um JWT real de POST /login. O primeiro usuário pode ser criado uma única vez por POST /usuarios/bootstrap. As rotas de pacientes e médicos agora possuem CRUD completo e exigem o token Bearer.

A API auxiliar de SMS passou a validar o Bearer JWT consultando o MedPro e obtém o telefone do paciente no serviço Java. O gateway local continua sendo simulado e não envia mensagens reais.

**Migração de dados:** pacientes e médicos previamente existentes em front/db_clinica.json não são importados automaticamente. Cadastre novamente esses registros no MedPro e revise os pacienteId/medicoId das consultas antigas, pois os IDs dos bancos podem ser diferentes.

O passo a passo completo, com comandos PowerShell, banco MySQL, inicialização dos quatro serviços, endpoints e testes, está em [docs/INTEGRACAO_MEDPRO_DUOMED.md](docs/INTEGRACAO_MEDPRO_DUOMED.md). Esta atualização substitui as instruções anteriores deste documento que descreviam o login/token demonstrativo e a utilização do JSON Server para médicos e pacientes.
