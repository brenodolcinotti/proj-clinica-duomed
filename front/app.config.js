
/**
 * Configuração dinâmica do Expo — DuoMed.
 */

const config = {
  name: 'DuoMed',
  slug: 'duomed',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  newArchEnabled: true,

  splash: {
    image: './assets/logo.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },

  ios: {
    supportsTablet: true,
  },

  android: {
    package: 'com.duomed.app',
    adaptiveIcon: {
      foregroundImage: './assets/icon.png',
      backgroundColor: '#ffffff',
    },
    edgeToEdgeEnabled: true,
  },

  web: {
    favicon: './assets/icon.png',
  },

  plugins: [
    'expo-status-bar',
    'expo-secure-store',
    'expo-background-task',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'A DuoMed usa sua localização enquanto o aplicativo está aberto para mostrar sua posição em relação à clínica.',
      },
    ],
  ],
};

const chaveGoogleMaps = process.env.GOOGLE_MAPS_API_KEY;

if (chaveGoogleMaps && chaveGoogleMaps.trim()) {
  config.plugins.push([
    'react-native-maps',
    {
      androidGoogleMapsApiKey: chaveGoogleMaps.trim(),
    },
  ]);
}

module.exports = config;
