"use client";

import { FormEvent, useState } from "react";
import QRCode from "react-qr-code";
import {
  ArrowRight,
  BusFront,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Download,
  MapPin,
  ShieldCheck,
  TicketCheck,
  UserRound,
} from "lucide-react";

type PassType = "Monthly" | "Quarterly" | "Yearly";

type BusPass = {
  id: number;
  fullName: string;
  email: string;
  college: string;
  passType: PassType;
  source: string;
  destination: string;
  passNumber: string;
  validFrom: string;
  validUntil: string;
  createdAt: string;
};

type ApiResponse = {
  success: boolean;
  message: string;
  busPass?: BusPass;
};

const initialForm = {
  fullName: "",
  email: "",
  college: "",
  passType: "Monthly" as PassType,
  source: "",
  destination: "",
};

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [busPass, setBusPass] = useState<BusPass | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(
    field: keyof typeof initialForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");
    setBusPass(null);

    try {
      const response = await fetch("/api/bus-passes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success || !data.busPass) {
        setError(data.message || "Unable to create bus pass.");
        return;
      }

      setBusPass(data.busPass);
      setMessage(data.message);
      setForm(initialForm);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  function downloadPass() {
    window.print();
  }

  const qrValue = busPass
    ? JSON.stringify({
        passNumber: busPass.passNumber,
        name: busPass.fullName,
        route: `${busPass.source} to ${busPass.destination}`,
        validUntil: busPass.validUntil,
      })
    : "";

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="border-b border-white/10 bg-[#07111f]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-cyan-400 p-3 text-slate-950">
              <BusFront size={27} />
            </div>

            <div>
              <h1 className="text-xl font-black">CloudPass</h1>
              <p className="text-xs text-slate-400">
                Smart Cloud-Based Bus Pass System
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300 sm:flex">
            <Cloud size={16} />
            Cloud system online
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div className="flex flex-col justify-center">
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300">
              <TicketCheck size={17} />
              CodeAlpha Cloud Computing Task 3
            </div>

            <h2 className="max-w-3xl text-5xl font-black leading-[1.05] sm:text-6xl">
              Your digital bus pass,
              <span className="block text-cyan-300">
                created in seconds.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
              CloudPass provides a secure and reliable way to generate,
              manage and verify digital bus passes without the risk of
              ticket loss, theft or incorrect pricing.
            </p>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              <FeatureCard
                icon={<ShieldCheck size={22} />}
                title="Secure Records"
                description="Pass information is validated and stored safely."
              />

              <FeatureCard
                icon={<Cloud size={22} />}
                title="Cloud Ready"
                description="Designed for fast access from any device."
              />

              <FeatureCard
                icon={<TicketCheck size={22} />}
                title="Digital Pass"
                description="Every pass receives a unique identification number."
              />

              <FeatureCard
                icon={<BusFront size={22} />}
                title="Reliable Travel"
                description="Clear routes, validity dates and pass details."
              />
            </div>
          </div>

          <div className="rounded-[30px] border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-cyan-950/40 sm:p-8">
            <div className="mb-7">
              <p className="text-sm font-bold tracking-[0.2em] text-cyan-300">
                STUDENT REGISTRATION
              </p>

              <h3 className="mt-3 text-3xl font-black">
                Generate a digital pass
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Enter the traveller and route details below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField
                label="Full name"
                value={form.fullName}
                placeholder="Nanditha Reddy"
                onChange={(value) => updateField("fullName", value)}
              />

              <FormField
                label="Email address"
                type="email"
                value={form.email}
                placeholder="nanditha@example.com"
                onChange={(value) => updateField("email", value)}
              />

              <FormField
                label="College name"
                value={form.college}
                placeholder="Enter college or institution"
                onChange={(value) => updateField("college", value)}
              />

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-300">
                  Pass type
                </label>

                <select
                  value={form.passType}
                  onChange={(event) =>
                    updateField("passType", event.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                >
                  <option value="Monthly">Monthly Pass</option>
                  <option value="Quarterly">Quarterly Pass</option>
                  <option value="Yearly">Yearly Pass</option>
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  label="Source"
                  value={form.source}
                  placeholder="Hyderabad"
                  onChange={(value) => updateField("source", value)}
                />

                <FormField
                  label="Destination"
                  value={form.destination}
                  placeholder="Secunderabad"
                  onChange={(value) =>
                    updateField("destination", value)
                  }
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Generating pass..." : "Generate Bus Pass"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {error && (
              <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
                {error}
              </div>
            )}
          </div>
        </div>

        {busPass && (
          <section className="mt-14">
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-emerald-200">
              <CheckCircle2 size={22} />
              <p className="font-semibold">{message}</p>
            </div>

            <div
              id="digital-pass"
              className="mx-auto max-w-4xl overflow-hidden rounded-[32px] border border-white/10 bg-white text-slate-950 shadow-2xl"
            >
              <div className="flex flex-col justify-between gap-5 bg-gradient-to-r from-cyan-400 to-sky-500 p-7 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-slate-950 p-3 text-cyan-300">
                    <BusFront size={30} />
                  </div>

                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.25em]">
                      CloudPass
                    </p>
                    <h3 className="mt-1 text-3xl font-black">
                      Digital Bus Pass
                    </h3>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-950 px-5 py-3 text-white">
                  <p className="text-xs text-slate-400">PASS NUMBER</p>
                  <p className="mt-1 font-mono text-lg font-bold text-cyan-300">
                    {busPass.passNumber}
                  </p>
                </div>
              </div>

              <div className="grid gap-8 p-7 md:grid-cols-[1fr_190px]">
                <div>
                  <div className="flex items-start gap-3">
                    <UserRound className="mt-1 text-sky-600" size={22} />

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Passenger
                      </p>
                      <h4 className="mt-1 text-2xl font-black">
                        {busPass.fullName}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        {busPass.college}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <PassDetail
                      label="Pass Type"
                      value={busPass.passType}
                    />

                    <PassDetail
                      label="Email"
                      value={busPass.email}
                    />

                    <PassDetail
                      icon={<CalendarDays size={17} />}
                      label="Valid From"
                      value={formatDate(busPass.validFrom)}
                    />

                    <PassDetail
                      icon={<CalendarDays size={17} />}
                      label="Valid Until"
                      value={formatDate(busPass.validUntil)}
                    />
                  </div>

                  <div className="mt-7 rounded-2xl bg-slate-100 p-5">
                    <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Travel Route
                    </p>

                    <div className="flex items-center gap-3">
                      <MapPin className="shrink-0 text-sky-600" />

                      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                        <p className="font-bold">{busPass.source}</p>
                        <ArrowRight
                          className="text-slate-400"
                          size={18}
                        />
                        <p className="font-bold">
                          {busPass.destination}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-950 p-5 text-white">
                  <div className="rounded-xl bg-white p-3">
                    <QRCode
                      value={qrValue}
                      size={130}
                      level="H"
                    />
                  </div>

                  <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                    Scan to verify this digital bus pass.
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-7 py-5 sm:flex-row sm:items-center">
                <p className="text-sm text-slate-500">
                  Issued securely through the CloudPass platform.
                </p>

                <button
                  type="button"
                  onClick={downloadPass}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 font-bold text-white transition hover:bg-slate-800"
                >
                  <Download size={18} />
                  Print / Save Pass
                </button>
              </div>
            </div>
          </section>
        )}
      </section>

      <footer className="border-t border-white/10 px-6 py-9">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <p>CloudPass — CodeAlpha Cloud Computing Task 3</p>
          <p>© 2026 Nanditha Reddy</p>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="text-cyan-300">{icon}</div>
      <h3 className="mt-3 font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>
    </div>
  );
}

function FormField({
  label,
  value,
  placeholder,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-300">
        {label}
      </label>

      <input
        required
        type={type}
        minLength={2}
        maxLength={150}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400"
      />
    </div>
  );
}

function PassDetail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-slate-500">
        {icon}
        <p className="text-xs font-bold uppercase tracking-wider">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}