// The weather here for the next hours. The hill is the temperature of the 6 hours that stand on it.
const FULL = { maxWidth: 'infinity', maxHeight: 'infinity' };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: 'round' });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === 'A' && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = {
  low: 'M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z',
  mid: 'M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z',
  high: 'M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z',
  sun: 'M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z',
  rays: 'M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9',
  moon: 'M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z',
  rain: 'M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8',
  drizzle: 'M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8',
  snow: 'M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9',
  fog: 'M4 14.9L14 14.9M6 17.6L16 17.6',
  storm: 'M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z'
};
const skyGlyph = (kind, font, cloud, sun, wet, night, label) => {
  const s = font * 1.2,
    fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }),
    rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === 'clear'
    ? Icon(night ? 'moon' : 'sun', { style: 'fill', font, color: sun, label })
    : ZStack(
        { width: s, height: s, label },
        kind === 'partly'
          ? [fill('low', cloud), fill(night ? 'moon' : 'sun', sun), night ? null : rule('rays', sun, 16)]
          : kind === 'cloud'
            ? fill('mid', cloud)
            : [fill('high', cloud), kind === 'storm' ? fill(kind, sun) : rule(kind, kind === 'rain' || kind === 'drizzle' ? wet : cloud, kind === 'snow' ? 11 : 13)]
      );
};

const P = (light, dark) => ({ light, dark });
const INK = '#FFFFFF',
  SOFT = '#FFFFFFD0',
  TRACK = '#FFFFFF2E',
  SUN = '#FFD45C',
  WET = '#A6DCFF',
  DEEP = '#00083048';
const LOOKS = { clearDay: P('#1F6FB8', '#0E3A63'), cloudyDay: P('#3F6C9C', '#1F3A57'), rain: P('#2A5080', '#182C48'), snow: P('#4A70A6', '#273F62'), clearNight: '#1B2A66', cloudyNight: '#2A3654' };
const white = c => (c >= 71 && c <= 77) || c === 85 || c === 86,
  wet = c => c >= 51 && !white(c);
const lookOf = (c, day) => LOOKS[white(c) ? 'snow' : wet(c) ? 'rain' : c >= 3 ? (day ? 'cloudyDay' : 'cloudyNight') : day ? 'clearDay' : 'clearNight'];
const word = c =>
  c <= 1
    ? 'Dégagé'
    : c === 2
      ? 'Peu nuageux'
      : c === 3
        ? 'Couvert'
        : c <= 48
          ? 'Brouillard'
          : c <= 57
            ? 'Bruine'
            : c <= 67
              ? 'Pluie'
              : c <= 77
                ? 'Neige'
                : c <= 82
                  ? 'Averses'
                  : c <= 86
                    ? 'Neige'
                    : 'Orage';
const skyOf = (c, day, size = 17) =>
  skyGlyph(c <= 1 ? 'clear' : c === 2 ? 'partly' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : white(c) ? 'snow' : c >= 95 ? 'storm' : 'rain', size, INK, SUN, WET, !day, word(c));
const deg = v => (v == null ? '–' : Math.round(v) + '°'),
  pct = v => (v == null ? '–' : Math.round(v) + '%');
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const soft = (s, font = 15, o = {}) => t(s, font, 'regular', { color: SOFT, ...o });
const LEFT = { maxWidth: 'infinity', frameAlign: 'leading' };

const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FORECAST = 'https://api.open-meteo.com/v1/forecast',
  GEOCODER = 'https://geocoding-api.open-meteo.com/v1/search';
const getJson = async (url, name) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + name + ': ' + (await r.text()).slice(0, 200));
  return r.json();
};
async function findCity(text) {
  const search = async name => (await getJson(GEOCODER + '?count=1&language=fr&format=json&name=' + encodeURIComponent(name), 'the city')).results?.[0];
  let hit = await search(text);
  const words = text.split(/\s+/);
  if (!hit && !text.includes(',') && words.length > 1) {
    const cuts = [1, 2].filter(n => words.length > n).map(n => words.slice(0, -n).join(' ') + ', ' + words.slice(-n).join(' '));
    hit = (await Promise.all(cuts.map(search))).find(Boolean);
  }
  if (!hit) return null;
  const area = ['US', 'CA', 'AU'].includes(hit.country_code) ? hit.admin1 : hit.country;
  return { latitude: hit.latitude, longitude: hit.longitude, place: hit.name + (area ? ', ' + area : '') };
}

