"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createApi } from "../lib/api";
import type { LifewiseApi, Snapshot } from "../lib/types";
type Store = {
  data: Snapshot | null;
  error: string;
  notice: string;
  busy: boolean;
  reload: () => void;
  mutate: (
    action: (api: LifewiseApi) => Promise<void>,
    message: string,
  ) => Promise<boolean>;
};
const Context = createContext<Store | null>(null);
export function Provider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const reload = useCallback(async () => {
    try {
      setData(await createApi().read());
      setError("");
    } catch (e) {
      setData(null);
      setError(e instanceof Error ? e.message : "Lecture impossible.");
    }
  }, []);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void reload();
    });
    const update = () => {
      void reload();
    };
    window.addEventListener("storage", update);
    return () => {
      active = false;
      window.removeEventListener("storage", update);
    };
  }, [reload]);
  async function mutate(
    action: (api: LifewiseApi) => Promise<void>,
    message: string,
  ) {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    setNotice("");
    try {
      const api = createApi();
      await action(api);
      setData(await api.read());
      setError("");
      setNotice(message);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return (
    <Context.Provider value={{ data, error, notice, busy, reload, mutate }}>
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("Provider manquant");
  return store;
}
