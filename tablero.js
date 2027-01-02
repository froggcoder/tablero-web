
// Un solo tablero con varios centros: el mismo código corre una vez por centro, cada uno con sus datos, filtros y bloques.
const CENTROS = {"fr": {"consultorios": 5, "grupos": {}}, "mdo": {"consultorios": 6, "grupos": {"res": {"nombre": "la residencia", "todos": "Toda la residencia", "uno": "Residente", "bloque": "e6", "medicos": ["Ghersi Matias", "Rudzinski Ivo Valentin", "Vargas Costanza Andreina", "Freund Tomas", "Dabos Maria Guillermina"]}, "fel": {"nombre": "el fellowship", "todos": "Todo el fellowship", "uno": "Fellow", "bloque": "e7", "medicos": ["Fellinger Juan Francisco", "Usuna Maria Paz", "Paez Juan Martin", "Monteros Alvi Nicolas", "Saravia Mario Joaquin", "Retina"]}}}, "qx": {"consultorios": 0, "grupos": {}, "tipo": "qx", "quirofanos": 3, "porQuirofano": 8}};
const activo = () => (CENTROS[dash.params().centro] ? dash.params().centro : 'fr');
function tablero(K, CFG, dashReal, documentReal) {
  const pre = K + '_', raiz = documentReal.querySelector('.fr[data-centro="' + K + '"]');
  const dash = {
    calc: (id, o) => { if ((CFG.tipo === 'qx') !== id.startsWith('q_')) return; dashReal.calc(pre + id, {...o, inputs: o.inputs.map((i) => pre + i)}); },
    draw: (nombre, fn) => dashReal.draw(pre + nombre, (el) => { if (activo() === K) fn(el); }),
    data: (id) => dashReal.data(id.startsWith(pre) ? id : pre + id),
    params: () => { const t = dashReal.params(), o = {}; for (const k in t) if (k.startsWith(pre)) o[k.slice(pre.length)] = t[k]; return o; },
    setParams: (v) => { const o = {}; for (const k in v) o[pre + k] = v[k]; dashReal.setParams(o); },
    onData: (fn) => dashReal.onData(() => { if (activo() === K) fn(); }),
    setLink: () => {},
  };
  const document = {
    querySelectorAll: (s) => raiz.querySelectorAll(s.replace(/^\.fr /, '')),
    getElementById: (id) => raiz.querySelector('[id="' + K + '-' + id + '"]'),
    createElement: (t) => documentReal.createElement(t),
    createTextNode: (t) => documentReal.createTextNode(t),
    get activeElement() { return documentReal.activeElement; },
  };
  const location = {hash: ''};
const nf = new Intl.NumberFormat('es-AR');
const n1 = new Intl.NumberFormat('es-AR', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
// Colores del manual de marca: azul, violeta, celeste, azul noche y sus tonos claros.
const COL = ['#347BEE', '#5A43E0', '#58C4FE', '#0C152A', '#8FB4F7', '#A99BF0', '#3F63EF', '#7A869E'];
const GRIS = '#C9D1E0', MALO = '#D43C4E', BUENO = '#168A5F', ALERTA = '#B7791F', UMBRAL_AUS = 20, UMBRAL_OS = 7;
// Capacidad del centro: consultorios disponibles y pacientes que puede ver cada uno por día hábil.
const CONSULTORIOS = CFG.consultorios, PAC_CONSULTORIO = 20;
// Sala de estudios: una por centro, con un 15% más de lugar que un consultorio.
const EST_SALA = 23;
// Grupos de médicos de este centro que se siguen aparte (residencia, fellowship); vacío si no tiene.
const GRUPOS = CFG.grupos;
const FR = window.FR = {};
FR.K = ['per', 'desde', 'hasta', 'gran', 'medico', 'fin', 'usr', 'ant', 'pv', 'tipo', 'por', 'modo'];
// Filtros de una vista: cada vista guarda los suyos con su prefijo (dd_ para Día a día, ev_ para Evolución).
// Cada bloque (gráfico) tiene sus filtros con su prefijo; lo que deja vacío lo toma del filtro general de su vista.
FR.BASE = {e1: 'ev', e2: 'ev', e3: 'ev', e4: 'ev', e5: 'ev', e6: 'ev', e7: 'ev', e8: 'ev', md: 'ev', c1: 'cp', c2: 'cp', c3: 'cp', q1: 'ev', q2: 'ev', q3: 'ev', q4: 'ev', q5: 'ev', q6: 'ev', q7: 'ev', q8: 'ev', q9: 'ev'};
FR.sec = (s, todos) => {
  const b = FR.BASE[s], p = {};
  for (const k of FR.K) {
    const v = todos[s + '_' + k];
    p[k] = (v == null || v === '') && b ? (todos[b + '_' + k] ?? '') : (v ?? '');
  }
  // Sin período propio, el bloque usa el período y las fechas del filtro general.
  if (b && !todos[s + '_per']) { p.per = todos[b + '_per'] ?? ''; p.desde = todos[b + '_desde'] ?? ''; p.hasta = todos[b + '_hasta'] ?? ''; }
  // Administrativos: se pueden elegir varios; se guardan separados por una barra.
  p.usrs = p.usr ? new Set(String(p.usr).split('|')) : null;
  return p;
};
FR.add = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
FR.dias = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
FR.dow = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();
FR.r1 = (x) => Math.round(x * 10) / 10;
FR.extremos = new WeakMap();
// Primer y último día con turnos dados; el último hace de "hoy".
FR.limites = (turnos) => {
  if (!FR.extremos.has(turnos)) {
    let hoy = '', ini = '9999';
    for (const r of turnos) { if (r.fd > hoy) hoy = r.fd; if (r.fd < ini) ini = r.fd; }
    FR.extremos.set(turnos, [ini, hoy]);
  }
  return FR.extremos.get(turnos);
};
FR.rango = (turnos, p) => {
  const [ini, hoy] = FR.limites(turnos);
  if (!hoy) return ['', ''];
  if (p.per === 'custom' && p.desde && p.hasta && p.desde <= p.hasta) return [p.desde, p.hasta];
  if (p.per === 'mes') return [hoy.slice(0, 8) + '01', hoy];
  if (p.per === '90') return [FR.add(hoy, -89), hoy];
  if (p.per === '365') return [FR.add(hoy, -364), hoy];
  if (p.per === 'todo') return [ini, hoy];
  return [hoy.slice(0, 4) + '-01-01', hoy];
};
FR.pasa = (r, p) => (!p.medico || r.med === p.medico) && (!p.fin || r.fin === p.fin) && (!p.usrs || p.usrs.has(r.usr)) &&
  (!p.ant || r.ant === p.ant) && (!p.pv || r.pv === p.pv) && (!p.tipo || r.tipo === p.tipo);
FR.gran = (p, d, h) => {
  if (p.gran === 'dia' || p.gran === 'semana' || p.gran === 'mes' || p.gran === 'anio') return p.gran;
  const n = FR.dias(d, h);
  return n <= 45 ? 'dia' : n <= 200 ? 'semana' : 'mes';
};
FR.bucket = (iso, g) => {
  if (g === 'dia') return iso;
  if (g === 'mes') return iso.slice(0, 7) + '-01';
  if (g === 'anio') return iso.slice(0, 4) + '-01-01';
  return FR.add(iso, -((FR.dow(iso) + 6) % 7));
};
FR.etiqueta = (b, g) => g === 'anio' ? b.slice(0, 4) : g === 'mes' ? MES[+b.slice(5, 7) - 1] + ' ' + b.slice(2, 4) : b.slice(8, 10) + '/' + b.slice(5, 7);
FR.unidad = (g) => ({dia: 'día', semana: 'semana', mes: 'mes', anio: 'año'}[g]);
FR.resumen = (turnos, atenciones, p, d, h) => {
  let dados = 0, mismo = 0, pres = 0, aus = 0, canc = 0, sin = 0, con = 0, est = 0, pra = 0;
  const pac = new Set(), prim = new Set();
  for (const r of turnos) {
    if (!FR.pasa(r, p)) continue;
    if (r.fd >= d && r.fd <= h && r.est !== 'Reprogramado') { dados++; if (r.ant === 'Mismo día') mismo++; }
    if (r.ft >= d && r.ft <= h) {
      if (r.est === 'Presente') { pres++; pac.add(r.pac); if (r.pv === 'Primera vez') prim.add(r.pac); sin += +r.sinat; }
      else if (r.est === 'Ausente' || r.est === 'Ausente con aviso') aus++;
      else if (r.est === 'Cancelado') canc++;
    }
  }
  for (const r of atenciones) {
    if (r.ft < d || r.ft > h || !FR.pasa(r, p)) continue;
    if (r.tipo === 'Consulta') con += +r.cant; else if (r.tipo === 'Estudio') est += +r.cant; else pra += +r.cant;
  }
  return {
    dados, mismo, futuros: dados - mismo, pacientes: pac.size, primera: prim.size, recurrentes: pac.size - prim.size,
    prestaciones: con + est + pra, consultas: con, estudios: est, practicas: pra, sin_prestacion: sin,
    mismo_pct: dados ? FR.r1(mismo / dados * 100) : null,
    primera_pct: pac.size ? FR.r1(prim.size / pac.size * 100) : null,
    aus_pct: pres + aus ? FR.r1(aus / (pres + aus) * 100) : null,
    canc_pct: pres + aus + canc ? FR.r1(canc / (pres + aus + canc) * 100) : null,
  };
};
// Una fila con los totales del período y su variación contra el período anterior de igual duración.
FR.kpis = (turnos, atenciones, p) => {
  const [d, h] = FR.rango(turnos, p);
  if (!d) return [];
  const n = FR.dias(d, h) + 1;
  const a = FR.resumen(turnos, atenciones, p, d, h);
  const b = FR.resumen(turnos, atenciones, p, FR.add(d, -n), FR.add(d, -1));
  const v = (x, y) => y > 0 ? FR.r1((x - y) / y * 100) : null;
  const dif = (x, y) => x == null || y == null ? null : FR.r1(x - y);
  return [{
    desde: d, hasta: h, ...a,
    dados_var: v(a.dados, b.dados), pacientes_var: v(a.pacientes, b.pacientes), primera_var: v(a.primera, b.primera),
    prestaciones_var: v(a.prestaciones, b.prestaciones), aus_dif: dif(a.aus_pct, b.aus_pct), canc_dif: dif(a.canc_pct, b.canc_pct),
  }];
};
// Último día hábil con actividad: de lunes a viernes, con pacientes atendidos o turnos cargados por el personal.
FR.habiles = new WeakMap();
FR.ultimoHabil = (turnos) => {
  if (!FR.habiles.has(turnos)) {
    let ult = '';
    for (const r of turnos) {
      const f = r.est === 'Presente' ? r.ft : (r.usr !== 'Autogestión' && r.est !== 'Reprogramado' ? r.fd : '');
      for (const x of [f, r.usr !== 'Autogestión' && r.est !== 'Reprogramado' ? r.fd : '']) {
        if (x && x > ult && x <= FR.limites(turnos)[1]) { const w = FR.dow(x); if (w >= 1 && w <= 5) ult = x; }
      }
    }
    FR.habiles.set(turnos, ult || FR.limites(turnos)[1]);
  }
  return FR.habiles.get(turnos);
};
// Día o período elegido en la vista Día a día; por defecto, el último día con datos.
FR.rangoDD = (turnos, todos) => {
  const [ini, ultimo] = FR.limites(turnos);
  if (!ultimo) return ['', ''];
  const hoy = FR.ultimoHabil(turnos);
  const d = todos.dd_desde, h = todos.dd_hasta;
  if (todos.dd_per === 'custom' && d && h && d <= h) return [d < ini ? ini : d, h];
  if (todos.dd_per === '7') return [FR.add(hoy, -6), hoy];
  if (todos.dd_per === 'mes') return [hoy.slice(0, 8) + '01', hoy];
  return [hoy, hoy];
};
// Totales de cada día entre dos fechas: turnos dados (por fecha de otorgamiento) y asistencia (por fecha del turno).
FR.porDia = (turnos, p, d, h) => {
  const m = new Map();
  const de = (k) => { if (!m.has(k)) m.set(k, {dados: 0, mismo: 0, pac: new Set(), pres: 0, aus: 0, sin: 0, usr: new Map()}); return m.get(k); };
  for (const r of turnos) {
    if (!FR.pasa(r, p)) continue;
    if (r.fd >= d && r.fd <= h && r.est !== 'Reprogramado') {
      const o = de(r.fd);
      o.dados++; if (r.ant === 'Mismo día') o.mismo++;
      o.usr.set(r.usr, (o.usr.get(r.usr) || 0) + 1);
    }
    if (r.ft >= d && r.ft <= h) {
      if (r.est === 'Presente') { const o = de(r.ft); o.pres++; o.pac.add(r.pac); o.sin += +r.sinat; }
      else if (r.est === 'Ausente' || r.est === 'Ausente con aviso') de(r.ft).aus++;
    }
  }
  return m;
};
// Los cuatro días anteriores del mismo día de la semana, para comparar un lunes contra lunes.
FR.refs = (turnos, dia) => [7, 14, 21, 28].map((n) => FR.add(dia, -n)).filter((x) => x >= FR.limites(turnos)[0]);

dash.calc('dd_kpi', {
  title: 'Día a día: indicadores',
  description: 'Turnos dados, turnos atendidos y ausentismo del día o período elegido. Un día se compara contra el promedio de los cuatro días anteriores del mismo día de la semana; un período, contra el período anterior de igual duración.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const p = FR.sec('dd', todos);
    const [d, h] = FR.rangoDD(turnos, todos);
    if (!d) return [];
    const n = FR.dias(d, h) + 1;
    const m = FR.porDia(turnos, p, FR.add(d, -Math.max(28, n)), h);
    const suma = (dias) => {
      const o = {dados: 0, mismo: 0, pres: 0, aus: 0, sin: 0, pac: new Set()};
      for (const x of dias) { const q = m.get(x); if (!q) continue; o.dados += q.dados; o.mismo += q.mismo; o.pres += q.pres; o.aus += q.aus; o.sin += q.sin; for (const k of q.pac) o.pac.add(k); }
      return o;
    };
    const rango = (a, k) => Array.from({length: k}, (_, i) => FR.add(a, i));
    const a = suma(rango(d, n));
    // Referencia: para un día, los cuatro días anteriores del mismo día de la semana; para un período, el anterior de igual duración.
    const refDias = n === 1 ? FR.refs(turnos, d) : rango(FR.add(d, -n), n).filter((x) => x >= FR.limites(turnos)[0]);
    const b = suma(refDias), div = n === 1 ? refDias.length : 1;
    const v = (x, y) => y > 0 ? FR.r1((x - y) / y * 100) : null;
    const pct = (o) => o.pres + o.aus ? FR.r1(o.aus / (o.pres + o.aus) * 100) : null;
    const aus = pct(a), ausRef = pct(b);
    return [{
      desde: d, hasta: h, un_dia: n === 1,
      dados: a.dados, mismo: a.mismo, futuros: a.dados - a.mismo, mismo_pct: a.dados ? FR.r1(a.mismo / a.dados * 100) : null,
      atendidos: a.pres, pacientes: a.pac.size, aus_pct: aus, sin_prestacion: a.sin,
      dados_var: refDias.length ? v(a.dados, b.dados / div) : null,
      atendidos_var: refDias.length ? v(a.pres, b.pres / div) : null,
      aus_dif: aus == null || ausRef == null ? null : FR.r1(aus - ausRef),
      ref_txt: n === 1 ? 'el promedio de los últimos cuatro ' + DIAS[FR.dow(d)] : 'los ' + n + ' días anteriores',
    }];
  },
});

dash.calc('dd_serie', {
  title: 'Día a día: turnos dados y atendidos por día',
  description: 'Por cada día: turnos dados para el mismo día, turnos dados para días futuros (ambos por la fecha en que se otorgaron) y turnos atendidos (por la fecha del turno). Si se eligió un solo día, incluye los seis anteriores.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const [d, h] = FR.rangoDD(turnos, todos);
    if (!d) return [];
    const uno = d === h;
    const m = FR.porDia(turnos, FR.sec('dd', todos), uno ? FR.add(d, -6) : d, h);
    const out = [];
    for (const [periodo, o] of [...m].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      if (!o.dados && !o.pres) continue;
      const base = {periodo, etiqueta: FR.etiqueta(periodo, 'dia'), sel: uno && periodo === d};
      out.push({...base, grupo: 'Dados para el mismo día', valor: o.mismo});
      out.push({...base, grupo: 'Dados para días futuros', valor: o.dados - o.mismo});
      out.push({...base, grupo: 'Turnos atendidos', valor: o.pres});
    }
    return out;
  },
});

