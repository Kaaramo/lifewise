/* Amorçage des tests : modules natifs simulés (stockage, réseau). */
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })),
}));

jest.mock('expo-secure-store', () => {
  const coffre = new Map<string, string>();
  return {
    getItemAsync: jest.fn((k: string) => Promise.resolve(coffre.get(k) ?? null)),
    setItemAsync: jest.fn((k: string, v: string) => {
      coffre.set(k, v);
      return Promise.resolve();
    }),
    deleteItemAsync: jest.fn((k: string) => {
      coffre.delete(k);
      return Promise.resolve();
    }),
  };
});

jest.mock('react-native-safe-area-context', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const simulation = require('react-native-safe-area-context/jest/mock');
  return simulation.default ?? simulation;
});
