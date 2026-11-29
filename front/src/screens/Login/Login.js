
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import * as LocalAuthentication from 'expo-local-authentication';

import {
  salvarToken,
  obterToken,
  salvarPreferenciaBiometria,
  obterPreferenciaBiometria,
} from '../../services/sessao';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [temBiometria, setTemBiometria] = useState(false);
  const [verificandoBiometria, setVerificandoBiometria] =
    useState(true);

  useEffect(() => {
    verificarBiometria();
  }, []);

  const verificarBiometria = async () => {
    try {
      const preferenciaBiometria =
        await obterPreferenciaBiometria();

      const temHardware =
        await LocalAuthentication.hasHardwareAsync();

      const biometriaCadastrada =
        await LocalAuthentication.isEnrolledAsync();

      setTemBiometria(
        preferenciaBiometria &&
          temHardware &&
          biometriaCadastrada
      );
    } catch (error) {
      console.log('Erro ao verificar biometria:', error);
      setTemBiometria(false);
    } finally {
      setVerificandoBiometria(false);
    }
  };

  const entrarComSenha = async () => {
    if (!email.trim() || !senha) {
      Alert.alert(
        'Atenção',
        'Informe o e-mail e a senha.'
      );
      return;
    }

    try {
      // Sessão local de demonstração do projeto.
      // A autenticação real deverá ser validada pela API.
      const token = `duomed_${Date.now()}`;

      await salvarToken(token);

      const temHardware =
        await LocalAuthentication.hasHardwareAsync();

      const biometriaCadastrada =
        await LocalAuthentication.isEnrolledAsync();

      if (temHardware && biometriaCadastrada) {
        await salvarPreferenciaBiometria();
      }

      Alert.alert(
        'Login realizado',
        'Você entrou no DuoMed.',
        [
          {
            text: 'OK',
            onPress: () => navigation.replace('Menu'),
          },
        ]
      );
    } catch (error) {
      console.log('Erro ao realizar login:', error);

      Alert.alert(
        'Erro',
        'Não foi possível realizar o login.'
      );
    }
  };

  const entrarComBiometria = async () => {
    try {
      const resultado =
        await LocalAuthentication.authenticateAsync({
          promptMessage: 'Desbloquear DuoMed',
          cancelLabel: 'Cancelar',
          fallbackLabel: 'Usar senha',
        });

      if (!resultado.success) {
        if (resultado.error !== 'user_cancel') {
          Alert.alert(
            'Biometria',
            'Não foi possível confirmar sua biometria.'
          );
        }
        return;
      }

      const token = await obterToken();

      if (!token) {
        Alert.alert(
          'Sessão encerrada',
          'Sua biometria foi confirmada, mas sua sessão terminou. Entre com e-mail e senha para iniciar uma nova sessão.'
        );
        return;
      }

      navigation.replace('Menu');
    } catch (error) {
      console.log('Erro no login biométrico:', error);

      Alert.alert(
        'Erro',
        'Não foi possível utilizar a biometria.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#173B61"
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.titulo}>
            DuoMed
          </Text>

          <Text style={styles.subtituloCabecalho}>
            Cuidado e tecnologia conectados.
          </Text>
        </View>

        <View style={styles.cartao}>
          <View style={styles.introducao}>
            <Text style={styles.tituloCartao}>
              Bem-vindo!
            </Text>

            <Text style={styles.descricao}>
              Entre com seus dados para acessar o sistema.
            </Text>
          </View>

          <View style={styles.campoContainer}>
            <Text style={styles.label}>
              E-mail
            </Text>

            <TextInput
              testID="campo-email"
              accessibilityLabel="E-mail"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#91A0B1"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.campoContainer}>
            <Text style={styles.label}>
              Senha
            </Text>

            <TextInput
              testID="campo-senha"
              accessibilityLabel="Senha"
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              placeholder="Digite sua senha"
              placeholderTextColor="#91A0B1"
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity
            testID="botao-entrar"
            accessibilityRole="button"
            accessibilityLabel="Entrar com e-mail e senha"
            style={styles.botaoEntrar}
            onPress={entrarComSenha}
            activeOpacity={0.85}
          >
            <Text style={styles.textoBotaoEntrar}>
              Entrar com e-mail e senha
            </Text>

            <Text style={styles.setaBotao}>
              ›
            </Text>
          </TouchableOpacity>

          {!verificandoBiometria && temBiometria && (
            <TouchableOpacity
              testID="botao-biometria"
              accessibilityRole="button"
              accessibilityLabel="Entrar com biometria"
              style={styles.botaoBiometria}
              onPress={entrarComBiometria}
              activeOpacity={0.85}
            >
              <Text style={styles.iconeBiometria}>
                ◎
              </Text>

              <Text style={styles.textoBotaoBiometria}>
                Entrar com biometria
              </Text>
            </TouchableOpacity>
          )}

          {verificandoBiometria && (
            <View style={styles.verificando}>
              <ActivityIndicator
                size="small"
                color="#159B9B"
              />

              <Text style={styles.textoVerificando}>
                Verificando disponibilidade da biometria...
              </Text>
            </View>
          )}
        </View>

        <View style={styles.rodape}>
          <View style={styles.linhaRodape} />

          <Text style={styles.textoRodape}>
            DuoMed • Sistema de Gestão Clínica
          </Text>

          <Text style={styles.versao}>
            Tecnologia a favor do cuidado.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 30,
  },

  cabecalho: {
    alignItems: 'center',
    backgroundColor: '#173B61',
    marginHorizontal: -22,
    marginTop: -30,
    paddingTop: 38,
    paddingBottom: 48,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },

  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    elevation: 5,
  },

  logo: {
    width: 82,
    height: 82,
  },

  titulo: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  subtituloCabecalho: {
    fontSize: 14,
    color: '#D7E8F8',
    marginTop: 7,
  },

  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginTop: -25,
    elevation: 5,
    shadowColor: '#173B61',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.10,
    shadowRadius: 12,
  },

  introducao: {
    marginBottom: 24,
  },

  tituloCartao: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#173B61',
    marginBottom: 7,
  },

  descricao: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 21,
  },

  campoContainer: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#294966',
    marginBottom: 9,
  },

  input: {
    height: 54,
    backgroundColor: '#F6F9FD',
    borderWidth: 1,
    borderColor: '#DCE6F0',
    borderRadius: 13,
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#173B61',
  },

  botaoEntrar: {
    height: 55,
    backgroundColor: '#173B61',
    borderRadius: 13,
    marginTop: 8,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  textoBotaoEntrar: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  setaBotao: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '300',
    marginLeft: 10,
    marginTop: -3,
  },

  botaoBiometria: {
    height: 53,
    borderWidth: 1.5,
    borderColor: '#159B9B',
    borderRadius: 13,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FAFA',
  },

  iconeBiometria: {
    fontSize: 23,
    color: '#159B9B',
    marginRight: 10,
    fontWeight: 'bold',
  },

  textoBotaoBiometria: {
    color: '#167D83',
    fontSize: 15,
    fontWeight: 'bold',
  },

  verificando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },

  textoVerificando: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 9,
  },

  rodape: {
    alignItems: 'center',
    marginTop: 30,
    paddingBottom: 5,
  },

  linhaRodape: {
    width: 42,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#159B9B',
    marginBottom: 13,
  },

  textoRodape: {
    color: '#536B82',
    fontSize: 12,
    fontWeight: '600',
  },

  versao: {
    color: '#91A0B1',
    fontSize: 11,
    marginTop: 6,
  },
});
