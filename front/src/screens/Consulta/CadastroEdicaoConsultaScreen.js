
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';

import { Picker } from '@react-native-picker/picker';
import { api } from '../../services/api';

import {
  agendarLembrete,
  cancelarLembrete,
  testarNotificacao,
  testarLembreteEm10Segundos,
} from '../../services/lembretes';

export default function CadastroEdicaoConsultaScreen({
  route,
  navigation,
}) {
  const consulta = route.params?.consulta;

  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);

  const [pacienteId, setPacienteId] = useState(
    consulta?.pacienteId != null
      ? String(consulta.pacienteId)
      : ''
  );

  const [medicoId, setMedicoId] = useState(
    consulta?.medicoId != null
      ? String(consulta.medicoId)
      : ''
  );

  const [data, setData] = useState(consulta?.data || '');
  const [horario, setHorario] = useState(
    consulta?.horario || ''
  );

  const [status, setStatus] = useState(
    consulta?.status || 'Agendada'
  );

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [testando, setTestando] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  // Carrega pacientes e médicos da API.
  const carregarDados = async () => {
    try {
      const [dadosPacientes, dadosMedicos] =
        await Promise.all([
          api.get('/pacientes'),
          api.get('/medicos'),
        ]);

      setPacientes(dadosPacientes);
      setMedicos(dadosMedicos);
    } catch (error) {
      if (error.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        Alert.alert(
          'Erro',
          'Não foi possível carregar pacientes e médicos.'
        );
      }
    } finally {
      setCarregando(false);
    }
  };

  // Teste de notificação imediata.
  const testarNotificacaoAgora = async () => {
    setTestando(true);

    try {
      const identificador = await testarNotificacao();

      console.log(
        'Notificação de teste agendada:',
        identificador
      );

      Alert.alert(
        'Teste solicitado',
        'A notificação foi agendada. Coloque o DuoMed em segundo plano e confira se o aviso aparece no iPhone.'
      );
    } catch (erro) {
      console.warn(
        'Erro no teste de notificação:',
        erro
      );

      Alert.alert(
        'Erro no teste',
        erro.message ||
          'Não foi possível agendar a notificação de teste.'
      );
    } finally {
      setTestando(false);
    }
  };

  // Teste de notificação automática após 10 segundos.
  const testarLembreteAgora = async () => {
    setTestando(true);

    try {
      const identificador =
        await testarLembreteEm10Segundos();

      console.log(
        'Lembrete de teste agendado:',
        identificador
      );

      Alert.alert(
        'Lembrete agendado!',
        'Coloque o DuoMed em segundo plano. A notificação deverá aparecer em aproximadamente 10 segundos.'
      );
    } catch (erro) {
      console.warn(
        'Erro no teste do lembrete:',
        erro
      );

      Alert.alert(
        'Erro no teste',
        erro.message ||
          'Não foi possível agendar o lembrete de teste.'
      );
    } finally {
      setTestando(false);
    }
  };

  // Salva a consulta e configura o lembrete.
  const salvar = async () => {
    if (!pacienteId || !medicoId || !data || !horario) {
      Alert.alert(
        'Atenção',
        'Preencha paciente, médico, data e horário.'
      );
      return;
    }

    setSalvando(true);

    try {
      const dados = {
        pacienteId,
        medicoId,
        data: data.trim(),
        horario: horario.trim(),
        status,
      };

      let consultaSalva;

      if (consulta) {
        await api.put(
          `/consultas/${consulta.id}`,
          dados
        );

        consultaSalva = {
          ...consulta,
          ...dados,
          id: consulta.id,
        };
      } else {
        consultaSalva = await api.post(
          '/consultas',
          dados
        );
      }

      try {
        if (status === 'Cancelada') {
          if (consultaSalva?.id != null) {
            await cancelarLembrete(consultaSalva.id);
          }
        } else {
          const resultado =
            await agendarLembrete(consultaSalva);

          if (!resultado.agendado) {
            Alert.alert(
              'Consulta salva',
              resultado.motivo ||
                'A consulta foi salva, mas o lembrete não foi agendado.'
            );
          }
        }
      } catch (erroLembrete) {
        console.warn(
          'Erro ao configurar lembrete:',
          erroLembrete
        );

        Alert.alert(
          'Consulta salva',
          'A consulta foi salva, mas não foi possível configurar o lembrete.'
        );
      }

      const novaConfirmacao =
        !consulta && status === 'Agendada';

      const novoCancelamento = Boolean(consulta)
        && consulta.status !== 'Cancelada'
        && status === 'Cancelada';

      const tipoSms = novaConfirmacao
        ? 'confirmacao'
        : novoCancelamento
          ? 'cancelamento'
          : null;

      if (tipoSms) {
        Alert.alert(
          'Consulta salva',
          tipoSms === 'cancelamento'
            ? 'A consulta foi cancelada e o lembrete local foi removido. Deseja avisar o paciente por SMS?'
            : 'A consulta foi cadastrada. Deseja enviar uma confirmação por SMS?',
          [
            {
              text: 'Agora não',
              style: 'cancel',
              onPress: () => navigation.goBack(),
            },
            {
              text: 'Enviar SMS',
              onPress: () => navigation.replace('EnviarSms', {
                consulta: consultaSalva,
                tipo: tipoSms,
              }),
            },
          ]
        );
      } else {
        Alert.alert(
          'Sucesso',
          consulta
            ? 'Consulta atualizada com sucesso!'
            : 'Consulta cadastrada com sucesso!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      if (error.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        Alert.alert(
          'Erro',
          error.message ||
            'Não foi possível salvar a consulta.'
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) {
    return (
      <View style={styles.center}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#F3F7FC"
        />

        <ActivityIndicator size="large" color="#159B9B" />

        <Text style={styles.textoCarregando}>
          Carregando pacientes e médicos...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#173B61"
      />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          <Text style={styles.titulo}>
            {consulta ? 'Editar consulta' : 'Nova consulta'}
          </Text>

          <Text style={styles.subtitulo}>
            {consulta
              ? 'Atualize as informações do agendamento.'
              : 'Preencha os dados para realizar um novo agendamento.'}
          </Text>
        </View>

        <View style={styles.cartao}>
          <Text style={styles.tituloSecao}>
            Dados do agendamento
          </Text>

          <Text style={styles.label}>
            Paciente
          </Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={pacienteId}
              onValueChange={(valor) => setPacienteId(valor)}
              style={styles.picker}
            >
              <Picker.Item
                label="Selecione um paciente"
                value=""
              />

              {pacientes.map((paciente) => (
                <Picker.Item
                  key={String(paciente.id)}
                  label={paciente.nome}
                  value={String(paciente.id)}
                />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>
            Médico
          </Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={medicoId}
              onValueChange={(valor) => setMedicoId(valor)}
              style={styles.picker}
            >
              <Picker.Item
                label="Selecione um médico"
                value=""
              />

              {medicos.map((medico) => (
                <Picker.Item
                  key={String(medico.id)}
                  label={`${medico.nome} - ${medico.especialidade}`}
                  value={String(medico.id)}
                />
              ))}
            </Picker>
          </View>

          <View style={styles.divisor} />

          <Text style={styles.label}>
            Data da consulta
          </Text>

          <TextInput
            style={styles.input}
            value={data}
            onChangeText={setData}
            placeholder="AAAA-MM-DD"
            placeholderTextColor="#91A0B1"
            keyboardType="numbers-and-punctuation"
          />

          <Text style={styles.exemplo}>
            Formato: ano-mês-dia. Exemplo: 2026-10-15
          </Text>

          <Text style={styles.label}>
            Horário
          </Text>

          <TextInput
            style={styles.input}
            value={horario}
            onChangeText={setHorario}
            placeholder="HH:MM"
            placeholderTextColor="#91A0B1"
            keyboardType="numbers-and-punctuation"
          />

          <Text style={styles.exemplo}>
            Formato de 24 horas. Exemplo: 14:30
          </Text>

          <View style={styles.divisor} />

          <Text style={styles.label}>
            Status da consulta
          </Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={status}
              onValueChange={(valor) => setStatus(valor)}
              style={styles.picker}
            >
              <Picker.Item
                label="Agendada"
                value="Agendada"
              />

              <Picker.Item
                label="Realizada"
                value="Realizada"
              />

              <Picker.Item
                label="Cancelada"
                value="Cancelada"
              />
            </Picker>
          </View>
        </View>

        <View style={styles.cartaoTestes}>
          <Text style={styles.tituloSecao}>
            Notificações e lembretes
          </Text>

          <Text style={styles.descricaoSecao}>
            Utilize as opções abaixo para verificar o funcionamento das notificações do DuoMed.
          </Text>

          <TouchableOpacity
            style={[
              styles.botaoTeste,
              testando && styles.botaoDesabilitado,
            ]}
            onPress={testarNotificacaoAgora}
            disabled={testando || salvando}
            activeOpacity={0.85}
          >
            <Text style={styles.iconeBotaoTeste}>
              ◉
            </Text>

            <View style={styles.conteudoBotaoTeste}>
              <Text style={styles.textoBotaoTeste}>
                Testar notificação
              </Text>

              <Text style={styles.legendaBotaoTeste}>
                Verificar o envio de uma notificação
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botaoTeste10,
              testando && styles.botaoDesabilitado,
            ]}
            onPress={testarLembreteAgora}
            disabled={testando || salvando}
            activeOpacity={0.85}
          >
            <Text style={styles.iconeBotaoTeste}>
              ◷
            </Text>

            <View style={styles.conteudoBotaoTeste}>
              <Text style={styles.textoBotaoTeste}>
                Testar lembrete em 10 segundos
              </Text>

              <Text style={styles.legendaBotaoTeste}>
                Verificar o disparo automático
              </Text>
            </View>
          </TouchableOpacity>

          {testando && (
            <View style={styles.avisoTestando}>
              <ActivityIndicator
                size="small"
                color="#159B9B"
              />

              <Text style={styles.textoTestando}>
                Agendando teste...
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.botaoSalvar,
            (salvando || testando) && styles.botaoDesabilitado,
          ]}
          onPress={salvar}
          disabled={salvando || testando}
          activeOpacity={0.85}
        >
          {salvando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.textoBotaoPrincipal}>
              {consulta ? 'Salvar alterações' : 'Salvar consulta'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoCancelar}
          onPress={() => navigation.goBack()}
          disabled={salvando}
          activeOpacity={0.85}
        >
          <Text style={styles.textoBotaoCancelar}>
            Voltar
          </Text>
        </TouchableOpacity>

        <Text style={styles.rodape}>
          DuoMed • Sistema de Gestão Clínica
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  conteudo: {
    paddingBottom: 35,
  },

  cabecalho: {
    backgroundColor: '#173B61',
    paddingHorizontal: 23,
    paddingTop: 28,
    paddingBottom: 43,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#D7E8F8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  cartao: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 17,
    marginTop: -22,
    padding: 19,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7EDF5',
    elevation: 3,
    shadowColor: '#173B61',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 7,
  },

  tituloSecao: {
    fontSize: 17,
    color: '#173B61',
    fontWeight: 'bold',
    marginBottom: 17,
  },

  label: {
    color: '#294966',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 13,
  },

  pickerContainer: {
    backgroundColor: '#F6F9FD',
    borderWidth: 1,
    borderColor: '#DCE6F0',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
  },

  picker: {
    color: '#294966',
    height: 53,
    width: '100%',
  },

  input: {
    backgroundColor: '#F6F9FD',
    borderWidth: 1,
    borderColor: '#DCE6F0',
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#173B61',
  },

  exemplo: {
    color: '#91A0B1',
    fontSize: 11,
    marginTop: 6,
    lineHeight: 17,
  },

  divisor: {
    height: 1,
    backgroundColor: '#EDF1F6',
    marginVertical: 19,
  },

  cartaoTestes: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 17,
    marginTop: 17,
    padding: 19,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7EDF5',
    elevation: 2,
  },

  descricaoSecao: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 19,
    marginTop: -8,
    marginBottom: 15,
  },

  botaoTeste: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F5FC',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DCE8F5',
  },

  botaoTeste10: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FAFA',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D3EEEE',
  },

  iconeBotaoTeste: {
    fontSize: 25,
    color: '#159B9B',
    marginRight: 13,
  },

  conteudoBotaoTeste: {
    flex: 1,
  },

  textoBotaoTeste: {
    color: '#173B61',
    fontWeight: 'bold',
    fontSize: 13,
  },

  legendaBotaoTeste: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
  },

  avisoTestando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },

  textoTestando: {
    color: '#718096',
    fontSize: 12,
    marginLeft: 8,
  },

  botaoSalvar: {
    backgroundColor: '#173B61',
    marginHorizontal: 17,
    marginTop: 20,
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    elevation: 3,
  },

  textoBotaoPrincipal: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  botaoCancelar: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 17,
    marginTop: 11,
    padding: 15,
    borderRadius: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE6F0',
  },

  textoBotaoCancelar: {
    color: '#536B82',
    fontWeight: 'bold',
    fontSize: 14,
  },

  botaoDesabilitado: {
    opacity: 0.55,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F7FC',
    padding: 20,
  },

  textoCarregando: {
    color: '#536B82',
    fontSize: 14,
    marginTop: 13,
  },

  rodape: {
    color: '#91A0B1',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 23,
  },
});
