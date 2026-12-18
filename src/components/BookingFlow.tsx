"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  formatDayMonth,
  formatFullDate,
  formatRupiah,
  formatShortDay,
  formatSlotTime,
  resolveAvatarSrc,
} from "@/lib/format";

export type BookingService = {
  id: number;
  category: string;
  name: string;
  price: number;
  duration_min: number;
};

export type BookingBarber = {
  id: number;
  name: string;
  avatar: string;
  on_leave: boolean;
  total_served: number;
};

type DayOption = {
  tanggal: string;
  status: "tersedia" | "penuh" | "lewat";
  sisa_jam: number;
};

type BookingFlowProps = {
  services: BookingService[];
  barbers: BookingBarber[];
  initialName?: string;
  initialPhone?: string;
};

const MAX_SERVICES = 6;

const STEP_TITLES: Record<number, string> = {
  1: "Pilih layanan",
  2: "Pilih tukang cukur",
  3: "Pilih hari",
  4: "Pilih jam mulai",
  5: "Data kamu",
};

function formatLockDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} menit`;
}

export function BookingFlow({
  services,
  barbers,
  initialName = "",
  initialPhone = "",
}: BookingFlowProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [step, setStep] = useState<number>(1);
  const [selectedServices, setSelectedServices] = useState<BookingService[]>(
    []
  );
  // undefined = belum memilih pada langkah 2; null = "Siapa saja"; number = id tukang cukur
  const [barberChoice, setBarberChoice] = useState<number | null | undefined>(
    undefined
  );

  const [days, setDays] = useState<DayOption[]>([]);
  const [daysLoading, setDaysLoading] = useState(false);
  const [daysError, setDaysError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [fullDayNotice, setFullDayNotice] = useState<string | null>(null);

  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const serviceGroups = useMemo(() => {
    const grouped = new Map<string, BookingService[]>();
    for (const item of services) {
      const list = grouped.get(item.category);
      if (list) {
        list.push(item);
      } else {
        grouped.set(item.category, [item]);
      }
    }
    return Array.from(grouped.entries());
  }, [services]);

  const selectedServiceIds = useMemo(
    () => selectedServices.map((s) => s.id),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.duration_min, 0),
    [selectedServices]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const selectedBarberObj = useMemo(() => {
    if (typeof barberChoice !== "number") return null;
    return barbers.find((b) => b.id === barberChoice) ?? null;
  }, [barberChoice, barbers]);

  const loadDays = useCallback(
    async (serviceIds: number[], barberId: number | null) => {
      setDaysLoading(true);
      setDaysError(null);
      setFullDayNotice(null);

      const { data, error } = await supabase.rpc("get_days", {
        p_service_ids: serviceIds,
        p_barber_id: barberId,
      });

      setDaysLoading(false);

      if (error) {
        setDays([]);
        setSelectedDate(null);
        setDaysError("Gagal memuat daftar hari. Silakan coba lagi.");
        return;
      }

      const dayList = (data ?? []) as DayOption[];
      setDays(dayList);

      const firstAvailable =
        dayList.find((d) => d.status === "tersedia") ?? null;
      const fullDay = dayList.find((d) => d.status === "penuh") ?? null;

      setSelectedDate((prev) => {
        const prevStillAvailable = dayList.find(
          (d) => d.tanggal === prev && d.status === "tersedia"
        );
        if (prevStillAvailable) {
          return prevStillAvailable.tanggal;
        }
        return firstAvailable ? firstAvailable.tanggal : null;
      });

      if (fullDay && firstAvailable) {
        const nextAfterFull =
          dayList.find(
            (d) => d.tanggal > fullDay.tanggal && d.status === "tersedia"
          ) ?? firstAvailable;

        setSelectedDate(nextAfterFull.tanggal);
        setFullDayNotice(
          `Jadwal ${formatFullDate(fullDay.tanggal)} sudah penuh. Silakan pilih hari lain, kami arahkan ke ${formatFullDate(nextAfterFull.tanggal)}.`
        );
      }
    },
    [supabase]
  );

  const loadSlots = useCallback(
    async (dateStr: string, serviceIds: number[], barberId: number | null) => {
      setSlotsLoading(true);
      setSlotsError(null);

      const { data, error } = await supabase.rpc("get_available_slots", {
        p_date: dateStr,
        p_service_ids: serviceIds,
        p_barber_id: barberId,
      });

      setSlotsLoading(false);

      if (error) {
        setSlots([]);
        setSelectedSlot(null);
        setSlotsError("Gagal memuat jam tersedia. Silakan coba lagi.");
        return;
      }

      const slotList = ((data ?? []) as string[]).map((s) => String(s));
      setSlots(slotList);
      setSelectedSlot((prev) => (prev && slotList.includes(prev) ? prev : null));
    },
    [supabase]
  );

  // Muat ulang hari saat pilihan layanan atau tukang cukur berubah
  useEffect(() => {
    if (selectedServiceIds.length === 0 || barberChoice === undefined) {
      setDays([]);
      setSelectedDate(null);
      setSlots([]);
      setSelectedSlot(null);
      return;
    }
    setSelectedSlot(null);
    setSlots([]);
    void loadDays(selectedServiceIds, barberChoice);
  }, [selectedServiceIds, barberChoice, loadDays]);

  // Muat ulang jam saat hari, pilihan layanan, atau tukang cukur berubah
  useEffect(() => {
    if (
      selectedServiceIds.length === 0 ||
      barberChoice === undefined ||
      !selectedDate
    ) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }
    void loadSlots(selectedDate, selectedServiceIds, barberChoice);
  }, [selectedDate, selectedServiceIds, barberChoice, loadSlots]);

  function handleToggleService(service: BookingService) {
    setSubmitError(null);
    setSelectedSlot(null);
    setSelectedServices((prev) => {
      const exists = prev.some((s) => s.id === service.id);
      if (exists) {
        return prev.filter((s) => s.id !== service.id);
      }
      if (prev.length >= MAX_SERVICES) {
        return prev;
      }
      return [...prev, service];
    });
  }

  function handleSelectBarber(choice: number | null) {
    setBarberChoice(choice);
    setSelectedSlot(null);
    setSubmitError(null);
  }

  function handleDayClick(day: DayOption) {
    if (day.status === "penuh") {
      const nextAvailable =
        days.find((d) => d.tanggal > day.tanggal && d.status === "tersedia") ??
        days.find((d) => d.status === "tersedia") ??
        null;

      if (nextAvailable) {
        setSelectedDate(nextAvailable.tanggal);
        setSelectedSlot(null);
        setFullDayNotice(
          `Jadwal ${formatFullDate(day.tanggal)} sudah penuh. Silakan pilih hari lain, kami arahkan ke ${formatFullDate(nextAvailable.tanggal)}.`
        );
      }
      return;
    }

    if (day.status !== "tersedia") return;
    setSelectedDate(day.tanggal);
    setSelectedSlot(null);
    setSubmitError(null);
  }

  function isCurrentStepComplete(): boolean {
    if (step === 1) {
      return (
        selectedServices.length >= 1 && selectedServices.length <= MAX_SERVICES
      );
    }
    if (step === 2) return barberChoice !== undefined;
    if (step === 3) return selectedDate !== null && !daysLoading;
    if (step === 4) return selectedSlot !== null && !slotsLoading;
    if (step === 5) {
      const trimmed = customerName.trim();
      const digitsOnly = phone.replace(/\D/g, "");
      return (
        trimmed.length >= 2 &&
        trimmed.length <= 60 &&
        /^[0-9]{9,15}$/.test(digitsOnly)
      );
    }
    return false;
  }

  function handleBackStep() {
    setFormError(null);
    setSubmitError(null);
    if (step === 1) {
      router.push("/");
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleNextOrSubmit() {
    if (step < 5) {
      if (!isCurrentStepComplete()) return;
      setFormError(null);
      setSubmitError(null);
      setStep((s) => s + 1);
      return;
    }

    // Validasi langkah 5
    const trimmedName = customerName.trim();
    const cleanPhone = phone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setFormError("Nama harus diisi antara 2 sampai 60 karakter.");
      return;
    }
    if (!/^[0-9]{9,15}$/.test(cleanPhone)) {
      setFormError("Nomor WhatsApp harus berupa angka 9–15 digit.");
      return;
    }
    if (
      selectedServiceIds.length === 0 ||
      barberChoice === undefined ||
      !selectedDate ||
      !selectedSlot
    ) {
      setSubmitError("Data booking belum lengkap. Silakan periksa kembali.");
      return;
    }

    setFormError(null);
    setSubmitError(null);
    setSubmitting(true);

    const { data, error } = await supabase.rpc("create_booking", {
      p_service_ids: selectedServiceIds,
      p_name: trimmedName,
      p_phone: cleanPhone,
      p_date: selectedDate,
      p_time: selectedSlot,
      p_barber_id: barberChoice,
    });

    setSubmitting(false);

    if (error) {
      const msg = error.message ?? "";
      if (msg.includes("JAM_TIDAK_TERSEDIA")) {
        setSubmitError(
          "Maaf, jam yang dipilih baru saja terisi. Daftar jam telah diperbarui, silakan pilih jam lain."
        );
        setSelectedSlot(null);
        await loadDays(selectedServiceIds, barberChoice);
        await loadSlots(selectedDate, selectedServiceIds, barberChoice);
        setStep(4);
        return;
      }
      setSubmitError(
        "Terjadi kendala saat menyimpan booking. Silakan coba beberapa saat lagi."
      );
      return;
    }

    const code = String(data ?? "");
    const barberLabel =
      barberChoice === null
        ? "Siapa saja"
        : selectedBarberObj?.name ?? "Tukang cukur";
    const avatarPath =
      barberChoice === null
        ? "/icon.svg"
        : resolveAvatarSrc(selectedBarberObj?.avatar ?? "/icon.svg");

    const params = new URLSearchParams({
      code,
      barber: barberLabel,
      avatar: avatarPath,
      date: selectedDate,
      time: selectedSlot,
      price: String(totalPrice),
    });
    for (const s of selectedServices) {
      params.append("service", s.name);
    }

    router.push(`/booking/sukses?${params.toString()}`);
  }

  const lockMinutes = Math.floor((totalDuration + 60 + 29) / 30) * 30;

  const summaryParts: string[] = [];
  if (selectedServices.length > 0) {
    summaryParts.push(`${selectedServices.length} layanan`);
    summaryParts.push(`${totalDuration} mnt`);
  }
  if (barberChoice === null) summaryParts.push("Siapa saja");
  else if (selectedBarberObj) summaryParts.push(selectedBarberObj.name);
  if (selectedDate) summaryParts.push(formatDayMonth(selectedDate));
  if (selectedSlot) summaryParts.push(formatSlotTime(selectedSlot));

  const maxReached = selectedServices.length >= MAX_SERVICES;

  return (
    <div className="flex flex-1 flex-col pb-40">
      {/* Indikator langkah */}
      <div className="pt-5 pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-abu">
          Langkah {step} dari 5
        </p>
        <div className="mt-2 flex items-center gap-3">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emas font-heading text-sm font-bold text-arang">
            {step}
          </span>
          <h2 className="font-heading text-base font-bold text-krem">
            {STEP_TITLES[step]}
          </h2>
        </div>
      </div>

      {submitError && (
        <div className="mb-4 rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
          {submitError}
        </div>
      )}

      {/* Langkah 1: Pilih layanan (pilihan ganda 1–6) */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          <p className="text-xs text-abu">
            Pilih 1 sampai {MAX_SERVICES} layanan dari kategori mana pun (
            <span className="font-semibold text-emas">
              {selectedServices.length}/{MAX_SERVICES}
            </span>{" "}
            dipilih).
          </p>

          {serviceGroups.length === 0 ? (
            <div className="rounded-[12px] border border-garis bg-permukaan p-4 text-sm text-abu">
              Belum ada layanan aktif yang dapat dipesan.
            </div>
          ) : (
            serviceGroups.map(([category, items]) => (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-emas">
                  {category}
                </h3>
                <div className="mt-2 flex flex-col gap-2">
                  {items.map((service) => {
                    const isSelected = selectedServices.some(
                      (s) => s.id === service.id
                    );
                    const disabled = !isSelected && maxReached;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleToggleService(service)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[12px] bg-permukaan px-4 py-3 text-left transition-colors ${
                          isSelected
                            ? "border-2 border-emas"
                            : disabled
                              ? "cursor-not-allowed border border-garis opacity-75"
                              : "border border-garis hover:border-abu/60"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-2 transition-colors ${
                              isSelected
                                ? "border-emas bg-emas text-arang"
                                : "border-garis bg-arang"
                            }`}
                            aria-hidden="true"
                          >
                            {isSelected && (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-3.5 w-3.5"
                              >
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-krem">
                              {service.name}
                            </p>
                            <p className="text-xs text-abu">
                              {service.duration_min} menit
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-emas">
                          {formatRupiah(service.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Langkah 2: Pilih tukang cukur */}
      {step === 2 && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectBarber(null)}
            className={`flex flex-col items-center justify-center rounded-[12px] bg-permukaan p-4 text-center transition-colors ${
              barberChoice === null
                ? "border-2 border-emas"
                : "border border-garis hover:border-abu/60"
            }`}
          >
            <div className="flex h-[88px] w-[88px] items-center justify-center rounded-[8px] border border-garis bg-arang">
              <Image
                src="/icon.svg"
                alt="Siapa saja"
                width={52}
                height={52}
                className="h-13 w-13"
              />
            </div>
            <p className="mt-3 font-heading text-base font-bold text-krem">
              Siapa saja
            </p>
            <p className="mt-1 text-xs text-abu">Pilih yang paling kosong</p>
          </button>

          {barbers.map((barber) => {
            const isSelected = barberChoice === barber.id;
            const disabled = barber.on_leave;
            return (
              <button
                key={barber.id}
                type="button"
                disabled={disabled}
                onClick={() => handleSelectBarber(barber.id)}
                className={`flex flex-col items-center rounded-[12px] bg-permukaan p-4 text-center transition-colors ${
                  disabled
                    ? "cursor-not-allowed border border-garis opacity-75"
                    : isSelected
                      ? "border-2 border-emas"
                      : "border border-garis hover:border-abu/60"
                }`}
              >
                <Image
                  src={resolveAvatarSrc(barber.avatar)}
                  alt={barber.name}
                  width={88}
                  height={88}
                  className="h-[88px] w-[88px] rounded-[8px] object-cover [image-rendering:pixelated]"
                />
                <p className="mt-3 font-heading text-base font-bold text-krem">
                  {barber.name}
                </p>
                <p className="mt-0.5 text-[12px] text-abu">
                  {barber.total_served} kepala dilayani
                </p>
                <p
                  className={`mt-2 text-xs font-medium ${
                    barber.on_leave ? "text-abu" : "text-hijau"
                  }`}
                >
                  {barber.on_leave ? "● Sedang cuti" : "● Tersedia"}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Langkah 3: Pilih hari */}
      {step === 3 && (
        <div className="flex flex-col gap-4">
          {fullDayNotice && (
            <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
              {fullDayNotice}
            </div>
          )}

          {daysLoading ? (
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-[12px] border border-garis bg-permukaan"
                />
              ))}
            </div>
          ) : daysError ? (
            <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
              <p>{daysError}</p>
              {selectedServiceIds.length > 0 && barberChoice !== undefined && (
                <button
                  type="button"
                  onClick={() => loadDays(selectedServiceIds, barberChoice)}
                  className="mt-3 inline-flex min-h-[44px] items-center rounded-[10px] border border-merah/50 px-4 text-xs font-semibold text-krem"
                >
                  Muat ulang
                </button>
              )}
            </div>
          ) : days.length === 0 ? (
            <div className="rounded-[12px] border border-garis bg-permukaan p-4 text-sm text-abu">
              Belum ada hari kerja yang tersedia.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {days.map((day) => {
                const isSelected = selectedDate === day.tanggal;
                const isAvailable = day.status === "tersedia";
                const isFull = day.status === "penuh";

                const statusLabel =
                  day.status === "tersedia"
                    ? "Tersedia"
                    : day.status === "penuh"
                      ? "Penuh"
                      : "Lewat";

                const chipClass =
                  day.status === "tersedia"
                    ? "bg-hijau/15 text-hijau"
                    : day.status === "penuh"
                      ? "bg-merah/15 text-merah"
                      : "bg-garis text-abu";

                return (
                  <button
                    key={day.tanggal}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => handleDayClick(day)}
                    className={`flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-[12px] bg-permukaan px-2 py-3 text-center transition-colors ${
                      !isAvailable
                        ? "cursor-not-allowed border border-garis opacity-75"
                        : isSelected
                          ? "border-2 border-emas"
                          : "border border-garis hover:border-abu/60"
                    }`}
                    aria-label={`${formatFullDate(day.tanggal)} — ${statusLabel}${isFull ? " (tidak tersedia)" : ""}`}
                  >
                    <span className="text-xs font-medium text-abu">
                      {formatShortDay(day.tanggal)}
                    </span>
                    <span className="font-heading text-sm font-bold text-krem">
                      {formatDayMonth(day.tanggal)}
                    </span>
                    <span
                      className={`mt-0.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${chipClass}`}
                    >
                      {statusLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Langkah 4: Pilih jam mulai */}
      {step === 4 && (
        <div className="flex flex-col gap-4">
          <p className="rounded-[12px] border border-garis bg-permukaan px-3.5 py-2.5 text-xs text-abu">
            Setiap booking mengunci jadwal tukang cukur selama{" "}
            <span className="font-semibold text-emas">
              {formatLockDuration(lockMinutes)}
            </span>
            .
          </p>

          {slotsLoading ? (
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-11 animate-pulse rounded-[10px] border border-garis bg-permukaan"
                />
              ))}
            </div>
          ) : slotsError ? (
            <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
              <p>{slotsError}</p>
              {selectedServiceIds.length > 0 &&
                barberChoice !== undefined &&
                selectedDate && (
                  <button
                    type="button"
                    onClick={() =>
                      loadSlots(selectedDate, selectedServiceIds, barberChoice)
                    }
                    className="mt-3 inline-flex min-h-[44px] items-center rounded-[10px] border border-merah/50 px-4 text-xs font-semibold text-krem"
                  >
                    Muat ulang jam
                  </button>
                )}
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-[12px] border border-garis bg-permukaan p-4 text-sm text-abu">
              Tidak ada jam tersedia pada hari ini. Silakan kembali untuk memilih
              hari atau tukang cukur lain.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {slots.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setSubmitError(null);
                    }}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-[10px] text-sm font-semibold transition-colors ${
                      isSelected
                        ? "border-2 border-emas bg-emas text-arang"
                        : "border-2 border-emas/70 bg-permukaan text-krem hover:border-emas"
                    }`}
                  >
                    {formatSlotTime(slot)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Langkah 5: Data kamu */}
      {step === 5 && (
        <div className="flex flex-col gap-4">
          {formError && (
            <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="customer-name"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Nama
            </label>
            <input
              id="customer-name"
              type="text"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Nama lengkap atau panggilan"
              maxLength={60}
              autoComplete="name"
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
            <p className="mt-1 text-xs text-abu">2–60 karakter</p>
          </div>

          <div>
            <label
              htmlFor="customer-phone"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Nomor WhatsApp
            </label>
            <input
              id="customer-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setPhone(digits);
                if (formError) setFormError(null);
              }}
              placeholder="081234567890"
              maxLength={15}
              autoComplete="tel"
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
            <p className="mt-1 text-xs text-abu">Hanya angka, 9–15 digit</p>
          </div>
        </div>
      )}

      {/* Bar bawah menempel */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-garis bg-arang/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-3 px-4 py-3">
          {/* Ringkasan & total harga */}
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-xs text-abu">
              {summaryParts.length > 0
                ? summaryParts.join(" · ")
                : "Pilih minimal 1 layanan"}
            </p>
            <p className="shrink-0 font-heading text-sm font-bold text-emas">
              {formatRupiah(totalPrice)}
            </p>
          </div>

          {/* Tombol Kembali & Lanjut / Konfirmasi */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackStep}
              disabled={submitting}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[12px] border border-garis px-4 text-sm font-semibold text-krem transition-colors hover:border-abu disabled:opacity-50"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              <span>Kembali</span>
            </button>

            <button
              type="button"
              onClick={handleNextOrSubmit}
              disabled={!isCurrentStepComplete() || submitting}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-emas px-4 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {step === 5 ? (
                <span>
                  {submitting ? "Memproses..." : "Konfirmasi Booking"}
                </span>
              ) : (
                <>
                  <span>Lanjut</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
