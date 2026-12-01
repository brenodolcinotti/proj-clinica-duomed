# Integração do backend MedPro com o aplicativo DuoMed

Esta integração está preparada nas branches **feature/medpro-backend-integration** (DuoMed) e **feature/duomed-integration** (MedPro). Ela direciona login, médicos e pacientes para a API Java e preserva os serviços que ainda dependem do JSON Server.

## 1. Arquitetura após a integração

| Recurso | Serviço | Porta padrão |
|---|---|---:|
| Login, JWT, médicos e pacientes | Spring Boot / MedPro | 8080 |
| Consultas, horários e sinais vitais ainda existentes no app | JSON Server | 3000 |
| API auxiliar de SMS | Node.js, servidor/api-clinica.js | 3001 |
| Gateway local de demonstração de SMS | Node.js, servidor/gateway-sms.js | 3002 |
| Aplicativo móvel | Expo / React Native | 8081 |

**Importante:** médicos e pacientes deixam de ser lidos e gravados em db_clinica.json. Agora são gerenciados pelo MedPro e armazenados no MySQL. Consultas, horários e sinais vitais continuam temporariamente no JSON Server para preservar as funcionalidades já existentes.

## 2. O que foi alterado

### No MedPro

- Configuração CORS para permitir chamadas do aplicativo durante o desenvolvimento.
- Login público e bootstrap do primeiro usuário; as demais rotas exigem JWT.
- CRUD de pacientes: POST, GET, GET por ID, PUT e DELETE.
- CRUD de médicos com os mesmos métodos.
- Endereço e data de nascimento incluídos na listagem/detalhe de pacientes.
- Endereço incluído na listagem de médicos para preencher a edição.
- Migration Flyway V5 adicionando data_nascimento à tabela de pacientes.
- Criação do primeiro usuário com senha BCrypt. Depois de existir um usuário, o bootstrap público retorna HTTP 409.
- Senha do MySQL e segredo JWT configuráveis por variáveis de ambiente.

### No DuoMed

- front/src/services/api.js direciona login, médicos e pacientes ao MedPro e mantém as outras rotas no JSON Server.
- A resposta paginada do Spring (campo content) é convertida em array para as telas existentes.
- Os formulários planos do React Native são convertidos para os DTOs aninhados esperados pelo Java.
- O login envia e-mail/senha à rota /login e armazena o JWT retornado. Não gera mais token fictício.
- Formulários de paciente e médico solicitam os campos obrigatórios do backend.
- Logout apaga o token salvo.
- SMS envia o Bearer JWT e consulta o paciente no MedPro.
- Foi criado front/.env.example com as URLs dos serviços.
- Testes de API, login, jornada integrada e formulário de médico foram ajustados.

## 3. Pré-requisitos

- JDK 25 instalado, pois o pom.xml do MedPro declara Java 25.
- MySQL instalado e iniciado.
- Node.js e npm instalados.
- Dependências do DuoMed instaladas na pasta proj-clinica-duomed/front.
- Computador e celular na mesma rede Wi-Fi quando usar Expo Go em aparelho físico.

## 4. Configurar o MySQL e iniciar o MedPro

### 4.1 Criar o banco

No MySQL, crie o banco uma única vez:

~~~sql
CREATE DATABASE medpro_api
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
~~~

Não crie as tabelas manualmente: o Flyway do MedPro executa as migrations V1 a V5 ao iniciar a aplicação.

### 4.2 Configurar variáveis no PowerShell

Abra um terminal na pasta raiz do repositório medpro e informe os dados do MySQL local. Substitua a senha de exemplo pela senha real:

~~~powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/medpro_api"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "SUA_SENHA_REAL_DO_MYSQL"
$env:JWT_SECRET = "troque-por-uma-chave-aleatoria-com-pelo-menos-32-caracteres"
~~~

Essas variáveis valem para o terminal atual. Não publique a senha ou o segredo JWT no GitHub.

### 4.3 Iniciar o Spring Boot

Ainda na raiz de medpro:

~~~powershell
.\mvnw.cmd spring-boot:run
~~~

Se o PowerShell bloquear o wrapper:

~~~powershell
cmd /c mvnw.cmd spring-boot:run
~~~

A API deverá iniciar em http://localhost:8080. Confira no log se o Flyway aplicou as migrations e se o Spring iniciou sem falha de conexão MySQL.

## 5. Criar o primeiro usuário

Na primeira instalação, a tabela usuarios estará vazia. Abra o DuoMed e use **Criar primeiro acesso (primeira instalação)** na tela de login. Informe um e-mail e uma senha com pelo menos oito caracteres.

