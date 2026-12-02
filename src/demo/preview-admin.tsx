"use client";

import { useState } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { AssetGallery } from "@/demo/asset-gallery";
import { ASSET_MAX_MB, ASSET_TYPES, deleteAsset, saveAssets, type Asset } from "@/demo/assets";
import { ConfirmDelete } from "@/demo/confirm-delete";
import { PREVIEW, type DemoItem as Item } from "@/demo/store";

export type PreviewPatch = { goal: string; caption: string; linkUrl: string };

const EDITABLE: string[] = [PREVIEW.todo, PREVIEW.revision];
const TABS: [string, string][] = [
    ["Semua", ""],
    ["Perlu dilengkapi", PREVIEW.todo],
    ["Revisi", PREVIEW.revision],
    ["Menunggu client", PREVIEW.waiting],
    ["Disetujui", PREVIEW.approved],
    ["Produksi", PREVIEW.production],
    ["Tayang", PREVIEW.live],
];
// Setelah preview disetujui: Disetujui, lalu Produksi, lalu Tayang (dijalankan admin Haltev).
const NEXT: Record<string, { to: string; label: string }> = {
    [PREVIEW.approved]: { to: PREVIEW.production, label: "Mulai produksi" },
    [PREVIEW.production]: { to: PREVIEW.live, label: "Tandai tayang" },
};

const fullDate = (date: string) =>
    new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(
        new Date(`${date}T12:00:00`),
    );
const text = (value: FormDataEntryValue | null) => String(value ?? "").trim();

export const hasHttpLink = (url: string) => /^https?:\/\//i.test(url);

