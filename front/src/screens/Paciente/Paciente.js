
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

export default function Paciente({ navigation }) {
  const [pacientes, setPacientes] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const buscarPacientes = async () => {
    setCarregando(true);
    setErro(null);

    try {
      const dados = await api.get('/pacientes');
      setPacientes(dados);
    } catch (error) {
      if (error.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        setErro(error.message);
      }
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      buscarPacientes();
    }, [])
  );

  const confirmarExclusao = (id, nome) => {
    Alert.alert(
      'Excluir paciente',
      `Deseja realmente excluir o cadastro de ${nome}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          onPress: () => excluirPaciente(id),
          style: 'destructive',
        },
      ]
    );
  };

  const excluirPaciente = async (id) => {
    try {
      await api.remover(`/pacientes/${id}`);
      buscarPacientes();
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

  const renderPaciente = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardPrincipal}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {item.nome?.trim()?.charAt(0)?.toUpperCase() || 'P'}
          </Text>
        </View>

        <View style={styles.informacoes}>
          <Text style={styles.nome} numberOfLines={2}>
            {item.nome}
          </Text>

          <Text style={styles.rotulo}>CPF</Text>

          <Text style={styles.cpf}>
            {item.cpf || 'Não informado'}
          </Text>
        </View>
      </View>

      <View style={styles.divisor} />

      <View style={styles.acoes}>
        <TouchableOpacity
          style={styles.botaoEditar}
          onPress={() =>
            navigation.navigate('CadastroEdicaoPacienteScreen', {
              paciente: item,
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`Editar paciente ${item.nome}`}
        >
          <Text style={styles.botaoEditarTexto}>
            Editar cadastro
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={() => confirmarExclusao(item.id, item.nome)}
          accessibilityRole="button"
          accessibilityLabel={`Excluir paciente ${item.nome}`}
        >
          <Text style={styles.botaoExcluirTexto}>
            Excluir
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#173B61" />

        <Text style={styles.textoCarregando}>
          Carregando pacientes...
        </Text>
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.centro}>
        <View style={styles.cardErro}>
          <Text style={styles.iconeErro}>!</Text>

          <Text style={styles.tituloErro}>
            Não foi possível carregar os pacientes
          </Text>

          <Text style={styles.textoErro}>
            {erro}
          </Text>

          <TouchableOpacity
            style={styles.botaoTentar}
            onPress={buscarPacientes}
          >
            <Text style={styles.botaoTentarTexto}>
              Tentar novamente
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#173B61"
        barStyle="light-content"
      />

      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>
          Pacientes
        </Text>

        <Text style={styles.subtitulo}>
          Gerencie os cadastros dos pacientes da clínica.
        </Text>

        <View style={styles.resumo}>
          <View style={styles.resumoIcone}>
            <Text style={styles.resumoIconeTexto}>P</Text>
          </View>

          <View>
            <Text style={styles.resumoNumero}>
              {pacientes.length}
            </Text>

            <Text style={styles.resumoLegenda}>
              Pacientes cadastrados
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.tituloListaContainer}>
          <Text style={styles.tituloLista}>
            Lista de pacientes
          </Text>

          <Text style={styles.quantidade}>
            {pacientes.length} registro(s)
          </Text>
        </View>

        <FlatList
          data={pacientes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderPaciente}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <View style={styles.vazio}>
              <View style={styles.vazioIcone}>
                <Text style={styles.vazioIconeTexto}>P</Text>
              </View>

              <Text style={styles.vazioTitulo}>
                Nenhum paciente cadastrado
              </Text>

              <Text style={styles.vazioTexto}>
                Cadastre o primeiro paciente para começar a utilizar
                o gerenciamento da clínica.
              </Text>
            </View>
          }
        />
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('CadastroEdicaoPacienteScreen')
        }
        accessibilityRole="button"
        accessibilityLabel="Cadastrar novo paciente"
      >
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  centro: {
    flex: 1,
    backgroundColor: '#F3F7FC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  cabecalho: {
    backgroundColor: '#173B61',
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 25,
    borderBottomLeftRadius: 23,
    borderBottomRightRadius: 23,
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#D6E5F4',
    fontSize: 13,
    marginTop: 7,
    lineHeight: 19,
  },

  resumo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28547D',
    borderRadius: 15,
    padding: 14,
    marginTop: 20,
  },

  resumoIcone: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#47749C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  resumoIconeTexto: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  resumoNumero: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  resumoLegenda: {
    color: '#D6E5F4',
    fontSize: 12,
    marginTop: 2,
  },

  conteudo: {
    flex: 1,
    paddingHorizontal: 17,
    paddingTop: 19,
  },

  tituloListaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  tituloLista: {
    color: '#173B61',
    fontSize: 17,
    fontWeight: 'bold',
  },

  quantidade: {
    color: '#8493A5',
    fontSize: 11,
  },

  lista: {
    paddingBottom: 100,
    flexGrow: 1,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E2EAF2',
    elevation: 2,
    shadowColor: '#173B61',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
  },

  cardPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  avatarTexto: {
    color: '#173B61',
    fontSize: 21,
    fontWeight: 'bold',
  },

  informacoes: {
    flex: 1,
  },

  nome: {
    color: '#263B50',
    fontSize: 15,
    fontWeight: 'bold',
  },

  rotulo: {
    color: '#98A5B4',
    fontSize: 10,
    marginTop: 6,
  },

  cpf: {
    color: '#52677D',
    fontSize: 13,
    marginTop: 2,
  },

  divisor: {
    height: 1,
    backgroundColor: '#EEF2F6',
    marginVertical: 14,
  },

  acoes: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  botaoEditar: {
    flex: 1,
    backgroundColor: '#EAF2FA',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 9,
  },

  botaoEditarTexto: {
    color: '#173B61',
    fontSize: 12,
    fontWeight: 'bold',
  },

  botaoExcluir: {
    backgroundColor: '#FFF0F0',
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  botaoExcluirTexto: {
    color: '#C03939',
    fontSize: 12,
    fontWeight: 'bold',
  },

  fab: {
    position: 'absolute',
    right: 22,
    bottom: 23,
    width: 59,
    height: 59,
    borderRadius: 20,
    backgroundColor: '#087E75',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#173B61',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
  },

  fabTexto: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -2,
  },

  vazio: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    marginTop: 35,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2EAF2',
  },

  vazioIcone: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  vazioIconeTexto: {
    color: '#173B61',
    fontSize: 27,
    fontWeight: 'bold',
  },

  vazioTitulo: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  vazioTexto: {
    color: '#8493A5',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },

  textoCarregando: {
    color: '#718096',
    fontSize: 13,
    marginTop: 12,
  },

  cardErro: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D1D1',
  },

  iconeErro: {
    color: '#B42318',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  tituloErro: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  textoErro: {
    color: '#718096',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
  },

  botaoTentar: {
    backgroundColor: '#173B61',
    borderRadius: 11,
    paddingVertical: 12,
    paddingHorizontal: 22,
    marginTop: 18,
  },

  botaoTentarTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
