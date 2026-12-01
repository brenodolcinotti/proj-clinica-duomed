import { api, BASE_URL, MEDPRO_BASE_URL } from '../services/api';
import { obterToken, limparToken } from '../services/sessao';

jest.mock('../services/sessao', () => ({
  obterToken: jest.fn(),
  limparToken: jest.fn().mockResolvedValue(undefined),
}));

describe('Serviço de API - DuoMed / MedPro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    obterToken.mockResolvedValue('jwt-teste-123');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function resposta(status, corpo) {
    return {
      ok: status >= 200 && status < 300,
      status,
      text: jest.fn().mockResolvedValue(
        corpo === undefined ? '' : JSON.stringify(corpo)
      ),
    };
  }

  test('consultas continuam sendo buscadas no JSON Server', async () => {
    global.fetch.mockResolvedValue(resposta(200, [{ id: '1' }]));

    const resultado = await api.get('/consultas');

    expect(resultado).toEqual([{ id: '1' }]);
    expect(global.fetch).toHaveBeenCalledWith(
      `${BASE_URL}/consultas`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-teste-123',
        }),
      })
    );
  });

  test('pacientes são buscados no MedPro e a resposta paginada é convertida em array', async () => {
    global.fetch.mockResolvedValue(resposta(200, {
      content: [{
        id: 4,
        nome: 'Maria Souza',
        cpf: '12345678901',
        dataNascimento: '1990-04-12',
        endereco: {
          logradouro: 'Rua A',
          bairro: 'Centro',
          cep: '13560000',
          cidade: 'São Carlos',
          uf: 'SP',
          numero: '10',
          complemento: 'Apto 2',
        },
      }],
      totalElements: 1,
      totalPages: 1,
      number: 0,
    }));

    const resultado = await api.get('/pacientes');

    expect(global.fetch).toHaveBeenCalledWith(
      `${MEDPRO_BASE_URL}/pacientes`,
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-teste-123',
        }),
      })
    );
    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({
      id: 4,
      cpf: '12345678901',
      logradouro: 'Rua A',
      cep: '13560000',
      numero: '10',
      complemento: 'Apto 2',
    });
  });

  test('cadastro de paciente converte os campos planos em DTO aninhado do MedPro', async () => {
    global.fetch.mockResolvedValue(resposta(201, {
      id: 8,
      nome: 'João Silva',
      email: 'joao@teste.com',
      telefone: '16999998888',
      cpf: '12345678901',
      dataNascimento: '1990-04-12',
      endereco: {
        logradouro: 'Rua A',
        bairro: 'Centro',
        cep: '13560000',
        cidade: 'São Carlos',
        uf: 'SP',
      },
    }));

    const paciente = {
      nome: 'João Silva',
      email: 'JOAO@TESTE.COM',
      telefone: '16999998888',
      cpf: '123.456.789-01',
      dataNascimento: '1990-04-12',
      logradouro: 'Rua A',
      bairro: 'Centro',
      cep: '13560-000',
      cidade: 'São Carlos',
      uf: 'sp',
      numero: '10',
      complemento: '',
    };

    const resultado = await api.post('/pacientes', paciente);
    const [url, opcoes] = global.fetch.mock.calls[0];
    const corpo = JSON.parse(opcoes.body);

    expect(url).toBe(`${MEDPRO_BASE_URL}/pacientes`);
    expect(corpo).toEqual({
      nome: 'João Silva',
      email: 'joao@teste.com',
      telefone: '16999998888',
      cpf: '12345678901',
      dataNascimento: '1990-04-12',
      endereco: {
        logradouro: 'Rua A',
        bairro: 'Centro',
        cep: '13560000',
        cidade: 'São Carlos',
        uf: 'SP',
        numero: '10',
        complemento: '',
      },
    });
    expect(resultado.id).toBe(8);
  });

  test('cadastro de médico normaliza CRM e traduz especialidade para enum', async () => {
    global.fetch.mockResolvedValue(resposta(201, {
      id: 3,
      nome: 'Dra. Ana',
      especialidade: 'CARDIOLOGIA',
      crm: '12345',
      endereco: { logradouro: 'Rua A', bairro: 'Centro', cep: '13560000', cidade: 'São Carlos', uf: 'SP' },
    }));

    await api.post('/medicos', {
      nome: 'Dra. Ana',
      email: 'ANA@TESTE.COM',
      telefone: '16999998888',
      crm: '12.345/SP',
      especialidade: 'Cardiologista',
      logradouro: 'Rua A',
      bairro: 'Centro',
      cep: '13560-000',
      cidade: 'São Carlos',
      uf: 'sp',
    });

    const [url, opcoes] = global.fetch.mock.calls[0];
    const corpo = JSON.parse(opcoes.body);
    expect(url).toBe(`${MEDPRO_BASE_URL}/medicos`);
    expect(corpo.crm).toBe('12345');
    expect(corpo.especialidade).toBe('CARDIOLOGIA');
    expect(corpo.endereco.cep).toBe('13560000');
  });

  test('deve marcar sessão expirada quando o MedPro responder 401', async () => {
    global.fetch.mockResolvedValue(resposta(401, { mensagem: 'Autenticação obrigatória.' }));

    await expect(api.get('/pacientes')).rejects.toMatchObject({
      name: 'SessaoExpirada',
      status: 401,
    });
    expect(limparToken).toHaveBeenCalledTimes(1);
  });

  test('DELETE aceita resposta 204 sem corpo', async () => {
    global.fetch.mockResolvedValue(resposta(204));

    const resultado = await api.remover('/pacientes/8');

    expect(resultado).toBeNull();
  });

  test('erro de rede informa qual servidor não foi alcançado', async () => {
    global.fetch.mockRejectedValue(new TypeError('Network request failed'));

    await expect(api.get('/pacientes')).rejects.toThrow(
      `Não foi possível conectar a ${MEDPRO_BASE_URL}`
    );
  });
});
