import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Alert, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { consultarCep } from '../services/viacep';

const ESPECIALIDADES = [
  { label: 'Cardiologia', value: 'Cardiologia' },
  { label: 'Dermatologia', value: 'Dermatologia' },
  { label: 'Ginecologia', value: 'Ginecologia' },
  { label: 'Ortopedia', value: 'Ortopedia' },
];

export default function MedicoForm({ medicoInicial, onSave, navigation }) {
  const [nome, setNome] = useState(medicoInicial?.nome || '');
  const [especialidade, setEspecialidade] = useState(medicoInicial?.especialidade || '');
  const [crm, setCrm] = useState(medicoInicial?.crm || '');
  const [email, setEmail] = useState(medicoInicial?.email || '');
  const [telefone, setTelefone] = useState(medicoInicial?.telefone || '');
  const [cep, setCep] = useState(medicoInicial?.cep || '');
  const [logradouro, setLogradouro] = useState(medicoInicial?.logradouro || '');
  const [numero, setNumero] = useState(medicoInicial?.numero || '');
  const [complemento, setComplemento] = useState(medicoInicial?.complemento || '');
  const [bairro, setBairro] = useState(medicoInicial?.bairro || '');
  const [cidade, setCidade] = useState(medicoInicial?.cidade || '');
  const [uf, setUf] = useState(medicoInicial?.uf || '');
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const consultarEndereco = async () => {
    const limpo = cep.replace(/\D/g, '');
    if (limpo.length !== 8) return;
    setConsultandoCep(true);
    try {
      const dados = await consultarCep(limpo);
      setLogradouro(dados.logradouro || '');
      setBairro(dados.bairro || '');
      setCidade(dados.cidade || '');
      setUf((dados.uf || '').toUpperCase());
    } catch (erro) {
      Alert.alert('Consulta de CEP', erro.message || 'Preencha o endereço manualmente.');
    } finally {
      setConsultandoCep(false);
    }
  };

  const salvar = async () => {
    const crmLimpo = crm.replace(/\D/g, '');
    const cepLimpo = cep.replace(/\D/g, '');
    if (!especialidade || ![nome, email, telefone, logradouro, bairro, cidade, uf].every((v) => String(v || '').trim()) ||
        crmLimpo.length < 4 || crmLimpo.length > 6 || cepLimpo.length !== 8) {
      Alert.alert('Dados obrigatórios', 'Selecione uma especialidade e preencha nome, e-mail, telefone, endereço completo, CRM com 4 a 6 números e CEP com 8 números.');
      return;
    }
    setSalvando(true);
    try {
      await onSave({
        nome: nome.trim(), especialidade, crm: crmLimpo,
        email: email.trim().toLowerCase(), telefone: telefone.trim(),
        cep: cepLimpo, logradouro: logradouro.trim(), numero: numero.trim(),
        complemento: complemento.trim(), bairro: bairro.trim(),
        cidade: cidade.trim(), uf: uf.trim().toUpperCase(),
      });
      Alert.alert('Sucesso', 'Médico salvo no MedPro.', [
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
          <Text style={styles.titulo}>{medicoInicial ? 'Editar médico' : 'Novo médico'}</Text>
          <Text style={styles.subtitulo}>Cadastro profissional conectado à API MedPro.</Text>
          <Text style={styles.legenda}>* Campos obrigatórios. CRM armazenado sem UF.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.tituloCard}>Dados profissionais</Text>
          {campo('Nome completo', nome, setNome, 'Nome do médico', { obrigatorio: true })}
          <Text style={styles.label}>Especialidade *</Text>
          <View style={styles.seletor}>
            <Picker selectedValue={especialidade} onValueChange={setEspecialidade} enabled={!salvando}>
              <Picker.Item label="Selecione a especialidade" value="" />
              {ESPECIALIDADES.map((item) => <Picker.Item key={item.value} label={item.label} value={item.value} />)}
            </Picker>
          </View>
          {campo('CRM (somente números)', crm, setCrm, '12345', { obrigatorio: true, keyboardType: 'numeric', maxLength: 6 })}
          {campo('E-mail', email, setEmail, 'medico@clinica.com', { obrigatorio: true, keyboardType: 'email-address', autoCapitalize: 'none' })}
          {campo('Telefone', telefone, setTelefone, '+5516999998888', { obrigatorio: true, keyboardType: 'phone-pad' })}
        </View>
        <View style={styles.card}>
          <Text style={styles.tituloCard}>Endereço profissional</Text>
          {campo('CEP', cep, setCep, '13560000', { obrigatorio: true, keyboardType: 'numeric', maxLength: 9, onBlur: consultarEndereco })}
          {consultandoCep ? <View style={styles.carregando}><ActivityIndicator color="#087E75" /><Text style={styles.ajuda}>Consultando CEP...</Text></View> : null}
          {campo('Logradouro', logradouro, setLogradouro, 'Rua, avenida', { obrigatorio: true })}
          {campo('Número', numero, setNumero, '100')}
          {campo('Complemento', complemento, setComplemento, 'Sala, bloco etc.')}
          {campo('Bairro', bairro, setBairro, 'Bairro', { obrigatorio: true })}
          {campo('Cidade', cidade, setCidade, 'Cidade', { obrigatorio: true })}
          {campo('UF', uf, setUf, 'SP', { obrigatorio: true, maxLength: 2, autoCapitalize: 'characters' })}
        </View>
        <TouchableOpacity style={[styles.botao, salvando && styles.desabilitado]} onPress={salvar} disabled={salvando || consultandoCep}>
          {salvando ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.botaoTexto}>{medicoInicial ? 'Salvar alterações' : 'Cadastrar médico'}</Text>}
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
  seletor: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#DCE5EE', borderRadius: 10, marginBottom: 14, overflow: 'hidden' },
  carregando: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  ajuda: { marginLeft: 8, color: '#087E75', fontSize: 12 },
  botao: { backgroundColor: '#087E75', minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  desabilitado: { opacity: 0.6 },
  botaoTexto: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  cancelar: { padding: 15, alignItems: 'center' },
  cancelarTexto: { color: '#52677D', fontWeight: '600' },
});