dash.calc('dd_usr', {
  title: 'Día a día: turnos dados por administrativo',
  description: 'Turnos que dio cada administrativo en el día o período elegido, y su parte del total.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const [d, h] = FR.rangoDD(turnos, todos);
    if (!d) return [];
    const c = new Map();
    for (const o of FR.porDia(turnos, FR.sec('dd', todos), d, h).values()) for (const [k, n] of o.usr) c.set(k, (c.get(k) || 0) + n);
    const total = d3.sum(c.values());
    return [...c].map(([administrativo, n]) => ({administrativo, turnos: n, pct: FR.r1(n / total * 100)})).sort((x, y) => y.turnos - x.turnos);
  },
});

dash.calc('ev_kpi', {
  title: 'Evolución: indicadores del período',
  description: 'Totales del período y los filtros de la vista Evolución, con su variación contra el período anterior de igual duración.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => FR.kpis(turnos, atenciones, FR.sec('ev', dash.params())),
});

dash.calc('ev_spark', {
  title: 'Evolución: indicadores por período',
  description: 'Turnos dados, pacientes atendidos, pacientes de primera vez y ausentismo de cada período.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = FR.sec('ev', dash.params());
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h);
    const m = new Map();
    const de = (k) => { if (!m.has(k)) m.set(k, {dados: 0, pac: new Set(), prim: new Set(), pres: 0, aus: 0}); return m.get(k); };
    for (const r of turnos) {
      if (!FR.pasa(r, p)) continue;
      if (r.fd >= d && r.fd <= h && r.est !== 'Reprogramado') de(FR.bucket(r.fd, g)).dados++;
      if (r.ft >= d && r.ft <= h) {
        if (r.est === 'Presente') { const o = de(FR.bucket(r.ft, g)); o.pres++; o.pac.add(r.pac); if (r.pv === 'Primera vez') o.prim.add(r.pac); }
        else if (r.est === 'Ausente' || r.est === 'Ausente con aviso') de(FR.bucket(r.ft, g)).aus++;
      }
    }
    return [...m].sort((x, y) => x[0] < y[0] ? -1 : 1).map(([periodo, o]) => ({
      periodo, dados: o.dados, pacientes: o.pac.size, primera: o.prim.size, aus_pct: o.pres + o.aus ? FR.r1(o.aus / (o.pres + o.aus) * 100) : null,
    }));
  },
});

dash.calc('ev_pac', {
  title: 'Evolución: pacientes atendidos por período',
  description: 'Pacientes distintos con un turno presente en cada período. Primera vez: sin atenciones anteriores en el historial.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = FR.sec('e1', dash.params());
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h);
    const hoy = FR.limites(turnos)[1];
    const enCurso = g !== 'dia' && h >= hoy ? FR.bucket(hoy, g) : '';
    const m = new Map();
    for (const r of turnos) {
      if (r.est !== 'Presente' || r.ft < d || r.ft > h || !FR.pasa(r, p)) continue;
      const b = FR.bucket(r.ft, g);
      if (!m.has(b)) m.set(b, new Map());
      m.get(b).set(r.pac, m.get(b).get(r.pac) || r.pv === 'Primera vez');
    }
    const out = [];
    for (const [periodo, pm] of [...m].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      const prim = [...pm.values()].filter(Boolean).length;
      const base = {periodo, etiqueta: FR.etiqueta(periodo, g), unidad: FR.unidad(g), parcial: periodo === enCurso};
      out.push({...base, grupo: 'Primera vez', pacientes: prim});
      out.push({...base, grupo: 'Recurrentes', pacientes: pm.size - prim});
    }
    return out;
  },
});

dash.calc('ev_td', {
  title: 'Evolución: turnos dados por período',
  description: 'Turnos otorgados en cada día, semana, mes o año, separados por el desglose elegido. Sin reprogramados.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = FR.sec('e2', dash.params());
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h);
    const campo = ['ant', 'usr', 'fin', 'med', 'org', 'tipo', 'pv'].includes(p.por) ? p.por : 'ant';
    const sel = turnos.filter((r) => r.fd >= d && r.fd <= h && r.est !== 'Reprogramado' && FR.pasa(r, p));
    const tot = d3.rollup(sel, (v) => v.length, (r) => r[campo]);
    const top = new Set([...tot].sort((x, y) => y[1] - x[1]).slice(0, 7).map((x) => x[0]));
    const m = d3.rollup(sel, (v) => v.length, (r) => FR.bucket(r.fd, g), (r) => top.has(r[campo]) ? r[campo] : 'Otros');
    // El período en curso está incompleto y no entra en la tendencia (salvo por día).
    const hoy = FR.limites(turnos)[1];
    const enCurso = g !== 'dia' && h >= hoy ? FR.bucket(hoy, g) : '';
    const out = [];
    for (const [periodo, gs] of [...m].sort((x, y) => x[0] < y[0] ? -1 : 1))
      for (const [grupo, n] of gs) out.push({periodo, etiqueta: FR.etiqueta(periodo, g), grupo, turnos: n, unidad: FR.unidad(g), parcial: periodo === enCurso});
    return out;
  },
});

dash.calc('ev_tope', {
  title: 'Evolución: escala fija de turnos dados',
  description: 'El período con más turnos dados, sin los filtros de médico, obra social, administrativo, anticipación, paciente ni tipo. Fija el alto del gráfico para que no cambie al filtrar.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = {...FR.sec('e2', dash.params()), medico: '', fin: '', usr: '', usrs: null, ant: '', pv: '', tipo: ''};
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h);
    const campo = ['ant', 'usr', 'fin', 'med', 'org', 'tipo', 'pv'].includes(p.por) ? p.por : 'ant';
    const sel = turnos.filter((r) => r.fd >= d && r.fd <= h && r.est !== 'Reprogramado');
    const porPeriodo = d3.rollup(sel, (v) => v.length, (r) => FR.bucket(r.fd, g));
    const porGrupo = d3.rollup(sel, (v) => v.length, (r) => FR.bucket(r.fd, g) + '|' + r[campo]);
    return [{apilado: d3.max(porPeriodo.values()) || 0, lado: d3.max(porGrupo.values()) || 0}];
  },
});

dash.calc('ev_estados', {
  title: 'Evolución: estado de los turnos',
  description: 'Turnos con fecha de atención en el período, según cómo terminaron.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = FR.sec('e5', dash.params());
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const sel = turnos.filter((r) => r.ft >= d && r.ft <= h && FR.pasa(r, p));
    const c = d3.rollup(sel, (v) => v.length, (r) => r.est);
    return ['Presente', 'Ausente', 'Ausente con aviso', 'Cancelado', 'Reprogramado', 'Pendiente']
      .filter((e) => c.get(e))
      .map((e) => ({estado: e, turnos: c.get(e), pct: FR.r1(c.get(e) / sel.length * 100)}));
  },
});

dash.calc('ev_prest', {
  title: 'Evolución: prestaciones realizadas',
  description: 'Cantidad de cada consulta, estudio o práctica en el listado de atenciones del período.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => {
    const p = FR.sec('e5', dash.params());
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const sel = atenciones.filter((r) => r.ft >= d && r.ft <= h && FR.pasa(r, p));
    return [...d3.rollup(sel, (v) => ({tipo: v[0].tipo, cantidad: d3.sum(v, (r) => +r.cant)}), (r) => r.concepto)]
      .map(([concepto, o]) => ({concepto, tipo: o.tipo, cantidad: o.cantidad}))
      .sort((x, y) => y.cantidad - x.cantidad);
  },
});

dash.calc('ev_agendas', {
  title: 'Evolución: agendas genéricas por procedimiento',
  description: 'Turnos de las agendas que no son de un médico (estudios, retina y otras), con fecha de atención en el período, abiertos por el estudio o la práctica de cada turno. No aplica el filtro de médico.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const p = {...FR.sec('e4', dash.params()), medico: ''};
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const m = new Map(), tot = new Map();
    for (const r of turnos) {
      if (r.rol !== 'Agenda genérica' || r.ft < d || r.ft > h || !FR.pasa(r, p)) continue;
      if (r.est === 'Cancelado' || r.est === 'Reprogramado') continue;
      const k = r.med + '|' + (r.proc || 'Sin procedimiento');
      if (!m.has(k)) m.set(k, {agenda: r.med, procedimiento: r.proc || 'Sin procedimiento', turnos: 0, atendidos: 0});
      const o = m.get(k);
      o.turnos++; if (r.est === 'Presente') o.atendidos++;
      tot.set(r.med, (tot.get(r.med) || 0) + 1);
    }
    return [...m.values()].map((o) => ({clave: o.agenda + ' · ' + o.procedimiento, ...o, pct: FR.r1(o.turnos / tot.get(o.agenda) * 100)}))
      .sort((x, y) => tot.get(y.agenda) - tot.get(x.agenda) || (x.agenda < y.agenda ? -1 : x.agenda > y.agenda ? 1 : 0) || y.turnos - x.turnos);
  },
});

dash.calc('ev_fin', {
  title: 'Evolución: actividad por obra social',
  description: 'Turnos dados y atendidos de cada obra social, y sus consultas, estudios y prácticas realizadas en el período. No aplica el filtro de obra social.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => {
    const elegida = FR.sec('e3', dash.params()).fin;
    const p = {...FR.sec('e3', dash.params()), fin: ''};
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const m = new Map();
    const de = (k) => { if (!m.has(k)) m.set(k, {financiador: k, dados: 0, atendidos: 0, consultas: 0, estudios: 0, practicas: 0}); return m.get(k); };
    let total = 0;
    for (const r of turnos) {
      if (!FR.pasa(r, p)) continue;
      if (r.fd >= d && r.fd <= h && r.est !== 'Reprogramado') { de(r.fin).dados++; total++; }
      if (r.ft >= d && r.ft <= h && r.est === 'Presente') de(r.fin).atendidos++;
    }
    for (const r of atenciones) {
      if (r.ft < d || r.ft > h || !FR.pasa(r, p)) continue;
      const o = de(r.fin);
      if (r.tipo === 'Consulta') o.consultas += +r.cant; else if (r.tipo === 'Estudio') o.estudios += +r.cant; else o.practicas += +r.cant;
    }
    return [...m.values()].map((o) => ({
      financiador: o.financiador, dados: o.dados, pct: total ? FR.r1(o.dados / total * 100) : null,
      atendidos: o.atendidos, consultas: o.consultas, estudios: o.estudios, practicas: o.practicas,
    })).filter((o) => !elegida || o.financiador === elegida).sort((x, y) => y.dados - x.dados);
  },
});

dash.calc('ev_findist', {
  title: 'Evolución: distribución por obra social',
  description: 'Parte de los turnos dados que corresponde a cada obra social. Las que no superan el umbral se agrupan en Otras.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const elegida = FR.sec('e3', dash.params()).fin;
    const p = {...FR.sec('e3', dash.params()), fin: ''};
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const c = d3.rollup(turnos.filter((r) => r.fd >= d && r.fd <= h && r.est !== 'Reprogramado' && FR.pasa(r, p)), (v) => v.length, (r) => r.fin);
    const total = d3.sum(c.values());
    if (!total) return [];
    const out = [];
    let resto = 0;
    for (const [obra_social, n] of [...c].sort((x, y) => y[1] - x[1])) {
      if (n / total * 100 > UMBRAL_OS || obra_social === elegida) out.push({obra_social, turnos: n, pct: FR.r1(n / total * 100)}); else resto += n;
    }
    if (resto) out.push({obra_social: 'Otras', turnos: resto, pct: FR.r1(resto / total * 100)});
    return elegida ? out.filter((r) => r.obra_social === elegida) : out;
  },
});

