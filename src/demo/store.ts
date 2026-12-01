"use client";

import { useSyncExternalStore } from "react";
import type { Asset } from "@/demo/assets";
import demoData from "@/demo/data.json";
import { CLIENT_ACCOUNT } from "@/demo/session";

// Data demo disimpan di localStorage supaya akun admin dan client melihat data yang sama di browser ini.
const KEY = "haltev-demo-data-v1";
const CHANGE = "haltev-demo-data-change";

export type DemoPlan = (typeof demoData.plans)[number] & { revisionNote?: string; description?: string };
export type DemoItem = (typeof demoData.items)[number] & { revisionNote?: string; assets?: Asset[]; description?: string };

export const CLIENT_ROLES = ["Owner", "Staf"] as const;
export type ClientRole = (typeof CLIENT_ROLES)[number];
// role kosong atau role lama (Reviewer, Viewer) diperlakukan sebagai Staf.
export type DemoAccount = { email: string; password: string; name: string; clientId: string;
    role?: ClientRole;
    contactPerson?: string;
    phone?: string;
};

const seed = {
    accounts: [
        {
            email: CLIENT_ACCOUNT.email,
            password: CLIENT_ACCOUNT.password,
            name: CLIENT_ACCOUNT.name,
            clientId: CLIENT_ACCOUNT.clientId,
            role: "Owner",
        },
    ] as DemoAccount[],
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
            const stored: Partial<DemoState> = raw ? JSON.parse(raw) : {};
            cached = {
                ...seed,
                ...stored,
                accounts: (stored.accounts ?? seed.accounts).map((account) => ({
                    ...account,
                    role: CLIENT_ROLES.find((role) => role === account.role) ?? (account.email === CLIENT_ACCOUNT.email ? "Owner" : "Staf"),
                })),
            };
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

export const readAccounts = () => read().accounts;
const setAccounts = (next: (current: DemoState["accounts"]) => DemoState["accounts"]) => update("accounts", next);
const setClients = (next: (current: DemoState["clients"]) => DemoState["clients"]) => update("clients", next);
const setPlans = (next: (current: DemoState["plans"]) => DemoState["plans"]) => update("plans", next);
const setContentItems = (next: (current: DemoState["items"]) => DemoState["items"]) => update("items", next);
const setNotifications = (next: (current: DemoState["notifications"]) => DemoState["notifications"]) =>
    update("notifications", next);

export function useDemoStore() {
    const state = useSyncExternalStore(subscribe, read, () => seed);
    return { ...state, setAccounts, setClients, setPlans, setContentItems, setNotifications };
}
