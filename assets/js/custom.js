document.addEventListener("DOMContentLoaded", function () {
  const forma = document.getElementById("kontaktu-forma");
  if (!forma) return;

  const siustiBtn = document.getElementById("siusti-btn");
  const isvalytiBtn = document.getElementById("isvalyti-btn");
  const rezultatas = document.getElementById("rezultatas");

  // ---- Validavimo taisyklės: grąžina klaidos tekstą arba "" jei viskas gerai ----
  function tikrintiVarda(v, kas) {
    if (!v) return "Įveskite " + kas + ".";
    if (!/^\p{L}+$/u.test(v)) return kas.charAt(0).toUpperCase() + kas.slice(1) + " gali sudaryti tik raidės.";
    return "";
  }
  function tikrintiIvertinima(v) {
    if (!v) return "Įveskite vertinimą.";
    const n = Number(v);
    if (!/^\d+$/.test(v) || n < 1 || n > 10) return "Vertė turi būti nuo 1 iki 10.";
    return "";
  }

  const laukai = {
    vardas:    { tikrinti: (v) => tikrintiVarda(v, "vardą") },
    pavarde:   { tikrinti: (v) => tikrintiVarda(v, "pavardę") },
    email: {
      tikrinti: (v) => {
        if (!v) return "Įveskite el. pašto adresą.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Netinkamas el. pašto formatas.";
        return "";
      }
    },
    telefonas: {
      tikrinti: (v) => {
        if (!v) return "Įveskite telefono numerį.";
        if (!/^\+370 6\d{2} \d{5}$/.test(v)) return "Numeris turi būti formatu +370 6xx xxxxx.";
        return "";
      }
    },
    adresas: { tikrinti: (v) => (v ? "" : "Įveskite adresą.") },
    k1: { tikrinti: tikrintiIvertinima },
    k2: { tikrinti: tikrintiIvertinima },
    k3: { tikrinti: tikrintiIvertinima }
  };

  const vardai = Object.keys(laukai);
  const paliesta = {}; // klaidas rodome tik laukams, kuriuos vartotojas jau lietė

  function laukas(vardas) { return forma.elements[vardas]; }
  function reiksme(vardas) { return laukas(vardas).value.trim(); }

  // ---- Klaidos rodymas ----
  function rodytiKlaida(vardas, tekstas) {
    document.getElementById("klaida-" + vardas).textContent = tekstas;
    laukas(vardas).classList.toggle("is-invalid", tekstas !== "");
  }

  function tikrintiLauka(vardas) {
    const klaida = laukai[vardas].tikrinti(reiksme(vardas));
    rodytiKlaida(vardas, paliesta[vardas] ? klaida : "");
  }

  // ---- „Siųsti" aktyvus tik kai VISI laukai teisingi ----
  function atnaujintiMygtuka() {
    const viskasGerai = vardai.every((v) => laukai[v].tikrinti(reiksme(v)) === "");
    siustiBtn.disabled = !viskasGerai;
  }

  // ---- Telefono formatavimas: +370 6xx xxxxx ----
  function formatuotiTelefona(v) {
    if (v.startsWith("+370")) v = v.slice(4);
    const d = v.replace(/\D/g, "").slice(0, 8);
    if (!d) return "";
    return "+370 " + d.slice(0, 3) + (d.length > 3 ? " " + d.slice(3) : "");
  }

  // ---- Įvykiai laukams ----
  vardai.forEach(function (vardas) {
    const el = laukas(vardas);

    el.addEventListener("input", function () {
      if (vardas === "telefonas") el.value = formatuotiTelefona(el.value);
      if (vardas === "k1" || vardas === "k2" || vardas === "k3") {
        el.value = el.value.replace(/\D/g, "").slice(0, 2);
      }
      paliesta[vardas] = true;
      tikrintiLauka(vardas);
      atnaujintiMygtuka();
    });

    el.addEventListener("blur", function () {
      paliesta[vardas] = true;
      tikrintiLauka(vardas);
    });
  });

  // ---- Siuntimas ----
  forma.addEventListener("submit", function (e) {
    e.preventDefault(); // puslapis neperkraunamas
    if (siustiBtn.disabled) return;

    // Duomenys JavaScript objekte
    const duomenys = {
      vardas: reiksme("vardas"),
      pavarde: reiksme("pavarde"),
      email: reiksme("email"),
      telefonas: reiksme("telefonas"),
      adresas: reiksme("adresas"),
      k1: Number(reiksme("k1")),
      k2: Number(reiksme("k2")),
      k3: Number(reiksme("k3"))
    };
    console.log(duomenys);

    const vidurkis = ((duomenys.k1 + duomenys.k2 + duomenys.k3) / 3).toFixed(2);

    const eilutes = [
      "Vardas: " + duomenys.vardas,
      "Pavardė: " + duomenys.pavarde,
      "El. paštas: " + duomenys.email,
      "Tel. Numeris: " + duomenys.telefonas,
      "Adresas: " + duomenys.adresas,
      "1 klausimas: " + duomenys.k1,
      "2 klausimas: " + duomenys.k2,
      "3 klausimas: " + duomenys.k3,
      duomenys.vardas + " " + duomenys.pavarde + ": " + vidurkis
    ];

    rezultatas.textContent = "";
    eilutes.forEach(function (tekstas) {
      const p = document.createElement("p");
      p.textContent = tekstas;
      rezultatas.appendChild(p);
    });
  });

  // ---- Išvalymas ----
  isvalytiBtn.addEventListener("click", function () {
    forma.reset();
    rezultatas.textContent = "";
    vardai.forEach(function (vardas) {
      paliesta[vardas] = false;
      rodytiKlaida(vardas, "");
    });
    atnaujintiMygtuka();
  });
});