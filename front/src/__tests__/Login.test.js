
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

import Login from '../screens/Login/Login';
import { api } from '../services/api';

import {
  salvarToken,
  obterToken,
  obterPreferenciaBiometria,
  salvarPreferenciaBiometria,
} from '../services/sessao';

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn().mockResolvedValue(false),
  isEnrolledAsync: jest.fn().mockResolvedValue(false),
  authenticateAsync: jest.fn(),
}));

jest.mock('../services/api', () => ({
  api: {
    post: jest.fn(),
  },
}));

jest.mock('../services/sessao', () => ({
  salvarToken: jest.fn().mockResolvedValue(undefined),
  obterToken: jest.fn().mockResolvedValue(null),
  salvarPreferenciaBiometria: jest.fn().mockResolvedValue(undefined),
  obterPreferenciaBiometria: jest.fn().mockResolvedValue(false),
}));

describe('Login DuoMed usando autenticação JWT MedPro', () => {
  const navigation = {
    reset: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    api.post.mockResolvedValue({
      token: 'jwt-real-de-teste',
    });

    LocalAuthentication.hasHardwareAsync.mockResolvedValue(false);
    LocalAuthentication.isEnrolledAsync.mockResolvedValue(false);

    LocalAuthentication.authenticateAsync.mockResolvedValue({
      success: false,
      error: 'authentication_failed',
    });

    obterPreferenciaBiometria.mockResolvedValue(false);
    obterToken.mockResolvedValue(null);
  });

  test('exibe os campos de login e o botão de primeiro acesso', async () => {
    const tela = await render(
      <Login navigation={navigation} />
    );

    expect(tela.getByTestId('tela-login')).toBeTruthy();
    expect(tela.getByTestId('campo-email')).toBeTruthy();
    expect(tela.getByTestId('campo-senha')).toBeTruthy();
    expect(tela.getByTestId('botao-entrar')).toBeTruthy();
    expect(tela.getByTestId('botao-primeiro-acesso')).toBeTruthy();
  });

  test('não envia requisição quando e-mail ou senha estão vazios', async () => {
    const alerta = jest
      .spyOn(Alert, 'alert')
      .mockImplementation(() => {});

    try {
      const tela = await render(
        <Login navigation={navigation} />
      );

      await fireEvent.press(
        tela.getByTestId('botao-entrar')
      );

      expect(alerta).toHaveBeenCalledWith(
        'Atenção',
        'Informe o e-mail e a senha.'
      );

      expect(api.post).not.toHaveBeenCalled();
    } finally {
      alerta.mockRestore();
    }
  });

  test('autentica no MedPro e armazena o JWT retornado', async () => {
    const tela = await render(
      <Login navigation={navigation} />
    );

    await fireEvent.changeText(
      tela.getByTestId('campo-email'),
      '  TESTE@DUOMED.COM '
    );

    await fireEvent.changeText(
      tela.getByTestId('campo-senha'),
      'SenhaForte123'
    );

    await fireEvent.press(
      tela.getByTestId('botao-entrar')
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/login', {
        login: 'teste@duomed.com',
        senha: 'SenhaForte123',
      });

      expect(salvarToken).toHaveBeenCalledWith(
        'jwt-real-de-teste'
      );

      expect(navigation.reset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Menu' }],
      });
    });
  });

  test('não cria uma sessão local quando a API rejeita as credenciais', async () => {
    const alerta = jest
      .spyOn(Alert, 'alert')
      .mockImplementation(() => {});

    api.post.mockRejectedValue(
      new Error('Login ou senha inválidos.')
    );

    try {
      const tela = await render(
        <Login navigation={navigation} />
      );

      await fireEvent.changeText(
        tela.getByTestId('campo-email'),
        'teste@duomed.com'
      );

      await fireEvent.changeText(
        tela.getByTestId('campo-senha'),
        'senha-errada'
      );

      await fireEvent.press(
        tela.getByTestId('botao-entrar')
      );

      await waitFor(() => {
        expect(alerta).toHaveBeenCalledWith(
          'Não foi possível entrar',
          'Login ou senha inválidos.'
        );
      });

      expect(salvarToken).not.toHaveBeenCalled();
      expect(navigation.reset).not.toHaveBeenCalled();
    } finally {
      alerta.mockRestore();
    }
  });

  test('exige senha com no mínimo oito caracteres para o primeiro acesso', async () => {
    const alerta = jest
      .spyOn(Alert, 'alert')
      .mockImplementation(() => {});

    try {
      const tela = await render(
        <Login navigation={navigation} />
      );

      await fireEvent.changeText(
        tela.getByTestId('campo-email'),
        'admin@duomed.com'
      );

      await fireEvent.changeText(
        tela.getByTestId('campo-senha'),
        '1234567'
      );

      await fireEvent.press(
        tela.getByTestId('botao-primeiro-acesso')
      );

      expect(alerta).toHaveBeenCalledWith(
        'Senha fraca',
        'A senha do acesso inicial precisa ter pelo menos 8 caracteres.'
      );

      expect(api.post).not.toHaveBeenCalled();
    } finally {
      alerta.mockRestore();
    }
  });

  test('exibe biometria apenas com preferência, hardware, biometria cadastrada e JWT salvo', async () => {
    obterPreferenciaBiometria.mockResolvedValue(true);
    obterToken.mockResolvedValue('jwt-armazenado');

    LocalAuthentication.hasHardwareAsync.mockResolvedValue(true);
    LocalAuthentication.isEnrolledAsync.mockResolvedValue(true);

    const tela = await render(
      <Login navigation={navigation} />
    );

    await waitFor(() => {
      expect(
        tela.getByTestId('botao-biometria')
      ).toBeTruthy();
    });
  });

  test('biometria só permite entrar quando há token JWT armazenado', async () => {
    obterPreferenciaBiometria.mockResolvedValue(true);
    obterToken.mockResolvedValue('jwt-armazenado');

    LocalAuthentication.hasHardwareAsync.mockResolvedValue(true);
    LocalAuthentication.isEnrolledAsync.mockResolvedValue(true);

    LocalAuthentication.authenticateAsync.mockResolvedValue({
      success: true,
    });

    const tela = await render(
      <Login navigation={navigation} />
    );

    await waitFor(() => {
      expect(
        tela.getByTestId('botao-biometria')
      ).toBeTruthy();
    });

    await fireEvent.press(
      tela.getByTestId('botao-biometria')
    );

    await waitFor(() => {
      expect(navigation.reset).toHaveBeenCalledWith({
        index: 0,
        routes: [{ name: 'Menu' }],
      });
    });

    expect(salvarPreferenciaBiometria).not.toHaveBeenCalled();
  });
});
