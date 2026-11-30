
import React from 'react';

import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';

import BotaoMenu from '../../components/BotaoMenu';
import useSincronizacao from '../../hooks/useSincronizacao';
import { limparToken } from '../../services/sessao';

const Logo = require('../../../assets/logo.png');
const IconeMedic = require('../../../assets/usuario-md.png');
const IconePaciente = require('../../../assets/utilizador.png');
const IconeConsulta = require('../../../assets/calendario.png');

const MenuScreen = ({ navigation }) => {
  // Mantém a sincronização automática durante a navegação autenticada.
  useSincronizacao({ intervaloMinutos: 30, habilitado: true });

  const handleLogout = async () => {
    try {
      await limparToken();
    } finally {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#173B61"
        barStyle="light-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudo}
      >
        <View style={styles.cabecalho}>
          <View style={styles.topo}>
            <Image
              source={Logo}
              style={styles.logo}
              resizeMode="contain"
            />

            <View style={styles.status}>
              <View style={styles.indicador} />
              <Text style={styles.statusTexto}>Sistema ativo</Text>
            </View>
          </View>

          <Text style={styles.subtitulo}>BEM-VINDO AO DUOMED</Text>

          <Text style={styles.titulo}>
            Gerenciando sua clínica
          </Text>

          <Text style={styles.descricao}>
            Tudo o que você precisa para organizar seus atendimentos
            em um só lugar.
          </Text>
        </View>

        <View style={styles.areaMenu}>
          <Text style={styles.tituloSecao}>Acesso rápido</Text>

          <Text style={styles.instrucao}>
            Escolha uma opção para continuar.
          </Text>

          <View style={styles.grade}>
            <BotaoMenu
              icone={IconeMedic}
              titulo="Médicos"
              descricao="Gerenciar profissionais"
              simbolo="M"
              onPress={() => navigation.navigate('Medicos')}
            />

            <BotaoMenu
              icone={IconePaciente}
              titulo="Pacientes"
              descricao="Gerenciar pacientes"
              simbolo="P"
              onPress={() => navigation.navigate('Pacientes')}
            />

            <BotaoMenu
              icone={IconeConsulta}
              titulo="Consultas"
              descricao="Agenda e atendimentos"
              simbolo="C"
              onPress={() => navigation.navigate('Consultas')}
            />

            <BotaoMenu
              icone={IconeConsulta}
              titulo="Sincronizar agenda"
              descricao="Atualizar informações"
              simbolo="S"
              onPress={() => navigation.navigate('SincronizarAgenda')}
            />

            <BotaoMenu
              icone={IconeConsulta}
              titulo="Histórico"
              descricao="Sincronizações e tarefas"
              simbolo="H"
              onPress={() => navigation.navigate('HistoricoSincronizacoes')}
            />

            <BotaoMenu
              icone={IconeConsulta}
              titulo="Sinais vitais"
              descricao="Importar medições"
              simbolo="V"
              onPress={() => navigation.navigate('SinaisVitais')}
            />
          </View>

          <TouchableOpacity
            style={styles.cardMapa}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Mapa')}
          >
            <View style={styles.mapaIcone}>
              <Text style={styles.mapaSimbolo}>⌖</Text>
            </View>

            <View style={styles.mapaConteudo}>
              <Text style={styles.mapaTitulo}>Mapa da clínica</Text>
              <Text style={styles.mapaDescricao}>
                Localização e como chegar
              </Text>
            </View>

            <Text style={styles.seta}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoSair}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.textoSair}>Sair da conta</Text>
          </TouchableOpacity>

          <Text style={styles.rodape}>
            DuoMed • Gestão inteligente de clínicas
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  conteudo: {
    paddingBottom: 30,
  },

  cabecalho: {
    backgroundColor: '#173B61',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  logo: {
    width: 145,
    height: 65,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },

  indicador: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#55D6A0',
    marginRight: 7,
  },

  statusTexto: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  subtitulo: {
    color: '#9CC8EF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 9,
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  descricao: {
    color: '#D5E4F2',
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 300,
  },

  areaMenu: {
    paddingHorizontal: 18,
    paddingTop: 26,
  },

  tituloSecao: {
    color: '#173B61',
    fontSize: 21,
    fontWeight: 'bold',
  },

  instrucao: {
    color: '#718096',
    fontSize: 13,
    marginTop: 5,
    marginBottom: 18,
  },

  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  cardMapa: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 17,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E4ECF5',
  },

  mapaIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E8F2FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapaSimbolo: {
    color: '#2475B8',
    fontSize: 30,
    fontWeight: 'bold',
  },

  mapaConteudo: {
    flex: 1,
    marginLeft: 13,
  },

  mapaTitulo: {
    color: '#173B61',
    fontSize: 15,
    fontWeight: 'bold',
  },

  mapaDescricao: {
    color: '#8290A2',
    fontSize: 12,
    marginTop: 4,
  },

  seta: {
    color: '#2475B8',
    fontSize: 27,
    marginLeft: 8,
  },

  botaoSair: {
    alignItems: 'center',
    padding: 15,
    marginTop: 12,
  },

  textoSair: {
    color: '#C34B58',
    fontSize: 13,
    fontWeight: '600',
  },

  rodape: {
    color: '#9AA8B8',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 5,
  },
});

export default MenuScreen;
