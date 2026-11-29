
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../services/api';
import { cancelarLembrete } from '../../services/lembretes';

export default function Consulta({ navigation }) {
  const [consultas, setConsultas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const buscarDados = useCallback(async (podeAtualizar = () => true) => {
    if (podeAtualizar()) {
      setCarregando(true);
      setErro(null);
    }

    try {
      const [dadosConsultas, dadosPacientes, dadosMedicos] =
        await Promise.all([
          api.get('/consultas'),
          api.get('/pacientes'),
          api.get('/medicos'),
        ]);

      if (!podeAtualizar()) return;

      setConsultas(dadosConsultas);
      setPacientes(dadosPacientes);
      setMedicos(dadosMedicos);
    } catch (error) {
      if (!podeAtualizar()) return;

      if (error.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        setErro(
          error.message || 'Não foi possível carregar as consultas.'
        );
      }
    } finally {
      if (podeAtualizar()) {
        setCarregando(false);
      }
    }
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      buscarDados(() => ativo);

      return () => {
        ativo = false;
      };
    }, [buscarDados])
  );

  const encontrarPaciente = (id) => {
    const paciente = pacientes.find(
      (item) => String(item.id) === String(id)
    );

    return paciente ? paciente.nome : 'Paciente não encontrado';
  };

  const encontrarMedico = (id) => {
    const medico = medicos.find(
      (item) => String(item.id) === String(id)
    );

    return medico ? medico.nome : 'Médico não encontrado';
  };

  const confirmarExclusao = (id) => {
    Alert.alert(
      'Excluir consulta',
      'Tem certeza que deseja excluir esta consulta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          onPress: () => excluirConsulta(id),
          style: 'destructive',
        },
      ]
    );
  };

  const excluirConsulta = async (id) => {
    try {
      await api.remover(`/consultas/${id}`);
      await buscarDados();
    } catch (error) {
      if (error.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        Alert.alert('Erro', error.message);
      }
    }
  };

  const solicitarCancelamento = (consulta) => {
    Alert.alert(
      'Cancelar consulta',
      'Deseja cancelar esta consulta? O lembrete local também será removido.',
      [
        {
          text: 'Manter consulta',
          style: 'cancel',
        },
        {
          text: 'Cancelar consulta',
          style: 'destructive',
          onPress: async () => {
            try {
              const atualizada = {
                ...consulta,
                status: 'Cancelada',
              };

              await api.put(`/consultas/${consulta.id}`, atualizada);
              await cancelarLembrete(consulta.id);
              await buscarDados();

              Alert.alert(
                'Consulta cancelada',
                'Deseja avisar o paciente por SMS?',
                [
                  {
                    text: 'Agora não',
                    style: 'cancel',
                  },
                  {
                    text: 'Enviar SMS',
                    onPress: () =>
                      navigation.navigate('EnviarSms', {
                        consulta: atualizada,
                        tipo: 'cancelamento',
                      }),
                  },
                ]
              );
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
                    'Não foi possível cancelar a consulta.'
                );
              }
            }
          },
        },
      ]
    );
  };

  const abrirEnvioSms = (consulta) => {
    navigation.navigate('EnviarSms', {
      consulta,
      tipo:
        consulta.status === 'Cancelada'
          ? 'cancelamento'
          : 'confirmacao',
    });
  };

  const obterEstiloStatus = (status) => {
    if (status === 'Cancelada') {
      return styles.statusCancelada;
    }

    if (status === 'Agendada') {
      return styles.statusAgendada;
    }

    return styles.statusConcluida;
  };

  const renderConsulta = ({ item }) => (
    <View style={styles.itemContainer}>
      <View style={styles.linhaTopo}>
        <View style={styles.iconeConsulta}>
          <Text style={styles.iconeTexto}>+</Text>
        </View>

        <View style={styles.infoPrincipal}>
          <Text style={styles.nome}>
            {encontrarPaciente(item.pacienteId)}
          </Text>

          <Text style={styles.medico}>
            {encontrarMedico(item.medicoId)}
          </Text>
        </View>

        <View style={[
          styles.statusContainer,
          obterEstiloStatus(item.status),
        ]}>
          <Text style={styles.status}>
            {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.divisor} />

      <View style={styles.dadosConsulta}>
        <View style={styles.dado}>
          <Text style={styles.dadoIcone}>▦</Text>
          <View>
            <Text style={styles.dadoLabel}>Data</Text>
            <Text style={styles.dadoValor}>{item.data}</Text>
          </View>
        </View>

        <View style={styles.dado}>
          <Text style={styles.dadoIcone}>◷</Text>
          <View>
            <Text style={styles.dadoLabel}>Horário</Text>
            <Text style={styles.dadoValor}>{item.horario}</Text>
          </View>
        </View>
      </View>

      <View style={styles.divisor} />

      <View style={styles.botoes}>
        <TouchableOpacity
          style={styles.btnEditar}
          onPress={() =>
            navigation.navigate(
              'CadastroEdicaoConsultaScreen',
              { consulta: item }
            )
          }
          accessibilityRole="button"
          accessibilityLabel={`Editar consulta de ${encontrarPaciente(item.pacienteId)}`}
        >
          <Text style={styles.txtBtn}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSms}
          onPress={() => abrirEnvioSms(item)}
          accessibilityRole="button"
          accessibilityLabel={`Avisar ${encontrarPaciente(item.pacienteId)} por SMS`}
        >
          <Text style={styles.txtBtn}>SMS</Text>
        </TouchableOpacity>

        {item.status === 'Agendada' ? (
          <TouchableOpacity
            style={styles.btnCancelarConsulta}
            onPress={() => solicitarCancelamento(item)}
            accessibilityRole="button"
            accessibilityLabel={`Cancelar consulta de ${encontrarPaciente(item.pacienteId)}`}
          >
            <Text style={styles.txtBtn}>Cancelar</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={styles.btnExcluir}
          onPress={() => confirmarExclusao(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Excluir consulta de ${encontrarPaciente(item.pacienteId)}`}
        >
          <Text style={styles.txtBtn}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (carregando) {
    return (
      <View
        style={styles.center}
        testID="consulta-carregando"
      >
        <StatusBar barStyle="dark-content" backgroundColor="#F3F7FC" />

        <ActivityIndicator size="large" color="#159B9B" />

        <Text style={styles.textoCarregando}>
          Carregando consultas...
        </Text>
      </View>
    );
  }

  if (erro) {
    return (
      <View
        style={styles.center}
        testID="consulta-erro"
      >
        <StatusBar barStyle="dark-content" backgroundColor="#F3F7FC" />

        <Text style={styles.iconeErro}>!</Text>

        <Text
          style={styles.erroText}
          testID="mensagem-erro-consultas"
        >
          {erro}
        </Text>

        <TouchableOpacity
          style={styles.botaoTentarNovamente}
          title="Tentar novamente"
          testID="botao-tentar-novamente"
          onPress={() => buscarDados()}
        >
          <Text style={styles.textoBotaoTentar}>
            Tentar novamente
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={styles.container}
      testID="tela-consultas"
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#173B61"
      />

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>
          Consultas
        </Text>

        <Text style={styles.subtitulo}>
          Gerencie os agendamentos da clínica
        </Text>

        <View style={styles.resumo}>
          <View style={styles.resumoItem}>
            <Text style={styles.resumoNumero}>
              {consultas.length}
            </Text>

            <Text style={styles.resumoTexto}>
              Cadastradas
            </Text>
          </View>

          <View style={styles.resumoDivisor} />

          <View style={styles.resumoItem}>
            <Text style={styles.resumoNumero}>
              {consultas.filter(
                (consulta) => consulta.status === 'Agendada'
              ).length}
            </Text>

            <Text style={styles.resumoTexto}>
              Agendadas
            </Text>
          </View>

          <View style={styles.resumoDivisor} />

          <View style={styles.resumoItem}>
            <Text style={styles.resumoNumero}>
              {consultas.filter(
                (consulta) => consulta.status === 'Cancelada'
              ).length}
            </Text>

            <Text style={styles.resumoTexto}>
              Canceladas
            </Text>
          </View>
        </View>
      </View>

      <FlatList
        testID="lista-consultas"
        data={consultas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderConsulta}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.tituloLista}>
            Todas as consultas
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcone}>▦</Text>

            <Text style={styles.emptyTitulo}>
              Nenhuma consulta cadastrada
            </Text>

            <Text style={styles.emptyText}>
              Toque no botão abaixo para adicionar uma nova consulta.
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        testID="botao-nova-consulta"
        accessibilityRole="button"
        accessibilityLabel="Nova consulta"
        onPress={() =>
          navigation.navigate('CadastroEdicaoConsultaScreen')
        }
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  cabecalho: {
    backgroundColor: '#173B61',
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 27,
    borderBottomLeftRadius: 27,
    borderBottomRightRadius: 27,
  },

  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitulo: {
    fontSize: 13,
    color: '#D7E8F8',
    marginTop: 5,
  },

  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 15,
    marginTop: 23,
  },

  resumoItem: {
    alignItems: 'center',
    flex: 1,
  },

  resumoNumero: {
    color: '#173B61',
    fontSize: 22,
    fontWeight: 'bold',
  },

  resumoTexto: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
  },

  resumoDivisor: {
    width: 1,
    height: 33,
    backgroundColor: '#E3EAF2',
  },

  lista: {
    paddingHorizontal: 17,
    paddingTop: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },

  tituloLista: {
    color: '#173B61',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
  },

  itemContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7EDF5',
    elevation: 2,
    shadowColor: '#173B61',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },

  linhaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconeConsulta: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#EAF3FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  iconeTexto: {
    color: '#2475B5',
    fontSize: 27,
    fontWeight: 'bold',
  },

  infoPrincipal: {
    flex: 1,
  },

  nome: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#173B61',
    marginBottom: 4,
  },

  medico: {
    fontSize: 12,
    color: '#718096',
  },

  statusContainer: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 5,
  },

  status: {
    fontSize: 10,
    fontWeight: 'bold',
  },

  statusAgendada: {
    backgroundColor: '#E5F5EE',
  },

  statusCancelada: {
    backgroundColor: '#FCEBEC',
  },

  statusConcluida: {
    backgroundColor: '#EAF3FC',
  },

  divisor: {
    height: 1,
    backgroundColor: '#EDF1F6',
    marginVertical: 14,
  },

  dadosConsulta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  dado: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  dadoIcone: {
    fontSize: 22,
    color: '#159B9B',
    marginRight: 9,
  },

  dadoLabel: {
    color: '#91A0B1',
    fontSize: 11,
  },

  dadoValor: {
    color: '#294966',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },

  botoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  btnEditar: {
    backgroundColor: '#2475B5',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },

  btnExcluir: {
    backgroundColor: '#D94A55',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },

  btnSms: {
    backgroundColor: '#159B9B',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },

  btnCancelarConsulta: {
    backgroundColor: '#B7791F',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },

  txtBtn: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#F3F7FC',
  },

  textoCarregando: {
    color: '#536B82',
    fontSize: 14,
    marginTop: 13,
  },

  iconeErro: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCEBEC',
    color: '#D94A55',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    marginBottom: 15,
  },

  erroText: {
    color: '#B42332',
    marginBottom: 18,
    fontSize: 15,
    textAlign: 'center',
  },

  botaoTentarNovamente: {
    backgroundColor: '#173B61',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  textoBotaoTentar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 45,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    marginTop: 5,
  },

  emptyIcone: {
    color: '#159B9B',
    fontSize: 38,
    marginBottom: 12,
  },

  emptyTitulo: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  emptyText: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },

  fab: {
    position: 'absolute',
    width: 59,
    height: 59,
    alignItems: 'center',
    justifyContent: 'center',
    right: 22,
    bottom: 23,
    backgroundColor: '#159B9B',
    borderRadius: 30,
    elevation: 7,
    shadowColor: '#173B61',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },

  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '400',
    marginTop: -3,
  },
});
