
import React from 'react';

import {
  render,
  fireEvent,
  waitFor,
} from '@testing-library/react-native';

import { Alert } from 'react-native';
import MedicoForm from '../components/MedicoForm';

jest.mock('@react-native-picker/picker', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');

  const Picker = ({ children, onValueChange }) => (
    <View>
      {React.Children.map(children, child =>
        child ? (
          <TouchableOpacity
            testID={`opcao-${child.props.value}`}
            onPress={() => onValueChange(child.props.value)}
          >
            <Text>{child.props.label}</Text>
          </TouchableOpacity>
        ) : null
      )}
    </View>
  );

  Picker.Item = () => null;

  return { Picker };
});

jest.mock('../services/viacep', () => ({
  consultarCep: jest.fn(),
}));

describe('Formulário de médicos ligado ao MedPro', () => {
  const navigation = {
    goBack: jest.fn(),
  };

  const onSave = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    onSave.mockResolvedValue(undefined);
  });

  test('envia CRM numérico e endereço completo para o serviço de cadastro', async () => {
    const alerta = jest
      .spyOn(Alert, 'alert')
      .mockImplementation(() => {});

    try {
      const tela = await render(
        <MedicoForm
          onSave={onSave}
          navigation={navigation}
        />
      );

      await fireEvent.press(
        tela.getByTestId('opcao-Cardiologia')
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Nome do médico'),
        'Dra. Ana Silva'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('12345'),
        '12345'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('medico@clinica.com'),
        'ana@clinica.com'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('+5516999998888'),
        '16999998888'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('13560000'),
        '13560000'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Rua, avenida'),
        'Rua das Flores'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('100'),
        '100'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Sala, bloco etc.'),
        'Sala 5'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Bairro'),
        'Centro'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Cidade'),
        'São Carlos'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('SP'),
        'SP'
      );

      await fireEvent.press(
        tela.getByText('Cadastrar médico')
      );

      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith({
          nome: 'Dra. Ana Silva',
          especialidade: 'Cardiologia',
          crm: '12345',
          email: 'ana@clinica.com',
          telefone: '16999998888',
          cep: '13560000',
          logradouro: 'Rua das Flores',
          numero: '100',
          complemento: 'Sala 5',
          bairro: 'Centro',
          cidade: 'São Carlos',
          uf: 'SP',
        });
      });

      expect(alerta).toHaveBeenCalledWith(
        'Sucesso',
        'Médico salvo no MedPro.',
        expect.any(Array)
      );
    } finally {
      alerta.mockRestore();
    }
  });

  test('não permite salvar CRM fora do intervalo aceito pela API', async () => {
    const alerta = jest
      .spyOn(Alert, 'alert')
      .mockImplementation(() => {});

    try {
      const tela = await render(
        <MedicoForm
          onSave={onSave}
          navigation={navigation}
        />
      );

      await fireEvent.press(
        tela.getByTestId('opcao-Cardiologia')
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Nome do médico'),
        'Dra. Ana Silva'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('12345'),
        '123'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('medico@clinica.com'),
        'ana@clinica.com'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('+5516999998888'),
        '1699998888'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('13560000'),
        '13560000'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Rua, avenida'),
        'Rua das Flores'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Bairro'),
        'Centro'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('Cidade'),
        'São Carlos'
      );

      await fireEvent.changeText(
        tela.getByPlaceholderText('SP'),
        'SP'
      );

      await fireEvent.press(
        tela.getByText('Cadastrar médico')
      );

      expect(alerta).toHaveBeenCalledWith(
        'Dados obrigatórios',
        expect.stringContaining('CRM com 4 a 6 números')
      );

      expect(onSave).not.toHaveBeenCalled();
    } finally {
      alerta.mockRestore();
    }
  });
});
