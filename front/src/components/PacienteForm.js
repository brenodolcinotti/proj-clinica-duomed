import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { consultarCep } from '../services/viacep';

export default function PacienteForm({ pacienteInicial, onSave, navigation }) {
  const [nome, setNome] = useState(pacienteInicial?.nome || '');
  const [cpf, setCpf] = useState(pacienteInicial?.cpf || '');
  const [dataNascimento, setDataNascimento] = useState(pacienteInicial?.dataNascimento || '');
  const [telefone, setTelefone] = useState(pacienteInicial?.telefone || '');
  const [email, setEmail] = useState(pacienteInicial?.email || '');
  const [cep, setCep] = useState(pacienteInicial?.cep || '');
  const [logradouro, setLogradouro] = useState(pacienteInicial?.logradouro || '');
  const [numero, setNumero] = useState(pacienteInicial?.numero || '');
  const [complemento, setComplemento] = useState(pacienteInicial?.complemento || '');
  const [bairro, setBairro] = useState(pacienteInicial?.bairro || '');
  const [cidade, setCidade] = useState(pacienteInicial?.cidade || '');
  const [uf, setUf] = useState(pacienteInicial?.uf || '');
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const handleCepBlur = async () => {
    const limpo = cep.replace(/\\D/g, '');
    if (limpo.length !== 8) return;
    setConsultandoCep(true);
    try {
      const dados = await consultarCep(limpo);
      setLogradouro(dados.logradouro || '');
      setBairro(dados.bairro || '');
      setCidade(dados.cidade || '');
      setUf((dados.uf || '').toUpperCase());
    } catch (erro) {
      Alert.alert('Consulta de CEP', erro.message || 'Não foi possível consultar o CEP. Preencha o endereço manualmente.');
    } finally {
      setConsultandoCep(false);
    }
  };

  const salvar = async () => {
    const cpfLimpo = cpf.replace(/\\D/g, '');
    const cepLimpo = cep.replace(/\\D/g, '');
    const obrigatorios = [nome, email, telefone, logradouro, bairro, cidade, uf];
    if (obrigatorios.some((valor) => !String(valor || '').trim()) ||
        cpfLimpo.length !== 11 || cepLimpo.length !== 8) {
      Alert.alert(
        'Dados obrigatórios',
        'Preencha nome, e-mail, telefone e endereço completo. CPF precisa ter 11 dígitos e CEP, 8 dígitos.'
      );
      return;
    }
    if (dataNascimento && !/^\\d{4}-\\d{2}-\\d{2}$/.test(dataNascimento)) {
      Alert.alert('Data inválida', 'Use o formato AAAA-MM-DD, por exemplo 1990-04-12.');
      return;
    }
    setSalvando(true);
    try {
      await onSave({
        nome: nome.trim(), cpf: cpfLimpo, dataNascimento: dataNascimento || null,
        telefone: telefone.trim(), email: email.trim().toLowerCase(),
        cep: cepLimpo, logradouro: logradouro.trim(), numero: numero.trim(),
        complemento: complemento.trim(), bairro: bairro.trim(),
        cidade: cidade.trim(), uf: uf.trim().toUpperCase(),
      });
      Alert.alert('Sucesso', 'Paciente salvo no MedPro.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (erro) {
      Alert.alert('Não foi possível salvar', erro.message || 'Verifique os dados e tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const campo = (rotulo, valor, alterar, placeholder, opcoes = {}) => (
    <View style={styles.campo}>
      <Text style={styles.label}>{rotulo}{opcoes.obrigatorio ? ' *' : ''}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={alterar}
        placeholder={placeholder}
        placeholderTextColor="#9AA8B7"
        keyboardType={opcoes.keyboardType || 'default'}
        autoCapitalize={opcoes.autoCapitalize || 'sentences'}
        autoCorrect={false}
        maxLength={opcoes.maxLength}
        onBlur={opcoes.onBlur}
        editable={!salvando}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <Text style={styles.titulo}>{pacienteInicial ? 'Editar paciente' : 'Novo paciente'}</Text>
          <Text style={styles.subtitulo}>Cadastro conectado à API MedPro.</Text>
          <Text style={styles.legenda}>* Campos obrigatórios</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.tituloCard}>Dados pessoais</Text>
          {campo('Nome completo', nome, setNome, 'Nome do paciente', { obrigatorio: true })}
          {campo('CPF (somente números)', cpf, setCpf, '12345678901', { obrigatorio: true, keyboardType: 'numeric', maxLength: 14 })}
          {campo('Data de nascimento (AAAA-MM-DD)', dataNascimento, setDataNascimento, '1990-04-12')}
          {campo('E-mail', email, setEmail, 'paciente@exemplo.com', { obrigatorio: true, keyboardType: 'email-address', autoCapitalize: 'none' })}
          {campo('Telefone', telefone, setTelefone, '+5516999998888', { obrigatorio: true, keyboardType: 'phone-pad' })}
        </View>

        <View style={styles.card}>
          <Text style={styles.tituloCard}>Endereço</Text>
          {campo('CEP', cep, setCep, '13560000', { obrigatorio: true, keyboardType: 'numeric', maxLength: 9, onBlur: handleCepBlur })}
          {consultandoCep ? <View style={styles.carregando}><ActivityIndicator color="#087E75" /><Text style={styles.ajuda}>Consultando CEP...</Text></View> : null}
          {campo('Logradouro', logradouro, setLogradouro, 'Rua, avenida', { obrigatorio: true })}
          {campo('Número', numero, setNumero, '100')}
          {campo('Complemento', complemento, setComplemento, 'Apartamento, bloco etc.')}
          {campo('Bairro', bairro, setBairro, 'Bairro', { obrigatorio: true })}
          {campo('Cidade', cidade, setCidade, 'Cidade', { obrigatorio: true })}
          {campo('UF', uf, setUf, 'SP', { obrigatorio: true, maxLength: 2, autoCapitalize: 'characters' })}
        </View>

        <TouchableOpacity style={[styles.botao, salvando && styles.desabilitado]} onPress={salvar} disabled={salvando || consultandoCep}>
          {salvando ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.botaoTexto}>{pacienteInicial ? 'Salvar alterações' : 'Cadastrar paciente'}</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelar} onPress={() => navigation.goBack()} disabled={salvando}>
          <Text style={styles.cancelarTexto}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7FC' },
  conteudo: { padding: 18, paddingBottom: 40 },
  cabecalho: { backgroundColor: '#173B61', borderRadius: 18, padding: 20, marginBottom: 16 },
  titulo: { color: '#FFFFFF', fontSize: 23, fontWeight: 'bold' },
  subtitulo: { color: '#D6E5F4', fontSize: 13, marginTop: 6 },
  legenda: { color: '#BFD6EA', fontSize: 11, marginTop: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 17, marginBottom: 15, borderWidth: 1, borderColor: '#E2EAF2' },
  tituloCard: { color: '#173B61', fontSize: 16, fontWeight: 'bold', marginBottom: 15 },
  campo: { marginBottom: 13 },
  label: { color: '#344B62', fontSize: 12, fontWeight: '700', marginBottom: 7 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#DCE5EE', borderRadius: 10, paddingHorizontal: 12, minHeight: 47, color: '#263B50', fontSize: 14 },
  carregando: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  ajuda: { marginLeft: 8, color: '#087E75', fontSize: 12 },
  botao: { backgroundColor: '#173B61', minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  desabilitado: { opacity: 0.6 },
  botaoTexto: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  cancelar: { padding: 15, alignItems: 'center' },
  cancelarTexto: { color: '#52677D', fontWeight: '600' },
});
