// Panadería y cafetería, incluidos los feriados. Cada intervalo excluye la hora de cierre.
export const localHours = (() => {
  const periods = [
    { open: 7, close: 21 },
    { open: 8, close: 21 },
  ];
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const format = (h: number) => String(h).padStart(2, "0") + ":00";
  const ranges = periods.map(
    ({ open, close }) => format(open) + "–" + format(close),
  );
  const dayHours = (day: number) => periods[day % 7 >= 5 ? 1 : 0];
  let gregores: Intl.DateTimeFormat | undefined;
  function status(instant = new Date()) {
    gregores ??= new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Argentina/Rio_Gallegos",
      weekday: "short",
      hour: "2-digit",
      hourCycle: "h23",
    });
    const parts = Object.fromEntries(
      gregores.formatToParts(instant).map(({ type, value }) => [type, value]),
    );
    const day = weekdays.indexOf(parts.weekday),
      hour = Number(parts.hour);
    if (day < 0 || !Number.isInteger(hour) || hour < 0 || hour > 23)
      throw Error("Hora local inválida");
    const period = dayHours(day);
    if (hour < period.open) return { state: "later", at: format(period.open) };
    if (hour < period.close) return { state: "open", at: format(period.close) };
    return { state: "tomorrow", at: format(dayHours(day + 1).open) };
  }
  function label(result: ReturnType<typeof status>, lang: "es" | "en") {
    const es = lang === "es",
      at = result.at;
    if (result.state === "open")
      return es ? "Abierto hasta las " + at : "Open until " + at;
    if (result.state === "later")
      return es ? "Cerrado · Abre a las " + at : "Closed · Opens at " + at;
    return es
      ? "Cerrado · Abre mañana a las " + at
      : "Closed · Opens tomorrow at " + at;
  }
  return { status, label, ranges, periods };
})();