// What render() and the Lock Screen need at ctx.now, or null with no usable data.
function readNow(ctx) {
  const w = ctx.state.w;
  if (!w) return null;
  const next = w.hours.filter(h => h.at > ctx.now).slice(0, 6),
    at = w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0];
  if (next.length < 6) return null;
  const fresh = ctx.now - ctx.state.got < 2700000,
    temp = fresh ? w.temp : at.temp,
    code = fresh ? w.code : at.code;
  const is12 = ctx.units.hours === 12;
  const clock = (ms, minutes) =>
    new Intl.DateTimeFormat(is12 ? 'en-US' : 'fr-FR', { hour: 'numeric', ...(minutes ? { minute: '2-digit' } : {}), hourCycle: is12 ? 'h12' : 'h23', timeZone: w.zone ?? ctx.timeZone })
      .format(new Date(ms))
      .replace(/^0(\d)/, '$1');
  const falls = h => ((wet(h.code) || white(h.code)) && (h.rain ?? 100) >= 30) || h.rain >= 50,
    first = next.find(falls),
    dry = next.find(h => !falls(h));
  const verdict =
    wet(code) || white(code)
      ? dry
        ? 'Fin vers ' + clock(dry.at)
        : "Pas d'accalmie"
      : first
        ? (white(first.code) ? 'Neige' : 'Pluie') + ' vers ' + clock(first.at)
        : next.some(h => h.rain >= 25)
          ? 'Pluie possible'
          : "Sec d'ici " + clock(next[5].at);
  const days = w.days.filter(d => d.at + 86400000 > ctx.now);
  return { w, next, temp, code, day: fresh ? w.day : at.day, clock, verdict, days, today: days[0] ?? w.days[0], old: ctx.now - ctx.state.got > 3600000 * 7 };
}
const unit = ctx => (ctx.units.temperature === 'fahrenheit' ? '°F' : '°C');

