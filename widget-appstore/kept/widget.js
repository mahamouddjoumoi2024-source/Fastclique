// Liste avant de publier Fastclique sur l'App Store : 6 étapes, chaque tâche avec qui la fait.
const PHASES = [
  ["Comptes", [["Compte Apple gratuit", "Toi"], ["Perso ou société", "Toi"], ["SIRET et adresse", "Toi"], ["Nom Fastclique libre", "Toi"]]],
  ["Appli en ligne", [["Adresse définitive", "Nous"], ["Clé Supabase dans Vercel", "Toi"], ["E-mails avec Resend", "Nous"], ["Connexion Google, Apple", "Moi"], ["Paiement pour l'examen", "Nous"], ["Compte test rempli", "Moi"], ["Parcours complet testé", "Moi"]]],
  ["Pages légales", [["CGU et mentions", "Moi"], ["Vie privée", "Moi"], ["Page d'assistance", "Moi"], ["Effacer son compte", "Moi"]]],
  ["Projet iOS", [["Projet Capacitor", "Moi"], ["Icône sans fond", "Moi"], ["Écran de lancement", "Moi"], ["Alertes et position", "Moi"], ["Phrases d'accès", "Moi"], ["Build sur Mac", "Moi"]]],
  ["Envoi", [["Payer 99 €", "Toi"], ["Clés Apple dans GitHub", "Toi"], ["Envoi sur TestFlight", "Moi"], ["Test sur ton iPhone", "Toi"]]],
  ["Fiche App Store", [["Nom et texte", "Moi"], ["Captures 6,9 pouces", "Moi"], ["Fiche vie privée", "Moi"], ["Âge minimum", "Moi"], ["Notes pour Apple", "Moi"], ["Soumettre à Apple", "Toi"]]],
];
const TASKS = PHASES.flatMap(([phase, items], p) => items.map(([name, who], i) => ({ id: p + "-" + i, name, who, phase, p })));
const TOTAL = TASKS.length;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const S = system({ ground: { light: "#EEEAFF", dark: "#17132A" }, well: { light: "#DDD5FF", dark: "#272043" }, ink: { light: "#1D1442", dark: "#EFEBFF" }, gray: { light: "#1D1442BF", dark: "#EFEBFFB8" }, accent: { light: "#4C1DD6", dark: "#B9A6FF" }, muted: { light: "#1D1442B8", dark: "#EFEBFF9E" } });
const { t, second, hero, main, box } = S;
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } };
const TRACK = { color: S.ink, opacity: 0.16 };

const left = st => TASKS.filter(k => !st.done.includes(k.id));
const phaseNow = st => { const o = left(st); return o.length ? o[0].phase : "Tout est prêt"; };
const sayLeft = n => (n ? n + " à faire" : "Prêt");

// Le motif : un tampon « validé » qui se ferme à mesure que les tâches sont faites.
const stamp = (st, d, inner) => { const done = st.done.length, w = Math.max(4, d / 11);
  return ZStack({ width: d, height: d, label: "\"" + done + " sur " + TOTAL + " faites\"" },
    Circle({ stroke: TRACK, lineWidth: w }),
    Circle({ trim: [0, done / TOTAL], stroke: S.accent, lineWidth: w, lineCap: "round", rotation: -90, hidden: !done }),
    inner); };
const tick = on => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: on ? "Fait" : "À faire", font: 20, color: on ? S.accent : { color: S.ink, opacity: 0.55 } });
const row = (st, h, font, meta = true) => k => { const on = st.done.includes(k.id);
  return Button({ action: "toggle", args: { id: k.id } }, HStack({ spacing: 8, height: h, maxWidth: "infinity" }, tick(on),
    VStack({ align: "leading", spacing: font > 13 ? 6 : 4, ...LEFT }, t(k.name, font, "semibold", { color: on ? S.muted : S.ink, lineLimit: meta ? 1 : 2, padding: { trailing: 4 }, ...LEFT }), meta ? second(k.who + " · " + k.phase, font, LEFT) : null))); };
const ordered = st => [...left(st), ...TASKS.filter(k => st.done.includes(k.id))];
const phasesBlock = (st, h) => VStack({ spacing: 0, maxWidth: "infinity" }, PHASES.map(([name, items], p) => { const n = items.length, d = items.filter((_, i) => st.done.includes(p + "-" + i)).length;
  return HStack({ spacing: 12, height: h, maxWidth: "infinity" }, t(name, 15, "semibold", { width: 128, frameAlign: "leading" }),
    HStack({ spacing: 4, maxWidth: "infinity" }, items.map((_, i) => Capsule({ fill: i < d ? S.accent : TRACK, height: 8 }))),
    t(d + "/" + n, 15, "regular", { color: S.gray, monospacedDigit: true, width: 40, frameAlign: "trailing" })); }));

