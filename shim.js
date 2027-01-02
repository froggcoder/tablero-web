// Capa que hace correr el tablero fuera de Claude: guarda los filtros, descifra y carga los datos y redibuja.
(() => {
  const params = {...window.PARAMS};
  const datos = new Map(), calcs = new Map(), draws = new Map(), alDato = [];
  let epoca = 0, clave = null, indice = null, pendiente = false;
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const pintar = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      for (const el of document.querySelectorAll('[data-draw]')) {
        const f = draws.get(el.dataset.draw);
        if (f) try { f(el); } catch (e) { console.error(el.dataset.draw, e); }
      }
      for (const f of alDato) try { f(); } catch (e) { console.error(e); }
    });
  };
  async function descifrar(nombre) {
    const r = await fetch('datos/' + nombre + '?v=' + encodeURIComponent(indice.actualizado), {cache: 'no-cache'});
    if (!r.ok) throw new Error('No se pudo bajar ' + nombre);
    const b = new Uint8Array(await r.arrayBuffer());
    const claro = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, clave, b.slice(12));
    return await new Response(new Blob([claro]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  function cargar(id) {
    const d = {status: 'loading', rows: []};
    datos.set(id, d);
    descifrar(indice.archivos[id]).then((txt) => {
      const filas = d3.csvParse(txt);
      for (const r of filas) for (const k in r) if (r[k] === '') r[k] = null;
      d.rows = filas; d.status = 'ok';
    }).catch((e) => { console.error(e); d.status = 'error'; }).finally(() => { epoca++; pintar(); });
    return d;
  }
  window.dash = {
    colors: [],
    calc: (id, o) => calcs.set(id, {...o, memo: null}),
    draw: (nombre, f) => draws.set(nombre, f),
    onData: (f) => { alDato.push(f); },
    params: () => params,
    setParams: (v) => { Object.assign(params, v); epoca++; try { localStorage.setItem('tablero-filtros', JSON.stringify(params)); } catch (e) {} pintar(); },
    resetParams: () => { Object.assign(params, window.PARAMS); epoca++; pintar(); },
    setLink: () => {},
    data: (id) => {
      if (indice && indice.archivos[id]) { const d = datos.get(id) || cargar(id); return {status: d.status, data: d.rows}; }
      const c = calcs.get(id);
      if (!c) return {status: 'missing', data: []};
      const ins = c.inputs.map((i) => dash.data(i));
      if (ins.some((x) => x.status !== 'ok')) return {status: ins.some((x) => x.status === 'error') ? 'error' : 'loading', data: []};
      if (!c.memo || c.memo.epoca !== epoca) c.memo = {epoca, data: c.fn(...ins.map((x) => x.data))};
      return {status: 'ok', data: c.memo.data};
    },
  };
  // Ingreso: la contraseña deriva la clave con la que están cifrados los datos.
  async function derivar(texto) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(texto), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name: 'PBKDF2', salt: b64(indice.sal), iterations: indice.vueltas, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, true, ['decrypt']);
  }
  async function probar(k) {
    const b = b64(indice.prueba);
    try { await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, k, b.slice(12)); return true; } catch (e) { return false; }
  }
  const puerta = document.getElementById('puerta'), aviso = document.getElementById('puerta-aviso');
  function abrir(k) {
    clave = k;
    puerta.hidden = true;
    document.getElementById('dash-root').hidden = false;
    const pie = document.getElementById('pie-fecha');
    if (pie) pie.textContent = 'Datos hasta el ' + indice.datos_hasta.split('-').reverse().join('/') + '. Actualizado el ' + indice.actualizado.slice(0, 10).split('-').reverse().join('/') + ' a las ' + indice.actualizado.slice(11, 16) + '.';
    window.dispatchEvent(new Event('tablero-listo'));
    pintar();
  }
  window.addEventListener('resize', pintar);
  // Un gráfico dibujado mientras su pestaña estaba oculta mide cero: se redibuja cuando cambia su ancho.
  if (window.ResizeObserver) {
    const anchos = new WeakMap();
    const ro = new ResizeObserver((es) => {
      let cambio = false;
      for (const e of es) { const w = Math.round(e.contentRect.width); if (anchos.get(e.target) !== w) { anchos.set(e.target, w); if (w) cambio = true; } }
      if (cambio) pintar();
    });
    window.addEventListener('tablero-listo', () => document.querySelectorAll('.fr-graf, .fr-mini, [data-draw] svg').forEach((el) => ro.observe(el)), {once: true});
  }
  document.addEventListener('click', (ev) => { if (ev.target.closest && ev.target.closest('[data-tab], [data-centro-ir]')) setTimeout(pintar, 0); });
  (async () => {
    try {
      indice = await (await fetch('datos/indice.json', {cache: 'no-cache'})).json();
    } catch (e) { aviso.textContent = 'No se pudieron cargar los datos. Probá de nuevo en unos minutos.'; return; }
    try {
      const g = JSON.parse(localStorage.getItem('tablero-clave') || 'null');
      if (g) {
        const k = await crypto.subtle.importKey('raw', b64(g), {name: 'AES-GCM'}, true, ['decrypt']);
        if (await probar(k)) { try { Object.assign(params, JSON.parse(localStorage.getItem('tablero-filtros') || '{}')); } catch (e) {} return abrir(k); }
      }
    } catch (e) {}
    document.getElementById('puerta-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      aviso.textContent = 'Verificando…';
      const k = await derivar(document.getElementById('puerta-clave').value);
      if (!(await probar(k))) { aviso.textContent = 'La contraseña no es correcta.'; return; }
      try { const raw = new Uint8Array(await crypto.subtle.exportKey('raw', k)); localStorage.setItem('tablero-clave', btoa(String.fromCharCode(...raw))); } catch (e) {}
      abrir(k);
    });
    document.getElementById('puerta-clave').focus();
  })();
})();
