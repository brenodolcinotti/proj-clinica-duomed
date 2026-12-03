
import React from 'react';

import {
  render,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react-native';

import SinaisVitais from '../screens/SinaisVitais/SinaisVitais';
import criarServicoBle from '../services/bluetooth';

jest.mock('../services/bluetooth', () => ({
  __esModule: true,
  default: jest.fn(),
  BLE_MODO_SIMULADO: true,
}));

describe('Tela de Sinais Vitais - Falhas Bluetooth', () => {
  let callbacks;
  let servicoBle;
  let navigation;

  beforeEach(() => {
    jest.clearAllMocks();

    callbacks = {};

    servicoBle = {
      solicitarPermissoes: jest.fn().mockResolvedValue(true),

      procurar: jest.fn((aoEncontrar, aoTerminar, aoErro) => {
        callbacks.aoEncontrar = aoEncontrar;
        callbacks.aoTerminar = aoTerminar;
        callbacks.aoErroBusca = aoErro;
      }),

      pararBusca: jest.fn(),

      conectar: jest.fn().mockResolvedValue(true),

      monitorarFrequencia: jest.fn((aoReceber, aoErrar) => {
        callbacks.aoReceber = aoReceber;
        callbacks.aoErrar = aoErrar;
      }),

      desconectar: jest.fn().mockResolvedValue(undefined),
    };

    criarServicoBle.mockReturnValue(servicoBle);

    navigation = {
      addListener: jest.fn(() => jest.fn()),
      navigate: jest.fn(),
    };
  });

  test('deve informar quando nenhum equipamento Bluetooth for encontrado', async () => {
    const tela = await render(
      <SinaisVitais navigation={navigation} />
    );

    await fireEvent.press(
      tela.getByText(/Procurar equipamentos/)
    );

    await waitFor(() => {
      expect(servicoBle.procurar).toHaveBeenCalled();
    });

    await act(async () => {
      callbacks.aoTerminar();
    });

    expect(
      tela.getByText(
        'Nenhum equipamento encontrado. Verifique o aparelho e o Bluetooth. Você também pode digitar os valores manualmente.'
      )
    ).toBeTruthy();

    expect(tela.getByText('Digitar')).toBeTruthy();
  });

  test('deve exibir mensagem quando ocorrer falha ao conectar ao equipamento', async () => {
    servicoBle.conectar.mockRejectedValue(
      new Error('Falha na conexão Bluetooth.')
    );

    const tela = await render(
      <SinaisVitais navigation={navigation} />
    );

    await fireEvent.press(
      tela.getByText(/Procurar equipamentos/)
    );

    await waitFor(() => {
      expect(servicoBle.procurar).toHaveBeenCalled();
    });

    await act(async () => {
      callbacks.aoEncontrar({
        id: 'TESTE-001',
        name: 'Oxímetro de teste',
      });

      callbacks.aoTerminar();
    });

    await fireEvent.press(
      tela.getByLabelText('Conectar a Oxímetro de teste')
    );

    await waitFor(() => {
      expect(
        tela.getByText('Falha na conexão Bluetooth.')
      ).toBeTruthy();
    });

    expect(servicoBle.desconectar).toHaveBeenCalled();

    expect(tela.getByText('Digitar')).toBeTruthy();
  });

  test('deve encerrar a conexão e informar quando o Bluetooth for interrompido', async () => {
    const tela = await render(
      <SinaisVitais navigation={navigation} />
    );

    await fireEvent.press(
      tela.getByText(/Procurar equipamentos/)
    );

    await waitFor(() => {
      expect(servicoBle.procurar).toHaveBeenCalled();
    });

    await act(async () => {
      callbacks.aoEncontrar({
        id: 'TESTE-002',
        name: 'Monitor cardíaco de teste',
      });

      callbacks.aoTerminar();
    });

    await fireEvent.press(
      tela.getByLabelText('Conectar a Monitor cardíaco de teste')
    );

    await waitFor(() => {
      expect(
        servicoBle.monitorarFrequencia
      ).toHaveBeenCalled();
    });

    await act(async () => {
      callbacks.aoErrar(
        new Error('A conexão foi perdida durante a leitura.')
      );
    });

    await waitFor(() => {
      expect(
        tela.getByText('A conexão foi perdida durante a leitura.')
      ).toBeTruthy();
    });

    expect(servicoBle.desconectar).toHaveBeenCalled();

    expect(tela.getByText('Digitar')).toBeTruthy();
  });

  test('deve permitir acessar a digitação manual após uma busca sem dispositivos', async () => {
    const tela = await render(
      <SinaisVitais navigation={navigation} />
    );

    await fireEvent.press(
      tela.getByText(/Procurar equipamentos/)
    );

    await waitFor(() => {
      expect(servicoBle.procurar).toHaveBeenCalled();
    });

    await act(async () => {
      callbacks.aoTerminar();
    });

    await fireEvent.press(
      tela.getByText('Digitar')
    );

    expect(navigation.navigate).toHaveBeenCalledWith(
      'SinaisVitaisManual'
    );
  });
});