widget = {
  layout: 2,
  initialState: { done: [] },
  leftOut: { medium: ["undo"], large: ["undo"], extraLarge: ["undo"] },
  actions: {
    toggle(ctx, a) { const d = ctx.state.done; ctx.state.done = d.includes(a.id) ? d.filter(x => x !== a.id) : [...d, a.id]; },
    undo(ctx) { ctx.state.done = ctx.state.done.slice(0, -1); },
    reset(ctx) { ctx.state.done = []; },
  },
  render(ctx) {
    const st = ctx.state, f = ctx.family, H = ctx.height, open = left(st), n = open.length;
    const root = { ...S.root, align: "leading", spacing: 0 };
    const again = main("Nouvelle liste", "reset", undefined, WIDE);
    if (f === "small") {
      const undo = Button({ action: "undo", hidden: !st.done.length }, Icon("arrow-bend-up-left", { label: "Annuler", font: 17, weight: "semibold", color: S.gray, width: 32, height: 32 }));
      return VStack(root,
        HStack({ align: "center", spacing: 0, height: 32 }, second("App Store", 15, LEFT), stamp(st, 32, undo)),
        HStack({ align: "baseline", spacing: 6, height: 41 }, t(n || "✓", 34, "bold", { contentTransition: "numericText", accentable: true }), second(n ? "à faire" : "prête", 15, LEFT)),
        Spacer({ minLength: 8 }),
        n ? Button({ action: "toggle", args: { id: open[0].id } }, box({ height: 40, padding: { horizontal: 8, vertical: 2 }, ...WIDE }, t(open[0].name, 13, "semibold", { lineLimit: 2, label: "\"Cocher\"", ...LEFT }))) : again);
    }
    const inside = (font) => VStack({ spacing: 0 }, t(st.done.length, font, "bold", { contentTransition: "numericText", accentable: true }), second("sur " + TOTAL, 15));
    if (f === "medium") return HStack({ ...root, align: "center", spacing: 20 },
      stamp(st, 96, inside(34)),
      n ? VStack({ ...FULL, margin: { vertical: -4 } }, List({ id: "taches", spacing: 0 }, Header({ height: 32 }, t(sayLeft(n), 15, "semibold", { minScale: 0.8, ...LEFT })), ordered(st).map(row(st, (H - 68) / 2, 13, false))))
        : VStack({ ...FULL, spacing: 8 }, Spacer({ minLength: 0 }), t("Prête pour Apple", 17, "semibold", LEFT), again));
    const wide = f === "extraWide", xl = f === "extraLarge";
    const top = HStack({ spacing: 16 }, VStack({ align: "leading", spacing: 2, ...LEFT }, second("App Store", 15), t(sayLeft(n), 34, "bold", { contentTransition: "numericText", accentable: true }), second(st.done.length + " sur " + TOTAL + " faites", 15)), stamp(st, 64, null));
    const rowsH = wide ? H - 76 : H - 40 + 4 - 81 - 16 - (xl ? 6 * 30 + 16 : 0) - 40, pitch = rowsH / Math.max(1, Math.floor(rowsH / 52));
    const list = n ? VStack({ ...FULL, margin: { bottom: -4 } }, List({ id: "taches", spacing: 0 }, Header({ height: 40 }, t("Étape : " + phaseNow(st), 17, "semibold", { minScale: 0.8, ...LEFT })), ordered(st).map(row(st, pitch, 15)))) : VStack(FULL, Spacer({ minLength: 0 }), again);
    if (wide) return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 16, ...FULL }, top, phasesBlock(st, 30), Spacer({ minLength: 0 })), list);
    return VStack({ ...root, spacing: 16 }, top, xl ? phasesBlock(st, 30) : null, list);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: ctx.state.done.length, min: 0, max: TOTAL, valueLabel: String(TOTAL - ctx.state.done.length), label: "App Store", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("App Store", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(left(ctx.state).length ? left(ctx.state)[0].name : "Tout est prêt", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: ctx.state.done.length, total: TOTAL })),
    inline: ctx => Text("App Store : " + sayLeft(left(ctx.state).length).toLowerCase()),
  },
};
