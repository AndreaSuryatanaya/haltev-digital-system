"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import demoData from "@/demo/data.json";

type Plan = (typeof demoData.plans)[number];
type Item = (typeof demoData.items)[number];
export type Submission = Pick<Item, "date" | "time" | "title" | "format" | "pillar" | "channel">;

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
    onSend,
    onClose,
}: {
    plan: Plan;
    clientName: string;
    items: Item[];
    onSubmit: (input: Submission) => void;
    onSend: () => void;
    onClose: () => void;
}) {
    const [date, setDate] = useState(plan.periodStart);
    const [added, setAdded] = useState("");
    const sorted = [...items].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    function submit(event: React.FormEvent<HTMLFormElement>) {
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
        onSubmit({
            title,
            date,
            time: String(form.get("time")).replace(":", "."),
            format: String(form.get("format")),
            pillar: String(form.get("pillar")).trim(),
            channel: String(form.get("channel")),
        });
        setAdded(title);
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
                {plan.status === "Draft" && (
                    <button
                        type="button"
                        onClick={onSend}
                        className="mt-3 h-10 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-secondary"
                    >
                        Kirim content plan ke client
                    </button>
                )}

                <form onSubmit={submit} className="mt-5 space-y-4 rounded-xl bg-surface-2 p-4">
                    <h3 className="text-sm font-semibold">Ajukan konten</h3>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">Judul konten</span>
                        <input name="title" required autoFocus placeholder="Judul atau ide konten" className="select" />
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
                            <input name="time" type="time" required defaultValue="18:30" className="select" />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Format</span>
                            <select name="format" className="select">
                                {FORMATS.map((format) => (
                                    <option key={format}>{format}</option>
                                ))}
                            </select>
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-sm font-medium">Platform</span>
                            <select name="channel" className="select">
                                {CHANNELS.map((channel) => (
                                    <option key={channel}>{channel}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label className="block space-y-1.5">
                        <span className="text-sm font-medium">Pilar konten</span>
                        <input name="pillar" required placeholder="Contoh: Education" className="select" />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p role="status" className="text-xs text-success-text">
                            {added && `“${added}” ditambahkan.`}
                        </p>
                        <button
                            type="submit"
                            className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
                        >
                            Tambah pengajuan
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
