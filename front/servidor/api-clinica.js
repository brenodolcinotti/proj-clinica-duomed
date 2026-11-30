const http = require('http');
const { URL } = require('url');
const smsCore = require('../src/services/smsCore');

const PORTA = Number(process.env.CLINICA_API_PORT || 3001);
const JSON_SERVER = process.env.JSON_SERVER_URL || 'http://127.0.0.1:3000';
const MEDPRO_API = process.env.MEDPRO_API_URL || 'http://127.0.0.1:8080';
const GATEWAY_SMS = process.env.GATEWAY_SMS_URL || 'http://127.0.0.1:3002';

function responder(res, status, dados) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(dados));
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let corpo = '';
    req.on('data', (parte) => {
      corpo += parte;
      if (corpo.length > 100000) {
        reject(new Error('Corpo da requisição muito grande.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(corpo ? JSON.parse(corpo) : {});
      } catch {
        reject(new Error('JSON inválido.'));
      }
    });
    req.on('error', reject);
  });
}

async function buscarJson(url, opcoes = {}) {
  const resposta = await fetch(url, opcoes);
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const erro = new Error(dados.mensagem || dados.message || dados.erro || `Falha HTTP ${resposta.status} em ${url}`);
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}

async function enviarSms(consultaId, tipo, req, res) {
  const autorizacao = req.headers.authorization || '';
  if (!/^Bearer\\s+\\S+$/i.test(autorizacao)) {
    return responder(res, 401, { erro: 'Envie um token Bearer válido do MedPro.' });
  }

  if (!smsCore.TIPOS_SMS.includes(tipo)) {
    return responder(res, 400, { erro: 'Tipo de SMS inválido.' });
  }

  // Consultas permanecem no JSON Server durante esta etapa da integração.
  const consulta = await buscarJson(
    `${JSON_SERVER}/consultas/${encodeURIComponent(consultaId)}`
  );

  // O cadastro de pacientes agora pertence ao MedPro. Esta chamada também
  // valida assinatura e expiração do JWT antes de revelar o telefone.
  const paciente = await buscarJson(
    `${MEDPRO_API}/pacientes/${encodeURIComponent(String(consulta.pacienteId))}`,
    { headers: { Authorization: autorizacao, Accept: 'application/json' } }
  );

  const numero = smsCore.normalizarNumero(paciente.telefone);
  if (!numero) {
    return responder(res, 400, { erro: 'O paciente não possui um telefone válido.' });
  }

  const texto = smsCore.criarTextoSms(tipo, consulta);
  if (!texto) {
    return responder(res, 400, { erro: 'Não foi possível gerar o texto do SMS.' });
  }

  const respostaGateway = await fetch(`${GATEWAY_SMS}/mensagens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ para: numero, texto }),
  });
  const dadosGateway = await respostaGateway.json().catch(() => ({}));

  if (!respostaGateway.ok) {
    return responder(res, respostaGateway.status, {
      erro: dadosGateway.erro || dadosGateway.message || 'Falha no gateway de SMS.',
    });
  }

  return responder(res, 202, {
    id: dadosGateway.id,
    status: dadosGateway.status || 'enfileirada',
    para: numero,
    mensagem: 'Solicitação aceita pelo gateway. A aceitação não confirma entrega.',
  });
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    return responder(res, 200, { status: 'ok', servico: 'api-clinica' });
  }

  const rotaSms = url.pathname.match(/^\\/consultas\\/([^/]+)\\/sms$/);
  if (req.method === 'POST' && rotaSms) {
    try {
      const corpo = await lerCorpo(req);
      return await enviarSms(decodeURIComponent(rotaSms[1]), corpo.tipo, req, res);
    } catch (erro) {
      const status = erro.status === 401 || erro.status === 403
        ? 401
        : erro.status === 404
          ? 404
          : 502;
      console.error('Falha na solicitação SMS:', erro.message);
      return responder(res, status, { erro: erro.message || 'Erro ao solicitar SMS.' });
    }
  }

  return responder(res, 404, { erro: 'Rota não encontrada.' });
});

servidor.listen(PORTA, '0.0.0.0', () => {
  console.log(`API auxiliar DuoMed em http://localhost:${PORTA}`);
  console.log(`JSON Server: ${JSON_SERVER}`);
  console.log(`MedPro: ${MEDPRO_API}`);
  console.log(`Gateway: ${GATEWAY_SMS}`);
});
