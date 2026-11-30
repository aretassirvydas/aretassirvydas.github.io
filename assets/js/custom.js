/*==============================================================
  custom.js – Aretas Sirvydas CV svetaines JavaScript (11 LD)
  Visi laboratoriniu darbu JavaScript pakeitimai aprasomi tik siame faile.
==============================================================*/

document.addEventListener('DOMContentLoaded', () => {
  const forma = document.getElementById('kontaktu-forma');

  // Kodas vykdomas tik tame puslapyje, kuriame yra kontaktu forma
  if (!forma) {
    return;
  }

  /*------------------------------------------------------------
    Formos elementai
  ------------------------------------------------------------*/
  const laukai = {
    vardas: document.getElementById('vardas'),
    pavarde: document.getElementById('pavarde'),
    elpastas: document.getElementById('elpastas'),
    telefonas: document.getElementById('telefonas'),
    adresas: document.getElementById('adresas'),
    ivertinimas1: document.getElementById('ivertinimas1'),
    ivertinimas2: document.getElementById('ivertinimas2'),
    ivertinimas3: document.getElementById('ivertinimas3')
  };

  const siustiMygtukas = document.getElementById('siusti-mygtukas');
  const isvalytiMygtukas = document.getElementById('isvalyti-mygtukas');
  const rezultatuBlokas = document.getElementById('formos-rezultatai');
  const rezultatuSarasas = document.getElementById('rezultatu-sarasas');
  const vidurkioEilute = document.getElementById('vertinimu-vidurkis');

  // Lauku pavadinimai rezultatu isvedimui
  const pavadinimai = {
    vardas: 'Vardas',
    pavarde: 'Pavardė',
    elpastas: 'El. paštas',
    telefonas: 'Tel. numeris',
    adresas: 'Adresas',
    ivertinimas1: 'Dizaino įvertinimas',
    ivertinimas2: 'Turinio aiškumo įvertinimas',
    ivertinimas3: 'Patogumo įvertinimas'
  };

  // Laukai, kuriuos vartotojas jau palietė (klaidos rodomos tik jiems)
  const paliesti = new Set();

  /*------------------------------------------------------------
    PAPILDOMA 1. VALIDACIJOS TAISYKLES
    Kiekviena funkcija grazina klaidos teksta arba tuscia eilute.
  ------------------------------------------------------------*/
  const raidesRegex = /^\p{L}+(?:[ -]\p{L}+)*$/u;          // tik raides (leidziamas tarpas ar bruksnelis tarp zodziu)
  const elPastoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;    // vardas@domenas.lt

  function tikrintiVarda(reiksme, kas) {
    if (reiksme === '') return `Įveskite ${kas}.`;
    if (!raidesRegex.test(reiksme)) return `${kas.charAt(0).toUpperCase() + kas.slice(1)} gali sudaryti tik raidės.`;
    return '';
  }

  const taisykles = {
    vardas: (r) => tikrintiVarda(r, 'vardą'),
    pavarde: (r) => tikrintiVarda(r, 'pavardę'),
    elpastas: (r) => {
      if (r === '') return 'Įveskite el. pašto adresą.';
      if (!elPastoRegex.test(r)) return 'Netinkamas el. pašto formatas (pvz., vardenis@pastas.lt).';
      return '';
    },
    telefonas: (r) => {
      const skaitmenys = r.replace(/\D/g, '').replace(/^370/, '');
      if (skaitmenys === '') return 'Įveskite telefono numerį.';
      if (skaitmenys[0] !== '6') return 'Numeris turi prasidėti 6 (formatas +370 6xx xxxxx).';
      if (skaitmenys.length < 8) return 'Numeris per trumpas (formatas +370 6xx xxxxx).';
      return '';
    },
    adresas: (r) => (r === '' ? 'Įveskite adresą.' : ''),
    ivertinimas1: tikrintiIvertinima,
    ivertinimas2: tikrintiIvertinima,
    ivertinimas3: tikrintiIvertinima
  };

  function tikrintiIvertinima(r) {
    if (r === '') return 'Įveskite įvertinimą.';
    const skaicius = Number(r);
    if (!Number.isInteger(skaicius) || skaicius < 1 || skaicius > 10) {
      return 'Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.';
    }
    return '';
  }

  // Patikrina viena lauka; jei jis paliestas – parodo arba paslepia klaida
  function tikrintiLauka(raktas) {
    const laukas = laukai[raktas];
    const klaida = taisykles[raktas](laukas.value.trim());

    if (paliesti.has(raktas)) {
      const klaidosElementas = document.getElementById(`${raktas}-klaida`);
      klaidosElementas.textContent = klaida;
      laukas.classList.toggle('is-invalid', klaida !== '');
      laukas.classList.toggle('is-valid', klaida === '');
      laukas.setAttribute('aria-invalid', klaida !== '' ? 'true' : 'false');
    }
    return klaida === '';
  }

  /*------------------------------------------------------------
    6. NEAKTYVUS „SIUSTI“ MYGTUKAS
    Mygtukas aktyvus tik kai visi privalomi laukai uzpildyti
    ir (papildoma 1e) nera nei vienos validacijos klaidos.
  ------------------------------------------------------------*/
  function atnaujintiMygtuka() {
    const visiTeisingi = Object.keys(laukai).every((raktas) =>
      taisykles[raktas](laukai[raktas].value.trim()) === ''
    );
    siustiMygtukas.disabled = !visiTeisingi;
  }

  /*------------------------------------------------------------
    PAPILDOMA 2. TELEFONO NUMERIO FORMATAVIMAS REALIU LAIKU
    Leidziami tik skaitmenys, „+370“ ir tarpai pridedami automatiskai.
    Galutinis formatas: +370 6xx xxxxx (8 skaitmenys po 370).
  ------------------------------------------------------------*/
  let ankstesniSkaitmenys = '';

  function formatuotiTelefona(skaitmenys) {
    if (skaitmenys === '') return '';
    const pirmaDalis = skaitmenys.slice(0, 3);
    const antraDalis = skaitmenys.slice(3);
    return '+370 ' + pirmaDalis + (antraDalis ? ' ' + antraDalis : '');
  }

  laukai.telefonas.addEventListener('input', (ivykis) => {
    const reiksme = laukai.telefonas.value;
    const trynimas = Boolean(ivykis.inputType) && ivykis.inputType.startsWith('delete');
    let skaitmenys;

    if (reiksme.startsWith('+370')) {
      // prefiksas nepaliestas – imami tik skaitmenys po jo
      skaitmenys = reiksme.slice(4).replace(/\D/g, '');
    } else if (trynimas && reiksme !== '') {
      // bandyta istrinti prefikso simboli – grazinama ankstesne reiksme
      skaitmenys = ankstesniSkaitmenys;
    } else {
      // pirmas ivedimas arba iklijuotas numeris
      skaitmenys = reiksme.replace(/\D/g, '');             // pasalinami visi ne skaitmenys
      if (skaitmenys.startsWith('370')) {
        skaitmenys = skaitmenys.slice(3);                   // iklijuotas salies kodas
      } else if (skaitmenys.startsWith('8')) {
        skaitmenys = skaitmenys.slice(1);                   // senas formatas 86xx xxxxx
      }
    }

    // jei trinant buvo istrintas tik tarpas, istrinamas ir paskutinis skaitmuo
    if (trynimas && reiksme.startsWith('+370') && skaitmenys === ankstesniSkaitmenys) {
      skaitmenys = skaitmenys.slice(0, -1);
    }

    skaitmenys = skaitmenys.slice(0, 8);                         // ilgio apribojimas
    ankstesniSkaitmenys = skaitmenys;
    laukai.telefonas.value = formatuotiTelefona(skaitmenys);
  });

  /*------------------------------------------------------------
    PAPILDOMA 1f. KLAIDU RODYMAS REALIU LAIKU
  ------------------------------------------------------------*/
  Object.keys(laukai).forEach((raktas) => {
    const laukas = laukai[raktas];

    laukas.addEventListener('input', () => {
      paliesti.add(raktas);
      tikrintiLauka(raktas);
      atnaujintiMygtuka();
    });

    laukas.addEventListener('blur', () => {
      paliesti.add(raktas);
      tikrintiLauka(raktas);
      atnaujintiMygtuka();
    });
  });

  /*------------------------------------------------------------
    4. FORMOS DUOMENU APDOROJIMAS IR ATVAIZDAVIMAS
    5. VERTINIMU VIDURKIS
  ------------------------------------------------------------*/
  forma.addEventListener('submit', (ivykis) => {
    // 4a. sustabdomas numatytasis pateikimas – puslapis neperkraunamas
    ivykis.preventDefault();

    // dar karta patikrinami visi laukai
    Object.keys(laukai).forEach((raktas) => paliesti.add(raktas));
    const visiTeisingi = Object.keys(laukai).map(tikrintiLauka).every(Boolean);
    atnaujintiMygtuka();
    if (!visiTeisingi) {
      return;
    }

    // 4b. visos lauku vertes surenkamos i JavaScript objekta
    const formosDuomenys = {
      vardas: laukai.vardas.value.trim(),
      pavarde: laukai.pavarde.value.trim(),
      elpastas: laukai.elpastas.value.trim(),
      telefonas: laukai.telefonas.value.trim(),
      adresas: laukai.adresas.value.trim(),
      ivertinimas1: Number(laukai.ivertinimas1.value),
      ivertinimas2: Number(laukai.ivertinimas2.value),
      ivertinimas3: Number(laukai.ivertinimas3.value)
    };

    // 4c. objektas isvedamas narsykles konsoleje
    console.log(formosDuomenys);

    // 4d. tos pacios vertes parodomos po forma
    rezultatuSarasas.innerHTML = '';
    Object.keys(formosDuomenys).forEach((raktas) => {
      const eilute = document.createElement('div');
      const pavadinimas = document.createElement('dt');
      const reiksme = document.createElement('dd');
      pavadinimas.textContent = pavadinimai[raktas] + ':';
      reiksme.textContent = formosDuomenys[raktas];
      eilute.append(pavadinimas, reiksme);
      rezultatuSarasas.appendChild(eilute);
    });

    // 5. trijų klausimu vidurkis formatu „Vardas Pavarde: vidurkis“
    const vidurkis = (formosDuomenys.ivertinimas1 + formosDuomenys.ivertinimas2 + formosDuomenys.ivertinimas3) / 3;
    vidurkioEilute.textContent =
      `${formosDuomenys.vardas} ${formosDuomenys.pavarde}: ${vidurkis.toFixed(2)}`;

    rezultatuBlokas.hidden = false;
    rezultatuBlokas.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /*------------------------------------------------------------
    PAPILDOMA 3. „ISVALYTI“ MYGTUKAS
    Isvalomi laukai, rezultatai, vidurkis ir klaidu pranesimai,
    forma grazinama i pradine busena be puslapio perkrovimo.
  ------------------------------------------------------------*/
  isvalytiMygtukas.addEventListener('click', () => {
    forma.reset();
    ankstesniSkaitmenys = '';
    paliesti.clear();

    Object.keys(laukai).forEach((raktas) => {
      laukai[raktas].classList.remove('is-invalid', 'is-valid');
      laukai[raktas].removeAttribute('aria-invalid');
      document.getElementById(`${raktas}-klaida`).textContent = '';
    });

    rezultatuSarasas.innerHTML = '';
    vidurkioEilute.textContent = '';
    rezultatuBlokas.hidden = true;
    siustiMygtukas.disabled = true;
    laukai.vardas.focus();
  });

  atnaujintiMygtuka();
});