dash.calc('ev_finmes', {
  title: 'Evolución: distribución por obra social en cada período',
  description: 'Porcentaje de los turnos dados de cada período que corresponde a cada obra social. Las que no superan el umbral en el total se agrupan en Otras.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const elegida = FR.sec('e3', dash.params()).fin;
    const p = {...FR.sec('e3', dash.params()), fin: ''};
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h);
    const sel = turnos.filter((r) => r.fd >= d && r.fd <= h && r.est !== 'Reprogramado' && FR.pasa(r, p));
    const tot = d3.rollup(sel, (v) => v.length, (r) => r.fin);
    const grandes = new Set([...tot].filter((x) => x[1] / sel.length * 100 > UMBRAL_OS).map((x) => x[0]));
    if (elegida) grandes.add(elegida);
    const m = d3.rollup(sel, (v) => v.length, (r) => FR.bucket(r.fd, g), (r) => grandes.has(r.fin) ? r.fin : 'Otras');
    const out = [];
    for (const [periodo, gs] of [...m].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      const n = d3.sum(gs.values());
      for (const [grupo, k] of gs) if (!elegida || grupo === elegida) out.push({periodo, etiqueta: FR.etiqueta(periodo, g), grupo, pct: FR.r1(k / n * 100), turnos: k});
    }
    return out;
  },
});

// Estudios y prácticas realizados, según el listado de atenciones.
FR.estudios = (turnos, atenciones, conConcepto) => {
  const todos = dash.params(), p = FR.sec('e8', todos);
  const [d, h] = FR.rango(turnos, p);
  if (!d) return null;
  const tipo = todos.est_tipo === 'Estudio' || todos.est_tipo === 'Práctica' ? todos.est_tipo : '';
  const base = (r) => r.tipo !== 'Consulta' && (!tipo || r.tipo === tipo) && (!p.fin || r.fin === p.fin) && (!p.medico || r.med === p.medico);
  const todas = atenciones.filter(base);
  const concepto = conConcepto && todas.some((r) => r.concepto === todos.est_con && r.ft >= d && r.ft <= h) ? todos.est_con : '';
  return {p, d, h, concepto, filas: concepto ? todas.filter((r) => r.concepto === concepto) : todas};
};
dash.calc('est_kpi', {
  title: 'Estudios y prácticas realizados en el período',
  description: 'Cantidad de estudios y de prácticas del listado de atenciones en el período, con los filtros del bloque, y su variación contra el período anterior de igual duración.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => {
    const o = FR.estudios(turnos, atenciones, true);
    if (!o) return [];
    const n = FR.dias(o.d, o.h) + 1, d0 = FR.add(o.d, -n), h0 = FR.add(o.d, -1);
    let est = 0, pra = 0, antes = 0;
    for (const r of o.filas) {
      if (r.ft >= o.d && r.ft <= o.h) { if (r.tipo === 'Estudio') est += +r.cant; else pra += +r.cant; }
      else if (r.ft >= d0 && r.ft <= h0) antes += +r.cant;
    }
    return [{desde: o.d, hasta: o.h, total: est + pra, estudios: est, practicas: pra, total_var: antes ? FR.r1((est + pra - antes) / antes * 100) : null, que: o.concepto || ({Estudio: 'Solo estudios', 'Práctica': 'Solo prácticas'}[dash.params().est_tipo] || 'Estudios y prácticas')}];
  },
});
dash.calc('est_serie', {
  title: 'Estudios y prácticas realizados por período',
  description: 'Cantidad de estudios y prácticas del listado de atenciones en cada período, separados en estudios y prácticas, o solo el estudio o la práctica elegida.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => {
    const o = FR.estudios(turnos, atenciones, true);
    if (!o) return [];
    const g = FR.gran(o.p, o.d, o.h), hoy = FR.limites(turnos)[1];
    const enCurso = o.h >= hoy ? FR.bucket(hoy, g) : '';
    const m = new Map();
    for (const r of o.filas) {
      if (r.ft < o.d || r.ft > o.h) continue;
      const k = FR.bucket(r.ft, g) + '|' + (o.concepto || (r.tipo === 'Estudio' ? 'Estudios' : 'Prácticas'));
      m.set(k, (m.get(k) || 0) + +r.cant);
    }
    return [...m].sort((x, y) => x[0] < y[0] ? -1 : 1).map(([k, cantidad]) => {
      const [periodo, grupo] = k.split('|');
      return {periodo, etiqueta: FR.etiqueta(periodo, g), grupo, cantidad, unidad: FR.unidad(g), parcial: periodo === enCurso};
    });
  },
});
dash.calc('est_top', {
  title: 'Estudios y prácticas realizados, por tipo',
  description: 'Cantidad de cada estudio o práctica del listado de atenciones en el período, con los filtros del bloque, y su parte del total. No aplica el filtro de estudio puntual.',
  inputs: ['turnos', 'atenciones'],
  fn: (turnos, atenciones) => {
    const o = FR.estudios(turnos, atenciones, false);
    if (!o) return [];
    const c = new Map();
    let total = 0;
    for (const r of o.filas) {
      if (r.ft < o.d || r.ft > o.h) continue;
      if (!c.has(r.concepto)) c.set(r.concepto, {concepto: r.concepto, tipo: r.tipo, cantidad: 0});
      c.get(r.concepto).cantidad += +r.cant; total += +r.cant;
    }
    return [...c.values()].map((x) => ({...x, pct: total ? FR.r1(x.cantidad / total * 100) : null})).sort((x, y) => y.cantidad - x.cantidad);
  },
});

// Período abierto al tocar una barra; sin elección, el último período completo.
FR.abierto = (periodos, elegido, enCurso) => {
  const orden = [...periodos].sort(), completos = orden.filter((x) => x !== enCurso);
  return orden.includes(elegido) ? elegido : (completos[completos.length - 1] || orden[orden.length - 1] || '');
};
for (const [id, G] of Object.entries(GRUPOS)) dash.calc(id + '_det', {
  title: 'Pacientes atendidos por cada médico de ' + G.nombre + ' en el período elegido',
  description: 'Pacientes distintos atendidos por cada médico de ' + G.nombre + ' en el período elegido en el gráfico, en el período anterior y la diferencia.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const p = FR.sec(G.bloque, todos);
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const g = FR.gran(p, d, h), hoy = FR.limites(turnos)[1], quien = new Set(G.medicos);
    const pasa = (r) => r.est === 'Presente' && quien.has(r.med) && (!p.fin || r.fin === p.fin);
    const periodos = new Set();
    for (const r of turnos) if (pasa(r) && r.ft >= d && r.ft <= h) periodos.add(FR.bucket(r.ft, g));
    const per = FR.abierto(periodos, todos[id + '_mes'], h >= hoy ? FR.bucket(hoy, g) : '');
    if (!per) return [];
    const antes = FR.bucket(FR.add(per, -1), g);
    const m = new Map(G.medicos.map((x) => [x, [new Set(), new Set()]]));
    for (const r of turnos) {
      if (!pasa(r)) continue;
      const b = FR.bucket(r.ft, g);
      if (b === per) m.get(r.med)[0].add(r.pac); else if (b === antes) m.get(r.med)[1].add(r.pac);
    }
    const largo = (b) => FR.etiqueta(b, g) + (g === 'dia' || g === 'semana' ? '/' + b.slice(0, 4) : '');
    return [...m].map(([medico, [a, b]]) => ({medico, mes: largo(per), mes_anterior: largo(antes), pacientes: a.size, anterior: b.size, dif: a.size - b.size}))
      .sort((x, y) => y.pacientes - x.pacientes || y.anterior - x.anterior);
  },
});
for (const [id, G] of Object.entries(GRUPOS)) dash.calc(id + '_serie', {
  title: 'Pacientes atendidos por ' + G.nombre,
  description: 'Pacientes distintos atendidos en cada período por los médicos de ' + G.nombre + ', o por el médico elegido. Un paciente visto por dos de ellos en el mismo período cuenta una sola vez en el total.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params(), elegido = todos[id + '_med'];
    const p = FR.sec(G.bloque, todos);
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const quien = G.medicos.includes(elegido) ? new Set([elegido]) : new Set(G.medicos);
    const g = FR.gran(p, d, h), hoy = FR.limites(turnos)[1];
    const enCurso = h >= hoy ? FR.bucket(hoy, g) : '';
    const m = new Map();
    for (const r of turnos) {
      if (r.est !== 'Presente' || r.ft < d || r.ft > h || !quien.has(r.med) || (p.fin && r.fin !== p.fin)) continue;
      const b = FR.bucket(r.ft, g);
      if (!m.has(b)) m.set(b, new Set());
      m.get(b).add(r.pac);
    }
    const grupo = quien.size === 1 ? elegido : G.todos;
    const abierto = FR.abierto([...m.keys()], todos[id + '_mes'], enCurso);
    return [...m].sort((x, y) => x[0] < y[0] ? -1 : 1).map(([periodo, ps]) => ({
      sel: periodo === abierto, periodo, etiqueta: FR.etiqueta(periodo, g), grupo, pacientes: ps.size, unidad: FR.unidad(g), parcial: periodo === enCurso,
    }));
  },
});

// Lo que queda dentro de "Otras": las obras sociales que no superan el umbral.
FR.otras = (turnos) => {
  const p = {...FR.sec('e3', dash.params()), fin: ''};
  const [d, h] = FR.rango(turnos, p);
  if (!d) return null;
  const sel = turnos.filter((r) => r.fd >= d && r.fd <= h && r.est !== 'Reprogramado' && FR.pasa(r, p));
  const tot = d3.rollup(sel, (v) => v.length, (r) => r.fin);
  const chicas = [...tot].filter((x) => x[1] / sel.length * 100 <= UMBRAL_OS).sort((x, y) => y[1] - x[1]);
  return {p, d, h, sel, chicas};
};
dash.calc('ev_otras', {
  title: 'Evolución: obras sociales dentro de Otras',
  description: 'Turnos dados de cada obra social que no supera el umbral y queda agrupada en Otras, con su parte del total de turnos dados.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const o = FR.otras(turnos);
    if (!o || !o.sel.length) return [];
    return o.chicas.map(([obra_social, n]) => ({obra_social, turnos: n, pct: FR.r1(n / o.sel.length * 100)}));
  },
});
// Obra social elegida dentro de "Otras"; si no hay ninguna elegida, la mayor.
FR.otraElegida = (o) => { const e = dash.params().otra_os; return o.chicas.some((x) => x[0] === e) ? e : (o.chicas[0] ? o.chicas[0][0] : ''); };
dash.calc('ev_otrasmes', {
  title: 'Evolución: una obra social de Otras en cada período',
  description: 'Porcentaje de los turnos dados de cada período que corresponde a la obra social elegida entre las agrupadas en Otras, y su cantidad de turnos.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const o = FR.otras(turnos);
    if (!o || !o.sel.length) return [];
    const e = FR.otraElegida(o);
    if (!e) return [];
    const g = FR.gran(o.p, o.d, o.h);
    const n = d3.rollup(o.sel, (v) => v.length, (r) => FR.bucket(r.fd, g));
    const k = d3.rollup(o.sel.filter((r) => r.fin === e), (v) => v.length, (r) => FR.bucket(r.fd, g));
    return [...n.keys()].sort().map((periodo) => ({periodo, etiqueta: FR.etiqueta(periodo, g), grupo: e, pct: FR.r1((k.get(periodo) || 0) / n.get(periodo) * 100), turnos: k.get(periodo) || 0}));
  },
});

dash.calc('md_serie', {
  title: 'Pacientes vistos por médico, por mes',
  description: 'Pacientes distintos atendidos cada mes por el médico o agenda elegido, o por todos si no se eligió ninguno. Usa el período propio de este bloque.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const p = FR.sec('md', todos);
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const hoy = FR.limites(turnos)[1];
    const enCurso = h >= hoy ? FR.bucket(hoy, 'mes') : '';
    const m = new Map();
    for (const r of turnos) {
      if (r.est !== 'Presente' || r.ft < d || r.ft > h || (p.medico && r.med !== p.medico)) continue;
      const b = FR.bucket(r.ft, 'mes');
      if (!m.has(b)) m.set(b, new Set());
      m.get(b).add(r.pac);
    }
    const meses = [...m.keys()].sort(), completos = meses.filter((x) => x !== enCurso), elegido = meses.includes(todos.md_mes) ? todos.md_mes : (completos[completos.length - 1] || meses[meses.length - 1]);
    return [...m].sort((x, y) => x[0] < y[0] ? -1 : 1).map(([periodo, ps]) => ({
      sel: periodo === elegido, periodo, etiqueta: FR.etiqueta(periodo, 'mes'), grupo: 'Pacientes vistos', pacientes: ps.size, unidad: 'mes', parcial: periodo === enCurso,
    }));
  },
});

// Apertura de un mes del gráfico anterior: pacientes distintos por médico o agenda, contra el mes anterior.
dash.calc('md_det', {
  title: 'Pacientes vistos por médico en el mes elegido',
  description: 'Pacientes distintos atendidos por cada médico o agenda en el mes elegido en el gráfico, en el mes anterior y la diferencia. Muestra a todos, sin el filtro de médico.',
  inputs: ['turnos'],
  fn: (turnos) => {
    const todos = dash.params();
    const p = FR.sec('md', todos);
    const [d, h] = FR.rango(turnos, p);
    if (!d) return [];
    const meses = new Set();
    for (const r of turnos) if (r.est === 'Presente' && r.ft >= d && r.ft <= h && (!p.medico || r.med === p.medico)) meses.add(FR.bucket(r.ft, 'mes'));
    const orden = [...meses].sort();
    if (!orden.length) return [];
    // Sin mes elegido, el último mes completo.
    const hoyMes = FR.bucket(FR.limites(turnos)[1], 'mes'), completos = orden.filter((x) => x !== hoyMes);
    const mes = meses.has(todos.md_mes) ? todos.md_mes : (completos[completos.length - 1] || orden[orden.length - 1]);
    const antes = FR.bucket(FR.add(mes, -1), 'mes');
    const m = new Map();
    const de = (k) => { if (!m.has(k)) m.set(k, [new Set(), new Set()]); return m.get(k); };
    for (const r of turnos) {
      if (r.est !== 'Presente') continue;
      const b = r.ft.slice(0, 7) + '-01';
      if (b === mes) de(r.med)[0].add(r.pac); else if (b === antes) de(r.med)[1].add(r.pac);
    }
    const filas = [...m].map(([medico, [a, b]]) => ({medico, mes: FR.etiqueta(mes, 'mes'), mes_anterior: FR.etiqueta(antes, 'mes'), mes_k: mes, pacientes: a.size, anterior: b.size, dif: a.size - b.size,
      contra: (a.size - b.size > 0 ? '+' : a.size - b.size < 0 ? '−' : '') + nf.format(Math.abs(a.size - b.size)) + ' vs ' + FR.etiqueta(antes, 'mes')}))
      .filter((r) => r.pacientes > 0).sort((x, y) => y.pacientes - x.pacientes || y.anterior - x.anterior);
    // Médico abierto: el que se tocó en las barras; si no, el filtrado; si no, el primero.
    const doc = [todos.md_doc, p.medico].find((x) => x && filas.some((r) => r.medico === x)) || (filas[0] ? filas[0].medico : '');
    return filas.map((r) => ({...r, sel: r.medico === doc}));
  },
});

