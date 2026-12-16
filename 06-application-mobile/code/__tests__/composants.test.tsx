import { fireEvent, render, screen } from '@testing-library/react-native';

import { Bouton } from '@/components/bouton';
import { Interrupteur } from '@/components/interrupteur';
import { PastilleEtat } from '@/components/pastille-etat';
import { PisteEtapes } from '@/components/piste-etapes';
import { Segment } from '@/components/segment';

jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));

test('la pastille écrit son état', async () => {
  await render(<PastilleEtat etat="non_repere" />);
  expect(screen.getByText('Non repéré')).toBeTruthy();
});

test('la pastille accepte un autre mot', async () => {
  await render(<PastilleEtat etat="vu" mot="Prêt" />);
  expect(screen.getByText('Prêt')).toBeTruthy();
});

test('bouton en chargement désactivé', async () => {
  const f = jest.fn();
  await render(<Bouton libelle="Relier ce boîtier" chargement onPress={f} />);
  await fireEvent.press(screen.getByRole('button'));
  expect(f).not.toHaveBeenCalled();
});

test('bouton actif', async () => {
  const f = jest.fn();
  await render(<Bouton libelle="Continuer" onPress={f} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
  expect(f).toHaveBeenCalledTimes(1);
});

test('interrupteur accessible', async () => {
  await render(<Interrupteur valeur libelle="Caméra de l'entrée" onChange={() => {}} />);
  expect(screen.getByRole('switch', { name: "Caméra de l'entrée" })).toBeTruthy();
});

test('interrupteur bascule', async () => {
  const f = jest.fn();
  await render(<Interrupteur valeur={false} libelle="Habitudes de la semaine" onChange={f} />);
  await fireEvent.press(screen.getByRole('switch', { name: 'Habitudes de la semaine' }));
  expect(f).toHaveBeenCalledWith(true);
});

test('piste : surtitre', async () => {
  await render(<PisteEtapes n={1} total={2} />);
  expect(screen.getByText('ÉTAPE 1 SUR 2')).toBeTruthy();
});

test('segment : un seul choix actif', async () => {
  const f = jest.fn();
  await render(
    <Segment
      options={[
        { cle: 'jamais', libelle: 'Jamais' },
        { cle: '24h', libelle: '24 heures' },
      ]}
      valeur="jamais"
      onChange={f}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Jamais', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('radio', { name: '24 heures' }));
  expect(f).toHaveBeenCalledWith('24h');
});
