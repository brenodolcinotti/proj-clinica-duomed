
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

export default function MedicoForm({
  medicoInicial,
  onSave,
  navigation,
}) {
  const [nome, setNome] = useState(medicoInicial?.nome || '');
  const [especialidade, setEspecialidade] = useState(
    medicoInicial?.especialidade || ''
  );
  const [crm, setCrm] = useState(medicoInicial?.crm || '');
  const [email, setEmail] = useState(medicoInicial?.email || '');
  const [telefone, setTelefone] = useState(
    medicoInicial?.telefone || ''
  );
  const [endereco, setEndereco] = useState(
    medicoInicial?.endereco || ''
  );

  const [fotoUri, setFotoUri] = useState(
    medicoInicial?.fotoUri || null
  );

  const [salvando, setSalvando] = useState(false);

  const tirarFoto = async () => {
    try {
      const permissao =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos da permissão da câmera para tirar a foto do médico.'
        );

        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (resultado.canceled) {
        return;
      }

      if (resultado.assets && resultado.assets.length > 0) {
        setFotoUri(resultado.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Erro ao abrir a câmera',
        error.message || 'Não foi possível tirar a foto.'
      );
    }
  };

  const handleSubmit = async () => {
    if (!nome.trim() || !especialidade.trim() || !crm.trim()) {
      Alert.alert(
        'Atenção',
        'Preencha os campos obrigatórios: Nome, Especialidade e CRM.'
      );

      return;
    }

    setSalvando(true);

    try {
      const formData = {
        nome: nome.trim(),
        especialidade: especialidade.trim(),
        crm: crm.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        endereco: endereco.trim(),
        fotoUri,
      };

      await onSave(formData);

      Alert.alert(
        'Sucesso',
        'Médico salvo com sucesso!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar o médico.'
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
    configuracoes = {}
  ) => (
    <View style={styles.campo}>
      <Text style={styles.label}>
        {titulo}
      </Text>

      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={alterar}
        placeholder={placeholder}
        placeholderTextColor="#A0ACBA"
        editable={!salvando}
        {...configuracoes}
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
          <Text style={styles.titulo}>
            {medicoInicial ? 'Editar médico' : 'Novo médico'}
          </Text>

          <Text style={styles.subtitulo}>
            Preencha os dados do profissional da clínica.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tituloSecaoContainer}>
            <Text style={styles.tituloSecao}>
              Dados profissionais
            </Text>

            <Text style={styles.obrigatorio}>
              * Obrigatório
            </Text>
          </View>

          {campo(
            'Nome completo *',
            nome,
            setNome,
            'Nome do médico',
            {
              autoCapitalize: 'words',
              returnKeyType: 'next',
            }
          )}

          {campo(
            'Especialidade *',
            especialidade,
            setEspecialidade,
            'Ex: Cardiologista',
            {
              autoCapitalize: 'words',
              returnKeyType: 'next',
            }
          )}

          {campo(
            'CRM *',
            crm,
            setCrm,
            'Ex: 12345/SP',
            {
              autoCapitalize: 'characters',
              returnKeyType: 'next',
            }
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.tituloSecao}>
            Informações de contato
          </Text>

          {campo(
            'E-mail',
            email,
            setEmail,
            'email@clinica.com',
            {
              keyboardType: 'email-address',
              autoCapitalize: 'none',
              autoCorrect: false,
              returnKeyType: 'next',
            }
          )}

          {campo(
            'Telefone',
            telefone,
            setTelefone,
            '(11) 98765-4321',
            {
              keyboardType: 'phone-pad',
              returnKeyType: 'next',
            }
          )}

          {campo(
            'Endereço',
            endereco,
            setEndereco,
            'Endereço completo',
            {
              multiline: true,
              numberOfLines: 3,
              textAlignVertical: 'top',
            }
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.tituloSecao}>
            Foto do profissional
          </Text>

          <Text style={styles.descricaoFoto}>
            Adicione uma foto para facilitar a identificação do médico.
          </Text>

          <View style={styles.areaFoto}>
            {fotoUri ? (
              <Image
                source={{ uri: fotoUri }}
                style={styles.foto}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.fotoPlaceholder}>
                <Text style={styles.fotoPlaceholderTexto}>
                  M
                </Text>

                <Text style={styles.fotoPlaceholderLegenda}>
                  Sem foto
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.botaoFoto}
            onPress={tirarFoto}
            disabled={salvando}
            accessibilityRole="button"
          >
            <Text style={styles.botaoFotoTexto}>
              {fotoUri ? 'Tirar outra foto' : 'Abrir câmera'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.acoes}>
          <TouchableOpacity
            style={[
              styles.botaoSalvar,
              salvando && styles.botaoDesabilitado,
            ]}
            onPress={handleSubmit}
            disabled={salvando}
            accessibilityRole="button"
          >
            {salvando ? (
              <View style={styles.carregandoBotao}>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text style={styles.botaoSalvarTexto}>
                  Salvando...
                </Text>
              </View>
            ) : (
              <Text style={styles.botaoSalvarTexto}>
                Salvar médico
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
          DuoMed • Gestão de profissionais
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
    padding: 17,
    paddingBottom: 35,
  },

  cabecalho: {
    marginBottom: 19,
    paddingHorizontal: 4,
  },

  titulo: {
    color: '#173B61',
    fontSize: 23,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#8493A5',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2EAF2',
    elevation: 2,
    shadowColor: '#173B61',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
  },

  tituloSecaoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  tituloSecao: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 13,
  },

  obrigatorio: {
    color: '#8493A5',
    fontSize: 10,
    marginBottom: 13,
  },

  campo: {
    marginBottom: 14,
  },

  label: {
    color: '#40566D',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  input: {
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#DCE5EF',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: '#263B50',
    minHeight: 47,
  },

  descricaoFoto: {
    color: '#8493A5',
    fontSize: 12,
    lineHeight: 18,
    marginTop: -5,
    marginBottom: 15,
  },

  areaFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },

  foto: {
    width: 145,
    height: 145,
    borderRadius: 25,
    backgroundColor: '#EAF2FA',
  },

  fotoPlaceholder: {
    width: 145,
    height: 145,
    borderRadius: 25,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fotoPlaceholderTexto: {
    color: '#173B61',
    fontSize: 43,
    fontWeight: 'bold',
  },

  fotoPlaceholderLegenda: {
    color: '#8493A5',
    fontSize: 11,
    marginTop: 5,
  },

  botaoFoto: {
    backgroundColor: '#EAF2FA',
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 13,
  },

  botaoFotoTexto: {
    color: '#173B61',
    fontSize: 13,
    fontWeight: 'bold',
  },

  acoes: {
    marginTop: 3,
  },

  botaoSalvar: {
    backgroundColor: '#087E75',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

  carregandoBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  botaoSalvarTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  botaoCancelar: {
    backgroundColor: '#E8EEF5',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  botaoCancelarTexto: {
    color: '#52677D',
    fontSize: 13,
    fontWeight: 'bold',
  },

  rodape: {
    color: '#A0ACBA',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 22,
  },
});
