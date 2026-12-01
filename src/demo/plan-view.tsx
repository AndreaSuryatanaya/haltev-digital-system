"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AssetGallery } from "@/demo/asset-gallery";
import { ConfirmDelete } from "@/demo/confirm-delete";
import { ASSET_MAX_MB, ASSET_TYPES, deleteAsset, saveAssets, type Asset } from "@/demo/assets";
import type { DemoItem as Item, DemoPlan as Plan } from "@/demo/store";

export type Submission = Pick<Item, "date" | "time" | "title" | "format" | "pillar" | "channel" | "description">;

const FORMATS = ["Carousel", "Reels", "Static", "Story"];
const CHANNELS = ["Instagram", "TikTok", "Facebook", "Instagram · TikTok", "Instagram · Facebook"];

const dayLabel = (date: string) =>
    new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(
        new Date(`${date}T12:00:00`),
    );

export function PlanView({
    plan,
    clientName,
    items,
    onSubmit,
    onUpdate,
    onAssets,
    onDeleteItem,
    onSend,
    onClose,
    initialEditId,
}: {
    plan: Plan;
    clientName: string;
    items: Item[];
    onSubmit: (input: Submission, assets: Asset[]) => void;
    onUpdate: (id: string, input: Submission, assets: Asset[]) => void;
    onAssets: (id: string, assets: Asset[]) => void;
    onDeleteItem: (id: string) => void;
    onSend: () => void;
    onClose: () => void;
    initialEditId?: string | null;
}) {
    const [date, setDate] = useState(() => items.find((item) => item.id === initialEditId)?.date ?? plan.periodStart);
    const [added, setAdded] = useState("");
    const [editing, setEditing] = useState<Item | null>(() => items.find((item) => item.id === initialEditId) ?? null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const sorted = [...items].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    async function store(files: File[]) {
        setError("");
        setSaving(true);
        try {
            return await saveAssets(files);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "File gagal disimpan.");
            return null;
        } finally {
            setSaving(false);
        }
    }

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formElement = event.currentTarget;
        const form = new FormData(formElement);
        const titleInput = formElement.elements.namedItem("title") as HTMLInputElement;
        const title = String(form.get("title")).trim();
        if (!title) {
            titleInput.value = "";
            titleInput.reportValidity();
            return;
        }
        const input = {
            title,
            date,
            time: String(form.get("time")).replace(":", "."),
            format: String(form.get("format")),
            pillar: String(form.get("pillar")).trim(),
            description: String(form.get("description")).trim(),
            channel: String(form.get("channel")),
        };
        const assets = await store(
            form.getAll("assets").filter((file): file is File => file instanceof File && file.size > 0),
        );
        if (!assets) return;
        (formElement.elements.namedItem("assets") as HTMLInputElement).value = "";
        (formElement.elements.namedItem("description") as HTMLTextAreaElement).value = "";
        if (editing) {
            onUpdate(editing.id, input, assets);
            setAdded(`“${title}” disimpan.`);
            setEditing(null);
            return;
        }
        onSubmit(input, assets);
        setAdded(`“${title}” ditambahkan.`);
        // Tanggal, format, dan platform dipertahankan agar pengisian sebulan lebih cepat.
        titleInput.value = "";
        titleInput.focus();
    }

    return (
        <div className="max-w-3xl">
            <button
                type="button"
                onClick={onClose}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
                <ArrowLeft size={15} /> Kembali
            </button>
            <section className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
                <h1 className="text-xl font-semibold tracking-tight">{plan.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {clientName} · {plan.period} · {plan.status}
                </p>
                {plan.description && (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {plan.description}
                    </p>
                )}
                {plan.revisionNote && (
                    <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-warning-tint p-3 text-sm text-warning-text">
                        <strong>Revisi dari client:</strong> {plan.revisionNote}
                    </p>
                )}
                {(plan.status === "Draft" || plan.status === "Revisi diminta") && (
                    <button
                        type="button"
                        onClick={onSend}
                        className="mt-3 h-10 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-secondary"
                    >
                        {plan.status === "Draft" ? "Kirim content plan ke client" : "Kirim ulang content plan ke client"}
                    </button>
                )}

                <form key={editing?.id ?? "new"} onSubmit={submit} className="mt-5 space-y-4 rounded-xl bg-surface-2 p-4">
                    <h3 className="text-sm font-semibold">{editing ? "Edit brief" : "Ajukan konten"}</h3>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">Judul konten</span>
                        <input name="title" required autoFocus defaultValue={editing?.title} placeholder="Judul atau ide konten" className="select" />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Tanggal tayang</span>
                            <input
                                type="date"
                                required
                                min={plan.periodStart}
                                max={plan.periodEnd}
                                value={date}
                                onChange={(event) => setDate(event.target.value)}
                                className="select"
                            />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Waktu</span>
                            <input name="time" type="time" required defaultValue={editing?.time.replace(".", ":") ?? "18:30"} className="select" />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Format</span>
                            <select name="format" defaultValue={editing?.format} className="select">
                                {FORMATS.map((format) => (
                                    <option key={format}>{format}</option>
                                ))}
                            </select>
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Platform</span>
                            <select name="channel" defaultValue={editing?.channel} className="select">
                                {CHANNELS.map((channel) => (
                                    <option key={channel}>{channel}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">Kategori</span>
                        <input name="pillar" required defaultValue={editing?.pillar} placeholder="Contoh: Education" className="select" />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">Deskripsi</span>
                        <textarea
                            name="description"
                            rows={4}
                            defaultValue={editing?.description}
                            placeholder="Konsep, caption, atau arahan untuk konten ini"
                            className="select h-auto py-2"
                        />
                    </label>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">
                            {editing ? "Tambah asset" : "Upload asset"} (opsional)
                        </span>
                        <input
                            name="assets"
                            type="file"
                            multiple
                            accept={ASSET_TYPES.join(",")}
                            className="select h-auto py-2"
                        />
                        <span className="block text-xs text-muted-foreground">
                            Gambar atau video, maksimal {ASSET_MAX_MB} MB per file.
                        </span>
                    </label>
                    {error && (
                        <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger-text">
                            {error}
                        </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p role="status" className="text-xs text-success-text">
                            {added}
                        </p>
                        {editing && (
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="ml-auto h-10 rounded-lg border bg-card px-4 text-sm"
                            >
                                Batal
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={saving}
                            className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
                        >
                            {editing ? "Simpan perubahan" : "Tambah pengajuan"}
                        </button>
                    </div>
                </form>

                <h3 className="mt-5 text-sm font-semibold">
                    Konten di plan ini ({sorted.length} dari target {plan.count})
                </h3>
                {sorted.length ? (
                    <ul className="mt-2 divide-y">
                        {sorted.map((item) => (
                            <li key={item.id} className="flex items-start gap-3 py-3">
                                <div className="w-24 shrink-0 text-xs">
                                    <p className="font-semibold">{dayLabel(item.date)}</p>
                                    <p className="mt-0.5 text-muted-foreground">{item.time}</p>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="break-words text-sm font-medium">{item.title}</p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {item.format} · {item.pillar} · {item.channel}
                                    </p>
                                    {item.description && (
                                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                                            {item.description}
                                        </p>
                                    )}
                                    <AssetGallery
                                        assets={item.assets}
                                        onRemove={(asset) => {
                                            onAssets(item.id, (item.assets ?? []).filter((a) => a.id !== asset.id));
                                            void deleteAsset(asset.id);
                                        }}
                                    />
                                    <label className="mt-2 inline-block cursor-pointer text-xs font-medium text-primary underline">
                                        {saving ? "Menyimpan…" : "Upload asset"}
                                        <input
                                            type="file"
                                            multiple
                                            disabled={saving}
                                            accept={ASSET_TYPES.join(",")}
                                            aria-label={`Upload asset untuk ${item.title}`}
                                            className="sr-only"
                                            onChange={async (event) => {
                                                const input = event.target;
                                                const added = await store([...(input.files ?? [])]);
                                                input.value = "";
                                                if (added?.length) onAssets(item.id, [...(item.assets ?? []), ...added]);
                                            }}
                                        />
                                    </label>
                                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                                        {["Produksi", "Tayang"].includes(item.status) ? (
                                            <span className="text-xs text-muted-foreground">
                                                Terkunci: sudah {item.status.toLowerCase()}
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditing(item);
                                                    setDate(item.date);
                                                    setAdded("");
                                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                                }}
                                                className="text-xs font-medium text-primary hover:underline"
                                            >
                                                Edit brief
                                            </button>
                                        )}
                                        <ConfirmDelete
                                            message={
                                                item.status === "Menunggu review" || item.status === "Brief disetujui"
                                                    ? "Hapus brief ini? Client sudah melihatnya."
                                                    : "Hapus brief ini?"
                                            }
                                            onConfirm={() => {
                                                if (editing?.id === item.id) setEditing(null);
                                                onDeleteItem(item.id);
                                            }}
                                        />
                                    </div>
                                    {item.revisionNote && (
                                        <div className="mt-2 rounded-xl bg-warning-tint p-3 text-xs text-warning-text">
                                            <p className="whitespace-pre-wrap break-words">
                                                <strong>Revisi dari client:</strong> {item.revisionNote}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditing(item);
                                                    setDate(item.date);
                                                    setAdded("");
                                                }}
                                                className="mt-2 font-semibold underline"
                                            >
                                                Perbaiki brief
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <span className="shrink-0 text-xs text-muted-foreground">{item.status}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-2 text-sm text-muted-foreground">Belum ada konten yang diajukan.</p>
                )}
            </section>
        </div>
    );
}
