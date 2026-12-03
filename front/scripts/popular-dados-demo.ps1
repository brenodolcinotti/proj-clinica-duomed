
$ErrorActionPreference = "Stop"

# ============================================================
# DuoMed + MedPro - Cadastro de dados demonstrativos
# ============================================================

$MedProUrl = "http://127.0.0.1:8080"
$JsonServerUrl = "http://127.0.0.1:3000"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "       CADASTRO DE DADOS - DUOMED" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$Login = "admin"
$SenhaSegura = Read-Host "Digite a senha do MedPro" -AsSecureString
$Senha = [System.Net.NetworkCredential]::new("", $SenhaSegura).Password

try {
    # --------------------------------------------------------
    # 1. AUTENTICACAO
    # --------------------------------------------------------

    Write-Host "[1/5] Autenticando no MedPro..." -ForegroundColor Yellow

    $Autenticacao = Invoke-RestMethod `
        -Uri "$MedProUrl/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body (@{
            login = $Login
            senha = $Senha
        } | ConvertTo-Json)

    $Headers = @{
        Authorization = "Bearer $($Autenticacao.token)"
    }

    $Senha = $null
    $SenhaSegura = $null
    $Autenticacao = $null

    Write-Host "Login realizado." -ForegroundColor Green

    # --------------------------------------------------------
    # 2. MEDICOS
    # --------------------------------------------------------

    Write-Host "[2/5] Verificando medicos..." -ForegroundColor Yellow

    # IMPORTANTE: nao envolver Invoke-RestMethod em @().
    # A resposta ja pode ser um System.Object[].
    $Medicos = Invoke-RestMethod `
        -Uri "$MedProUrl/medicos" `
        -Headers $Headers

    $MedicosDemo = @(
        @{
            nome = "Mariana Oliveira"
            email = "mariana.oliveira.demo@duomed.local"
            telefone = "16990001001"
            crm = "900001"
            especialidade = "CARDIOLOGIA"
        },
        @{
            nome = "Ricardo Almeida"
            email = "ricardo.almeida.demo@duomed.local"
            telefone = "16990001002"
            crm = "900002"
            especialidade = "DERMATOLOGIA"
        },
        @{
            nome = "Camila Ferreira"
            email = "camila.ferreira.demo@duomed.local"
            telefone = "16990001003"
            crm = "900003"
            especialidade = "GINECOLOGIA"
        },
        @{
            nome = "Felipe Martins"
            email = "felipe.martins.demo@duomed.local"
            telefone = "16990001004"
            crm = "900004"
            especialidade = "ORTOPEDIA"
        }
    )

    foreach ($Medico in $MedicosDemo) {

        $Existente = $Medicos | Where-Object {
            $_.email -eq $Medico.email -or
            $_.crm -eq $Medico.crm
        } | Select-Object -First 1

        if (-not $Existente) {

            $Payload = @{
                nome = $Medico.nome
                email = $Medico.email
                telefone = $Medico.telefone
                crm = $Medico.crm
                especialidade = $Medico.especialidade
                endereco = @{
                    logradouro = "Rua das Flores"
                    bairro = "Centro"
                    cep = "13560000"
                    cidade = "Sao Carlos"
                    uf = "SP"
                    numero = "100"
                    complemento = "Consultorio demonstrativo"
                }
            } | ConvertTo-Json -Depth 5

            $NovoMedico = Invoke-RestMethod `
                -Uri "$MedProUrl/medicos" `
                -Method Post `
                -Headers $Headers `
                -ContentType "application/json" `
                -Body $Payload

            Write-Host "Medico cadastrado: $($NovoMedico.nome) (ID $($NovoMedico.id))" -ForegroundColor Green
        }
        else {
            Write-Host "Medico ja existe: $($Existente.nome)" -ForegroundColor DarkYellow
        }
    }

    # Recarrega a lista diretamente da API.
    $Medicos = Invoke-RestMethod `
        -Uri "$MedProUrl/medicos" `
        -Headers $Headers

    # --------------------------------------------------------
    # 3. PACIENTES
    # --------------------------------------------------------

    Write-Host "[3/5] Verificando pacientes..." -ForegroundColor Yellow

    $Pacientes = Invoke-RestMethod `
        -Uri "$MedProUrl/pacientes" `
        -Headers $Headers

    $PacientesDemo = @(
        @{
            nome = "Beatriz Santos"
            email = "beatriz.santos.demo@duomed.local"
            telefone = "16990002001"
            cpf = "90000000175"
        },
        @{
            nome = "Gabriel Souza"
            email = "gabriel.souza.demo@duomed.local"
            telefone = "16990002002"
            cpf = "90000000256"
        },
        @{
            nome = "Larissa Costa"
            email = "larissa.costa.demo@duomed.local"
            telefone = "16990002003"
            cpf = "90000000337"
        },
        @{
            nome = "Pedro Henrique"
            email = "pedro.henrique.demo@duomed.local"
            telefone = "16990002004"
            cpf = "90000000418"
        },
        @{
            nome = "Amanda Ribeiro"
            email = "amanda.ribeiro.demo@duomed.local"
            telefone = "16990002005"
            cpf = "90000000507"
        },
        @{
            nome = "Lucas Mendes"
            email = "lucas.mendes.demo@duomed.local"
            telefone = "16990002006"
            cpf = "90000000680"
        }
    )

    foreach ($Paciente in $PacientesDemo) {

        $Existente = $Pacientes | Where-Object {
            $_.email -eq $Paciente.email -or
            $_.cpf -eq $Paciente.cpf
        } | Select-Object -First 1

        if (-not $Existente) {

            $Payload = @{
                nome = $Paciente.nome
                email = $Paciente.email
                telefone = $Paciente.telefone
                cpf = $Paciente.cpf
                dataNascimento = "1995-05-15"
                endereco = @{
                    logradouro = "Rua das Flores"
                    bairro = "Centro"
                    cep = "13560000"
                    cidade = "Sao Carlos"
                    uf = "SP"
                    numero = "200"
                    complemento = "Endereco demonstrativo"
                }
            } | ConvertTo-Json -Depth 5

            $NovoPaciente = Invoke-RestMethod `
                -Uri "$MedProUrl/pacientes" `
                -Method Post `
                -Headers $Headers `
                -ContentType "application/json" `
                -Body $Payload

            Write-Host "Paciente cadastrado: $($NovoPaciente.nome) (ID $($NovoPaciente.id))" -ForegroundColor Green
        }
        else {
            Write-Host "Paciente ja existe: $($Existente.nome)" -ForegroundColor DarkYellow
        }
    }

    # Recarrega os dados salvos no MedPro.
    $Pacientes = Invoke-RestMethod `
        -Uri "$MedProUrl/pacientes" `
        -Headers $Headers

    $Medicos = Invoke-RestMethod `
        -Uri "$MedProUrl/medicos" `
        -Headers $Headers

    # Filtra e ordena os registros demonstrativos.
    # Aqui o @() e seguro porque estamos enumerando o pipeline.
    $MedicosDemoSalvos = @(
        $Medicos |
        Where-Object {
            $_.email -like "*.demo@duomed.local"
        } |
        Sort-Object { [int]$_.id }
    )

    $PacientesDemoSalvos = @(
        $Pacientes |
        Where-Object {
            $_.email -like "*.demo@duomed.local"
        } |
        Sort-Object { [int]$_.id }
    )

    if ($MedicosDemoSalvos.Count -ne 4) {
        throw "Esperados 4 medicos demonstrativos. Encontrados: $($MedicosDemoSalvos.Count)"
    }

    if ($PacientesDemoSalvos.Count -ne 6) {
        throw "Esperados 6 pacientes demonstrativos. Encontrados: $($PacientesDemoSalvos.Count)"
    }

    Write-Host "Medicos demonstrativos encontrados: $($MedicosDemoSalvos.Count)" -ForegroundColor Green
    Write-Host "Pacientes demonstrativos encontrados: $($PacientesDemoSalvos.Count)" -ForegroundColor Green

    # --------------------------------------------------------
    # 4. CONSULTAS
    # --------------------------------------------------------

    Write-Host "[4/5] Verificando consultas..." -ForegroundColor Yellow

    # Resposta mantida diretamente, sem array aninhado.
    $ConsultasExistentes = Invoke-RestMethod `
        -Uri "$JsonServerUrl/consultas"

    $Amanha = (Get-Date).Date.AddDays(1)

    $Horarios = @(
        "08:00",
        "09:00"
    )

    $NovasConsultas = 0
    $JaExistentes = 0
    $Indice = 0

    for ($Dia = 0; $Dia -lt 6; $Dia++) {

        for ($Posicao = 0; $Posicao -lt 2; $Posicao++) {

            $Medico = $MedicosDemoSalvos[$Indice % $MedicosDemoSalvos.Count]
            $Paciente = $PacientesDemoSalvos[$Indice % $PacientesDemoSalvos.Count]

            $DataConsulta = $Amanha.AddDays($Dia).ToString("yyyy-MM-dd")
            $HorarioConsulta = $Horarios[$Posicao]

            $JaExiste = $ConsultasExistentes | Where-Object {
                [string]$_.pacienteId -eq [string]$Paciente.id -and
                [string]$_.medicoId -eq [string]$Medico.id -and
                $_.data -eq $DataConsulta -and
                $_.horario -eq $HorarioConsulta
            } | Select-Object -First 1

            if (-not $JaExiste) {

                $DadosConsulta = @{
                    pacienteId = [string]$Paciente.id
                    medicoId = [string]$Medico.id
                    data = $DataConsulta
                    horario = $HorarioConsulta
                    status = "Agendada"
                }

                $ConsultaJson = ConvertTo-Json `
                    -InputObject $DadosConsulta `
                    -Depth 3

                $Resultado = Invoke-RestMethod `
                    -Uri "$JsonServerUrl/consultas" `
                    -Method Post `
                    -ContentType "application/json" `
                    -Body $ConsultaJson

                Write-Host "Consulta criada: $($Paciente.nome) - Dr(a). $($Medico.nome) - $DataConsulta $HorarioConsulta" -ForegroundColor Green

                $NovasConsultas++
            }
            else {
                Write-Host "Consulta ja existe: $DataConsulta $HorarioConsulta" -ForegroundColor DarkYellow
                $JaExistentes++
            }

            $Indice++
        }
    }

    # --------------------------------------------------------
    # 5. RESUMO E VALIDACAO
    # --------------------------------------------------------

    $MedicosFinais = Invoke-RestMethod `
        -Uri "$MedProUrl/medicos" `
        -Headers $Headers

    $PacientesFinais = Invoke-RestMethod `
        -Uri "$MedProUrl/pacientes" `
        -Headers $Headers

    $ConsultasFinais = Invoke-RestMethod `
        -Uri "$JsonServerUrl/consultas"

    $ConsultasDemoFinais = @(
        $ConsultasFinais |
        Where-Object {
            $_.data -ge $Amanha.ToString("yyyy-MM-dd")
        }
    )

    $ConsultasInvalidas = @(
        $ConsultasDemoFinais |
        Where-Object {
            $_.pacienteId -is [array] -or
            $_.medicoId -is [array] -or
            [string]::IsNullOrWhiteSpace([string]$_.pacienteId) -or
            [string]::IsNullOrWhiteSpace([string]$_.medicoId)
        }
    )

    if ($ConsultasInvalidas.Count -gt 0) {
        throw "Foram encontradas consultas com IDs invalidos."
    }

    Write-Host ""
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "          CADASTRO CONCLUIDO" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Cyan

    Write-Host "Medicos no MedPro: $($MedicosFinais.Count)"
    Write-Host "Pacientes no MedPro: $($PacientesFinais.Count)"
    Write-Host "Novas consultas criadas: $NovasConsultas"
    Write-Host "Consultas ja existentes: $JaExistentes"
    Write-Host "Total de consultas no JSON Server: $($ConsultasFinais.Count)"
    Write-Host "Consultas futuras verificadas: $($ConsultasDemoFinais.Count)"

    Write-Host ""
    Write-Host "Validacao dos IDs: APROVADA" -ForegroundColor Green
    Write-Host "Os registros antigos foram preservados." -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Cyan
}
catch {
    Write-Host ""
    Write-Host "ERRO: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Confira se MedPro e JSON Server estao em execucao." -ForegroundColor Yellow
}
finally {
    $Senha = $null
    $SenhaSegura = $null
}
