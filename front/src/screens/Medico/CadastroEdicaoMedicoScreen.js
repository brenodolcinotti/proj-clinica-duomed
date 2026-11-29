
import React from 'react';

import {
  View,
  StyleSheet,
  StatusBar,
} from 'react-native';

import MedicoForm from '../../components/MedicoForm';
import { api } from '../../services/api';

export default function CadastroEdicaoMedicoScreen({
  route,
  navigation,
}) {
  const medico = route.params?.medico;

  const handleSave = async (dados) => {
    if (medico) {
      await api.put(`/medicos/${medico.id}`, dados);
    } else {
      await api.post('/medicos', dados);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#173B61"
        barStyle="light-content"
      />

      <MedicoForm
        medicoInicial={medico}
        onSave={handleSave}
        navigation={navigation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FC',
  },
});
