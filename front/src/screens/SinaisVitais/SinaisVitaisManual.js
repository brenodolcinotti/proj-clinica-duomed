
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { api } from '../../services/api';

export default function SinaisVitaisManual({ navigation }) {
  const [frequencia, setFrequencia] = useState('');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);

  const salvarLeitura = async () => {
    const valor = Number(frequencia.replace(',', '.'));

    if (!frequencia.trim()) {
      Alert.alert(
        'Campo obrigatório',
        'Informe a frequência cardíaca.'
      );
      return;
    }

    if (!Number.isFinite(valor) || valor < 30 || valor > 250) {
      Alert.alert(
        'Valor inválido',
        'Informe uma frequência cardíaca entre 30 e 250 BPM.'
      );
      return;
    }

    if (salvando) return;

    setSalvando(true);

    try {
      const leitura = {
        frequenciaCardiaca: Math.round(valor),
        observacao: observacao.trim(),
        origem: 'manual',
        dataHora: new Date().toISOString(),
      };

      await api.post('/sinaisVitais', leitura);

      Alert.alert(
        'Leitura salva',
        `Registro enviado à API com frequência de ${Math.round(valor)} BPM.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (erro) {
      Alert.alert(
        'Não foi possível salvar',
        erro?.message ||
          'Verifique se a API está em execução e tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar
        backgroundColor="#173B61"
        barStyle="light-content"
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcone}>
            <Text style={styles.headerIconeTexto}>♥</Text>
          </View>

          <View style={styles.headerTextos}>
            <Text style={styles.headerTitulo}>
              Registro manual
            </Text>
            <Text style={styles.headerSubtitulo}>
              Digitação de sinais vitais
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>
            Dados da medição
          </Text>

          <Text style={styles.descricao}>
            Informe a frequência cardíaca medida pelo equipamento
            ou registrada pelo profissional responsável.
          </Text>

          <View style={styles.campo}>
            <Text style={styles.label}>
              Frequência cardíaca
            </Text>

            <Text style={styles.ajuda}>
              Digite o valor da medição em batimentos por minuto.
            </Text>

            <View style={styles.inputBpmContainer}>
              <TextInput
                style={styles.inputBpm}
                value={frequencia}
                onChangeText={setFrequencia}
                placeholder="Ex.: 75"
                placeholderTextColor="#A0AEC0"
                keyboardType="decimal-pad"
                maxLength={6}
                editable={!salvando}
                accessibilityLabel="Frequência cardíaca em BPM"
              />

              <View style={styles.unidadeContainer}>
                <Text style={styles.unidadeTexto}>BPM</Text>
              </View>
            </View>

            <Text style={styles.limite}>
              Valor permitido: de 30 a 250 BPM
            </Text>
          </View>

          <View style={styles.divisor} />

          <View style={styles.campo}>
            <Text style={styles.label}>
              Observação
              <Text style={styles.opcional}> (opcional)</Text>
            </Text>

            <TextInput
              style={styles.inputObservacao}
              value={observacao}
              onChangeText={setObservacao}
              placeholder="Adicione observações sobre a medição..."
              placeholderTextColor="#A0AEC0"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!salvando}
              maxLength={500}
            />

            <Text style={styles.contador}>
              {observacao.length}/500 caracteres
            </Text>
          </View>
        </View>

        <View style={styles.aviso}>
          <Text style={styles.avisoTitulo}>
            Atenção
          </Text>

          <Text style={styles.avisoTexto}>
            A validação nesta tela não substitui a avaliação
            de um profissional de saúde. O registro é enviado
            à API configurada no aplicativo.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            salvando && styles.botaoDesabilitado,
          ]}
          onPress={salvarLeitura}
          disabled={salvando}
          activeOpacity={0.85}
        >
          {salvando ? (
            <View style={styles.carregando}>
              <ActivityIndicator color="#FFFFFF" />
              <Text style={styles.botaoSalvarTexto}>
                Salvando...
              </Text>
            </View>
          ) : (
            <Text style={styles.botaoSalvarTexto}>
              Salvar leitura
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoCancelar}
          onPress={() => navigation.goBack()}
          disabled={salvando}
          activeOpacity={0.8}
        >
          <Text style={styles.botaoCancelarTexto}>
            Cancelar
          </Text>
        </TouchableOpacity>

        <Text style={styles.rodape}>
          DuoMed • Gestão de saúde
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

  conteudo: {
    padding: 18,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#173B61',
    padding: 20,
    borderRadius: 18,
    marginBottom: 18,
  },

  headerIcone: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  headerIconeTexto: {
    color: '#168B91',
    fontSize: 28,
    fontWeight: 'bold',
  },

  headerTextos: {
    flex: 1,
  },

  headerTitulo: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },

  headerSubtitulo: {
    color: '#D6E5F3',
    fontSize: 12,
    marginTop: 4,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5ECF4',
  },

  cardTitulo: {
    color: '#173B61',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 9,
  },

  descricao: {
    color: '#718096',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 22,
  },

  campo: {
    marginBottom: 15,
  },

  label: {
    color: '#173B61',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  opcional: {
    color: '#8A99AA',
    fontWeight: 'normal',
  },

  ajuda: {
    color: '#718096',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 11,
  },

  inputBpmContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8E2ED',
    borderRadius: 12,
    backgroundColor: '#F8FAFD',
    overflow: 'hidden',
  },

  inputBpm: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
    color: '#173B61',
    fontSize: 25,
    fontWeight: 'bold',
  },

  unidadeContainer: {
    paddingHorizontal: 17,
    paddingVertical: 18,
    backgroundColor: '#E8F5F5',
    borderLeftWidth: 1,
    borderLeftColor: '#D8E2ED',
  },

  unidadeTexto: {
    color: '#168B91',
    fontSize: 14,
    fontWeight: 'bold',
  },

  limite: {
    color: '#8A99AA',
    fontSize: 11,
    marginTop: 8,
  },

  divisor: {
    height: 1,
    backgroundColor: '#E8EEF5',
    marginVertical: 12,
  },

  inputObservacao: {
    minHeight: 115,
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#D8E2ED',
    borderRadius: 12,
    padding: 13,
    color: '#173B61',
    fontSize: 14,
    lineHeight: 21,
  },

  contador: {
    color: '#8A99AA',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 6,
  },

  aviso: {
    backgroundColor: '#FFF4D6',
    borderWidth: 1,
    borderColor: '#F1D995',
    padding: 15,
    borderRadius: 14,
    marginTop: 17,
  },

  avisoTitulo: {
    color: '#805B0A',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  avisoTexto: {
    color: '#765B20',
    fontSize: 12,
    lineHeight: 19,
  },

  botaoSalvar: {
    backgroundColor: '#168B91',
    minHeight: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  botaoSalvarTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  botaoCancelar: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },

  botaoCancelarTexto: {
    color: '#718096',
    fontSize: 14,
    fontWeight: '600',
  },

  rodape: {
    color: '#A0AEC0',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 15,
  },
});
