
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { consultarCep } from '../services/viacep';

export default function PacienteForm({
  pacienteInicial,
  onSave,
  navigation,
}) {
  // Dados pessoais
  const [nome, setNome] = useState(pacienteInicial?.nome || '');
  const [cpf, setCpf] = useState(pacienteInicial?.cpf || '');
  const [dataNascimento, setDataNascimento] = useState(
    pacienteInicial?.dataNascimento || ''
  );
  const [telefone, setTelefone] = useState(
    pacienteInicial?.telefone || ''
  );
  const [email, setEmail] = useState(
    pacienteInicial?.email || ''
  );

  // Endereço
  const [cep, setCep] = useState(pacienteInicial?.cep || '');
  const [logradouro, setLogradouro] = useState(
    pacienteInicial?.logradouro || ''
  );
  const [bairro, setBairro] = useState(
    pacienteInicial?.bairro || ''
  );
  const [cidade, setCidade] = useState(
    pacienteInicial?.cidade || ''
  );
  const [uf, setUf] = useState(pacienteInicial?.uf || '');

  // Carregamento
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Consulta o ViaCEP ao sair do campo CEP
  const handleCepBlur = async () => {
    const cepLimpo = cep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      return;
    }

    setConsultandoCep(true);

    try {
      const endereco = await consultarCep(cepLimpo);

      setLogradouro(endereco.logradouro);
      setBairro(endereco.bairro);
      setCidade(endereco.cidade);
      setUf(endereco.uf);
    } catch (error) {
      console.error('Erro ao consultar ViaCEP:', error);

      Alert.alert(
        'Consulta de CEP',
        error.message ||
          'Não foi possível consultar o CEP. Você pode preencher o endereço manualmente.'
      );
    } finally {
      setConsultandoCep(false);
    }
  };

  // Salva o paciente
  const handleSubmit = async () => {
    if (!nome || !cpf) {
      Alert.alert(
        'Atenção',
        'Preencha os campos obrigatórios: Nome e CPF.'
      );

      return;
    }

    setSalvando(true);

    try {
      const formData = {
        nome,
        cpf,
        dataNascimento,
        telefone,
        email,
        cep,
        logradouro,
        bairro,
        cidade,
        uf,
      };

      await onSave(formData);

      Alert.alert(
        'Sucesso',
        'Paciente salvo com sucesso!'
      );

      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar o paciente.'
      );
    } finally {
      setSalvando(false);
    }
  };

  const campo = (
    titulo,
    valor,
    alterar,
    placeholder,
    opcoes = {}
  ) => (
    <View style={styles.campoContainer}>
      <Text style={styles.label}>
        {titulo}
        {opcoes.obrigatorio ? (
          <Text style={styles.obrigatorio}> *</Text>
        ) : null}
      </Text>

      <TextInput
        style={[
          styles.input,
          opcoes.multiline && styles.inputMultiline,
        ]}
        value={valor}
        onChangeText={alterar}
        placeholder={placeholder}
        placeholderTextColor="#9AA8B7"
        keyboardType={opcoes.keyboardType || 'default'}
        autoCapitalize={opcoes.autoCapitalize || 'sentences'}
        maxLength={opcoes.maxLength}
        multiline={opcoes.multiline || false}
        textAlignVertical={opcoes.multiline ? 'top' : 'center'}
        onBlur={opcoes.onBlur}
        editable={!salvando}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.form}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cabecalho}>
          <View style={styles.iconeCabecalho}>
            <Text style={styles.iconeCabecalhoTexto}>P</Text>
          </View>

          <Text style={styles.titulo}>
            {pacienteInicial ? 'Editar paciente' : 'Novo paciente'}
          </Text>

          <Text style={styles.subtitulo}>
            {pacienteInicial
              ? 'Atualize as informações cadastrais do paciente.'
              : 'Preencha as informações para cadastrar um novo paciente.'}
          </Text>

          <Text style={styles.indicacao}>
            <Text style={styles.obrigatorio}>*</Text> Campos obrigatórios
          </Text>
        </View>

        {/* DADOS PESSOAIS */}
        <View style={styles.card}>
          <View style={styles.cabecalhoCard}>
            <View style={styles.numeroSecao}>
              <Text style={styles.numeroSecaoTexto}>01</Text>
            </View>

            <View style={styles.tituloSecaoContainer}>
              <Text style={styles.tituloCard}>Dados pessoais</Text>
              <Text style={styles.descricaoCard}>
                Identificação do paciente
              </Text>
            </View>
          </View>

          {campo(
            'Nome completo',
            nome,
            setNome,
            'Digite o nome completo',
            { obrigatorio: true }
          )}

          {campo(
            'CPF',
            cpf,
            setCpf,
            'Ex.: 111.111.111-11',
            {
              obrigatorio: true,
              keyboardType: 'numeric',
            }
          )}

          {campo(
            'Data de nascimento',
            dataNascimento,
            setDataNascimento,
            'Ex.: 1990-04-12'
          )}
        </View>

        {/* CONTATO */}
        <View style={styles.card}>
          <View style={styles.cabecalhoCard}>
            <View style={styles.numeroSecao}>
              <Text style={styles.numeroSecaoTexto}>02</Text>
            </View>

            <View style={styles.tituloSecaoContainer}>
              <Text style={styles.tituloCard}>Contato</Text>
              <Text style={styles.descricaoCard}>
                Informações para comunicação
              </Text>
            </View>
          </View>

          {campo(
            'Telefone',
            telefone,
            setTelefone,
            'Ex.: (31) 91111-1111',
            { keyboardType: 'phone-pad' }
          )}

          {campo(
            'E-mail',
            email,
            setEmail,
            'paciente@exemplo.com',
            {
              keyboardType: 'email-address',
              autoCapitalize: 'none',
            }
          )}
        </View>

        {/* ENDEREÇO */}
        <View style={styles.card}>
          <View style={styles.cabecalhoCard}>
            <View style={styles.numeroSecao}>
              <Text style={styles.numeroSecaoTexto}>03</Text>
            </View>

            <View style={styles.tituloSecaoContainer}>
              <Text style={styles.tituloCard}>Endereço</Text>
              <Text style={styles.descricaoCard}>
                Localização e dados residenciais
              </Text>
            </View>
          </View>

          {campo(
            'CEP',
            cep,
            setCep,
            'Ex.: 13560-042',
            {
              keyboardType: 'numeric',
              maxLength: 9,
              onBlur: handleCepBlur,
            }
          )}

          {consultandoCep ? (
            <View style={styles.carregando}>
              <ActivityIndicator
                size="small"
                color="#087E75"
              />

              <Text style={styles.textoCarregando}>
                Consultando endereço...
              </Text>
            </View>
          ) : (
            <Text style={styles.ajudaCep}>
              Informe o CEP para preencher o endereço automaticamente.
            </Text>
          )}

          {campo(
            'Logradouro',
            logradouro,
            setLogradouro,
            'Rua, avenida, etc.'
          )}

          {campo(
            'Bairro',
            bairro,
            setBairro,
            'Digite o bairro'
          )}

          {campo(
            'Cidade',
            cidade,
            setCidade,
            'Digite a cidade'
          )}

          {campo(
            'UF',
            uf,
            setUf,
            'Ex.: SP',
            {
              maxLength: 2,
              autoCapitalize: 'characters',
            }
          )}
        </View>

        {/* BOTÕES */}
        <View style={styles.acoes}>
          <TouchableOpacity
            style={[
              styles.botaoSalvar,
              (salvando || consultandoCep) && styles.botaoDesativado,
            ]}
            onPress={handleSubmit}
            disabled={salvando || consultandoCep}
            accessibilityRole="button"
          >
            {salvando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoSalvarTexto}>
                {pacienteInicial
                  ? 'Salvar alterações'
                  : 'Cadastrar paciente'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoCancelar}
            onPress={() => navigation.goBack()}
            disabled={salvando}
            accessibilityRole="button"
          >
            <Text style={styles.botaoCancelarTexto}>
              Cancelar
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.rodape}>
          DuoMed · Gestão de pacientes
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  form: {
    flex: 1,
  },

  conteudo: {
    padding: 18,
    paddingBottom: 40,
  },

  cabecalho: {
    backgroundColor: '#173B61',
    borderRadius: 20,
    padding: 22,
    marginBottom: 20,
  },

  iconeCabecalho: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#28547D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  iconeCabecalhoTexto: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#D6E5F4',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },

  indicacao: {
    color: '#D6E5F4',
    fontSize: 12,
    marginTop: 15,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2EAF2',
    elevation: 2,
    shadowColor: '#173B61',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
  },

  cabecalhoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  numeroSecao: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  numeroSecaoTexto: {
    color: '#173B61',
    fontSize: 13,
    fontWeight: 'bold',
  },

  tituloSecaoContainer: {
    flex: 1,
  },

  tituloCard: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
  },

  descricaoCard: {
    color: '#8795A5',
    fontSize: 12,
    marginTop: 3,
  },

  campoContainer: {
    marginBottom: 15,
  },

  label: {
    color: '#344B62',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 7,
  },

  obrigatorio: {
    color: '#D04444',
    fontWeight: 'bold',
  },

  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE5EE',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: '#263B50',
    minHeight: 48,
  },

  inputMultiline: {
    minHeight: 90,
  },

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF5F4',
    padding: 11,
    borderRadius: 10,
    marginBottom: 14,
  },

  textoCarregando: {
    marginLeft: 9,
    fontSize: 12,
    color: '#087E75',
    fontWeight: '600',
  },

  ajudaCep: {
    color: '#8795A5',
    fontSize: 11,
    marginTop: -7,
    marginBottom: 14,
  },

  acoes: {
    marginTop: 5,
  },

  botaoSalvar: {
    backgroundColor: '#173B61',
    minHeight: 53,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    elevation: 2,
  },

  botaoDesativado: {
    opacity: 0.55,
  },

  botaoSalvarTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  botaoCancelar: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  botaoCancelarTexto: {
    color: '#52677D',
    fontSize: 14,
    fontWeight: '600',
  },

  rodape: {
    color: '#A0ADBA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 18,
  },
});