// Qué hizo el médico abierto en ese mes: consultas, estudios y prácticas del listado de atenciones.
dash.calc('md_que', {
  title: 'Qué hizo el médico elegido en el mes',
  description: 'Consultas, estudios y prácticas registradas en las atenciones del médico o agenda tocado en las barras, en el mes abierto: cantidad, parte del total y pacientes distintos.',
  inputs: ['atenciones', 'md_det'],
  fn: (atenciones, det) => {
    const e = det.find((r) => r.sel);
    if (!e) return [];
    const m = new Map();
    let tot = 0;
    for (const r of atenciones) {
      if (r.med !== e.medico || r.ft.slice(0, 7) + '-01' !== e.mes_k) continue;
      const k = r.concepto || 'Sin detalle';
      if (!m.has(k)) m.set(k, {tipo: r.tipo, n: 0, pac: new Set()});
      const o = m.get(k); o.n += +r.cant || 1; o.pac.add(r.pac); tot += +r.cant || 1;
    }
    return [...m].map(([concepto, o]) => ({concepto, tipo: o.tipo, cantidad: o.n, pct: FR.r1(o.n / tot * 100), pacientes: o.pac.size, total: tot, medico: e.medico, mes: e.mes}))
      .sort((x, y) => y.cantidad - x.cantidad);
  },
});
dash.calc('md_que_tipo', {
  title: 'Resumen por tipo de lo que hizo el médico elegido',
  description: 'Total de consultas, de estudios y de prácticas del médico o agenda abierto en el mes elegido.',
  inputs: ['md_que'],
  fn: (que) => [...d3.rollup(que, (v) => d3.sum(v, (r) => r.cantidad), (r) => r.tipo)].map(([tipo, cantidad]) => ({tipo, cantidad})).sort((x, y) => y.cantidad - x.cantidad),
});

// Capacidad entre dos fechas. Días hábiles: lunes a viernes con agenda ofrecida o pacientes atendidos.
FR.capacidad = (turnos, agenda, d, h, en) => {
  const dias = new Set();
  let of = 0, oc = 0, li = 0, bl = 0, so = 0, cons = 0, vivos = 0, est = 0;
  // Oferta y turnos realizados de cada agenda (médico y día), para la ocupación real.
  const porAgenda = new Map(), hechos = new Map();
  for (const r of agenda) {
    if (r.fecha < d || r.fecha > h || (en && !en(r.fecha))) continue;
    of += +r.ofrecidos; oc += +r.ocupados; li += +r.libres; bl += +r.bloqueados; so += +r.sobreturnos;
    if (+r.ofrecidos > 0) dias.add(r.fecha);
    const k = r.fecha + '|' + r.med;
    porAgenda.set(k, (porAgenda.get(k) || 0) + +r.ofrecidos);
  }
  for (const r of turnos) {
    if (r.ft < d || r.ft > h || (en && !en(r.ft))) continue;
    if (r.tipo === 'Estudio' && r.est === 'Presente') est++;
    if (r.rol !== 'Médico') continue;
    if (r.est === 'Presente') {
      dias.add(r.ft); if (r.tipo === 'Consulta') cons++;
      const k = r.ft + '|' + r.med;
      if (porAgenda.has(k)) hechos.set(k, (hechos.get(k) || 0) + 1);
    }
    if (r.est === 'Presente' || r.est === 'Ausente' || r.est === 'Ausente con aviso' || r.est === 'Pendiente') vivos++;
  }
  const habiles = [...dias].filter((x) => FR.dow(x) >= 1 && FR.dow(x) <= 5).length;
  const cap = habiles * CONSULTORIOS * PAC_CONSULTORIO, capEst = habiles * EST_SALA;
  let real = 0, sinUsar = 0;
  for (const [k, o] of porAgenda) { const x = hechos.get(k) || 0; real += x; sinUsar += Math.max(0, o - x); }
  return {
    dias_habiles: habiles, capacidad: cap, consultas: cons, uso_pct: cap ? FR.r1(cons / cap * 100) : null,
    ofrecidos: of, oferta_pct: cap ? FR.r1(of / cap * 100) : null,
    realizados: real, ocupacion_pct: of ? FR.r1(real / of * 100) : null,
    reservados: oc, libres: sinUsar, bloqueados: bl, fuera: Math.max(0, vivos - oc - so),
    estudios: est, cap_estudios: capEst, estudios_pct: capEst ? FR.r1(est / capEst * 100) : null,
  };
};
// Período de la vista Capacidad, nunca antes del primer día con agenda cargada.
FR.rangoCP = (turnos, agenda, p) => {
  let [d, h] = FR.rango(turnos, p);
  let ini = '9999';
  for (const r of agenda) if (r.fecha < ini) ini = r.fecha;
  if (d && d < ini) d = ini;
  return d && d <= h ? [d, h] : ['', ''];
};

dash.calc('cp_kpi', {
  title: 'Capacidad: indicadores del período',
  description: 'Uso de la capacidad del centro (consultas atendidas sobre consultorios por pacientes por día hábil), capacidad puesta en agenda (turnos ofrecidos sobre esa capacidad) y ocupación de las agendas (turnos realizados en cada agenda sobre los ofrecidos, cuenten o no con casillero).',
  inputs: ['turnos', 'agenda'],
  fn: (turnos, agenda) => {
    const [d, h] = FR.rangoCP(turnos, agenda, FR.sec('cp', dash.params()));
    if (!d) return [];
    return [{desde: d, hasta: h, ...FR.capacidad(turnos, agenda, d, h)}];
  },
});

FR.cpPeriodos = (turnos, agenda, p) => {
  const [d, h] = FR.rangoCP(turnos, agenda, p);
  if (!d) return [];
  const g = FR.gran(p, d, h);
  const periodos = [...new Set(agenda.filter((r) => r.fecha >= d && r.fecha <= h).map((r) => FR.bucket(r.fecha, g)))].sort();
  return periodos.map((periodo) => ({periodo, etiqueta: FR.etiqueta(periodo, g), ...FR.capacidad(turnos, agenda, d, h, (x) => FR.bucket(x, g) === periodo)}));
};
dash.calc('cp_periodos', {
  title: 'Capacidad: indicadores por período (cuadro comparativo)',
  description: 'Para cada período: días hábiles, capacidad del centro, consultas atendidas, turnos ofrecidos y realizados, estudios atendidos y los porcentajes que salen de ellos. Usa los filtros del cuadro comparativo.',
  inputs: ['turnos', 'agenda'],
  fn: (turnos, agenda) => FR.cpPeriodos(turnos, agenda, FR.sec('c1', dash.params())),
});
dash.calc('cp_periodos2', {
  title: 'Capacidad: indicadores por período (evolución por indicador)',
  description: 'Lo mismo que el cuadro comparativo, con los filtros del bloque Evolución por indicador.',
  inputs: ['turnos', 'agenda'],
  fn: (turnos, agenda) => FR.cpPeriodos(turnos, agenda, FR.sec('c2', dash.params())),
});

// Indicadores de capacidad que se pueden ver por período: nombre, campo y si es porcentaje o cantidad.
const CP_IND = {
  uso: ['Uso de la capacidad del centro', 'uso_pct', '%'], oferta: ['Capacidad puesta en agenda', 'oferta_pct', '%'],
  ocupacion: ['Ocupación de las agendas', 'ocupacion_pct', '%'], estudios: ['Uso de la sala de estudios', 'estudios_pct', '%'],
  ofrecidos: ['Turnos ofrecidos', 'ofrecidos', ''], ocupados: ['Turnos realizados', 'realizados', ''],
  consultas: ['Consultas atendidas', 'consultas', ''], habiles: ['Días hábiles', 'dias_habiles', ''],
};
FR.cpInd = (clave, defecto) => CP_IND[clave] || CP_IND[defecto];
FR.cpFilas = (periodos, ind) => (periodos || []).map((r) => ({periodo: r.periodo, etiqueta: r.etiqueta, grupo: ind[0], valor: r[ind[1]] ?? 0, sufijo: ind[2]}));

dash.calc('cp_serie', {
  title: 'Capacidad: evolución de los indicadores',
  description: 'Uso de la capacidad del centro, capacidad puesta en agenda, ocupación de las agendas y uso de la sala de estudios en cada período, en porcentaje.',
  inputs: ['cp_periodos'],
  fn: (periodos) => (periodos || []).flatMap((r) => ['uso', 'oferta', 'ocupacion', 'estudios'].map((k) => ({periodo: r.periodo, etiqueta: r.etiqueta, grupo: CP_IND[k][0], pct: r[CP_IND[k][1]] ?? 0}))),
});

dash.calc('cp_ind', {
  title: 'Capacidad: evolución de un indicador',
  description: 'El indicador de capacidad elegido para cada período.',
  inputs: ['cp_periodos2'],
  fn: (periodos) => FR.cpFilas(periodos, FR.cpInd(dash.params().cp_por, 'uso')),
});

dash.calc('cp_cmp', {
  title: 'Capacidad: indicador para comparar',
  description: 'El segundo indicador elegido, para los mismos períodos, para comparar con el primero.',
  inputs: ['cp_periodos2'],
  fn: (periodos) => FR.cpFilas(periodos, FR.cpInd(dash.params().cp_modo, 'ofrecidos')),
});

dash.calc('cp_med', {
  title: 'Capacidad: agenda por médico',
  description: 'Turnos ofrecidos en la agenda de cada médico, turnos realizados en sus días de agenda (con o sin casillero), ocupación real, turnos ofrecidos sin usar, bloqueados y cuántos se cargaron en el momento.',
  inputs: ['turnos', 'agenda'],
  fn: (turnos, agenda) => {
    const [d, h] = FR.rangoCP(turnos, agenda, FR.sec('c3', dash.params()));
    if (!d) return [];
    const m = new Map();
    const de = (k) => { if (!m.has(k)) m.set(k, {medico: k, dias: new Map(), ofrecidos: 0, ocupados: 0, bloqueados: 0, so: 0, turnos: 0, hechos: new Map()}); return m.get(k); };
    for (const r of agenda) {
      if (r.fecha < d || r.fecha > h) continue;
      const o = de(r.med);
      o.dias.set(r.fecha, (o.dias.get(r.fecha) || 0) + +r.ofrecidos); o.ofrecidos += +r.ofrecidos; o.ocupados += +r.ocupados; o.bloqueados += +r.bloqueados; o.so += +r.sobreturnos;
    }
    for (const r of turnos) {
      if (r.ft < d || r.ft > h || r.rol !== 'Médico' || !m.has(r.med)) continue;
      const o = m.get(r.med);
      if (r.est === 'Presente' || r.est === 'Ausente' || r.est === 'Ausente con aviso' || r.est === 'Pendiente') o.turnos++;
      if (r.est === 'Presente' && o.dias.has(r.ft)) o.hechos.set(r.ft, (o.hechos.get(r.ft) || 0) + 1);
    }
    return [...m.values()].map((o) => { const real = d3.sum(o.hechos.values()); let sin = 0; for (const [f, x] of o.dias) sin += Math.max(0, x - (o.hechos.get(f) || 0)); return {
      medico: o.medico, dias: o.dias.size, ofrecidos: o.ofrecidos, realizados: real, libres: sin, bloqueados: o.bloqueados,
      ocupacion_pct: o.ofrecidos ? FR.r1(real / o.ofrecidos * 100) : null, fuera: Math.max(0, o.turnos - o.ocupados - o.so),
    }; }).sort((x, y) => y.ofrecidos - x.ofrecidos);
  },
});

const fecha = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
const fila = (id) => { const k = dash.data(id); return k.status === 'ok' && k.data && k.data[0] ? k.data[0] : null; };

dash.draw('kpi', (el) => {
  const id = el.dataset.source;
  if (dash.data(id).status !== 'loading') el.classList.remove('dash-skeleton');
  const r = fila(id);
  const v = r ? r[el.dataset.k] : null;
  el.style.color = '';
  if (v == null) { el.textContent = '—'; return; }
  const t = el.dataset.fmt;
  el.textContent = t === 'pct' ? n1.format(v) + '%' : t === 'dec' ? n1.format(v) : t === 'fecha' ? fecha(v) : t === 'dia' ? DIA[FR.dow(v)] + ' ' + v.slice(8, 10) + '/' + v.slice(5, 7) : t === 'texto' ? v : nf.format(v);
  if (el.dataset.umbral && v >= +el.dataset.umbral) el.style.color = MALO;
  if (el.dataset.alerta != null && v > 0) el.style.color = ALERTA;
});

dash.draw('delta', (el) => {
  const r = fila(el.dataset.source);
  const v = r ? r[el.dataset.k] : null;
  if (v == null) { el.textContent = '—'; el.style.color = ''; return; }
  el.textContent = (v > 0 ? '▲ ' : v < 0 ? '▼ ' : '') + n1.format(Math.abs(v)) + (el.dataset.fmt === 'pp' ? ' pp' : '%');
  el.style.color = v === 0 ? '' : ((el.dataset.good === 'up') === (v > 0) ? BUENO : MALO);
});

