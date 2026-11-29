
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { api } from '../../services/api';
import criarServicoBle, {
  BLE_MODO_SIMULADO,
} from '../../services/bluetooth';

const TEMPO_MAXIMO_BUSCA_MS = 10000;

export default function SinaisVitais({ navigation }) {
  const servicoBle = useRef(null);
  if (!servicoBle.current) servicoBle.current = criarServicoBle();

  const [dispositivos, setDispositivos] = useState([]);
  const [estado, setEstado] = useState('inicio');
  const [leituras, setLeituras] = useState([]);
  const [dispositivoAtual, setDispositivoAtual] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [buscaConcluida, setBuscaConcluida] = useState(false);
  const [importando, setImportando] = useState(false);

  const estadoRef = useRef('inicio');
  const telaAtiva = useRef(true);
  const buscaAtiva = useRef(false);
  const dispositivosRef = useRef([]);
  const temporizadorBusca = useRef(null);

  const limparTemporizadorBusca = useCallback(() => {
    if (temporizadorBusca.current !== null) {
      clearTimeout(temporizadorBusca.current);
      temporizadorBusca.current = null;
    }
  }, []);

  const mudarEstado = useCallback(novoEstado => {
    estadoRef.current = novoEstado;
    if (telaAtiva.current) setEstado(novoEstado);
  }, []);

  const finalizarBusca = useCallback((mensagemVazia) => {
    if (!buscaAtiva.current) return;

    buscaAtiva.current = false;
    limparTemporizadorBusca();

    if (!telaAtiva.current) return;

    servicoBle.current?.pararBusca();
    setBuscaConcluida(true);
    mudarEstado('inicio');

    if (dispositivosRef.current.length === 0) {
      setMensagem(
        mensagemVazia ||
        'Nenhum equipamento encontrado. Verifique o aparelho e o Bluetooth. Você também pode digitar os valores manualmente.'
      );
    }
  }, [limparTemporizadorBusca, mudarEstado]);

  const cancelarBusca = useCallback(() => {
    if (!buscaAtiva.current) return;

    buscaAtiva.current = false;
    limparTemporizadorBusca();
    servicoBle.current?.pararBusca();
    setBuscaConcluida(false);
    setMensagem('Busca cancelada. Você pode tentar novamente.');
    mudarEstado('inicio');
  }, [limparTemporizadorBusca, mudarEstado]);

  const desconectar = useCallback(async () => {
    try {
      await servicoBle.current?.desconectar();
    } catch {
      // A interface será limpa mesmo se a conexão já tiver caído.
    }

    if (telaAtiva.current) {
      setDispositivoAtual(null);
      setLeituras([]);
      setMensagem('');
      mudarEstado('inicio');
    }
  }, [mudarEstado]);

  useEffect(() => {
    telaAtiva.current = true;

    const removerFocus = navigation.addListener('focus', () => {
      telaAtiva.current = true;

      if (estadoRef.current === 'procurando') {
        buscaAtiva.current = false;
        limparTemporizadorBusca();
        servicoBle.current?.pararBusca();
        mudarEstado('inicio');
      }
    });

    const removerBlur = navigation.addListener('blur', () => {
      telaAtiva.current = false;
      buscaAtiva.current = false;
      limparTemporizadorBusca();
      servicoBle.current?.pararBusca();
      servicoBle.current?.desconectar();
      estadoRef.current = 'inicio';
    });

    return () => {
      telaAtiva.current = false;
      buscaAtiva.current = false;
      limparTemporizadorBusca();
      removerFocus();
      removerBlur();
      servicoBle.current?.pararBusca();
      servicoBle.current?.desconectar();
    };
  }, [navigation, limparTemporizadorBusca, mudarEstado]);

  const iniciarBusca = async () => {
    if (['procurando', 'conectando', 'conectado'].includes(estadoRef.current)) {
      return;
    }

    buscaAtiva.current = true;
    dispositivosRef.current = [];
    setDispositivos([]);
    setBuscaConcluida(false);
    setMensagem('');
    mudarEstado('procurando');

    try {
      const permissao = await servicoBle.current.solicitarPermissoes();

      if (!telaAtiva.current || !buscaAtiva.current) return;

      if (!permissao) {
        buscaAtiva.current = false;
        setMensagem('Permissão Bluetooth negada. Autorize o acesso nas configurações e tente novamente.');
        setBuscaConcluida(true);
        mudarEstado('inicio');
        return;
      }

      temporizadorBusca.current = setTimeout(() => {
        servicoBle.current?.pararBusca();
        finalizarBusca('A busca excedeu o tempo limite. Tente novamente ou use a digitação manual.');
      }, TEMPO_MAXIMO_BUSCA_MS);

      servicoBle.current.procurar(
        aparelho => {
          if (!telaAtiva.current || !buscaAtiva.current) return;
          if (dispositivosRef.current.some(item => item.id === aparelho.id)) return;

          dispositivosRef.current = [...dispositivosRef.current, aparelho];
          setDispositivos(dispositivosRef.current);
        },
        () => finalizarBusca(),
        erro => {
          if (!telaAtiva.current || !buscaAtiva.current) return;
          setMensagem(erro?.message || 'Ocorreu um erro durante a busca Bluetooth.');
        }
      );
    } catch (erro) {
      if (!telaAtiva.current || !buscaAtiva.current) return;

      buscaAtiva.current = false;
      limparTemporizadorBusca();
      setMensagem(erro?.message || 'Não foi possível iniciar a busca Bluetooth.');
      setBuscaConcluida(true);
      mudarEstado('inicio');
    }
  };

  const conectarDispositivo = async aparelho => {
    buscaAtiva.current = false;
    limparTemporizadorBusca();
    servicoBle.current.pararBusca();
    setLeituras([]);
    setMensagem('');
    setDispositivoAtual(null);
    mudarEstado('conectando');

    try {
      await servicoBle.current.conectar(aparelho.id);

      if (!telaAtiva.current) {
        await servicoBle.current.desconectar();
        return;
      }

      setDispositivoAtual(aparelho);
      mudarEstado('conectado');

      servicoBle.current.monitorarFrequencia(
        valor => {
          if (!telaAtiva.current || estadoRef.current !== 'conectado') return;

          const numero = Number(valor);

          if (!Number.isFinite(numero) || numero < 30 || numero > 250) return;

          setLeituras(anteriores => [...anteriores, Math.round(numero)]);
        },
        erro => {
          if (!telaAtiva.current) return;

          servicoBle.current.desconectar();
          setDispositivoAtual(null);
          setLeituras([]);
          setMensagem(erro?.message || 'A conexão foi perdida. Tente novamente ou digite os valores manualmente.');
          mudarEstado('inicio');
        }
      );
    } catch (erro) {
      if (!telaAtiva.current) return;

      await servicoBle.current.desconectar();
      setDispositivoAtual(null);
      setLeituras([]);
      setMensagem(erro?.message || 'Não foi possível conectar ao equipamento.');
      mudarEstado('inicio');
    }
  };

  const importarParaProntuario = async () => {
    if (BLE_MODO_SIMULADO) {
      Alert.alert(
        'Modo de demonstração',
        'As leituras exibidas são fictícias e não podem ser gravadas no prontuário como medições reais. Use um equipamento BLE configurado ou a digitação manual.'
      );
      return;
    }

    if (leituras.length === 0) {
      Alert.alert('Sem leituras', 'Aguarde pelo menos uma leitura antes de continuar.');
      return;
    }

    if (importando) return;

    const mediaCalculada = Math.round(
      leituras.reduce((total, valor) => total + valor, 0) / leituras.length
    );

    setImportando(true);

    try {
      await api.post('/sinaisVitais', {
        frequenciaCardiaca: mediaCalculada,
        quantidadeLeituras: leituras.length,
        origem: 'bluetooth',
        dispositivo: dispositivoAtual?.name || 'Aparelho BLE',
        dataHora: new Date().toISOString(),
      });

      Alert.alert(
        'Importação concluída',
        `Registro enviado à API. Média: ${mediaCalculada} BPM.`
      );
    } catch (erro) {
      Alert.alert(
        'Falha na importação',
        erro?.message || 'Não foi possível gravar os sinais vitais.'
      );
    } finally {
      setImportando(false);
    }
  };

  const abrirDigitacaoManual = () => {
    navigation.navigate('SinaisVitaisManual');
  };

  const media = leituras.length
    ? Math.round(leituras.reduce((soma, valor) => soma + valor, 0) / leituras.length)
    : null;

  const renderDispositivo = ({ item }) => (
    <TouchableOpacity
      style={styles.dispositivoCard}
      onPress={() => conectarDispositivo(item)}
      disabled={estado !== 'inicio'}
      accessibilityRole="button"
      accessibilityLabel={`Conectar a ${item.name || 'aparelho sem nome'}`}
      activeOpacity={0.8}
    >
      <View style={styles.dispositivoIcone}>
        <Text style={styles.bluetoothIcone}>ᛒ</Text>
      </View>

      <View style={styles.dispositivoTexto}>
        <Text style={styles.nomeAparelho}>
          {item.name || 'Aparelho sem nome'}
        </Text>
        <Text style={styles.dispositivoDescricao}>
          Toque para conectar ao equipamento
        </Text>
      </View>

      <Text style={styles.seta}>›</Text>
    </TouchableOpacity>
  );

  const cabecalho = (
    <>
      <View style={styles.header}>
        <View style={styles.headerIcone}>
          <Text style={styles.headerIconeTexto}>♥</Text>
        </View>

        <View style={styles.headerTextos}>
          <Text style={styles.headerTitulo}>Sinais vitais</Text>
          <Text style={styles.headerSubtitulo}>
            Monitoramento da frequência cardíaca
          </Text>
        </View>
      </View>

      {BLE_MODO_SIMULADO && (
        <View style={styles.avisoDemo}>
          <Text style={styles.avisoDemoTitulo}>
            Modo de demonstração
          </Text>
          <Text style={styles.avisoDemoTexto}>
            Os equipamentos e valores são simulados. Nenhum dispositivo físico está sendo medido.
          </Text>
        </View>
      )}

      {estado !== 'conectado' && (
        <View style={styles.cardBusca}>
          <Text style={styles.cardTitulo}>Dispositivo Bluetooth</Text>
          <Text style={styles.cardDescricao}>
            Conecte um equipamento compatível para receber as medições automaticamente.
          </Text>

          <TouchableOpacity
            style={[
              styles.botaoPrincipal,
              estado === 'procurando' && styles.botaoCancelarBusca,
            ]}
            onPress={estado === 'procurando' ? cancelarBusca : iniciarBusca}
            activeOpacity={0.85}
          >
            <Text style={styles.botaoPrincipalTexto}>
              {estado === 'procurando'
                ? 'Cancelar busca'
                : '⌕  Procurar equipamentos'}
            </Text>
          </TouchableOpacity>

          {estado === 'procurando' && (
            <View style={styles.carregando}>
              <ActivityIndicator size="large" color="#168B91" />
              <Text style={styles.info}>
                Procurando equipamentos Bluetooth...
              </Text>
              <Text style={styles.infoSecundaria}>
                A busca pode levar até 10 segundos.
              </Text>
            </View>
          )}

          {mensagem !== '' && (
            <View style={styles.aviso}>
              <Text style={styles.avisoTexto}>{mensagem}</Text>
            </View>
          )}

          {buscaConcluida && dispositivos.length === 0 && (
            <Text style={styles.infoSecundaria}>
              Nenhum equipamento disponível. Você também pode digitar os valores manualmente.
            </Text>
          )}
        </View>
      )}

      {estado === 'conectando' && (
        <View style={styles.cardCarregando}>
          <ActivityIndicator size="large" color="#168B91" />
          <Text style={styles.info}>Conectando ao equipamento...</Text>
        </View>
      )}

      {estado === 'conectado' && (
        <View style={styles.cardConectado}>
          <View style={styles.conexaoTopo}>
            <View style={styles.statusConectado}>
              <View style={styles.pontoVerde} />
              <Text style={styles.statusConectadoTexto}>Conectado</Text>
            </View>
          </View>

          <Text style={styles.nomeConectado}>
            {dispositivoAtual?.name || 'Aparelho BLE'}
          </Text>

          <View style={styles.divisor} />

          <Text style={styles.rotulo}>Última leitura</Text>

          <View style={styles.bpmLinha}>
            <Text style={styles.bpm}>
              {leituras.length ? leituras[leituras.length - 1] : '--'}
            </Text>
            <Text style={styles.unidade}>BPM</Text>
          </View>

          <View style={styles.indicadores}>
            <View style={styles.indicador}>
              <Text style={styles.indicadorValor}>{leituras.length}</Text>
              <Text style={styles.indicadorRotulo}>Leituras recebidas</Text>
            </View>

            <View style={styles.indicadorDivisor} />

            <View style={styles.indicador}>
              <Text style={styles.indicadorValor}>
                {media === null ? '--' : media}
              </Text>
              <Text style={styles.indicadorRotulo}>Média (BPM)</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.botaoPrincipal,
              styles.botaoImportar,
              (BLE_MODO_SIMULADO || importando || leituras.length === 0) &&
                styles.botaoDesabilitado,
            ]}
            onPress={importarParaProntuario}
            disabled={BLE_MODO_SIMULADO || importando || leituras.length === 0}
          >
            {importando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoPrincipalTexto}>
                {BLE_MODO_SIMULADO
                  ? 'Importação desativada (demonstração)'
                  : 'Importar para o prontuário'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoDesconectar}
            onPress={desconectar}
            disabled={importando}
          >
            <Text style={styles.botaoDesconectarTexto}>Desconectar dispositivo</Text>
          </TouchableOpacity>
        </View>
      )}

      {estado === 'inicio' && dispositivos.length > 0 && (
        <View style={styles.listaContainer}>
          <Text style={styles.cardTitulo}>Equipamentos encontrados</Text>
          <Text style={styles.cardDescricao}>
            Selecione um dispositivo para iniciar a conexão.
          </Text>
        </View>
      )}
    </>
  );

  const rodape = (
    <View style={styles.manualContainer}>
      <View style={styles.manualIcone}>
        <Text style={styles.manualIconeTexto}>✎</Text>
      </View>

      <View style={styles.manualTextos}>
        <Text style={styles.manualTitulo}>Prefere inserir os dados?</Text>
        <Text style={styles.manualDescricao}>
          Informe os sinais vitais manualmente.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.botaoManual}
        onPress={abrirDigitacaoManual}
        activeOpacity={0.85}
      >
        <Text style={styles.botaoManualTexto}>Digitar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={
          estado === 'inicio' || estado === 'procurando'
            ? dispositivos
            : []
        }
        keyExtractor={item => item.id}
        renderItem={renderDispositivo}
        ListHeaderComponent={cabecalho}
        ListFooterComponent={rodape}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  conteudo: {
    padding: 18,
    paddingBottom: 30,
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
    fontSize: 22,
    fontWeight: 'bold',
  },

  headerSubtitulo: {
    color: '#D6E5F3',
    fontSize: 12,
    marginTop: 4,
  },

  avisoDemo: {
    backgroundColor: '#FFF4D6',
    borderWidth: 1,
    borderColor: '#F1D995',
    padding: 15,
    borderRadius: 14,
    marginBottom: 16,
  },

  avisoDemoTitulo: {
    color: '#805B0A',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },

  avisoDemoTexto: {
    color: '#765B20',
    fontSize: 13,
    lineHeight: 19,
  },

  cardBusca: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5ECF4',
  },

  cardTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#173B61',
    marginBottom: 7,
  },

  cardDescricao: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 20,
    marginBottom: 17,
  },

  botaoPrincipal: {
    backgroundColor: '#173B61',
    minHeight: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  botaoPrincipalTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },

  botaoCancelarBusca: {
    backgroundColor: '#C94A4A',
  },

  carregando: {
    alignItems: 'center',
    paddingVertical: 22,
  },

  info: {
    color: '#173B61',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },

  infoSecundaria: {
    color: '#718096',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
  },

  aviso: {
    backgroundColor: '#FFF0E8',
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },

  avisoTexto: {
    color: '#8A2C0D',
    fontSize: 13,
    lineHeight: 19,
  },

  dispositivoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5ECF4',
  },

  dispositivoIcone: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  bluetoothIcone: {
    fontSize: 23,
    color: '#168B91',
    fontWeight: 'bold',
  },

  dispositivoTexto: {
    flex: 1,
  },

  nomeAparelho: {
    color: '#173B61',
    fontSize: 15,
    fontWeight: 'bold',
  },

  dispositivoDescricao: {
    color: '#718096',
    fontSize: 12,
    marginTop: 4,
  },

  seta: {
    color: '#168B91',
    fontSize: 27,
    marginLeft: 8,
  },

  listaContainer: {
    marginTop: 8,
    marginBottom: 12,
  },

  cardCarregando: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    marginBottom: 16,
  },

  cardConectado: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#DCEBEA',
  },

  conexaoTopo: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  statusConectado: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E4F5EE',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  pontoVerde: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#20A36B',
    marginRight: 7,
  },

  statusConectadoTexto: {
    color: '#16764B',
    fontSize: 12,
    fontWeight: 'bold',
  },

  nomeConectado: {
    color: '#173B61',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },

  divisor: {
    height: 1,
    backgroundColor: '#E8EEF5',
    marginVertical: 18,
  },

  rotulo: {
    color: '#718096',
    fontSize: 14,
    textAlign: 'center',
  },

  bpmLinha: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginVertical: 8,
  },

  bpm: {
    color: '#168B91',
    fontSize: 62,
    fontWeight: 'bold',
  },

  unidade: {
    color: '#718096',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },

  indicadores: {
    flexDirection: 'row',
    backgroundColor: '#F3F7FC',
    borderRadius: 13,
    paddingVertical: 16,
    marginTop: 12,
    marginBottom: 20,
  },

  indicador: {
    flex: 1,
    alignItems: 'center',
  },

  indicadorValor: {
    color: '#173B61',
    fontSize: 22,
    fontWeight: 'bold',
  },

  indicadorRotulo: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },

  indicadorDivisor: {
    width: 1,
    backgroundColor: '#DCE5EF',
  },

  botaoImportar: {
    backgroundColor: '#168B91',
  },

  botaoDesabilitado: {
    backgroundColor: '#AAB8C5',
  },

  botaoDesconectar: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  botaoDesconectarTexto: {
    color: '#C94A4A',
    fontSize: 14,
    fontWeight: 'bold',
  },

  manualContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#E5ECF4',
  },

  manualIcone: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E8F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  manualIconeTexto: {
    fontSize: 23,
    color: '#168B91',
  },

  manualTextos: {
    flex: 1,
  },

  manualTitulo: {
    color: '#173B61',
    fontSize: 13,
    fontWeight: 'bold',
  },

  manualDescricao: {
    color: '#718096',
    fontSize: 11,
    marginTop: 4,
  },

  botaoManual: {
    backgroundColor: '#E8F5F5',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
  },

  botaoManualTexto: {
    color: '#168B91',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
