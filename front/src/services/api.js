import { obterToken, limparToken } from './sessao';

// URLs separadas: JSON Server continua atendendo consultas, horários e sinais vitais.
// O MedPro atende login, médicos e pacientes.
const HOST = process.env.EXPO_PUBLIC_API_HOST || '10.0.0.210';

export const BASE_URL =
  process.env.EXPO_PUBLIC_JSON_SERVER_URL || `http://${HOST}:3000`;

export const MEDPRO_BASE_URL =
  process.env.EXPO_PUBLIC_MEDPRO_URL || `http://${HOST}:8080`;

export const CLINICA_API_URL =
  process.env.EXPO_PUBLIC_CLINICA_API_URL || `http://${HOST}:3001`;

const rotasMedPro = [
  '/login',
  '/usuarios/bootstrap',
  '/pacientes',
  '/medicos',
];

function usarMedPro(endpoint) {
  return rotasMedPro.some((rota) =>
    endpoint === rota || endpoint.startsWith(`${rota}/`) ||
    endpoint.startsWith(`${rota}?`)
  );
}

function apenasNumeros(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

const especialidades = {
  CARDIOLOGIA: 'Cardiologia',
  DERMATOLOGIA: 'Dermatologia',
  GINECOLOGIA: 'Ginecologia',
  ORTOPEDIA: 'Ortopedia',
};

function converterEspecialidade(valor) {
  const texto = String(valor ?? '').trim().toLocaleUpperCase('pt-BR');
  const semAcentos = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const mapa = {
    CARDIOLOGISTA: 'CARDIOLOGIA',
    CARDIOLOGIA: 'CARDIOLOGIA',
    DERMATOLOGISTA: 'DERMATOLOGIA',
    DERMATOLOGIA: 'DERMATOLOGIA',
    GINECOLOGISTA: 'GINECOLOGIA',
    GINECOLOGIA: 'GINECOLOGIA',
    ORTOPEDISTA: 'ORTOPEDIA',
    ORTOPEDIA: 'ORTOPEDIA',
  };
  const resultado = mapa[semAcentos];
  if (!resultado) {
    throw new Error(
      'Especialidade não suportada pelo MedPro. Escolha Cardiologia, Dermatologia, Ginecologia ou Ortopedia.'
    );
  }
  return resultado;
}

function enderecoParaApi(dados) {
  const endereco = dados.endereco && typeof dados.endereco === 'object'
    ? dados.endereco
    : dados;

  return {
    logradouro: String(endereco.logradouro ?? '').trim(),
    bairro: String(endereco.bairro ?? '').trim(),
    cep: apenasNumeros(endereco.cep),
    cidade: String(endereco.cidade ?? '').trim(),
    uf: String(endereco.uf ?? '').trim().toUpperCase(),
    numero: String(endereco.numero ?? '').trim(),
    complemento: String(endereco.complemento ?? '').trim(),
  };
}

function pacienteParaApi(dados) {
  return {
    nome: String(dados.nome ?? '').trim(),
    email: String(dados.email ?? '').trim().toLowerCase(),
    telefone: String(dados.telefone ?? '').trim(),
    cpf: apenasNumeros(dados.cpf),
    dataNascimento: dados.dataNascimento || null,
    endereco: enderecoParaApi(dados),
  };
}

function pacienteDoApi(dados) {
  const endereco = dados.endereco || {};
  return {
    ...dados,
    cpf: dados.cpf || '',
    dataNascimento: dados.dataNascimento || '',
    cep: endereco.cep || '',
    logradouro: endereco.logradouro || '',
    bairro: endereco.bairro || '',
    cidade: endereco.cidade || '',
    uf: endereco.uf || '',
    numero: endereco.numero || '',
    complemento: endereco.complemento || '',
  };
}

function medicoParaApi(dados) {
  return {
    nome: String(dados.nome ?? '').trim(),
    email: String(dados.email ?? '').trim().toLowerCase(),
    telefone: String(dados.telefone ?? '').trim(),
    // O backend armazena o CRM numérico sem UF, com até seis dígitos.
    crm: apenasNumeros(dados.crm),
    especialidade: converterEspecialidade(dados.especialidade),
    endereco: enderecoParaApi(dados),
  };
}

function medicoDoApi(dados) {
  const endereco = dados.endereco || {};
  return {
    ...dados,
    crm: dados.crm || '',
    especialidade: especialidades[dados.especialidade] || dados.especialidade,
    fotoUri: null, // URI local do celular não é compartilhável nem fica no banco.
    cep: endereco.cep || '',
    logradouro: endereco.logradouro || '',
    bairro: endereco.bairro || '',
    cidade: endereco.cidade || '',
    uf: endereco.uf || '',
    numero: endereco.numero || '',
    complemento: endereco.complemento || '',
  };
}

function mensagemDeErro(resposta, dados) {
  if (resposta.status === 401) {
    const erro = new Error('Sessão expirada ou credenciais inválidas. Faça login novamente.');
    erro.name = 'SessaoExpirada';
    erro.status = 401;
    return erro;
  }

  let mensagem = dados?.mensagem || dados?.message || dados?.erro;
  if (Array.isArray(dados)) {
    mensagem = dados.map((item) =>
      [item.campo, item.mensagem].filter(Boolean).join(': ')
    ).join('\n');
  }
  if (!mensagem && dados?.errors) {
    mensagem = Object.values(dados.errors).flat().join('\n');
  }

  const erro = new Error(
    mensagem || `Erro na API (HTTP ${resposta.status}).`
  );
  erro.status = resposta.status;
  return erro;
}

async function requisicao(endpoint, opcoes = {}) {
  const base = usarMedPro(endpoint) ? MEDPRO_BASE_URL : BASE_URL;
  const url = `${base}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const token = endpoint.startsWith('/login') ||
    endpoint.startsWith('/usuarios/bootstrap')
    ? null
    : await obterToken();

  let resposta;
  try {
    resposta = await fetch(url, {
      ...opcoes,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opcoes.headers || {}),
      },
    });
  } catch (erro) {
    const falha = new Error(
      `Não foi possível conectar a ${base}. Verifique se o servidor está ativo, se o IP está correto e se o celular e o computador estão na mesma rede.`
    );
    falha.cause = erro;
    throw falha;
  }

  const texto = resposta.status === 204 ? '' : await resposta.text();
  let dados = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = { mensagem: texto };
    }
  }

  if (!resposta.ok) {\n    if (resposta.status === 401) {\n      try {\n        await limparToken();\n      } catch (erroLimpeza) {\n        // A resposta 401 continua sendo propagada mesmo se a limpeza local falhar.\n      }\n    }\n    throw mensagemDeErro(resposta, dados);\n  }
  return dados;
}

function mapearResposta(endpoint, dados) {
  if (dados == null) return dados;
  if (endpoint.startsWith('/pacientes')) {
    if (Array.isArray(dados)) return dados.map(pacienteDoApi);
    if (Array.isArray(dados.content)) {
      return dados.content.map(pacienteDoApi);
    }
    if (dados.id != null) return pacienteDoApi(dados);
  }
  if (endpoint.startsWith('/medicos')) {
    if (Array.isArray(dados)) return dados.map(medicoDoApi);
    if (Array.isArray(dados.content)) {
      return dados.content.map(medicoDoApi);
    }
    if (dados.id != null) return medicoDoApi(dados);
  }
  return dados;
}

const api = {
  get: async (endpoint, opcoes = {}) => {
    const dados = await requisicao(endpoint, opcoes);
    return mapearResposta(endpoint, dados);
  },

  post: async (endpoint, dados) => {
    let corpo = dados;
    if (endpoint === '/pacientes') corpo = pacienteParaApi(dados);
    if (endpoint === '/medicos') corpo = medicoParaApi(dados);
    const resposta = await requisicao(endpoint, {
      method: 'POST',
      body: JSON.stringify(corpo),
    });
    return mapearResposta(endpoint, resposta);
  },

  put: async (endpoint, dados) => {
    let corpo = dados;
    if (endpoint.startsWith('/pacientes/')) corpo = pacienteParaApi(dados);
    if (endpoint.startsWith('/medicos/')) corpo = medicoParaApi(dados);
    const resposta = await requisicao(endpoint, {
      method: 'PUT',
      body: JSON.stringify(corpo),
    });
    return mapearResposta(endpoint, resposta);
  },

  remover: (endpoint) =>
    requisicao(endpoint, { method: 'DELETE' }),
};

export { api };
