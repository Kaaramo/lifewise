import { test } from "node:test";
import assert from "node:assert/strict";
import { createMockApi, storageKey, validateSettings } from "../src/lib/api.ts";
import { seed } from "../src/lib/fixtures.ts";
import { filterEvents, localDate, metrics } from "../src/lib/analytics.ts";
function memory() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}
test("KPI : 8 alertes, 75 % utiles, couverture 50 %, doublons exclus", () => {
  const events = seed().events;
  const m = metrics([...events, ...events]);
  assert.equal(m.alerts, 8);
  assert.equal(m.useful, 3);
  assert.equal(m.evaluated, 4);
  assert.equal(m.rate, 75);
  assert.equal(m.coverage, 50);
  const duplicateAlert = { ...events[0], id: "another-event" };
  assert.equal(metrics([...events, duplicateAlert]).alerts, 8);
});
test("absence d’évaluation, période vide et dates invalides", () => {
  assert.equal(
    metrics(seed().events.map((e) => ({ ...e, usefulness: null }))).rate,
    null,
  );
  assert.equal(metrics([]).coverage, null);
  assert.deepEqual(
    filterEvents([{ ...seed().events[0], occurredAt: "invalid" }], "7"),
    [],
  );
  assert.deepEqual(
    filterEvents(
      [{ ...seed().events[0], occurredAt: "2020-01-01T00:00:00Z" }],
      "7",
    ),
    [],
  );
});
test("filtres inclusifs, catégorie et fuseau Casablanca", () => {
  assert.equal(filterEvents(seed().events, "1").length, 2);
  assert.equal(filterEvents(seed().events, "all", "Portefeuille").length, 3);
  assert.equal(localDate("2026-12-07T23:30:00Z"), "2026-12-08");
  assert.equal(localDate("invalid"), "");
});
test("correction et réglages persistent avec un nouvel adaptateur", async () => {
  const storage = memory(),
    api = createMockApi(storage),
    original = (await api.read()).events[0].observations;
  await api.correctObservation("demo-1", "Portefeuille", "seen");
  let snapshot = await createMockApi(storage).read();
  assert.deepEqual(snapshot.events[0].observations, original);
  assert.equal(snapshot.events[0].corrections[0].state, "seen");
  await api.updateSettings({
    ...snapshot.settings,
    frequency: "reduced",
    activeStart: "08:00",
  });
  snapshot = await createMockApi(storage).read();
  assert.equal(snapshot.settings.frequency, "reduced");
  assert.equal(snapshot.settings.activeStart, "08:00");
  await assert.rejects(api.correctObservation("absent", "Clés", "seen"));
});
test("suppression persistante sans reseed, réglages conservés, réinitialisation séparée", async () => {
  const storage = memory(),
    api = createMockApi(storage);
  const before = await api.read();
  await api.deleteHistory();
  const after = await createMockApi(storage).read();
  assert.deepEqual(after.events, []);
  assert.deepEqual(after.settings, before.settings);
  assert.equal(metrics(after.events).alerts, 0);
  await api.resetDemo();
  assert.equal((await api.read()).events.length, 12);
});
test("JSON corrompu conservé, stockage indisponible et validation heures", async () => {
  const storage = memory();
  storage.setItem(storageKey, "{broken");
  const api = createMockApi(storage);
  await assert.rejects(api.read(), /illisibles/);
  assert.equal(storage.getItem(storageKey), "{broken");
  await api.resetDemo();
  assert.equal((await api.read()).version, 1);
  storage.setItem(
    storageKey,
    JSON.stringify({ ...seed(), events: [{ id: 4 }] }),
  );
  await assert.rejects(api.read(), /illisibles/);
  const unavailable = createMockApi({
    getItem: () => {
      throw Error();
    },
    setItem: () => {
      throw Error();
    },
  });
  await assert.rejects(unavailable.read(), /indisponible/);
  const s = seed().settings;
  assert.throws(() => validateSettings({ ...s, activeStart: "25:00" }));
  assert.throws(() =>
    validateSettings({ ...s, activeStart: "23:00", activeEnd: "06:00" }),
  );
  assert.throws(() => validateSettings({ ...s, activeEnd: s.activeStart }));
});