// Frase de comparación del titular: "12,0% más que el" o "8,5% menos que el".
dash.draw('comp', (el) => {
  const r = fila(el.dataset.source);
  const v = r ? r[el.dataset.k] : null;
  el.textContent = v == null ? 'sin comparación con el' : v === 0 ? 'igual que el' : n1.format(Math.abs(v)) + '% ' + (v > 0 ? 'más' : 'menos') + ' que el';
});

// Mini línea de tendencia de una tarjeta.
dash.draw('spark', (el) => {
  const s = dash.data(el.dataset.source);
  el.replaceChildren();
  if (s.status !== 'ok' || !s.data || s.data.length < 2) return;
  const k = el.dataset.k;
  const pts = s.data.map((r, i) => [i, r[k]]).filter((d) => d[1] != null);
  if (pts.length < 2) return;
  const W = Math.max(60, el.clientWidth), H = 30;
  const x = d3.scaleLinear().domain([0, s.data.length - 1]).range([2, W - 4]);
  const y = d3.scaleLinear().domain([0, d3.max(pts, (d) => d[1]) || 1]).range([H - 3, 3]);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.aria || 'Evolución reciente');
  svg.append('path').attr('d', d3.line()(pts.map((d) => [x(d[0]), y(d[1])]))).style('fill', 'none').style('stroke', COL[0]).style('stroke-width', 1.8);
  const u = pts[pts.length - 1];
  svg.append('circle').attr('cx', x(u[0])).attr('cy', y(u[1])).attr('r', 3).style('fill', COL[0]);
});

// Barra partida: mismo día contra días futuros.
dash.draw('partida', (el) => {
  const r = fila(el.dataset.source);
  if (!r || !r.dados) { el.textContent = '—'; return; }
  const barra = document.createElement('div'); barra.className = 'fr-partida';
  const a = document.createElement('div'); a.style.width = (r.mismo / r.dados * 100) + '%'; a.style.background = COL[0];
  const b = document.createElement('div'); b.style.width = (r.futuros / r.dados * 100) + '%'; b.style.background = COL[2];
  barra.append(a, b);
  const txt = document.createElement('div'); txt.className = 'fr-kpi-s';
  txt.textContent = nf.format(r.mismo) + ' para el mismo día · ' + nf.format(r.futuros) + ' para días futuros';
  el.replaceChildren(barra, txt);
});

function opciones(nombre, campo) {
  dash.draw(nombre, (sel) => {
    const g = dash.data('turnos');
    const vals = g.status === 'ok' ? [...new Set(g.data.map((r) => r[campo]))].sort((a, b) => String(a).localeCompare(String(b), 'es')) : [];
    sel.replaceChildren(new Option(FR.BASE[sel.dataset.p.split('_')[0]] ? 'Igual que arriba' : 'Todos', ''), ...vals.map((v) => new Option(v)));
    sel.value = dash.params()[sel.dataset.p] ?? '';
    sel.onchange = () => dash.setParams(FR.cambio(sel.dataset.p, sel.value));
  });
}
opciones('op-medico', 'med');
opciones('op-fin', 'fin');
opciones('op-usr', 'usr');
opciones('op-ant', 'ant');
opciones('op-tipog', 'tipo');

dash.draw('multi-res', (el) => {
  const v = dash.params()[el.dataset.p];
  const a = v ? String(v).split('|') : [];
  el.textContent = !a.length ? 'Todos' : a.length <= 2 ? a.join(', ') : a.length + ' elegidos';
});
dash.draw('multi-usr', (caja) => {
  const g = dash.data('turnos');
  const cuenta = g.status === 'ok' ? d3.rollup(g.data, (v) => v.length, (r) => r.usr) : new Map();
  const vals = [...cuenta.keys()].sort((a, b) => cuenta.get(b) - cuenta.get(a));
  const clave = caja.dataset.p;
  const act = new Set(dash.params()[clave] ? String(dash.params()[clave]).split('|') : []);
  const todos = document.createElement('button');
  todos.type = 'button'; todos.className = 'fr-boton'; todos.textContent = 'Todos';
  todos.onclick = () => dash.setParams({[clave]: ''});
  caja.replaceChildren(todos, ...vals.map((v) => {
    const l = document.createElement('label');
    const c = document.createElement('input');
    c.type = 'checkbox'; c.checked = act.has(v);
    c.onchange = () => { if (c.checked) act.add(v); else act.delete(v); dash.setParams({[clave]: vals.filter((x) => act.has(x)).join('|')}); };
    l.append(c, document.createTextNode(' ' + v));
    return l;
  }));
});

function pendiente(el, s) {
  if (s.status !== 'loading') el.classList.remove('dash-skeleton');
  if (s.status === 'ok' && s.data && s.data.length) return false;
  el.textContent = s.status === 'error' ? 'No se pudieron cargar los datos.' : s.status === 'ok' ? 'Sin datos para estos filtros.' : '—';
  return true;
}

// Ejes, grilla, tooltip y leyenda comunes a las barras y a las líneas.
function marco(el, rows, campo, apilar, ordenar, tope0) {
  el.replaceChildren();
  const suf = rows[0] && rows[0].sufijo != null ? rows[0].sufijo : (el.dataset.sufijo || '');
  const resto = (g) => g === 'Otros' || g === 'Otras';
  const W = Math.max(240, el.clientWidth), H = W < 520 ? 230 : (+el.dataset.alto || 280);
  const periodos = [...new Set(rows.map((r) => r.periodo))].sort();
  const et = new Map(rows.map((r) => [r.periodo, r.etiqueta]));
  const tg = d3.rollup(rows, (v) => d3.sum(v, (r) => +r[campo]), (r) => r.grupo);
  const grupos = ordenar ? [...tg.keys()].sort((a, b) => resto(a) - resto(b) || tg.get(b) - tg.get(a)) : [...tg.keys()];
  const color = (g) => resto(g) ? GRIS : COL[grupos.indexOf(g) % COL.length];
  const val = new Map(rows.map((r) => [r.periodo + '|' + r.grupo, +r[campo]]));
  const tot = new Map(periodos.map((p) => [p, d3.sum(grupos, (g) => val.get(p + '|' + g) || 0)]));
  const tope = apilar ? d3.max(tot.values()) : d3.max(rows, (r) => +r[campo]);
  const y = d3.scaleLinear().domain([0, suf === '%' && el.dataset.libre == null ? ((tope || 0) > 101 ? tope : 100) : Math.max(tope || 1, tope0 || 0)]).nice().range([H - 24, 20]);
  const marcas = y.ticks(4);
  const ml = 14 + 7 * (nf.format(marcas[marcas.length - 1]) + suf).length, mr = 10;
  const x = d3.scaleBand().domain(periodos).range([ml, W - mr]).padding(periodos.length > 60 ? 0.08 : 0.28);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.aria || '');
  svg.append('g').selectAll('line').data(marcas).join('line').attr('x1', ml).attr('x2', W - mr).attr('y1', (d) => y(d)).attr('y2', (d) => y(d)).style('stroke', '#E6EAF2');
  svg.append('g').selectAll('text').data(marcas).join('text').attr('class', 'fr-tick').attr('x', ml - 6).attr('y', (d) => y(d)).attr('dy', '0.32em').attr('text-anchor', 'end').text((d) => nf.format(d) + suf);
  const paso = Math.max(1, Math.ceil(periodos.length / Math.max(1, Math.floor((W - ml - mr) / 52))));
  svg.append('g').selectAll('text').data(periodos.filter((_, i) => i % paso === 0)).join('text').attr('class', 'fr-tick').attr('x', (p) => x(p) + x.bandwidth() / 2).attr('y', H - 6).attr('text-anchor', 'middle').text((p) => et.get(p));
  const capa = svg.append('g');
  // Etiqueta con el valor de cada barra; se omite si no entra en el ancho.
  const rots = svg.append('g');
  const fmt = (v) => (suf === '%' ? n1.format(v) : nf.format(v)) + suf;
  const rotulo = (cx, yy, v, ancho, fondo) => {
    const t = fmt(v);
    if (t.length * 6 > ancho + 2) return;
    rots.append('text').attr('class', 'fr-rot').attr('x', cx).attr('y', yy).attr('text-anchor', 'middle').text(t)
      .style('fill', fondo ? (['#58C4FE', '#8FB4F7', '#A99BF0', '#C9D1E0'].includes(fondo) ? '#0C152A' : '#FFFFFF') : '#0C152A');
  };
  const tip = document.createElement('div');
  tip.className = 'fr-tip';
  tip.hidden = true;
  const mostrar = (p) => {
    const cab = document.createElement('div');
    const a = document.createElement('span'); a.textContent = et.get(p);
    const b = document.createElement('span'); b.textContent = apilar && !suf ? nf.format(tot.get(p)) : '';
    cab.append(a, b);
    tip.replaceChildren(cab, ...grupos.filter((g) => val.has(p + '|' + g)).map((g) => {
      const l = document.createElement('div');
      const n = document.createElement('span'); n.textContent = g;
      const c = document.createElement('span'); c.textContent = nf.format(val.get(p + '|' + g)) + suf;
      l.append(n, c);
      return l;
    }));
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(W - w, x(p) + x.bandwidth() / 2 - w / 2)) + 'px';
  };
  const leg = document.createElement('div');
  leg.className = 'fr-leg';
  for (const g of grupos) {
    const s = document.createElement('span');
    const i = document.createElement('i'); i.style.background = color(g);
    s.append(i, document.createTextNode(el.dataset.sinsuma != null ? g : g + ' · ' + nf.format(tg.get(g))));
    leg.append(s);
  }
  el.append(tip, leg);
  const zonas = () => svg.append('g').selectAll('rect').data(periodos).join('rect').attr('x', (p) => x(p) - x.step() * x.padding() / 2).attr('width', x.step()).attr('y', 10).attr('height', H - 34)
    .style('fill', 'transparent').style('cursor', el.dataset.clic ? 'pointer' : null).on('pointerenter pointermove', (ev, p) => mostrar(p)).on('pointerleave', () => { tip.hidden = true; })
    .on('click', (ev, p) => { if (el.dataset.clic) dash.setParams({[el.dataset.clic]: p}); });
  const parcial = new Set(rows.filter((r) => r.parcial === true).map((r) => r.periodo));
  const elegido = new Set(rows.filter((r) => r.sel === true).map((r) => r.periodo));
  const unidad = rows[0] && rows[0].unidad || 'período';
  return {periodos, grupos, color, val, tot, x, y, capa, zonas, parcial, elegido, unidad, rotulo, suf};
}

// Recta de mínimos cuadrados sobre los períodos completos; dice si la serie sube, baja o se mantiene.
function tendencia(el, m, series) {
  const usables = m.periodos.map((p, i) => [p, i]).filter(([p]) => !m.parcial.has(p));
  if (usables.length < 3) return;
  const notas = [];
  for (const s of series) {
    const pts = usables.map(([p, i]) => [i, s.valor(p)]);
    const mx = d3.mean(pts, (d) => d[0]), my = d3.mean(pts, (d) => d[1]);
    const sxx = d3.sum(pts, (d) => (d[0] - mx) ** 2);
    if (!sxx) continue;
    const b = d3.sum(pts, (d) => (d[0] - mx) * (d[1] - my)) / sxx, a = my - b * mx;
    const i0 = pts[0][0], i1 = pts[pts.length - 1][0];
    const cx = (i) => m.x(m.periodos[i]) + m.x.bandwidth() / 2;
    const cy = (i) => m.y(Math.max(0, a + b * i));
    m.capa.append('line').attr('x1', cx(i0)).attr('y1', cy(i0)).attr('x2', cx(i1)).attr('y2', cy(i1))
      .style('stroke', s.color).style('stroke-width', 2.5).style('stroke-dasharray', '7 4');
    const rel = my ? b * (i1 - i0) / my : 0;
    const sentido = rel > 0.05 ? 'ascendente' : rel < -0.05 ? 'descendente' : 'estable';
    notas.push((s.nombre ? s.nombre + ': ' : '') + sentido + ' (de ' + n1.format(Math.max(0, a + b * i0)) + ' a ' + n1.format(Math.max(0, a + b * i1)) + ' por ' + m.unidad + ')');
  }
  if (!notas.length) return;
  const d = document.createElement('div');
  d.className = 'fr-tend';
  d.textContent = 'Tendencia: ' + notas.join(' · ') + (m.parcial.size ? '. No cuenta el período en curso.' : '.');
  el.append(d);
}

function apilado(el, rows, campo, tope) {
  const m = marco(el, rows, campo, true, true, tope);
  for (const p of m.periodos) {
    let acc = 0;
    for (const g of m.grupos) {
      const v = m.val.get(p + '|' + g) || 0;
      if (!v) continue;
      m.capa.append('rect').attr('x', m.x(p)).attr('width', m.x.bandwidth()).attr('y', m.y(acc + v)).attr('height', Math.max(0, m.y(acc) - m.y(acc + v)))
        .attr('rx', 2).style('fill', m.color(g)).style('opacity', m.elegido.size && !m.elegido.has(p) ? 0.45 : 1);
      acc += v;
    }
    const partes = m.grupos.filter((g) => m.val.get(p + '|' + g));
    const cx = m.x(p) + m.x.bandwidth() / 2, libre = m.x.step() - 2;
    if (partes.length > 1) {
      let base = 0;
      for (const g of partes) {
        const v = m.val.get(p + '|' + g), alto = m.y(base) - m.y(base + v);
        if (alto >= 14) m.rotulo(cx, m.y(base + v / 2) + 3.5, v, m.x.bandwidth() - 4, m.color(g));
        base += v;
      }
    }
    if (acc && (partes.length === 1 || !m.suf || el.dataset.libre != null)) m.rotulo(cx, m.y(acc) - 4, FR.r1(acc), libre);
  }
  if (el.dataset.tendencia != null) tendencia(el, m, [{nombre: '', color: '#0C152A', valor: (p) => m.tot.get(p) || 0}]);
  m.zonas();
}