widget = {
  layout: 2,
  settings: { location: { title: 'Lieu', type: 'text', default: '', reload: true } }, // empty: where the iPhone is
  perSettings: ['w', 'place', 'err', 'got'],
  initialState: { w: null, place: '', err: '', got: 0 },
  refreshMinutes: 30,
  async load(ctx) {
    const typed = settingsOf(ctx).location.trim(),
      s = ctx.state;
    let here;
    if (typed) {
      here = await findCity(typed);
      if (!here) {
        s.w = null;
        s.place = '';
        s.err = 'city';
        return;
      }
    } else {
      try {
        here = await location.current({ maxAge: 600, place: true });
      } catch (e) {
        if (!s.w) throw e;
        s.w = null;
        s.place = '';
        s.err = 'location';
        return;
      }
    }
    const d = await getJson(
      FORECAST +
        '?latitude=' +
        here.latitude.toFixed(2) +
        '&longitude=' +
        here.longitude.toFixed(2) +
        '&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,weather_code,is_day,precipitation_probability' +
        '&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,sunrise,sunset&forecast_days=7&forecast_hours=36&timezone=auto&timeformat=unixtime' +
        '&temperature_unit=' +
        ctx.units.temperature +
        '&wind_speed_unit=' +
        (ctx.units.system === 'metric' ? 'kmh' : 'mph'),
      'the forecast'
    );
    const c = d.current,
      h = d.hourly,
      y = d.daily;
    s.w = {
      zone: d.timezone,
      temp: c.temperature_2m,
      code: c.weather_code ?? 3,
      day: c.is_day === 1,
      feels: c.apparent_temperature,
      wind: c.wind_speed_10m,
      hours: h.time
        .map((at, i) => ({ at: at * 1000, temp: h.temperature_2m[i], code: h.weather_code[i] ?? 3, day: h.is_day[i] === 1, rain: h.precipitation_probability?.[i] ?? null }))
        .filter(x => x.temp != null),
      days: y.time
        .map((at, i) => ({
          at: at * 1000,
          hi: y.temperature_2m_max[i],
          lo: y.temperature_2m_min[i],
          code: y.weather_code[i] ?? 3,
          rain: y.precipitation_probability_max?.[i] ?? null,
          rise: y.sunrise[i] * 1000,
          set: y.sunset[i] * 1000
        }))
        .filter(x => x.hi != null && x.lo != null)
    };
    s.place = typed ? here.place : (here.place?.city ?? here.place?.name ?? '');
    s.err = '';
    s.got = ctx.now;
  },
  actions: {
    async refresh(ctx) {
      await widget.load(ctx);
    }
  },
  leftOut: { small: ['refresh'] },
  timeline(ctx) {
    const next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000;
    return Array.from({ length: 6 }, (_, i) => ({ at: next + i * 3600000, state: {} }));
  },

  lockScreen: {
    circular: ctx => {
      const n = readNow(ctx);
      return n
        ? Gauge({ value: Math.min(Math.max(n.temp, n.today.lo), n.today.hi), min: n.today.lo, max: Math.max(n.today.hi, n.today.lo + 1), valueLabel: deg(n.temp), label: 'Météo', style: 'circular' })
        : VStack({ spacing: 0 }, Icon('cloud-sun', { font: 20, label: 'Météo' }), Text('–', { font: 15 }));
    },
    rectangular: ctx => {
      const n = readNow(ctx);
      return VStack(
        { align: 'leading', spacing: 0, ...LEFT },
        Text(n ? deg(n.temp).replace('°', unit(ctx)) + ' ' + (ctx.state.place || 'Ici') : 'Météo', { font: 15, weight: 'semibold', lineLimit: 1 }),
        Text(n ? word(n.code) : 'En attente', { font: 15, lineLimit: 1 }),
        n ? Text(n.verdict, { font: 15, lineLimit: 1, color: 'secondary' }) : null
      );
    },
    inline: ctx => {
      const n = readNow(ctx);
      return Text(n ? deg(n.temp).replace('°', unit(ctx)) + ' ' + word(n.code) : 'Météo en attente');
    }
  },
  extraWide: ctx => widget.render(ctx),

  render(ctx) {
    const W = ctx.width,
      H = ctx.height,
      f = ctx.family,
      n = readNow(ctx),
      wide = f === 'extraWide',
      xl = f === 'extraLarge',
      big = wide || xl || f === 'large';
    const ground = lookOf(n ? n.code : 3, n ? n.day : true),
      col = wide ? (W - 72) / 2 : W - 40,
      edge = wide ? W / 2 : W;
    const root = { containerBackground: { linear: [ground, ground] }, tint: SUN, color: INK, lineGap: 3, fullBleed: true, padding: 0, ...FULL };
    const again = Button({ action: 'refresh' }, Icon('arrow-clockwise', { label: 'Actualiser', font: 17, color: SOFT, width: 32, height: 32, frameAlign: 'topTrailing' }));
    // The hill: from y (the warmest hour) down to y + a (the coldest).
    const scene = (y, a, ...kids) => {
      const v = n ? n.next.map(h => h.temp) : [0, 1, 2, 2, 1, 0],
        lo = Math.min(...v),
        span = Math.max(ctx.units.temperature === 'fahrenheit' ? 7 : 4, Math.max(...v) - lo);
      const e = i => (y + a - (a * (v[i] - lo)) / span) / H,
        x = i => (40 + (i * (col - 40)) / 5) / W,
        R = edge / W;
      const top = [['M', 0, e(0)], ...v.slice(0, 5).map((_, i) => ['Q', x(i), e(i), (x(i) + x(i + 1)) / 2, (e(i) + e(i + 1)) / 2]), ['Q', x(5), e(5), R, e(5)]];
      return ZStack(
        root,
        ZStack(
          { align: 'topLeading', label: n ? 'Courbe de température' : 'Ciel', ...FULL },
          draw([...top, ['L', R, 1], ['L', 0, 1], ['Z']], W, H, { fill: DEEP }),
          wide ? Rectangle({ fill: DEEP, width: W - edge, height: H, offset: { x: edge, y: 0 } }) : null,
          n ? draw(top, W, H, line(SUN, 2.5)) : null
        ),
        VStack({ spacing: 0, align: 'leading', padding: 20, ...FULL }, kids)
      );
    };
    if (!n) {
      const say =
        ctx.state.err === 'city' ? 'Ville introuvable' : ctx.state.err === 'location' ? 'Lieu inconnu' : ctx.loadError ? 'Pas de météo' : ctx.state.w ? 'Prévisions passées' : 'Recherche du ciel';
      return scene(
        H * 0.5,
        H * 0.12,
        HStack({ align: 'top', ...LEFT }, skyOf(2, true, big ? 48 : 34), Spacer({ minLength: 0 }), f === 'small' ? null : again),
        Spacer({ minLength: 0 }),
        t(say, f === 'small' ? 13 : 17, 'semibold', LEFT)
      );
    }
    const place = ctx.state.place || 'Ici',
      hot = size => t(deg(n.temp).replace('°', unit(ctx)), size, 'bold', { contentTransition: 'numericText', accentable: true, fixedSize: true });
    const said = size => (n.old ? Text({ date: ctx.state.got, style: 'relative', font: size, color: SOFT, lineLimit: 1 }) : soft(n.verdict, size));
    if (f === 'small')
      return scene(
        86,
        13,
        HStack({ align: 'top', spacing: 4, ...LEFT }, VStack({ align: 'leading', spacing: 2, ...LEFT }, soft(place, 15, { minScale: 0.8 }), hot(34)), skyOf(n.code, n.day, 28)),
        Spacer({ minLength: 0 }),
        VStack({ align: 'leading', spacing: 4, ...LEFT }, t(word(n.code), 15, 'semibold'), said(13))
      );
    const strip = HStack(
      { spacing: 0, width: col },
      n.next.map((h, i) => [
        i ? Spacer({ minLength: 0 }) : null,
        VStack(
          { spacing: 2, width: 40 },
          soft(n.clock(h.at), 13, { fixedSize: true }),
          ZStack({ height: 21 }, skyOf(h.code, h.day)),
          t(deg(h.temp), 13, 'semibold', { monospacedDigit: true, fixedSize: true, margin: { bottom: 2 } }),
          t(pct(h.rain), 13, 'regular', { color: WET, monospacedDigit: true, fixedSize: true })
        )
      ])
    );
    if (f === 'medium')
      return scene(
        58,
        5,
        HStack(
          { align: 'top', spacing: 8, ...LEFT },
          hot(28),
          skyOf(n.code, n.day, 28),
          VStack({ align: 'leading', spacing: 4, ...LEFT }, t(place, 13, 'semibold', { minScale: 0.7 }), said(13)),
          again
        ),
        Spacer({ minLength: 0 }),
        strip
      );

    const rule = Rectangle({ fill: '#FFFFFF1F', height: 1, margin: { vertical: 8 } });
    const head = VStack(
      { align: 'leading', spacing: 4, width: col, height: 102 },
      HStack({ align: 'top', ...LEFT }, VStack({ align: 'leading', spacing: 2, ...LEFT }, soft(place), HStack({ spacing: 12 }, hot(48), skyOf(n.code, n.day, 34))), wide ? null : again),
      HStack({ spacing: 8 }, t(word(n.code), 15, 'semibold', { fixedSize: true }), said(15))
    );
    const count = Math.min(n.days.length, xl ? 6 : wide ? 7 : 3),
      rowH = xl ? 36 : wide ? Math.floor((H - 82) / count) : 32;
    const low = Math.min(...n.w.days.map(d => d.lo)),
      high = Math.max(...n.w.days.map(d => d.hi)),
      bar = col - 230,
      bx = v => (bar * (v - low)) / Math.max(1, high - low),
      right = { width: 36, frameAlign: 'trailing', monospacedDigit: true };
    const row = (d, i) =>
      HStack(
        { spacing: 8, height: rowH, maxWidth: 'infinity' },
        t(
          i === 0 ? 'Auj.' : new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: n.w.zone ?? ctx.timeZone }).format(new Date(d.at + 43200000)).replace(/^./, c => c.toUpperCase()),
          15,
          'semibold',
          { width: 48, frameAlign: 'leading' }
        ),
        ZStack({ width: 26 }, skyOf(d.code, true)),
        t(pct(d.rain), 15, 'regular', { color: WET, width: 44, frameAlign: 'trailing', monospacedDigit: true }),
        soft(deg(d.lo), 15, right),
        ZStack(
          { align: 'leading', width: bar, height: 8 },
          Capsule({ fill: TRACK, width: bar, height: 8 }),
          Capsule({ fill: SUN, width: Math.max(8, bx(d.hi) - bx(d.lo)), height: 8, offset: { x: Math.min(bx(d.lo), bar - 8) } })
        ),
        t(deg(d.hi), 15, 'semibold', right)
      );
    const list = List({ id: 'days', spacing: 0 }, n.days.slice(0, count).map(row));
    const cell = (label, value) => VStack({ align: 'leading', spacing: 4, ...LEFT }, soft(label, 13), t(value, 15, 'semibold', { minScale: 0.8 }));
    const more = HStack(
      { spacing: 8, width: col, height: 40 },
      cell('Ressenti', deg(n.w.feels)),
      cell('Vent', n.w.wind == null ? '–' : Math.round(n.w.wind) + (ctx.units.system === 'metric' ? ' km/h' : ' mph')),
      cell('Lever', n.clock(n.today.rise, true)),
      cell('Coucher', n.clock(n.today.set, true))
    );
    if (wide)
      return scene(
        134,
        60,
        HStack(
          { align: 'top', spacing: 32, ...FULL },
          VStack({ align: 'leading', spacing: 0, width: col, maxHeight: 'infinity' }, head, Spacer({ minLength: 0 }), strip, rule, more),
          VStack({ spacing: 8, width: col, maxHeight: 'infinity' }, HStack({ align: 'top', height: 32, ...LEFT }, t('Prochains jours', 17, 'semibold', LEFT), again), list)
        )
      );
    if (xl) return scene(130, 28, head, Spacer({ minLength: 0 }), strip, rule, VStack({ spacing: 0, height: rowH * count, maxWidth: 'infinity' }, list), rule, more);
    return scene(128, 12, head, Spacer({ minLength: 0 }), strip, rule, VStack({ spacing: 0, height: rowH * count, maxWidth: 'infinity' }, list));
  }
};