export function PreviewAdmin({
    items,
    clientName,
    statusClass,
    onSave,
    onAssets,
    onSend,
    onStatus,
    onDelete,
}: {
    items: Item[];
    clientName: (id: string) => string;
    statusClass: (status: string) => string;
    onSave: (id: string, patch: PreviewPatch, assets: Asset[]) => void;
    onAssets: (id: string, assets: Asset[]) => void;
    onSend: (id: string) => void;
    onStatus: (id: string, status: string) => void;
    onDelete: (id: string) => void;
}) {
    const [tab, setTab] = useState("");
    const [editId, setEditId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const editing = items.find((item) => item.id === editId);
    const sorted = [...items].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    const shown = sorted.filter((item) => !tab || item.status === tab);

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editing) return;
        const form = new FormData(event.currentTarget);
        const intent = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
        const input = event.currentTarget.elements.namedItem("assets") as HTMLInputElement;
        const patch = { goal: text(form.get("goal")), caption: text(form.get("caption")), linkUrl: text(form.get("linkUrl")) };
        setError("");
        setNotice("");
        if (patch.linkUrl && !hasHttpLink(patch.linkUrl)) {
            setError("Link konten harus diawali http:// atau https://");
            return;
        }
        setSaving(true);
        let added: Asset[];
        try {
            added = await saveAssets(form.getAll("assets").filter((file): file is File => file instanceof File && file.size > 0));
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "File gagal disimpan.");
            return;
        } finally {
            setSaving(false);
        }
        onSave(editing.id, patch, added);
        input.value = "";
        const total = (editing.assets?.length ?? 0) + added.length;
        if (intent !== "send") {
            setNotice("Perubahan tersimpan.");
            return;
        }
        if (!patch.caption || (total === 0 && !patch.linkUrl)) {
            setError("Lengkapi caption dan minimal satu asset atau link konten sebelum dikirim ke client.");
            return;
        }
        onSend(editing.id);
        setEditId(null);
    }

    if (editing) {
        const editable = EDITABLE.includes(editing.status);
        return (
            <div className="max-w-3xl">
                <button
                    type="button"
                    onClick={() => {
                        setEditId(null);
                        setError("");
                        setNotice("");
                    }}
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                    <ArrowLeft size={15} /> Kembali
                </button>
                <section className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h1 className="text-xl font-semibold tracking-tight">{editing.title}</h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {clientName(editing.clientId)} · {editing.format} · {fullDate(editing.date)} · {editing.time}
                            </p>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClass(editing.status)}`}>
                            {editing.status}
                        </span>
                    </div>
                    {editing.revisionNote && (
                        <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-warning-tint p-3 text-sm text-warning-text">
                            <strong>Revisi dari client:</strong> {editing.revisionNote}
                        </p>
                    )}
                    <dl className="mt-4 grid gap-3 rounded-xl bg-surface-2 p-4 text-sm sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <dt className="text-xs text-muted-foreground">Brief (visual dan konsep)</dt>
                            <dd className="mt-0.5 whitespace-pre-wrap break-words">{editing.description || "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">Aset yang dibutuhkan</dt>
                            <dd className="mt-0.5 break-words">{editing.assetsNeeded || "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">Catatan untuk client</dt>
                            <dd className="mt-0.5 whitespace-pre-wrap break-words">{editing.clientNote || "—"}</dd>
                        </div>
                    </dl>

                    {editable ? (
                        <form
                            key={`${editing.id}-${editing.status}`}
                            onSubmit={submit}
                            className="mt-5 space-y-4 rounded-xl bg-surface-2 p-4"
                        >
                            <h3 className="text-sm font-semibold">Lengkapi preview konten</h3>
                            <label className="block space-y-1.5">
                                <span className="text-sm font-medium">Goals konten</span>
                                <textarea
                                    name="goal"
                                    rows={2}
                                    defaultValue={editing.goal}
                                    placeholder="Tujuan konten ini"
                                    className="select h-auto py-2"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-sm font-medium">Caption</span>
                                <textarea
                                    name="caption"
                                    rows={8}
                                    defaultValue={editing.caption}
                                    placeholder="Caption final yang akan diposting"
                                    className="select h-auto py-2"
                                />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-sm font-medium">Link konten (opsional)</span>
                                <input
                                    name="linkUrl"
                                    type="url"
                                    defaultValue={editing.linkUrl}
                                    placeholder="https://drive.google.com/…"
                                    className="select"
                                />
                            </label>
                            <div>
                                <span className="text-sm font-medium">Asset</span>
                                <AssetGallery
                                    assets={editing.assets}
                                    onRemove={(asset) => {
                                        onAssets(editing.id, (editing.assets ?? []).filter((a) => a.id !== asset.id));
                                        void deleteAsset(asset.id).catch(() => {});
                                    }}
                                />
                                <input
                                    name="assets"
                                    type="file"
                                    multiple
                                    accept={ASSET_TYPES.join(",")}
                                    className="select mt-2 h-auto py-2"
                                />
                                <span className="mt-1 block text-xs text-muted-foreground">
                                    Gambar atau video, maksimal {ASSET_MAX_MB} MB per file.
                                </span>
                            </div>
                            {error && (
                                <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger-text">
                                    {error}
                                </p>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p role="status" className="text-xs text-success-text">
                                    {notice}
                                </p>
                                <div className="ml-auto flex gap-2">
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="save"
                                        disabled={saving}
                                        className="h-10 rounded-lg border bg-card px-4 text-sm font-medium hover:bg-surface-2"
                                    >
                                        Simpan
                                    </button>
                                    <button
                                        type="submit"
                                        name="intent"
                                        value="send"
                                        disabled={saving}
                                        className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
                                    >
                                        {editing.status === PREVIEW.revision ? "Simpan & kirim ulang ke client" : "Simpan & kirim ke client"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="mt-5 space-y-3 rounded-xl bg-surface-2 p-4 text-sm">
                            <p className="text-muted-foreground">
                                {editing.status === PREVIEW.waiting
                                    ? "Preview sedang direview client. Tunggu persetujuan atau revisi sebelum mengubahnya."
                                    : editing.status === PREVIEW.approved
                                      ? "Preview sudah disetujui client. Lanjutkan ke produksi."
                                      : `Konten sudah ${editing.status.toLowerCase()} dan tidak bisa diubah.`}
                            </p>
                            {NEXT[editing.status] && (
                                <button
                                    type="button"
                                    onClick={() => onStatus(editing.id, NEXT[editing.status].to)}
                                    className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
                                >
                                    {NEXT[editing.status].label}
                                </button>
                            )}
                            <p>
                                <strong>Goals:</strong> {editing.goal || "—"}
                            </p>
                            <p className="whitespace-pre-wrap break-words">
                                <strong>Caption:</strong> {editing.caption || "—"}
                            </p>
                            <p className="break-all">
                                <strong>Link konten:</strong> {editing.linkUrl || "—"}
                            </p>
                            <AssetGallery assets={editing.assets} />
                        </div>
                    )}
                </section>
            </div>
        );
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {TABS.map(([label, value]) => (
                    <button
                        key={label}
                        onClick={() => setTab(value)}
                        aria-pressed={tab === value}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${tab === value ? "border-primary bg-secondary text-primary" : "text-muted-foreground hover:bg-surface-2"}`}
                    >
                        {label} ({value ? sorted.filter((item) => item.status === value).length : sorted.length})
                    </button>
                ))}
            </div>
            <div className="divide-y rounded-2xl border bg-card shadow-card">
                {shown.length === 0 && (
                    <div className="p-12 text-center">
                        <Eye size={24} className="mx-auto text-muted-foreground" />
                        <p className="mt-3 font-medium">Belum ada konten di sini</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Brief yang sudah disetujui client akan pindah ke menu ini.
                        </p>
                    </div>
                )}
                {shown.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                        <div className="w-24 shrink-0 text-xs">
                            <p className="font-semibold">{fullDate(item.date).split(",")[1]?.trim()}</p>
                            <p className="mt-0.5 text-muted-foreground">{item.time}</p>
                        </div>
                        <div className="min-w-48 flex-1">
                            <p className="break-words text-sm font-medium">{item.title}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {clientName(item.clientId)} · {item.format} · {item.pillar} · {item.channel}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Caption {item.caption ? "✓" : "—"} · Asset {item.assets?.length ?? 0}
                                {item.linkUrl ? " · Link ✓" : ""}
                            </p>
                            {item.revisionNote && (
                                <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-warning-tint px-3 py-2 text-xs text-warning-text">
                                    <strong>Revisi dari client:</strong> {item.revisionNote}
                                </p>
                            )}
                        </div>
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClass(item.status)}`}>
                            {item.status}
                        </span>
                        {NEXT[item.status] && (
                            <button
                                onClick={() => onStatus(item.id, NEXT[item.status].to)}
                                className="h-8 rounded-lg bg-primary px-3 text-xs font-medium text-white hover:bg-primary-hover"
                            >
                                {NEXT[item.status].label}
                            </button>
                        )}
                        <button
                            onClick={() => {
                                setEditId(item.id);
                                setError("");
                                setNotice("");
                            }}
                            className="h-8 rounded-lg border px-3 text-xs font-medium text-primary hover:bg-surface-2"
                            aria-label={`${EDITABLE.includes(item.status) ? "Lengkapi" : "Lihat"} ${item.title}`}
                        >
                            {EDITABLE.includes(item.status) ? "Lengkapi" : "Lihat"}
                        </button>
                        <ConfirmDelete
                            message="Hapus konten ini beserta asset-nya?"
                            onConfirm={() => onDelete(item.id)}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