function agrupado(el, rows, campo, tope) {
  const m = marco(el, rows, campo, false, true, tope);
  const x1 = d3.scaleBand().domain(m.grupos).range([0, m.x.bandwidth()]).padding(0.08);
  for (const p of m.periodos) for (const g of m.grupos) {
    const v = m.val.get(p + '|' + g) || 0;
    if (v) m.capa.append('rect').attr('x', m.x(p) + x1(g)).attr('width', x1.bandwidth()).attr('y', m.y(v)).attr('height', Math.max(0, m.y(0) - m.y(v))).attr('rx', 2).style('fill', m.color(g)).style('opacity', m.elegido.size && !m.elegido.has(p) ? 0.4 : 1);
    if (v) m.rotulo(m.x(p) + x1(g) + x1.bandwidth() / 2, m.y(v) - 4, v, x1.step() - 2);
  }
  if (el.dataset.tendencia != null && m.grupos.length <= 4) tendencia(el, m, m.grupos.map((g) => ({nombre: g, color: m.color(g), valor: (p) => m.val.get(p + '|' + g) || 0})));
  m.zonas();
}

// Día a día: por cada día, una barra de turnos dados (mismo día + días futuros, apilados) y otra de turnos atendidos.
function diaBarras(el, rows) {
  const dados = d3.rollup(rows.filter((r) => r.grupo !== 'Turnos atendidos'), (v) => d3.sum(v, (r) => +r.valor), (r) => r.periodo);
  const m = marco(el, rows, 'valor', false, false, d3.max(dados.values()) || 0);
  const mitad = m.x.bandwidth() / 2 - 1;
  const op = (p) => m.elegido.size && !m.elegido.has(p) ? 0.45 : 1;
  const barra = (p, x, v, base, g) => { if (v) m.capa.append('rect').attr('x', x).attr('width', mitad).attr('y', m.y(base + v)).attr('height', Math.max(0, m.y(base) - m.y(base + v))).attr('rx', 2).style('fill', m.color(g)).style('opacity', op(p)); };
  for (const p of m.periodos) {
    const a = m.val.get(p + '|Dados para el mismo día') || 0, b = m.val.get(p + '|Dados para días futuros') || 0;
    barra(p, m.x(p), a, 0, 'Dados para el mismo día');
    barra(p, m.x(p), b, a, 'Dados para días futuros');
    const c = m.val.get(p + '|Turnos atendidos') || 0;
    barra(p, m.x(p) + mitad + 2, c, 0, 'Turnos atendidos');
    if (a + b) m.rotulo(m.x(p) + mitad / 2, m.y(a + b) - 4, a + b, mitad + 2);
    if (c) m.rotulo(m.x(p) + mitad + 2 + mitad / 2, m.y(c) - 4, c, mitad + 2);
  }
  m.zonas();
}

function lineas(el, rows, campo) {
  const m = marco(el, rows, campo, false, false, 0);
  const cx = (p) => m.x(p) + m.x.bandwidth() / 2;
  for (const g of m.grupos) {
    const pts = m.periodos.map((p) => [cx(p), m.y(m.val.get(p + '|' + g) || 0)]);
    m.capa.append('path').attr('d', d3.line()(pts)).style('fill', 'none').style('stroke', m.color(g)).style('stroke-width', 2.2);
    if (pts.length <= 40) m.capa.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 3).style('fill', m.color(g));
  }
  m.zonas();
}

function barras(el, rows, etiqueta, campo, pct, ref) {
  const max = d3.max(rows, (r) => Math.max(+r[campo], ref && r[ref] != null ? +r[ref] : 0)) || 1;
  const caja = document.createElement('div');
  caja.className = 'fr-barras';
  for (const r of rows) {
    const e = document.createElement('div'); e.className = 'fr-et'; e.textContent = r[etiqueta];
    const pista = document.createElement('div'); pista.className = 'fr-pista';
    const rell = document.createElement('div'); rell.className = 'fr-rell';
    rell.style.width = (+r[campo] / max * 100) + '%';
    rell.style.background = COL[0];
    pista.append(rell);
    if (ref && r[ref] != null) {
      const marca = document.createElement('div'); marca.className = 'fr-marca';
      marca.style.left = (+r[ref] / max * 100) + '%';
      pista.append(marca);
    }
    const v = document.createElement('div'); v.className = 'fr-val';
    v.textContent = nf.format(+r[campo]) + (el.dataset.extra && r[el.dataset.extra] != null ? ' · ' + r[el.dataset.extra] : '') + (pct && r[pct] != null ? ' · ' + n1.format(r[pct]) + '%' : '') + (ref && r[ref] != null ? ' · prom. ' + n1.format(r[ref]) : '');
    if (el.dataset.clic) {
      for (const x of [e, pista, v]) { x.style.cursor = 'pointer'; x.onclick = () => dash.setParams({[el.dataset.clic]: r[etiqueta]}); }
      if (r.sel) { e.style.fontWeight = '600'; e.style.color = '#0C152A'; } else rell.style.opacity = rows.some((x) => x.sel) ? 0.45 : 1;
    }
    caja.append(e, pista, v);
  }
  el.replaceChildren(caja);
}

dash.draw('g-apilado', (el) => {
  const s = dash.data(el.dataset.source.split(' ')[0]);
  if (pendiente(el, s)) return;
  const lado = el.dataset.fijo === 'lado' || (el.dataset.modo && dash.params()[el.dataset.modo] === 'lado');
  const t = el.dataset.tope ? fila(el.dataset.tope) : null;
  (lado ? agrupado : apilado)(el, s.data, el.dataset.campo, t ? (lado ? t.lado : t.apilado) : 0);
});
dash.draw('g-dia', (el) => { const s = dash.data(el.dataset.source); if (!pendiente(el, s)) diaBarras(el, s.data); });
dash.draw('md-nombre', (el) => { el.textContent = dash.params().md_medico || 'todos los médicos'; });
dash.draw('g-lineas', (el) => { const s = dash.data(el.dataset.source); if (!pendiente(el, s)) lineas(el, s.data, el.dataset.campo); });
dash.draw('g-barras', (el) => {
  const s = dash.data(el.dataset.source);
  if (!pendiente(el, s)) barras(el, el.dataset.tope ? s.data.slice(0, +el.dataset.tope) : s.data, el.dataset.et, el.dataset.campo, el.dataset.pct, el.dataset.ref);
});
dash.draw('const', (el) => { el.textContent = nf.format({consultorios: CONSULTORIOS, pacientes: PAC_CONSULTORIO, diaria: CONSULTORIOS * PAC_CONSULTORIO, sala: EST_SALA}[el.dataset.c]); });
dash.draw('cp-ind-nombre', (el) => { el.textContent = el.dataset.c === 'cmp' ? FR.cpInd(dash.params().cp_modo, 'ofrecidos')[0] : FR.cpInd(dash.params().cp_por, 'uso')[0]; });
dash.draw('op-est', (sel) => {
  const s = dash.data('est_top'), k = fila('est_kpi');
  const vals = s.status === 'ok' ? s.data.map((r) => r.concepto) : [];
  sel.replaceChildren(new Option('Todos', ''), ...vals.map((v) => new Option(v)));
  sel.value = k && vals.includes(k.que) ? k.que : '';
  sel.onchange = () => dash.setParams({est_con: sel.value});
});
dash.draw('op-otras', (sel) => {
  const s = dash.data('ev_otras'), m = dash.data('ev_otrasmes');
  const vals = s.status === 'ok' ? s.data.map((r) => r.obra_social) : [];
  sel.replaceChildren(...vals.map((v) => new Option(v)));
  const e = m.status === 'ok' && m.data[0] ? m.data[0].grupo : '';
  if (e) sel.value = e;
  sel.onchange = () => dash.setParams({otra_os: sel.value});
});
dash.draw('umbral-os', (el) => { el.textContent = UMBRAL_OS + '%'; });

// Distribución: una barra total repartida por color y, debajo, una barra por obra social con su color.
dash.draw('g-distrib', (el) => {
  const s = dash.data(el.dataset.source);
  if (pendiente(el, s)) return;
  const rows = s.data, color = (r, i) => r.obra_social === 'Otras' ? GRIS : COL[i % COL.length];
  const tira = document.createElement('div'); tira.className = 'fr-tira';
  rows.forEach((r, i) => { const d = document.createElement('div'); d.style.width = r.pct + '%'; d.style.background = color(r, i); tira.append(d); });
  const max = d3.max(rows, (r) => +r.pct) || 1;
  const caja = document.createElement('div'); caja.className = 'fr-barras';
  rows.forEach((r, i) => {
    const e = document.createElement('div'); e.className = 'fr-et'; e.textContent = r.obra_social;
    const pista = document.createElement('div'); pista.className = 'fr-pista';
    const rell = document.createElement('div'); rell.className = 'fr-rell'; rell.style.width = (+r.pct / max * 100) + '%'; rell.style.background = color(r, i);
    pista.append(rell);
    const v = document.createElement('div'); v.className = 'fr-val'; v.textContent = n1.format(r.pct) + '% · ' + nf.format(r.turnos);
    caja.append(e, pista, v);
  });
  el.replaceChildren(tira, caja);
});

// Tabla de períodos por grupo, con totales, a partir de las mismas filas que el gráfico.
dash.draw('g-pivot', (el) => {
  const s = dash.data(el.dataset.source);
  if (pendiente(el, s)) return;
  const campo = el.dataset.campo, rows = s.data;
  const periodos = [...new Set(rows.map((r) => r.periodo))].sort().reverse();
  const et = new Map(rows.map((r) => [r.periodo, r.etiqueta + (r.etiqueta.length === 5 ? '/' + r.periodo.slice(0, 4) : '')]));
  const tg = d3.rollup(rows, (v) => d3.sum(v, (r) => +r[campo]), (r) => r.grupo);
  const grupos = [...tg.keys()].sort((a, b) => (a === 'Otros') - (b === 'Otros') || tg.get(b) - tg.get(a));
  const val = new Map(rows.map((r) => [r.periodo + '|' + r.grupo, +r[campo]]));
  const celda = (tag, txt, num) => { const c = document.createElement(tag); c.textContent = txt; if (num) c.className = 'fr-num'; return c; };
  const t = document.createElement('table'); t.className = 'fr-tabla';
  const th = document.createElement('tr');
  th.append(celda('th', 'Período'), celda('th', 'Total', true), ...grupos.map((g) => celda('th', g, true)));
  const head = document.createElement('thead'); head.append(th);
  const body = document.createElement('tbody');
  const tot = document.createElement('tr'); tot.className = 'fr-total';
  tot.append(celda('td', 'Total'), celda('td', nf.format(d3.sum(tg.values())), true), ...grupos.map((g) => celda('td', nf.format(tg.get(g)), true)));
  body.append(tot);
  for (const p of periodos) {
    const tr = document.createElement('tr');
    tr.append(celda('td', et.get(p)), celda('td', nf.format(d3.sum(grupos, (g) => val.get(p + '|' + g) || 0)), true), ...grupos.map((g) => celda('td', nf.format(val.get(p + '|' + g) || 0), true)));
    body.append(tr);
  }
  t.append(head, body);
  el.replaceChildren(t);
});

function tabla(nombre, fuente, cols, clic) {
  dash.draw(nombre, (tb) => {
    const s = dash.data(fuente);
    if (s.status !== 'ok' || !s.data || !s.data.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = cols.length;
      td.textContent = s.status === 'error' ? 'No se pudieron cargar los datos.' : s.status === 'ok' ? 'Sin datos para estos filtros.' : '—';
      tr.append(td);
      tb.replaceChildren(tr);
      return;
    }
    tb.replaceChildren(...s.data.map((r) => {
      const tr = document.createElement('tr');
      if (clic) { tr.dataset.clic = ''; tr.onclick = () => dash.setParams({[clic]: r[cols[0][0]]}); }
      for (const [c, t] of cols) {
        const td = document.createElement('td');
        const v = r[c];
        td.textContent = v == null || v === '' ? '—' : t === 'pct' ? n1.format(v) + '%' : t === 'n' ? nf.format(v) : t === 'dif' ? (v > 0 ? '+' : '') + nf.format(v) : v;
        if (t === 'dif' && v) td.style.color = v < 0 ? MALO : BUENO;
        if (t) td.className = 'fr-num';
        if (c === 'aus_pct' && v != null && v >= UMBRAL_AUS) td.style.color = MALO;
        tr.append(td);
      }
      return tr;
    }));
  });
}
tabla('t-capacidad', 'cp_med', [['medico'], ['dias', 'n'], ['ofrecidos', 'n'], ['realizados', 'n'], ['ocupacion_pct', 'pct'], ['libres', 'n'], ['bloqueados', 'n'], ['fuera', 'n']]);
tabla('t-agendas', 'ev_agendas', [['agenda'], ['procedimiento'], ['turnos', 'n'], ['pct', 'pct'], ['atendidos', 'n']]);
tabla('t-md-que', 'md_que', [['concepto'], ['tipo'], ['cantidad', 'n'], ['pct', 'pct'], ['pacientes', 'n']]);
dash.draw('md-doc', (el) => {
  const s = dash.data('md_det'), e = s.data.find((r) => r.sel), t = dash.data('md_que_tipo').data;
  if (el.dataset.c === 'resumen') el.textContent = !e ? '—' : t.length ? t.map((r) => nf.format(r.cantidad) + ' ' + (r.cantidad === 1 ? {Consulta: 'consulta', Estudio: 'estudio', 'Práctica': 'práctica'} : {Consulta: 'consultas', Estudio: 'estudios', 'Práctica': 'prácticas'})[r.tipo]).join(' · ') + ', a ' + nf.format(e.pacientes) + ' pacientes' : 'sin atenciones registradas';
  else el.textContent = e ? e.medico : '—';
});
// Hasta qué día llegan los datos del centro: el último día con movimiento ya cerrado.
dash.draw('al-dia', (el) => {
  const d = dash.data('turnos').data, qx = CFG.tipo === 'qx', campo = qx ? 'ft' : 'fd';
  const t = new Date(), hoy = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  let m = '';
  for (const r of d) if (r[campo] > m && r[campo] <= hoy) m = r[campo];
  el.textContent = !m ? 'Sin datos todavía' : 'Datos hasta el ' + m.split('-').reverse().join('/') + (qx ? ' · carga manual, no se actualiza sola' : ' · se actualiza sola cada noche');
});
dash.draw('md-mes', (el) => { const r = fila(el.dataset.de || 'md_det'); el.textContent = r ? r[el.dataset.c || 'mes'] : '—'; });
for (const id of Object.keys(GRUPOS)) tabla('t-' + id + '-det', id + '_det', [['medico'], ['pacientes', 'n'], ['anterior', 'n'], ['dif', 'dif']]);
tabla('t-financiadores', 'ev_fin', [['financiador'], ['dados', 'n'], ['pct', 'pct'], ['atendidos', 'n'], ['consultas', 'n'], ['estudios', 'n'], ['practicas', 'n']]);

