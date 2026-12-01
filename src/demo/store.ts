"use client";

import { useSyncExternalStore } from "react";
import type { Asset } from "@/demo/assets";
import demoData from "@/demo/data.json";

// Data demo disimpan di localStorage supaya akun admin dan client melihat data yang sama di browser ini.
const KEY = "haltev-demo-data-v1";
const CHANGE = "haltev-demo-data-change";

export type DemoPlan = (typeof demoData.plans)[number] & { revisionNote?: string };
export type DemoItem = (typeof demoData.items)[number] & { revisionNote?: string; assets?: Asset[] };

const seed = {
    clients: demoData.clients,
    plans: demoData.plans as DemoPlan[],
    items: demoData.items as DemoItem[],
    notifications: demoData.notifications,
};
type DemoState = typeof seed;

let cachedRaw: string | null = null;
let cached: DemoState = seed;

function read(): DemoState {
    const raw = localStorage.getItem(KEY);
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        try {
            cached = raw ? { ...seed, ...JSON.parse(raw) } : seed;
        } catch {
            cached = seed;
        }
    }
    return cached;
}

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(CHANGE, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(CHANGE, onChange);
    };
}

function update<K extends keyof DemoState>(key: K, next: (current: DemoState[K]) => DemoState[K]) {
    const state = read();
    localStorage.setItem(KEY, JSON.stringify({ ...state, [key]: next(state[key]) }));
    window.dispatchEvent(new Event(CHANGE));
}

const setClients = (next: (current: DemoState["clients"]) => DemoState["clients"]) => update("clients", next);
const setPlans = (next: (current: DemoState["plans"]) => DemoState["plans"]) => update("plans", next);
const setContentItems = (next: (current: DemoState["items"]) => DemoState["items"]) => update("items", next);
const setNotifications = (next: (current: DemoState["notifications"]) => DemoState["notifications"]) =>
    update("notifications", next);

export function useDemoStore() {
    const state = useSyncExternalStore(subscribe, read, () => seed);
    return { ...state, setClients, setPlans, setContentItems, setNotifications };
}
