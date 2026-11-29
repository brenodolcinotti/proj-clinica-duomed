
import React from 'react';

import {
  TouchableOpacity,
  Text,
  Image,
  View,
  StyleSheet,
} from 'react-native';

const BotaoMenu = ({
  icone,
  titulo,
  descricao,
  simbolo,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.botao}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={styles.topo}>
        <View style={styles.areaIcone}>
          {icone ? (
            <Image
              source={icone}
              style={styles.icone}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.simbolo}>
              {simbolo || '•'}
            </Text>
          )}
        </View>

        <Text style={styles.seta}>›</Text>
      </View>

      <View style={styles.informacoes}>
        <Text style={styles.titulo}>
          {titulo}
        </Text>

        {descricao ? (
          <Text style={styles.descricao}>
            {descricao}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  botao: {
    width: '48%',
    minHeight: 145,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 14,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E4ECF5',
    justifyContent: 'space-between',

    shadowColor: '#173B61',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 2,
  },

  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  areaIcone: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#E8F2FC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  icone: {
    width: 27,
    height: 27,
  },

  simbolo: {
    color: '#2475B8',
    fontSize: 21,
    fontWeight: 'bold',
  },

  seta: {
    color: '#9AADC1',
    fontSize: 25,
  },

  informacoes: {
    marginTop: 15,
  },

  titulo: {
    color: '#173B61',
    fontSize: 15,
    fontWeight: 'bold',
  },

  descricao: {
    color: '#8290A2',
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },
});

export default BotaoMenu;
