(function () {
  "use strict";
  const N = window.NEGOCIO;
  const $ = (s) => document.querySelector(s);
  document.documentElement.classList.add("js");
  const enlace = (texto) => "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(texto);

  // Botones de WhatsApp con el mensaje ya escrito
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = enlace(N.mensajes[a.dataset.wa] || N.mensajes.general);
    a.target = "_blank"; a.rel = "noopener";
  });

  // Menú del celular
  const boton = $(".menu-btn"), menu = $("#menu");
  const abrir = (si) => { menu.classList.toggle("abierto", si); boton.setAttribute("aria-expanded", si); boton.textContent = si ? "Cerrar" : "Menú"; };
  boton.addEventListener("click", () => abrir(!menu.classList.contains("abierto")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") abrir(false); });

  // Abierto o cerrado, según la hora de Argentina
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const CORTOS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function ahora() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: N.zonaHoraria, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { dia: CORTOS.indexOf(p.weekday), hora: Number(p.hour) + Number(p.minute) / 60 };
  }
  function estado(t) {
    const actual = N.horarios[t.dia].find((r) => t.hora >= r[0] && t.hora < r[1]);
    if (actual) return "Abierto ahora, hasta las " + actual[1] + ".";
    for (let i = 0; i < 8; i++) {
      const d = (t.dia + i) % 7;
      const r = N.horarios[d].find((x) => i > 0 || x[0] > t.hora);
      if (r) return "Cerrado ahora. Abrimos " + (i === 0 ? "hoy" : i === 1 ? "mañana" : "el " + DIAS[d]) + " a las " + r[0] + ".";
    }
    return "";
  }
  const hoy = ahora();
  $("[data-estado]").textContent = estado(hoy);

  // Vacunas. Firme: antirrábica desde los 3 meses y anual. El resto lo define el veterinario.
  const base = { perro: ["Moquillo y parvovirus", "Polivalente para perros"], gato: ["Triple felina", "Polivalente para gatos"] };
  const EDAD = { bebe: "menos de 3 meses", cachorro: "3 meses a 1 año", adulto: "más de 1 año" };
  function libreta() {
    const tipo = $("[name=v-tipo]:checked").value, edad = $("[name=v-edad]:checked").value;
    const b = base[tipo];
    const filas = [
      [b[0], edad === "adulto" ? b[1] + ". Refuerzo según la libreta" : b[1] + ". Varias dosis, con las fechas que indique el veterinario", edad === "adulto" ? "Revisar" : "Empezar", edad !== "adulto"],
      ["Antirrábica", edad === "bebe" ? "Desde los 3 meses" : "Una vez por año", edad === "bebe" ? "Todavía no" : "Le toca", edad !== "bebe"],
      ["Desparasitación", "La frecuencia depende de la edad y de si sale a la calle", "Consultar", false],
    ];
    $("[data-lib-titulo]").textContent = (tipo === "perro" ? "Perro" : "Gato") + ", " + EDAD[edad];
    $("[data-lib-lista]").replaceChildren(...filas.map((f) => {
      const li = document.createElement("li"), t = document.createElement("div"), n = document.createElement("strong"), d = document.createElement("small"), s = document.createElement("span");
      n.textContent = f[0]; d.textContent = f[1]; s.textContent = f[2]; s.className = "sello" + (f[3] ? " sello--ya" : "");
      t.append(n, d); li.append(t, s); return li;
    }));
  }
  document.querySelectorAll("[name=v-tipo],[name=v-edad]").forEach((i) => i.addEventListener("change", libreta));
  libreta();

  // Turno: solo ofrece días y franjas en que está abierto
  const form = $("[data-form]"), dia = form.dia, franja = form.franja, error = $("[data-error]");
  for (let i = 1; i <= 7; i++) {
    const d = (hoy.dia + i) % 7;
    if (!N.horarios[d].length) continue;
    const o = new Option(i === 1 ? "mañana, " + DIAS[d] : "el " + DIAS[d]); o.dataset.d = d; dia.add(o);
  }
  function franjas() {
    const tarde = N.horarios[dia.selectedOptions[0].dataset.d].some((r) => r[0] >= 13);
    franja.options[1].disabled = !tarde;
    if (!tarde) franja.selectedIndex = 0;
  }
  const texto = () => "Hola Lomo Manso, quiero pedir un turno para " + (form.nombre.value.trim() || "mi mascota") +
    " (" + form.mascota.value + "). Motivo: " + form.motivo.value.toLowerCase() + ". Me sirve " + dia.value + " " + franja.value + ".";
  const previa = () => { franjas(); $("[data-previa]").textContent = texto(); };
  form.addEventListener("input", () => { error.textContent = ""; form.nombre.removeAttribute("aria-invalid"); previa(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.nombre.value.trim()) { error.textContent = "Falta el nombre de tu mascota."; form.nombre.setAttribute("aria-invalid", "true"); form.nombre.focus(); return; }
    window.open(enlace(texto()), "_blank", "noopener");
  });
  document.querySelectorAll("[data-motivo]").forEach((a) => a.addEventListener("click", () => { form.motivo.value = a.dataset.motivo; previa(); }));
  previa();

  // El botón flotante se esconde donde ya hay otro a la vista (portada y turno)
  const tapados = new Set();
  const mira = new IntersectionObserver((es) => {
    es.forEach((e) => tapados[e.isIntersecting ? "add" : "delete"](e.target));
    $("[data-flotante]").classList.toggle("oculto", tapados.size > 0);
  }, { threshold: 0.15 });
  [$(".hero"), $("#turno")].forEach((x) => mira.observe(x));
})();
