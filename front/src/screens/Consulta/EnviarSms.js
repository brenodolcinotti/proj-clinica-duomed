
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import { api } from '../../services/api';

import {
  normalizarNumero,
  avaliarTexto,
  criarTextoSms,
  verificarDisponibilidadeSms,
  pedirEnvioPeloAparelho,
  pedirEnvioPeloServidor,
} from '../../services/sms';

const TIPOS = [
  { id: 'confirmacao', titulo: 'Confirmação' },
  { id: 'lembrete', titulo: 'Lembrete' },
  { id: 'cancelamento', titulo: 'Cancelamento' },
];

export default function EnviarSms({ route, navigation }) {
  const consultaInicial = route.params?.consulta || null;

  const [consulta, setConsulta] = useState(consultaInicial);
  const [paciente, setPaciente] = useState(route.params?.paciente || null);
  const [tipo, setTipo] = useState(route.params?.tipo || 'confirmacao');
  const [telefone, setTelefone] = useState('');
  const [textoAparelho, setTextoAparelho] = useState('');
  const [disponivelNoAparelho, setDisponivelNoAparelho] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [enviandoAparelho, setEnviandoAparelho] = useState(false);
  const [enviandoServidor, setEnviandoServidor] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro('');

      try {
        const consultaId = consultaInicial?.id || route.params?.consultaId;

        const dadosConsulta = consultaId
          ? await api.get(`/consultas/${encodeURIComponent(String(consultaId))}`)
          : consultaInicial;

        if (!dadosConsulta?.id) {
          throw new Error(
            'Não foi possível identificar a consulta para enviar o SMS.'
          );
        }

        const dadosPaciente =
          paciente ||
          await api.get(
            `/pacientes/${encodeURIComponent(String(dadosConsulta.pacienteId))}`
          );

        const numero = normalizarNumero(dadosPaciente?.telefone);

        if (!numero) {
          throw new Error(
            'O paciente não possui telefone válido. Atualize o cadastro antes de enviar o SMS.'
          );
        }

        const podeEnviarNoAparelho = await verificarDisponibilidadeSms();

        if (ativo) {
          setConsulta(dadosConsulta);
          setPaciente(dadosPaciente);
          setTelefone(numero);
          setDisponivelNoAparelho(podeEnviarNoAparelho);
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error?.message ||
            'Não foi possível carregar os dados do paciente.'
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [consultaInicial?.id, route.params?.consultaId]);

  // O aparelho utiliza o texto editável.
  // O servidor continua utilizando o modelo protegido da API.
  const textoModeloServidor = useMemo(() => {
    if (!consulta) return '';

    try {
      return criarTextoSms(tipo, consulta);
    } catch {
      return '';
    }
  }, [consulta, tipo]);

  useEffect(() => {
    setTextoAparelho(textoModeloServidor);
  }, [textoModeloServidor]);

  const avaliacaoAparelho = useMemo(
    () => avaliarTexto(textoAparelho),
    [textoAparelho]
  );

  const avaliacaoServidor = useMemo(
    () => avaliarTexto(textoModeloServidor),
    [textoModeloServidor]
  );

  const enviarPeloAparelho = async () => {
    setErro('');
    setEnviandoAparelho(true);

    try {
      const retorno = await pedirEnvioPeloAparelho(
        [telefone],
        textoAparelho
      );

      const resultado = retorno?.result || 'unknown';

      let mensagem;

      if (resultado === 'cancelled') {
        mensagem =
          'A composição da mensagem foi cancelada. Nenhum envio foi confirmado.';
      } else if (resultado === 'sent') {
        mensagem =
          'O app de mensagens informou que a ação foi iniciada. Confira no próprio app; o DuoMed não confirma a entrega.';
      } else {
        mensagem =
          'O sistema não informou o resultado do envio. Confira manualmente no app de mensagens; não registre o paciente como avisado.';
      }

      Alert.alert('Resultado do aparelho', mensagem);
    } catch (error) {
      Alert.alert(
        'Não foi possível abrir o SMS',
        error?.message ||
        'Verifique se este aparelho possui serviço de SMS.'
      );
    } finally {
      setEnviandoAparelho(false);
    }
  };

  const confirmarEnvioServidor = () => {
    const quantidade = avaliacaoServidor.segmentos;

    Alert.alert(
      'Confirmar envio pelo servidor',
      `O gateway da clínica enviará uma mensagem para ${telefone}. Serão usados ${quantidade} segmento(s) de SMS. O envio pode gerar cobrança para a clínica. A aceitação não significa entrega. Deseja continuar?`,
      [
        { text: 'Voltar', style: 'cancel' },
        { text: 'Confirmar envio', onPress: enviarPeloServidor },
      ]
    );
  };

  const enviarPeloServidor = async () => {
    setErro('');
    setEnviandoServidor(true);

    try {
      const resposta = await pedirEnvioPeloServidor(
        consulta.id,
        tipo
      );

      Alert.alert(
        'SMS enfileirado',
        `A API aceitou a solicitação. Status: ${resposta.status || 'enfileirada'}. Isso ainda não confirma que a mensagem chegou ao celular do paciente.\n\nIdentificador: ${resposta.id || 'não informado'}`
      );
    } catch (error) {
      const detalhe = error?.codigo
        ? `\nCódigo Twilio: ${error.codigo}`
        : '';

      Alert.alert(
        'Falha no envio',
        `${error?.message || 'Não foi possível solicitar o SMS.'}${detalhe}`
      );
    } finally {
      setEnviandoServidor(false);
    }
  };

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#173B61" />
        <Text style={styles.textoAuxiliar}>
          Carregando dados da consulta...
        </Text>
      </View>
    );
  }

  if (erro && !consulta) {
    return (
      <View style={styles.centro}>
        <View style={styles.cardErro}>
          <Text style={styles.iconeErro}>!</Text>
          <Text style={styles.erro}>{erro}</Text>
        </View>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.botaoTexto}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoIcone}>
          <Text style={styles.cabecalhoIconeTexto}>SMS</Text>
        </View>

        <Text style={styles.titulo}>Comunicação com o paciente</Text>

        <Text style={styles.subtitulo}>
          Gerencie o envio de mensagens relacionadas à consulta.
        </Text>

        <View style={styles.identificador}>
          <Text style={styles.identificadorTexto}>
            CONSULTA #{consulta?.id}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.tituloCard}>Dados do paciente</Text>

        <View style={styles.linhaInformacao}>
          <View style={styles.iconeInformacao}>
            <Text style={styles.iconeInformacaoTexto}>P</Text>
          </View>

          <View style={styles.informacao}>
            <Text style={styles.rotulo}>Paciente</Text>
            <Text style={styles.valor}>
              {paciente?.nome || 'Paciente'}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInformacao}>
          <View style={styles.iconeInformacao}>
            <Text style={styles.iconeInformacaoTexto}>T</Text>
          </View>

          <View style={styles.informacao}>
            <Text style={styles.rotulo}>Telefone normalizado</Text>
            <Text style={styles.valor}>{telefone}</Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaInformacao}>
          <View style={styles.iconeInformacao}>
            <Text style={styles.iconeInformacaoTexto}>C</Text>
          </View>

          <View style={styles.informacao}>
            <Text style={styles.rotulo}>Data e horário</Text>
            <Text style={styles.valor}>
              {consulta?.data} às {consulta?.horario}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.linhaStatus}>
          <Text style={styles.rotulo}>Status da consulta</Text>

          <View style={styles.status}>
            <Text style={styles.statusTexto}>
              {consulta?.status}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.secao}>Tipo de mensagem</Text>

      <Text style={styles.descricaoSecao}>
        Selecione o objetivo da comunicação.
      </Text>

      <View style={styles.tipos}>
        {TIPOS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.tipoBotao,
              tipo === item.id && styles.tipoSelecionado,
            ]}
            onPress={() => setTipo(item.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: tipo === item.id }}
          >
            <Text
              style={[
                styles.tipoTexto,
                tipo === item.id && styles.tipoTextoSelecionado,
              ]}
            >
              {item.titulo}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.cabecalhoSecao}>
        <Text style={styles.secao}>Prévia da mensagem</Text>

        <View style={styles.etiquetaEditavel}>
          <Text style={styles.etiquetaEditavelTexto}>
            EDITÁVEL NO APARELHO
          </Text>
        </View>
      </View>

      <View style={styles.mensagem}>
        <TextInput
          value={textoAparelho}
          onChangeText={setTextoAparelho}
          multiline
          textAlignVertical="top"
          style={styles.campoMensagem}
          accessibilityLabel="Texto editável para abrir no aplicativo de mensagens do aparelho"
          placeholder="Digite uma mensagem sem dados clínicos"
          placeholderTextColor="#98A2B3"
        />
      </View>

      <View style={styles.contadorLinha}>
        <Text
          style={[
            styles.contador,
            avaliacaoAparelho.segmentos > 1 && styles.contadorAlerta,
          ]}
        >
          Aparelho: {avaliacaoAparelho.caracteres} caracteres ·{' '}
          {avaliacaoAparelho.segmentos} segmento(s) ·{' '}
          {avaliacaoAparelho.codificacao}
        </Text>
      </View>

      {avaliacaoAparelho.alerta ? (
        <Text style={styles.alertaSegmento}>
          {avaliacaoAparelho.alerta}
        </Text>
      ) : null}

      <View style={styles.modeloServidor}>
        <Text style={styles.modeloServidorTitulo}>
          Modelo protegido do servidor
        </Text>

        <Text style={styles.textoModeloServidor}>
          {textoModeloServidor || 'Modelo de mensagem indisponível.'}
        </Text>

        <Text style={styles.contadorServidor}>
          Servidor: {avaliacaoServidor.caracteres} caracteres ·{' '}
          {avaliacaoServidor.segmentos} segmento(s)
        </Text>
      </View>

      <View style={styles.avisoPrivacidade}>
        <View style={styles.avisoCabecalho}>
          <Text style={styles.avisoIcone}>!</Text>
          <Text style={styles.avisoTitulo}>
            Proteção de dados pessoais
          </Text>
        </View>

        <Text style={styles.avisoTexto}>
          Não inclua diagnósticos, especialidades, medicamentos ou
          resultados de exames. O SMS pode aparecer na tela bloqueada
          do telefone.
        </Text>
      </View>

      <View style={styles.cabecalhoSecao}>
        <Text style={styles.secao}>1. Envio pelo aparelho</Text>

        <View
          style={[
            styles.indicadorDisponibilidade,
            disponivelNoAparelho
              ? styles.disponivel
              : styles.indisponivel,
          ]}
        >
          <Text style={styles.indicadorDisponibilidadeTexto}>
            {disponivelNoAparelho ? 'Disponível' : 'Indisponível'}
          </Text>
        </View>
      </View>

      <Text style={styles.textoAuxiliar}>
        Abre o aplicativo de mensagens com o número e o texto
        preenchidos. O usuário decide se toca em enviar. A mensagem
        utiliza o número e o plano da pessoa que está usando o celular.
      </Text>

      <TouchableOpacity
        style={[
          styles.botao,
          styles.botaoAparelho,
          (
            !disponivelNoAparelho ||
            enviandoAparelho ||
            enviandoServidor
          ) && styles.botaoDesativado,
        ]}
        onPress={enviarPeloAparelho}
        disabled={
          !disponivelNoAparelho ||
          !textoAparelho.trim() ||
          enviandoAparelho ||
          enviandoServidor
        }
        accessibilityRole="button"
        accessibilityLabel="Abrir o aplicativo de mensagens deste aparelho com o texto preenchido"
      >
        {enviandoAparelho ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.botaoTexto}>
            Abrir app de mensagens
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.divisorSecao} />

      <Text style={styles.secao}>2. Envio pelo servidor da clínica</Text>

      <Text style={styles.textoAuxiliar}>
        O DuoMed solicita o envio à API da clínica. O servidor encaminha
        a mensagem ao gateway e utiliza o número remetente da clínica.
        Pode gerar cobrança por segmento. O aplicativo não acessa
        diretamente o Twilio.
      </Text>

      <View style={styles.avisoServidor}>
        <Text style={styles.avisoServidorTitulo}>
          Atenção ao custo do envio
        </Text>

        <Text style={styles.avisoServidorTexto}>
          A solicitação pode gerar cobrança para a clínica. A aceitação
          pela API não significa que a mensagem foi entregue ao paciente.
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.botao,
          styles.botaoServidor,
          (enviandoServidor || enviandoAparelho) &&
            styles.botaoDesativado,
        ]}
        onPress={confirmarEnvioServidor}
        disabled={enviandoServidor || enviandoAparelho}
        accessibilityRole="button"
        accessibilityLabel={`Solicitar envio de ${avaliacaoServidor.segmentos} segmento(s) pelo servidor da clínica`}
      >
        {enviandoServidor ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.botaoTexto}>
            Confirmar e enviar pelo servidor
          </Text>
        )}
      </TouchableOpacity>

      {enviandoServidor ? (
        <Text style={styles.textoProcessamento}>
          Solicitando envio ao servidor...
        </Text>
      ) : null}

      <TouchableOpacity
        style={styles.voltar}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Voltar para consultas"
      >
        <Text style={styles.voltarTexto}>Voltar para consultas</Text>
      </TouchableOpacity>

      <Text style={styles.rodape}>
        DuoMed · Comunicação e agendamento
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },

  conteudo: {
    padding: 18,
    paddingBottom: 40,
  },

  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F3F7FC',
  },

  cabecalho: {
    backgroundColor: '#173B61',
    borderRadius: 20,
    padding: 22,
    marginBottom: 20,
  },

  cabecalhoIcone: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#28547D',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  cabecalhoIconeTexto: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#D6E5F4',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  identificador: {
    alignSelf: 'flex-start',
    backgroundColor: '#28547D',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 16,
  },

  identificadorTexto: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.6,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2EAF2',
    elevation: 2,
    shadowColor: '#173B61',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  tituloCard: {
    color: '#173B61',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  linhaInformacao: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },

  iconeInformacao: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  iconeInformacaoTexto: {
    color: '#173B61',
    fontSize: 15,
    fontWeight: 'bold',
  },

  informacao: {
    flex: 1,
  },

  rotulo: {
    color: '#8493A5',
    fontSize: 12,
    marginBottom: 3,
  },

  valor: {
    color: '#263B50',
    fontSize: 15,
    fontWeight: '600',
  },

  divisor: {
    height: 1,
    backgroundColor: '#EEF2F6',
    marginVertical: 10,
  },

  linhaStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },

  status: {
    backgroundColor: '#E7F5EF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  statusTexto: {
    color: '#18794E',
    fontSize: 12,
    fontWeight: 'bold',
  },

  secao: {
    color: '#173B61',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 7,
  },

  descricaoSecao: {
    color: '#718096',
    fontSize: 13,
    marginBottom: 12,
  },

  tipos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },

  tipoBotao: {
    borderWidth: 1,
    borderColor: '#C9D8E7',
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    marginBottom: 8,
  },

  tipoSelecionado: {
    backgroundColor: '#173B61',
    borderColor: '#173B61',
  },

  tipoTexto: {
    color: '#36536F',
    fontWeight: '600',
    fontSize: 13,
  },

  tipoTextoSelecionado: {
    color: '#FFFFFF',
  },

  cabecalhoSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },

  etiquetaEditavel: {
    backgroundColor: '#E6F4F2',
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 12,
    marginTop: 16,
  },

  etiquetaEditavelTexto: {
    color: '#087E75',
    fontSize: 9,
    fontWeight: 'bold',
  },

  mensagem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6EF',
    borderRadius: 14,
    padding: 15,
    marginTop: 5,
  },

  campoMensagem: {
    color: '#263746',
    fontSize: 15,
    lineHeight: 23,
    minHeight: 110,
    padding: 0,
  },

  contadorLinha: {
    alignItems: 'flex-end',
    marginTop: 8,
  },

  contador: {
    color: '#718096',
    fontSize: 11,
  },

  contadorAlerta: {
    color: '#B42318',
    fontWeight: 'bold',
  },

  alertaSegmento: {
    color: '#B42318',
    fontSize: 13,
    marginTop: 7,
    fontWeight: '600',
  },

  modeloServidor: {
    backgroundColor: '#EDF3F9',
    borderRadius: 13,
    padding: 14,
    marginTop: 14,
  },

  modeloServidorTitulo: {
    color: '#173B61',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  textoModeloServidor: {
    color: '#52677D',
    fontSize: 13,
    lineHeight: 20,
  },

  contadorServidor: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 9,
  },

  avisoPrivacidade: {
    backgroundColor: '#FFF7E9',
    borderColor: '#F3D49B',
    borderWidth: 1,
    padding: 15,
    borderRadius: 14,
    marginTop: 18,
  },

  avisoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },

  avisoIcone: {
    color: '#9A5B08',
    fontWeight: 'bold',
    fontSize: 16,
    marginRight: 8,
  },

  avisoTitulo: {
    color: '#8A4B08',
    fontWeight: 'bold',
    fontSize: 14,
  },

  avisoTexto: {
    color: '#7A4A12',
    fontSize: 13,
    lineHeight: 20,
  },

  textoAuxiliar: {
    color: '#718096',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 3,
  },

  indicadorDisponibilidade: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 15,
    marginTop: 15,
  },

  disponivel: {
    backgroundColor: '#E7F5EF',
  },

  indisponivel: {
    backgroundColor: '#FDECEC',
  },

  indicadorDisponibilidadeTexto: {
    color: '#36536F',
    fontSize: 11,
    fontWeight: 'bold',
  },

  botao: {
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 52,
  },

  botaoAparelho: {
    backgroundColor: '#173B61',
  },

  botaoServidor: {
    backgroundColor: '#087E75',
  },

  botaoDesativado: {
    opacity: 0.45,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  avisoServidor: {
    backgroundColor: '#EAF5F4',
    borderRadius: 12,
    padding: 13,
    marginTop: 15,
  },

  avisoServidorTitulo: {
    color: '#087E75',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  avisoServidorTexto: {
    color: '#426D69',
    fontSize: 12,
    lineHeight: 18,
  },

  divisorSecao: {
    height: 1,
    backgroundColor: '#E2EAF2',
    marginTop: 25,
  },

  textoProcessamento: {
    color: '#718096',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },

  voltar: {
    padding: 15,
    alignItems: 'center',
    marginTop: 15,
  },

  voltarTexto: {
    color: '#173B61',
    fontWeight: 'bold',
    fontSize: 14,
  },

  rodape: {
    color: '#A0ADBA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },

  cardErro: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D1D1',
    marginBottom: 15,
  },

  iconeErro: {
    color: '#B42318',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  erro: {
    color: '#B42318',
    textAlign: 'center',
    lineHeight: 21,
  },

  botaoSecundario: {
    backgroundColor: '#173B61',
    padding: 14,
    borderRadius: 12,
    minWidth: 130,
    alignItems: 'center',
  },
});