// Índice de indicadores: cada botón lleva a su bloque.
document.querySelectorAll('.fr [data-ir]').forEach((b) => b.addEventListener('click', () => {
  const el = document.getElementById(b.dataset.ir);
  if (!el) return;
  if (el.tagName === 'DETAILS') el.open = true;
  el.scrollIntoView({behavior: 'smooth', block: 'start'});
}));

// Vistas: Día a día y Evolución.
const VISTAS = ['dia', 'evolucion', 'capacidad', 'externos'];
function abrir(v, enlazar) {
  if (!VISTAS.includes(v)) v = 'dia';
  document.querySelectorAll('.fr .fr-vista').forEach((s) => { s.hidden = (s.dataset.vista || s.id) !== v; });
  document.querySelectorAll('.fr [data-tab]').forEach((b) => {
    b.setAttribute('aria-selected', b.dataset.tab === v ? 'true' : 'false');
    b.classList.toggle('fr-tab-on', b.dataset.tab === v);
  });
  if (enlazar) dash.setLink(v);
}
document.querySelectorAll('.fr [data-tab]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.tab, true)));
abrir((location.hash || '').replace('#', ''), false);
let antes = null;
window.addEventListener('beforeprint', () => {
  if (antes) return;
  antes = [...document.querySelectorAll('.fr .fr-vista')].filter((s) => s.hidden);
  antes.forEach((s) => { s.hidden = false; });
});
window.addEventListener('afterprint', () => { if (antes) antes.forEach((s) => { s.hidden = true; }); antes = null; });

const INICIO = {ev: {per: 'anio', gran: 'auto', por: 'ant', modo: 'apilado'}, dd: {}, cp: {per: 'anio', gran: 'auto'}};
// Un cambio en un filtro general pisa el mismo filtro de cada bloque de esa vista.
FR.cambio = (nombre, valor) => {
  const i = nombre.indexOf('_'), s = nombre.slice(0, i), k = nombre.slice(i + 1), v = {[nombre]: valor};
  for (const b of Object.keys(FR.BASE)) {
    if (FR.BASE[b] !== s || !FR.K.includes(k)) continue;
    v[b + '_' + k] = '';
    if (k === 'per') { v[b + '_desde'] = ''; v[b + '_hasta'] = ''; }
  }
  return v;
};
document.querySelectorAll('.fr select[data-p]:not([data-draw])').forEach((el) => {
  el.addEventListener('change', () => dash.setParams(FR.cambio(el.dataset.p, el.value)));
});
document.querySelectorAll('.fr input[data-f]').forEach((el) => {
  el.addEventListener('change', () => {
    if (!(el.value && el.validity.valid)) return;
    const s = el.dataset.s, v = {};
    document.querySelectorAll('.fr input[data-f]').forEach((i) => { if (i.dataset.s === s) v[i.dataset.f] = i.value; });
    if (v.desde && v.hasta && v.desde <= v.hasta) dash.setParams({...FR.cambio(s + '_per', 'custom'), [s + '_desde']: v.desde, [s + '_hasta']: v.hasta});
  });
});
document.querySelectorAll('.fr [data-paso]').forEach((b) => b.addEventListener('click', () => {
  const t = dash.data('turnos');
  if (t.status !== 'ok') return;
  const [ini, hoy] = FR.limites(t.data);
  const [d, h] = FR.rangoDD(t.data, dash.params());
  const n = (FR.dias(d, h) + 1) * +b.dataset.paso;
  const d2 = FR.add(d, n), h2 = FR.add(h, n);
  if (d2 >= ini && h2 <= hoy) dash.setParams({dd_per: 'custom', dd_desde: d2, dd_hasta: h2});
}));
document.querySelectorAll('.fr [data-reset]').forEach((b) => b.addEventListener('click', () => {
  const s = b.dataset.reset, v = {};
  for (const k of FR.K) v[s + '_' + k] = INICIO[s][k] ?? '';
  for (const b of Object.keys(FR.BASE)) if (FR.BASE[b] === s) for (const k of FR.K) v[b + '_' + k] = '';
  dash.setParams(v);
}));

dash.onData(() => {
  const p = dash.params();
  document.querySelectorAll('.fr select[data-p]:not([data-draw])').forEach((el) => {
    if (document.activeElement !== el) el.value = p[el.dataset.p] ?? '';
  });
  const t = dash.data('turnos');
  if (t.status !== 'ok') return;
  document.querySelectorAll('.fr input[data-f]').forEach((el) => {
    if (document.activeElement === el) return;
    let [d, h] = el.dataset.s === 'dd' ? FR.rangoDD(t.data, p) : FR.rango(t.data, FR.sec(el.dataset.s, p));
    if (el.dataset.s === 'cp') { const k = fila('cp_kpi'); if (k) { d = k.desde; h = k.hasta; } }
    el.value = el.dataset.f === 'desde' ? d : h;
  });
  // Titular: una frase para un solo día y otra para un período.
  const [d0, h0] = FR.rangoDD(t.data, p);
  document.querySelectorAll('.fr [data-caso]').forEach((el) => { el.hidden = (el.dataset.caso === 'dia') !== (d0 === h0); });
});


// Centro quirúrgico: cada fila del listado es una cirugía realizada. En ese archivo, "usr" es el cliente
// (de dónde viene la cirugía), "ant" la especialidad, "fin" la obra social y "tipo" el tipo de cirugía.
if (CFG.tipo === 'qx') {
  const MDO = 'Médicos de Ojos', FRET = 'Fundación Retina', EXT = 'Externos', PER = 'Consultorio Dr. Saravia';
  const CAP_DIA = CFG.quirofanos * CFG.porQuirofano, INY = 'Inyección intravítrea';
  const corte = (turnos, s, sinCliente) => {
    const p = FR.sec(s, dash.params());
    if (sinCliente) p.usrs = null;
    const [d, h] = FR.rango(turnos, p);
    const todas = d ? turnos.filter((r) => r.ft >= d && r.ft <= h && FR.pasa(r, p)) : [];
    // Las inyecciones intravítreas se hacen en quirófano pero no cuentan como cirugía: van aparte.
    return {p, d, h, filas: todas.filter((r) => r.tipo !== INY), inys: todas.filter((r) => r.tipo === INY)};
  };
  const cuenta = (filas, campo) => {
    const c = d3.rollup(filas, (v) => v.length, (r) => r[campo]);
    return [...c].map(([nombre, cirugias]) => ({nombre, cirugias, pct: FR.r1(cirugias / filas.length * 100)})).sort((x, y) => y.cirugias - x.cirugias);
  };
  const serie = (turnos, o, filas, grupoDe) => {
    const g = FR.gran(o.p, o.d, o.h), hoy = FR.limites(turnos)[1];
    const enCurso = o.h >= hoy ? FR.bucket(hoy, g) : '';
    const m = new Map();
    for (const r of filas) { const k = FR.bucket(r.ft, g) + '|' + grupoDe(r); m.set(k, (m.get(k) || 0) + 1); }
    return [...m].sort((x, y) => x[0] < y[0] ? -1 : 1).map(([k, cirugias]) => {
      const i = k.indexOf('|'), periodo = k.slice(0, i);
      return {periodo, etiqueta: FR.etiqueta(periodo, g), grupo: k.slice(i + 1), cirugias, unidad: FR.unidad(g), parcial: periodo === enCurso};
    });
  };
  dash.calc('q_kpi', {
    title: 'Cirugías del período',
    description: 'Cirugías realizadas en el período con los filtros generales, su variación contra el período anterior de igual duración, cuántas vienen de cada cliente y el promedio por día con actividad.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = corte(turnos, 'ev');
      if (!o.d) return [];
      const n = FR.dias(o.d, o.h) + 1, d0 = FR.add(o.d, -n), h0 = FR.add(o.d, -1);
      const antes = turnos.filter((r) => r.ft >= d0 && r.ft <= h0 && r.tipo !== INY && FR.pasa(r, o.p)).length;
      const c = d3.rollup(o.filas, (v) => v.length, (r) => r.usr), dias = new Set(o.filas.map((r) => r.ft)).size, total = o.filas.length;
      return [{desde: o.d, hasta: o.h, total, total_var: antes ? FR.r1((total - antes) / antes * 100) : null,
        mdo: c.get(MDO) || 0, fr: c.get(FRET) || 0, ext: c.get(EXT) || 0, per: c.get(PER) || 0,
        inyecciones: o.inys.length, pacientes: new Set(o.filas.map((r) => r.pac)).size, dias, por_dia: dias ? FR.r1(total / dias) : null}];
    },
  });
  const POR = {usr: 'cliente', ant: 'especialidad', fin: 'obra social', tipo: 'tipo de cirugía', med: 'médico'};
  const abiertoQ = (turnos, o) => {
    const g = FR.gran(o.p, o.d, o.h), hoy = FR.limites(turnos)[1];
    return [g, FR.abierto(new Set(o.filas.map((r) => FR.bucket(r.ft, g))), dash.params().q_mes, o.h >= hoy ? FR.bucket(hoy, g) : '')];
  };
  dash.calc('q_serie', {
    title: 'Cirugías por período',
    description: 'Total de cirugías realizadas en cada período, con los filtros generales y el período del bloque.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = corte(turnos, 'q1');
      if (!o.d) return [];
      const per = abiertoQ(turnos, o)[1];
      return serie(turnos, o, o.filas, () => 'Cirugías').map((r) => ({...r, sel: r.periodo === per}));
    },
  });
  dash.calc('q_det', {
    title: 'Distribución de las cirugías del período elegido',
    description: 'Cirugías del período elegido al tocar una barra, repartidas por especialidad, cliente, tipo de cirugía, obra social o médico, con su parte del total de ese período.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = corte(turnos, 'q1');
      if (!o.d) return [];
      const [g, per] = abiertoQ(turnos, o), campo = POR[o.p.por] ? o.p.por : 'ant';
      const largo = FR.etiqueta(per, g) + (g === 'dia' || g === 'semana' ? '/' + per.slice(0, 4) : '');
      return cuenta(o.filas.filter((r) => FR.bucket(r.ft, g) === per), campo).map((r) => ({...r, mes: largo, por: POR[campo]}));
    },
  });
  for (const [id, bloque, campo, que] of [['q_cli', 'q2', 'usr', 'cliente'], ['q_esp', 'q3', 'ant', 'especialidad'], ['q_os', 'q4', 'fin', 'obra social'], ['q_tipo', 'q5', 'tipo', 'tipo de cirugía'], ['q_med', 'q6', 'med', 'médico']]) {
    dash.calc(id, {
      title: 'Cirugías por ' + que,
      description: 'Cantidad de cirugías realizadas por ' + que + ' en el período y su parte del total, con los filtros del bloque.',
      inputs: ['turnos'],
      fn: (turnos) => cuenta(corte(turnos, bloque).filas, campo),
    });
  }
  // Clientes internos: las cirugías que vienen de Médicos de Ojos o de Fundación Retina.
  const interno = (turnos) => {
    const q = dash.params().q_cli, ambos = q === 'Ambos', cliente = ambos ? MDO + ' y ' + FRET : (q === FRET ? FRET : MDO), o = corte(turnos, 'q7', true);
    const es = (r) => ambos ? (r.usr === MDO || r.usr === FRET) : r.usr === cliente;
    return {...o, cliente, ambos, filas: o.filas.filter(es), inys: o.inys.filter(es)};
  };
  dash.calc('q_int_kpi', {
    title: 'Cliente interno: cirugías del período',
    description: 'Cirugías realizadas en el período que vienen del cliente interno elegido, cuántos médicos operaron y qué parte son cataratas.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = interno(turnos);
      if (!o.d) return [];
      const cat = o.filas.filter((r) => r.tipo === 'Catarata (faco + LIO)').length;
      return [{cliente: o.cliente, desde: o.d, hasta: o.h, total: o.filas.length, medicos: new Set(o.filas.map((r) => r.med)).size, inyecciones: o.inys.length, cataratas: cat, cataratas_pct: o.filas.length ? FR.r1(cat / o.filas.length * 100) : null}];
    },
  });
  dash.calc('q_int_serie', {
    title: 'Cliente interno: cirugías por período',
    description: 'Cirugías realizadas en cada período que vienen del cliente interno elegido.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = interno(turnos);
      if (!o.d) return [];
      const filas = serie(turnos, o, o.filas, (r) => o.ambos ? r.usr : o.cliente);
      const en = filas.find((r) => r.parcial), abierto = FR.abierto(filas.map((r) => r.periodo), dash.params().q_int_mes, en ? en.periodo : '');
      return filas.map((r) => ({...r, sel: r.periodo === abierto}));
    },
  });
  dash.calc('q_int_det', {
    title: 'Cliente interno: médicos del período elegido',
    description: 'Médicos que operaron para el cliente interno en el período elegido al tocar una barra, con su cantidad de cirugías y las obras sociales de esas cirugías.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = interno(turnos);
      if (!o.d) return [];
      const g = FR.gran(o.p, o.d, o.h), hoy = FR.limites(turnos)[1];
      const per = FR.abierto(new Set(o.filas.map((r) => FR.bucket(r.ft, g))), dash.params().q_int_mes, o.h >= hoy ? FR.bucket(hoy, g) : '');
      const f = o.filas.filter((r) => FR.bucket(r.ft, g) === per);
      const largo = FR.etiqueta(per, g) + (g === 'dia' || g === 'semana' ? '/' + per.slice(0, 4) : '');
      return [...d3.group(f, (r) => r.med)].map(([medico, v]) => ({
        medico, mes: largo, cirugias: v.length, pct: FR.r1(v.length / f.length * 100),
        obras: [...d3.rollup(v, (x) => x.length, (r) => r.fin)].sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + n).join(' · '),
        tipos: [...d3.rollup(v, (x) => x.length, (r) => r.tipo)].sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ' ' + n).join(' · '),
      })).sort((x, y) => y.cirugias - x.cirugias);
    },
  });
  dash.calc('q_int_med', {
    title: 'Cliente interno: cirugías por médico',
    description: 'Cirugías realizadas por cada médico para el cliente interno elegido y su parte del total.',
    inputs: ['turnos'],
    fn: (turnos) => cuenta(interno(turnos).filas, 'med'),
  });
  dash.calc('q_int_tipo', {
    title: 'Cliente interno: cirugías por tipo',
    description: 'Cirugías del cliente interno elegido por tipo de cirugía y su parte del total.',
    inputs: ['turnos'],
    fn: (turnos) => cuenta(interno(turnos).filas, 'tipo'),
  });
  dash.calc('q_int_cruz', {
    title: 'Cliente interno: médico por tipo de cirugía',
    description: 'Cantidad de cirugías de cada tipo que hizo cada médico para el cliente interno elegido.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const f = interno(turnos).filas, tot = d3.rollup(f, (v) => v.length, (r) => r.med);
      return [...d3.rollup(f, (v) => v.length, (r) => r.med + '|' + r.tipo)].map(([k, cirugias]) => {
        const [medico, tipo] = k.split('|');
        return {clave: k, medico, tipo, cirugias, del_medico: tot.get(medico)};
      }).sort((x, y) => y.del_medico - x.del_medico || (x.medico < y.medico ? -1 : x.medico > y.medico ? 1 : 0) || y.cirugias - x.cirugias);
    },
  });
  // Capacidad: cirugías sobre lo que entra en los quirófanos en los días hábiles con actividad.
  const capacidad = (filas) => {
    const dias = new Set(filas.filter((r) => { const w = FR.dow(r.ft); return w >= 1 && w <= 5; }).map((r) => r.ft)).size, cap = dias * CAP_DIA;
    return {cirugias: filas.length, dias_habiles: dias, capacidad: cap, uso_pct: cap ? FR.r1(filas.length / cap * 100) : null, por_dia: dias ? FR.r1(filas.length / dias) : null};
  };
  dash.calc('q_cap_kpi', {
    title: 'Capacidad: uso de los quirófanos',
    description: 'Cirugías realizadas sobre la capacidad de los quirófanos en los días hábiles con actividad del período.',
    inputs: ['turnos'],
    fn: (turnos) => { const o = corte(turnos, 'q8'); return o.d ? [{desde: o.d, hasta: o.h, cap_dia: CAP_DIA, ...capacidad(o.filas)}] : []; },
  });
  dash.calc('q_cap_serie', {
    title: 'Capacidad: uso de los quirófanos por período',
    description: 'Porcentaje de la capacidad de los quirófanos usada en cada período.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = corte(turnos, 'q8');
      if (!o.d) return [];
      const g = FR.gran(o.p, o.d, o.h);
      return [...d3.group(o.filas, (r) => FR.bucket(r.ft, g))].sort((x, y) => x[0] < y[0] ? -1 : 1)
        .map(([periodo, f]) => ({periodo, etiqueta: FR.etiqueta(periodo, g), grupo: 'Uso de los quirófanos', valor: capacidad(f).uso_pct ?? 0, sufijo: '%'}));
    },
  });
  dash.calc('q_cap_dia', {
    title: 'Capacidad: cirugías por día de la semana',
    description: 'Promedio de cirugías por día con actividad, para cada día de la semana, en el período.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = corte(turnos, 'q8'), m = d3.group(o.filas, (r) => FR.dow(r.ft));
      return [1, 2, 3, 4, 5, 6, 0].filter((w) => m.has(w)).map((w) => { const f = m.get(w), dias = new Set(f.map((r) => r.ft)).size; return {nombre: DIA[w], cirugias: FR.r1(f.length / dias), pct: FR.r1(f.length / dias / CAP_DIA * 100)}; });
    },
  });
  // Clientes externos: cirujanos que alquilan el quirófano (otras especialidades y oftalmólogos externos).
  const externo = (turnos) => { const o = corte(turnos, 'q9', true); return {...o, filas: o.filas.filter((r) => r.usr === EXT)}; };
  const espElegida = (filas) => { const e = dash.params().q_ext_esp, c = cuenta(filas, 'ant'); return c.some((x) => x.nombre === e) ? e : (c[0] ? c[0].nombre : ''); };
  dash.calc('q_ext_kpi', {
    title: 'Clientes externos: cirugías del período',
    description: 'Cirugías de cirujanos externos en el período, cuántos médicos operaron y de cuántas especialidades, con su variación contra el período anterior de igual duración.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = externo(turnos);
      if (!o.d) return [];
      const n = FR.dias(o.d, o.h) + 1, d0 = FR.add(o.d, -n), h0 = FR.add(o.d, -1);
      const antes = turnos.filter((r) => r.ft >= d0 && r.ft <= h0 && r.usr === EXT && r.tipo !== INY && FR.pasa(r, {...o.p, usrs: null})).length;
      return [{desde: o.d, hasta: o.h, total: o.filas.length, total_var: antes ? FR.r1((o.filas.length - antes) / antes * 100) : null,
        medicos: new Set(o.filas.map((r) => r.med)).size, especialidades: new Set(o.filas.map((r) => r.ant)).size}];
    },
  });
  dash.calc('q_ext_esp', {
    title: 'Clientes externos: cirugías por especialidad',
    description: 'Cirugías de cirujanos externos por especialidad en el período y su parte del total.',
    inputs: ['turnos'],
    fn: (turnos) => { const f = externo(turnos).filas, e = espElegida(f); return cuenta(f, 'ant').map((r) => ({...r, sel: r.nombre === e})); },
  });
  dash.calc('q_ext_det', {
    title: 'Clientes externos: especialistas de la especialidad elegida',
    description: 'Cirugías de cada cirujano externo de la especialidad elegida al tocar una barra, y su parte dentro de esa especialidad.',
    inputs: ['turnos'],
    fn: (turnos) => { const f = externo(turnos).filas, e = espElegida(f); return cuenta(f.filter((r) => r.ant === e), 'med').map((r) => ({...r, especialidad: e})); },
  });
  dash.calc('q_ext_med', {
    title: 'Clientes externos: cirugías por médico',
    description: 'Cirugías de cada cirujano externo en el período y su parte del total de externos.',
    inputs: ['turnos'],
    fn: (turnos) => cuenta(externo(turnos).filas, 'med'),
  });
  dash.calc('q_ext_tipo', {
    title: 'Clientes externos: cirugías por tipo',
    description: 'Cirugías de cirujanos externos por tipo de cirugía en el período y su parte del total.',
    inputs: ['turnos'],
    fn: (turnos) => cuenta(externo(turnos).filas, 'tipo'),
  });
  // Obras sociales del cliente interno, con uno o dos tipos de cirugía combinados.
  const internoOS = (turnos) => {
    const o = interno(turnos), p = dash.params();
    const tipos = [p.q_int_os_t1, p.q_int_os_t2].filter((x) => x && o.filas.some((r) => r.tipo === x));
    return {...o, tipos, filas: tipos.length ? o.filas.filter((r) => tipos.includes(r.tipo)) : o.filas};
  };
  dash.calc('q_int_os', {
    title: 'Cliente interno: cirugías por obra social',
    description: 'Cirugías del cliente interno por obra social en el período y su parte del total, de todos los tipos de cirugía o de los uno o dos tipos elegidos.',
    inputs: ['turnos'],
    fn: (turnos) => { const o = internoOS(turnos); return cuenta(o.filas, 'fin').map((r) => ({...r, tipos: o.tipos.length ? o.tipos.join(' + ') : 'todas las cirugías'})); },
  });
  // Evolución en barras de cada apertura: todos los grupos apilados (los siete mayores y Otros) o solo el elegido.
  for (const [id, base, campo, que, param] of [
    ['q_cli', (t) => corte(t, 'q2'), 'usr', 'cliente'], ['q_esp', (t) => corte(t, 'q3'), 'ant', 'especialidad'], ['q_os', (t) => corte(t, 'q4'), 'fin', 'obra social'],
    ['q_tipo', (t) => corte(t, 'q5'), 'tipo', 'tipo de cirugía'], ['q_med', (t) => corte(t, 'q6'), 'med', 'médico'],
    ['q_int_med', interno, 'med', 'médico del cliente interno'], ['q_int_os', internoOS, 'fin', 'obra social del cliente interno'], ['q_int_tipo', interno, 'tipo', 'tipo de cirugía del cliente interno'],
    ['q_ext_esp', externo, 'ant', 'especialidad de los cirujanos externos', 'q_ext_esp'], ['q_ext_med', externo, 'med', 'cirujano externo'], ['q_ext_tipo', externo, 'tipo', 'tipo de cirugía de los cirujanos externos'],
  ]) dash.calc(id + '_ev', {
    title: 'Evolución de las cirugías por ' + que,
    description: 'Cirugías realizadas en cada período por ' + que + ': los siete grupos mayores apilados y el resto en Otros, o solo el grupo elegido.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const o = base(turnos);
      if (!o.d) return [];
      const lista = cuenta(o.filas, campo), elegido = dash.params()[param || id + '_sel'];
      if (lista.some((x) => x.nombre === elegido)) return serie(turnos, o, o.filas.filter((r) => r[campo] === elegido), () => elegido);
      const top = new Set(lista.slice(0, 7).map((x) => x.nombre));
      return serie(turnos, o, o.filas, (r) => top.has(r[campo]) ? r[campo] : 'Otros');
    },
  });
  // Apertura del gráfico por tipo de cirugía de los clientes internos: quiénes operaron en el período tocado.
  const tipoInterno = (turnos) => {
    const o = interno(turnos), e = dash.params().q_int_tipo_sel;
    const tipo = o.filas.some((r) => r.tipo === e) ? e : '', filas = tipo ? o.filas.filter((r) => r.tipo === tipo) : o.filas;
    const g = o.d ? FR.gran(o.p, o.d, o.h) : 'mes', hoy = FR.limites(turnos)[1];
    const per = FR.abierto(new Set(filas.map((r) => FR.bucket(r.ft, g))), dash.params().q_int_tipo_mes, o.d && o.h >= hoy ? FR.bucket(hoy, g) : '');
    return {o, tipo, filas, g, per};
  };
  dash.calc('q_int_tipo_ev2', {
    title: 'Cliente interno: cirugías por tipo y período',
    description: 'Cirugías del cliente interno en cada período, por tipo de cirugía o solo del tipo elegido, con el período abierto marcado.',
    inputs: ['turnos', 'q_int_tipo_ev'],
    fn: (turnos, filas) => { const per = tipoInterno(turnos).per; return (filas || []).map((r) => ({...r, sel: r.periodo === per})); },
  });
  dash.calc('q_int_tipo_det', {
    title: 'Cliente interno: quiénes hicieron las cirugías del período elegido',
    description: 'Médicos que hicieron las cirugías del tipo elegido en el período tocado en el gráfico, con cantidad, de qué cliente y de qué obras sociales son.',
    inputs: ['turnos'],
    fn: (turnos) => {
      const x = tipoInterno(turnos);
      if (!x.o.d || !x.per) return [];
      const f = x.filas.filter((r) => FR.bucket(r.ft, x.g) === x.per);
      const largo = FR.etiqueta(x.per, x.g) + (x.g === 'dia' || x.g === 'semana' ? '/' + x.per.slice(0, 4) : '');
      const lista = (v, campo) => [...d3.rollup(v, (y) => y.length, (r) => r[campo])].sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(' · ');
      return [...d3.group(f, (r) => r.med)].map(([medico, v]) => ({
        medico, mes: largo, que: x.tipo || 'todas las cirugías', cirugias: v.length, pct: FR.r1(v.length / f.length * 100),
        clientes: lista(v, 'usr'), obras: lista(v, 'fin'), tipos: lista(v, 'tipo'),
      })).sort((a, b) => b.cirugias - a.cirugias);
    },
  });
  tabla('t-q-tipo-det', 'q_int_tipo_det', [['medico'], ['cirugias', 'n'], ['pct', 'pct'], ['clientes'], ['obras'], ['tipos']]);
  dash.draw('op-q', (sel) => {
    const s = dash.data(sel.dataset.source), vals = s.status === 'ok' ? s.data.map((r) => r.nombre) : [];
    sel.replaceChildren(new Option(sel.dataset.vacio || 'Todos', ''), ...vals.map((v) => new Option(v)));
    const v = dash.params()[sel.dataset.p];
    sel.value = vals.includes(v) ? v : '';
    sel.onchange = () => dash.setParams({[sel.dataset.p]: sel.value});
  });
  tabla('t-q-ext', 'q_ext_det', [['nombre'], ['cirugias', 'n'], ['pct', 'pct']]);
  tabla('t-q-det', 'q_int_det', [['medico'], ['cirugias', 'n'], ['pct', 'pct'], ['obras'], ['tipos']]);
  tabla('t-q-cruz', 'q_int_cruz', [['medico'], ['tipo'], ['cirugias', 'n']]);
  dash.draw('q-const', (el) => { el.textContent = nf.format({quirofanos: CFG.quirofanos, por: CFG.porQuirofano, dia: CAP_DIA}[el.dataset.c]); });
}

}
for (const K of Object.keys(CENTROS)) tablero(K, CENTROS[K], dash, document);
// Cambio de centro: muestra un solo centro por vez, sin salir de la página.
document.querySelectorAll('[data-centro-ir]').forEach((b) => b.addEventListener('click', () => dash.setParams({centro: b.dataset.centroIr})));
dash.onData(() => { const c = activo(); document.querySelectorAll('.fr[data-centro]').forEach((r) => { r.hidden = r.dataset.centro !== c; }); document.querySelectorAll('.tb-centro').forEach((b) => { const on = b.dataset.centroIr === c; b.classList.toggle('tb-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); });
