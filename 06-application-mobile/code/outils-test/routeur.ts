/* Routeur simulé pour les tests d'écran (expo-router). */
export const routeurSimule = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  navigate: jest.fn(),
  dismissAll: jest.fn(),
  canGoBack: jest.fn(() => true),
  canDismiss: jest.fn(() => false),
};

export const parametres: { valeur: Record<string, string> } = { valeur: {} };

export function moduleRouteur() {
  return {
    router: routeurSimule,
    useRouter: () => routeurSimule,
    useLocalSearchParams: () => parametres.valeur,
    useFocusEffect: (f: () => void | (() => void)) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { useEffect } = require('react') as typeof import('react');
      useEffect(() => f(), [f]);
    },
    Link: ({ children }: { children: unknown }) => children,
    Redirect: () => null,
  };
}
