
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  SectionList,
  StyleSheet,
  StatusBar,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { api } from '../../services/api';

export default function Medico({ navigation }) {
  const [medicos, setMedicos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [fotosComErro, setFotosComErro] = useState({});

  const buscarMedicos = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const dados = await api.get('/medicos');

      if (!Array.isArray(dados)) {
        throw new Error(
          'A API não retornou uma lista válida de médicos.'
        );
      }

      setMedicos(dados);
    } catch (error) {
      if (error?.name === 'SessaoExpirada') {
        Alert.alert('Aviso', error.message);

        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        setErro(
          error?.message || 'Não foi possível carregar os médicos.'
        );
      }
    } finally {
      setCarregando(false);
    }
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      buscarMedicos();
    }, [buscarMedicos])
  );

  const confirmarExclusao = (id, nome) => {
    Alert.alert(
      'Excluir médico',
      `Tem certeza que deseja excluir ${nome}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => excluirMedico(id),
        },
      ]
    );
  };

  const excluirMedico = async (id) => {
    try {
      await api.remover(`/medicos/${id}`);
      await buscarMedicos();
    } catch (error) {
      if (error?.name === 'SessaoExpirada') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      } else {
        Alert.alert(
          'Erro',
          error?.message || 'Não foi possível excluir o médico.'
        );
      }
    }
  };

  const medicosAgrupados = medicos.reduce((acc, medico) => {
    const nome = String(medico?.nome || 'Médico sem nome');
    const letraInicial = nome.charAt(0).toLocaleUpperCase('pt-BR');

    let secao = acc.find(
      (item) => item.title === letraInicial
    );

    if (!secao) {
      secao = {
        title: letraInicial,
        data: [],
      };

      acc.push(secao);
    }

    secao.data.push(medico);

    return acc;
  }, []);

  medicosAgrupados.sort((a, b) =>
    a.title.localeCompare(b.title, 'pt-BR')
  );

  const renderMedico = ({ item }) => {
    const fotoUri =
      typeof item.fotoUri === 'string'
        ? item.fotoUri.trim()
        : '';

    const fotoKey = `${item.id}:${fotoUri}`;

    const mostrarFoto =
      Boolean(fotoUri) && !fotosComErro[fotoKey];

    return (
      <View style={styles.card}>
        <View style={styles.cardPrincipal}>
          {mostrarFoto ? (
            <Image
              source={{ uri: fotoUri }}
              style={styles.foto}
              resizeMode="cover"
              accessibilityLabel={`Foto de ${item.nome || 'médico'}`}
              onError={() =>
                setFotosComErro((estado) => ({
                  ...estado,
                  [fotoKey]: true,
                }))
              }
            />
          ) : (
            <View
              style={styles.fotoPlaceholder}
              accessibilityLabel="Foto não disponível"
            >
              <Text style={styles.fotoPlaceholderTexto}>
                M
              </Text>
            </View>
          )}

          <View style={styles.infoContainer}>
            <Text style={styles.nome} numberOfLines={2}>
              {item.nome || 'Médico sem nome'}
            </Text>

            <Text style={styles.especialidade}>
              {item.especialidade || 'Especialidade não informada'}
            </Text>

            {item.crm ? (
              <Text style={styles.crm}>
                CRM: {item.crm}
              </Text>
            ) : null}

            {fotoUri && !mostrarFoto ? (
              <Text style={styles.fotoIndisponivel}>
                Foto indisponível neste aparelho
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.acoes}>
          <TouchableOpacity
            style={styles.botaoEditar}
            onPress={() =>
              navigation.navigate(
                'CadastroEdicaoMedicoScreen',
                { medico: item }
              )
            }
            accessibilityRole="button"
            accessibilityLabel={`Editar médico ${item.nome || ''}`}
          >
            <Text style={styles.botaoEditarTexto}>
              Editar cadastro
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoExcluir}
            onPress={() => confirmarExclusao(item.id, item.nome || 'este médico')}
            accessibilityRole="button"
            accessibilityLabel={`Excluir médico ${item.nome || ''}`}
          >
            <Text style={styles.botaoExcluirTexto}>
              Excluir
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (carregando && medicos.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#173B61" />

        <Text style={styles.textoCarregando}>
          Carregando médicos...
        </Text>
      </View>
    );
  }

  if (erro && medicos.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.cardErro}>
          <Text style={styles.tituloErro}>
            Não foi possível carregar os médicos
          </Text>

          <Text style={styles.erroText}>
            {erro}
          </Text>

          <TouchableOpacity
            style={styles.botaoTentar}
            onPress={buscarMedicos}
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
          Médicos
        </Text>

        <Text style={styles.subtitulo}>
          Gerencie os profissionais da clínica.
        </Text>

        <View style={styles.resumo}>
          <View style={styles.resumoIcone}>
            <Text style={styles.resumoIconeTexto}>
              M
            </Text>
          </View>

          <View>
            <Text style={styles.resumoNumero}>
              {medicos.length}
            </Text>

            <Text style={styles.resumoLegenda}>
              Profissionais cadastrados
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.tituloListaContainer}>
          <Text style={styles.tituloLista}>
            Equipe médica
          </Text>

          <Text style={styles.quantidade}>
            {medicos.length} registro(s)
          </Text>
        </View>

        {erro ? (
          <Text style={styles.aviso}>
            {erro}
          </Text>
        ) : null}

        <SectionList
          sections={medicosAgrupados}
          keyExtractor={(item) => String(item.id)}
          renderSectionHeader={({ section }) => (
            <View style={styles.secao}>
              <Text style={styles.secaoTexto}>
                {section.title}
              </Text>
            </View>
          )}
          renderItem={renderMedico}
          showsVerticalScrollIndicator={false}
          refreshing={carregando}
          onRefresh={buscarMedicos}
          contentContainerStyle={
            medicos.length === 0
              ? styles.listaVazia
              : styles.lista
          }
          ListEmptyComponent={
            <View style={styles.vazio}>
              <View style={styles.vazioIcone}>
                <Text style={styles.vazioIconeTexto}>
                  M
                </Text>
              </View>

              <Text style={styles.vazioTitulo}>
                Nenhum médico cadastrado
              </Text>

              <Text style={styles.vazioTexto}>
                Cadastre um profissional para começar a organizar
                a equipe médica da clínica.
              </Text>
            </View>
          }
        />
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('CadastroEdicaoMedicoScreen')
        }
        accessibilityRole="button"
        accessibilityLabel="Cadastrar novo médico"
      >
        <Text style={styles.fabText}>
          +
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F3F7FC',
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
  },

  listaVazia: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 80,
  },

  secao: {
    backgroundColor: '#E5EEF7',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 9,
    marginBottom: 10,
    marginTop: 3,
  },

  secaoTexto: {
    color: '#173B61',
    fontSize: 13,
    fontWeight: 'bold',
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

  foto: {
    width: 61,
    height: 61,
    borderRadius: 19,
    backgroundColor: '#EAF2FA',
    marginRight: 13,
  },

  fotoPlaceholder: {
    width: 61,
    height: 61,
    borderRadius: 19,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  fotoPlaceholderTexto: {
    color: '#173B61',
    fontSize: 25,
    fontWeight: 'bold',
  },

  infoContainer: {
    flex: 1,
  },

  nome: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#263B50',
  },

  especialidade: {
    fontSize: 12,
    color: '#52677D',
    marginTop: 5,
  },

  crm: {
    fontSize: 11,
    color: '#8493A5',
    marginTop: 4,
  },

  fotoIndisponivel: {
    fontSize: 10,
    color: '#9A6700',
    marginTop: 5,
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

  fabText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -2,
  },

  vazio: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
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

  tituloErro: {
    color: '#173B61',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  erroText: {
    color: '#718096',
    marginTop: 10,
    fontSize: 13,
    textAlign: 'center',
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

  aviso: {
    color: '#8A5A00',
    backgroundColor: '#FFF3CD',
    padding: 10,
    borderRadius: 9,
    marginBottom: 10,
    fontSize: 12,
  },
});