O aplicativo chama:

~~~http
POST http://localhost:8080/usuarios/bootstrap
Content-Type: application/json

{
  "login": "admin@duomed.com",
  "senha": "SenhaForte123"
}
~~~

A senha é armazenada com BCrypt. Depois da criação, a rota pública de bootstrap retorna HTTP 409 e não aceita outro cadastro aberto. O usuário inicial recebe a autoridade ROLE_USER; esta versão não implementa uma tela de administração de contas ou perfis diferentes.

Também é possível testar pelo PowerShell:

~~~powershell
$body = @{
  login = "admin@duomed.com"
  senha = "SenhaForte123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8080/usuarios/bootstrap" -Method Post -ContentType "application/json" -Body $body
~~~

Se a resposta informar que o acesso inicial já foi criado, não apague o banco para contornar o bloqueio. Entre com as credenciais previamente criadas.

## 6. Configurar as URLs do DuoMed

### 6.1 Descobrir o IPv4 do computador

No Windows, execute:

~~~powershell
ipconfig
~~~

Anote o IPv4 da placa Wi-Fi ou Ethernet que está usando.

### 6.2 Criar o arquivo .env

Copie front/.env.example para front/.env e substitua 192.168.1.100 pelo IPv4 anotado:

~~~env
EXPO_PUBLIC_API_HOST=192.168.1.100
EXPO_PUBLIC_JSON_SERVER_URL=http://192.168.1.100:3000
EXPO_PUBLIC_MEDPRO_URL=http://192.168.1.100:8080
EXPO_PUBLIC_CLINICA_API_URL=http://192.168.1.100:3001
~~~

Para Android Emulator, o endereço especial do computador hospedeiro costuma ser 10.0.2.2; configure esse host nas quatro URLs. Para Expo Go em celular físico, use o IPv4 real do computador. Celular e computador devem estar na mesma rede.

O arquivo .env é local e está no .gitignore. Não o envie ao GitHub. Reinicie o Metro depois de alterar esse arquivo.

## 7. Iniciar os serviços que continuam no DuoMed

Abra terminais separados, todos dentro de proj-clinica-duomed/front.

### Terminal 1 — JSON Server

~~~powershell
npx json-server db_clinica.json --host 0.0.0.0 --port 3000
~~~

### Terminal 2 — Gateway de SMS simulado

~~~powershell
node servidor/gateway-sms.js
~~~

### Terminal 3 — API auxiliar de SMS

~~~powershell
node servidor/api-clinica.js
~~~

A API auxiliar consulta o agendamento no JSON Server, valida o JWT consultando o MedPro e obtém o telefone do paciente no MedPro. O gateway gateway-sms.js é **simulado**: não entrega SMS real. HTTP 202 significa que o gateway aceitou a solicitação de demonstração, não que o paciente recebeu a mensagem.

### Terminal 4 — Aplicativo Expo

~~~powershell
npx expo start --clear
~~~

Abra o QR Code com Expo Go. Se o firewall do Windows bloquear o acesso, libere as portas 3000, 3001 e 8080 na rede privada usada no teste.

## 8. Como testar a API MedPro pelo PowerShell

### 8.1 Login

~~~powershell
$credenciais = @{
  login = "admin@duomed.com"
  senha = "SenhaForte123"
} | ConvertTo-Json

$respostaLogin = Invoke-RestMethod -Uri "http://localhost:8080/login" -Method Post -ContentType "application/json" -Body $credenciais
$token = $respostaLogin.token
~~~

A resposta contém um JWT. Não compartilhe esse token.

### 8.2 Listar pacientes

~~~powershell
Invoke-RestMethod -Uri "http://localhost:8080/pacientes" -Headers @{ Authorization = "Bearer $token" }
~~~

O Spring retorna uma página com registros em content; o adaptador do aplicativo converte esse campo para uma lista.

### 8.3 Cadastrar um paciente

~~~powershell
$paciente = @{
  nome = "Maria de Teste"
  email = "maria.teste@exemplo.com"
  telefone = "16999998888"
  cpf = "52998224725"
  dataNascimento = "1990-04-12"
  endereco = @{
    logradouro = "Rua das Flores"
    bairro = "Centro"
    cep = "13560000"
    cidade = "São Carlos"
    uf = "SP"
    numero = "100"
    complemento = "Apto 2"
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri "http://localhost:8080/pacientes" -Method Post -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body $paciente
~~~

Use CPF e e-mail exclusivos, pois as colunas possuem restrição de unicidade.

### 8.4 Endpoints implementados

| Método | Rota | Resultado esperado |
|---|---|---|
| POST | /login | Autentica e devolve JWT |
| POST | /usuarios/bootstrap | Cria apenas o primeiro usuário; depois retorna 409 |
| GET | /pacientes | Lista pacientes em página |
| POST | /pacientes | Cadastra paciente (201) |
| GET | /pacientes/{id} | Detalha paciente |
| PUT | /pacientes/{id} | Atualiza paciente |
| DELETE | /pacientes/{id} | Exclui paciente (204) |
| GET | /medicos | Lista médicos em página |
| POST | /medicos | Cadastra médico (201) |
| GET | /medicos/{id} | Detalha médico |
| PUT | /medicos/{id} | Atualiza médico |
| DELETE | /medicos/{id} | Exclui médico (204) |

Todas as rotas, exceto login, bootstrap inicial e OPTIONS, exigem Authorization: Bearer <JWT>.

## 9. Regras de cadastro que precisam ser respeitadas

### Paciente

- Nome, e-mail, telefone e endereço são obrigatórios.
- CPF deve conter exatamente 11 números, sem pontos ou hífen.
- CEP deve conter oito números.
- Data de nascimento é opcional e usa AAAA-MM-DD.
- E-mail e CPF são únicos no banco.
- Número e complemento são opcionais.

### Médico

- Nome, e-mail, telefone e endereço são obrigatórios.
- CRM deve conter de quatro a seis números, sem UF e sem pontuação.
- As únicas especialidades existentes no enum atual são Cardiologia, Dermatologia, Ginecologia e Ortopedia.
- E-mail e CRM são únicos no banco.
- Foto não é persistida: fotoUri apontava para um arquivo local de um aparelho, inacessível aos demais usuários. Para armazenar fotos compartilhadas será necessário implementar upload/armazenamento no backend.

## 10. Atenção à base antiga do JSON Server

Pacientes e médicos que já estavam em front/db_clinica.json **não são copiados automaticamente** para o MySQL do MedPro. Os dados do arquivo continuam sendo usados pelas rotas que ainda pertencem ao JSON Server, especialmente consultas, horários e sinais vitais.

Para começar os testes integrados:
1. Cadastre novamente os pacientes na tela de pacientes do DuoMed, preenchendo todos os campos obrigatórios.
2. Cadastre novamente os médicos com CRM numérico e uma das quatro especialidades disponíveis.
3. Consulte os IDs gerados pelo MedPro.
4. Revise os campos pacienteId e medicoId das consultas antigas no db_clinica.json, pois eles podem apontar para IDs do banco antigo e não para os novos IDs do MySQL.

Não presuma que o ID 1 do JSON Server será o mesmo paciente do ID 1 no MedPro. Para uso permanente, a próxima evolução recomendada é migrar consultas, horários e relacionamentos para o backend Java também.

## 11. Testes automatizados

Na pasta front do DuoMed:

~~~powershell
npm.cmd test -- --runInBand
~~~

Os testes atualizados cobrem seleção do servidor, transformação de DTOs, JWT no login, validação do formulário médico e a jornada principal com consultas. Rode a suíte e confira o resultado do Jest no seu ambiente.

Na pasta raiz do MedPro:

~~~powershell
.\mvnw.cmd test
~~~

O projeto declara Java 25 no pom.xml; execute usando JDK 25.

## 12. Limites e segurança

- CORS com * é apropriado apenas para desenvolvimento. Em produção, limite as origens autorizadas.
- A chave JWT deve ser um segredo aleatório e privado, com pelo menos 32 bytes; não use a chave local de exemplo em produção.
- O bootstrap é destinado exclusivamente à primeira instalação. A rota pública deve ser desabilitada ou protegida por um procedimento operacional depois de criar a conta inicial e antes de expor o serviço à internet.
- O MedPro entrega um JWT com validade de duas horas. Quando o backend retornar 401, o usuário deverá autenticar novamente.
- HTTP simples serve apenas para desenvolvimento em rede local. Produção exige HTTPS.
- O gateway SMS atualmente utilizado pelo DuoMed é de demonstração e não envia SMS real.
- Dados e sinais vitais fictícios não devem ser usados para decisões clínicas.
- Antes de utilizar dados reais, faça revisão de segurança, autorização por perfil, auditoria, política de retenção, backups e conformidade com a LGPD.

---

**Estado da validação desta entrega:** os arquivos e contratos foram revisados e os testes do repositório foram atualizados. A suíte Maven/Jest não foi executada neste ambiente de edição; portanto, a confirmação final de compilação e execução precisa ser feita localmente seguindo os passos acima.
