import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, Alert, StyleSheet, Image, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform, StatusBar, ActivityIndicator,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { api } from '../../services/api';
import {
  salvarToken, obterToken, salvarPreferenciaBiometria,
  obterPreferenciaBiometria,
} from '../../services/sessao';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [temBiometria, setTemBiometria] = useState(false);
  const [verificandoBiometria, setVerificandoBiometria] = useState(true);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const [preferencia, hardware, cadastrada, token] = await Promise.all([
          obterPreferenciaBiometria(),
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
          obterToken(),
        ]);
        if (ativo) setTemBiometria(Boolean(preferencia && hardware && cadastrada && token));
      } catch (erro) {
        console.log('Falha ao verificar biometria:', erro.message);
        if (ativo) setTemBiometria(false);
      } finally {
        if (ativo) setVerificandoBiometria(false);
      }
    })();
    return () => { ativo = false; };
  }, []);

  const validarCampos = () => {
    if (!email.trim() || !senha) {
      Alert.alert('Atenção', 'Informe o e-mail e a senha.');
      return false;
    }
    return true;
  };

  const entrar = async () => {
    if (!validarCampos()) return;
    setCarregando(true);
    try {
      const resposta = await api.post('/login', {
        login: email.trim().toLowerCase(),
        senha,
      });
      if (!resposta?.token) throw new Error('A API não retornou um token JWT.');
      await salvarToken(resposta.token);

      const [hardware, cadastrada] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      if (hardware && cadastrada) await salvarPreferenciaBiometria();

      navigation.reset({ index: 0, routes: [{ name: 'Menu' }] });
    } catch (erro) {
      Alert.alert('Não foi possível entrar', erro.message || 'Confira o e-mail e a senha.');
    } finally {
      setCarregando(false);
    }
  };

  const criarPrimeiroAcesso = async () => {
    if (!validarCampos()) return;
    if (senha.length < 8) {
      Alert.alert('Senha fraca', 'A senha do acesso inicial precisa ter pelo menos 8 caracteres.');
      return;
    }
    Alert.alert(
      'Criar acesso inicial',
      'Este botão funciona somente na primeira configuração do MedPro. O primeiro usuário criado poderá acessar a API. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Criar acesso',
          onPress: async () => {
            setCarregando(true);
            try {
              await api.post('/usuarios/bootstrap', {
                login: email.trim().toLowerCase(),
                senha,
              });
              Alert.alert('Acesso criado', 'Agora entre usando o mesmo e-mail e senha.');
            } catch (erro) {
              Alert.alert('Não foi possível criar o acesso', erro.message);
            } finally {
              setCarregando(false);
            }
          },
        },
      ]
    );
  };

  const entrarComBiometria = async () => {
    try {
      const resultado = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Desbloquear DuoMed',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar senha',
      });
      if (!resultado.success) {
        if (resultado.error !== 'user_cancel') {
          Alert.alert('Biometria', 'Não foi possível confirmar sua biometria.');
        }
        return;
      }
      const token = await obterToken();
      if (!token) {
        Alert.alert('Sessão encerrada', 'Entre com e-mail e senha para iniciar uma nova sessão.');
        return;
      }
      navigation.reset({ index: 0, routes: [{ name: 'Menu' }] });
    } catch (erro) {
      Alert.alert('Erro', erro.message || 'Não foi possível utilizar a biometria.');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" backgroundColor="#173B61" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <View style={styles.logoContainer}>
            <Image source={require('../../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <Text style={styles.titulo}>DuoMed</Text>
          <Text style={styles.subtituloCabecalho}>Cuidado e tecnologia conectados.</Text>
        </View>

        <View style={styles.cartao} testID="tela-login">
          <Text style={styles.tituloCartao}>Bem-vindo!</Text>
          <Text style={styles.descricao}>Entre com seu acesso do MedPro.</Text>

          <Text style={styles.label}>E-mail</Text>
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
            editable={!carregando}
          />

          <Text style={styles.label}>Senha</Text>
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
            editable={!carregando}
          />

          <TouchableOpacity testID="botao-entrar" style={[styles.botaoEntrar, carregando && styles.desabilitado]} onPress={entrar} disabled={carregando}>
            {carregando ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.textoBotao}>Entrar com e-mail e senha</Text>}
          </TouchableOpacity>

          <TouchableOpacity testID="botao-primeiro-acesso" style={styles.botaoCadastro} onPress={criarPrimeiroAcesso} disabled={carregando}>
            <Text style={styles.textoCadastro}>Criar primeiro acesso (primeira instalação)</Text>
          </TouchableOpacity>

          {!verificandoBiometria && temBiometria ? (
            <TouchableOpacity testID="botao-biometria" style={styles.botaoBiometria} onPress={entrarComBiometria} disabled={carregando}>
              <Text style={styles.textoBiometria}>◎  Entrar com biometria</Text>
            </TouchableOpacity>
          ) : null}

          {verificandoBiometria ? (
            <View style={styles.verificando}>
              <ActivityIndicator size="small" color="#159B9B" />
              <Text style={styles.textoVerificando}>Verificando biometria...</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.rodape}>
          <View style={styles.linhaRodape} />
          <Text style={styles.textoRodape}>DuoMed • Sistema de Gestão Clínica</Text>
          <Text style={styles.versao}>Autenticação conectada ao MedPro.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F7FC' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 30 },
  cabecalho: { alignItems: 'center', backgroundColor: '#173B61', marginHorizontal: -22, marginTop: -30, paddingTop: 38, paddingBottom: 48, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 },
  logoContainer: { width: 100, height: 100, borderRadius: 28, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginBottom: 14, elevation: 5 },
  logo: { width: 82, height: 82 },
  titulo: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 1 },
  subtituloCabecalho: { fontSize: 14, color: '#D7E8F8', marginTop: 7 },
  cartao: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginTop: -25, elevation: 5, shadowColor: '#173B61', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 12 },
  tituloCartao: { fontSize: 25, fontWeight: 'bold', color: '#173B61', marginBottom: 7 },
  descricao: { fontSize: 14, color: '#718096', lineHeight: 21, marginBottom: 22 },
  label: { fontSize: 14, fontWeight: '700', color: '#294966', marginBottom: 9 },
  input: { height: 54, backgroundColor: '#F6F9FD', borderWidth: 1, borderColor: '#DCE6F0', borderRadius: 13, paddingHorizontal: 15, fontSize: 15, color: '#173B61', marginBottom: 18 },
  botaoEntrar: { height: 55, backgroundColor: '#173B61', borderRadius: 13, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
  textoBotao: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  botaoCadastro: { paddingVertical: 15, alignItems: 'center' },
  textoCadastro: { color: '#167D83', fontSize: 12, fontWeight: 'bold', textAlign: 'center' },
  botaoBiometria: { height: 53, borderWidth: 1.5, borderColor: '#159B9B', borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FAFA' },
  textoBiometria: { color: '#167D83', fontSize: 15, fontWeight: 'bold' },
  desabilitado: { opacity: 0.6 },
  verificando: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  textoVerificando: { fontSize: 12, color: '#718096', marginLeft: 9 },
  rodape: { alignItems: 'center', marginTop: 30, paddingBottom: 5 },
  linhaRodape: { width: 42, height: 3, borderRadius: 5, backgroundColor: '#159B9B', marginBottom: 13 },
  textoRodape: { color: '#536B82', fontSize: 12, fontWeight: '600' },
  versao: { color: '#91A0B1', fontSize: 11, marginTop: 6 },
});
