/**
 * Multi-step order form (progressive enhancement).
 * Without JS the <form> posts all fields at once to /api/anfrage.
 * With JS: one step at a time, per-step validation with the shared zod schema,
 * a draft in sessionStorage, live cart, summary, and fetch submission.
 */
import { orderSchema, formDataToInput, STEP_FIELDS, INHALTE, STILE } from '../lib/order-schema';
import { packages, care } from '../data/packages';

const DRAFT_KEY = 'tadaa-order-draft-v1';
const STEP_NAMES = ['Paket', 'Business', 'Inhalte', 'Look', 'Kontakt', 'Übersicht'];
const fmt = (n: number) => `CHF ${n.toLocaleString('de-CH').replace(/['\u2019]/g, '’')}`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function initOrderForm() {
  const maybeForm = document.querySelector<HTMLFormElement>('[data-order]');
  if (!maybeForm) return;
  const form: HTMLFormElement = maybeForm;

  const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const prevBtn = $<HTMLButtonElement>('[data-prev]', form);
  const nextBtn = $<HTMLButtonElement>('[data-next]', form);
  const submitBtn = $<HTMLButtonElement>('[data-submit]', form);
  const status = $('[data-status]', form);
  const errsum = $('[data-errsum]');
  const progress = $('[data-progress]');
  const count = $('[data-progress-count]');
  const success = $('[data-success]');
  let current = 0;
  let submitting = false;

  form.classList.add('is-enhanced');
  progress.hidden = false;
  count.hidden = false;
  $<HTMLInputElement>('[data-started]', form).value = String(Date.now());

  /* ---------- draft ---------- */
  const saveDraft = () => {
    const fd = new FormData(form);
    fd.delete('_hp'); fd.delete('_t'); fd.delete('datenschutz');
    const data: Record<string, string[]> = {};
    for (const k of new Set(fd.keys())) data[k] = fd.getAll(k).map(String);
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step: current })); } catch { /* storage may be blocked */ }
  };
  const restoreDraft = (): number => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return 0;
      const { data, step } = JSON.parse(raw) as { data: Record<string, string[]>; step: number };
      for (const [name, values] of Object.entries(data)) {
        form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${CSS.escape(name)}"]`).forEach((el) => {
          if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) el.checked = values.includes(el.value);
          else el.value = values[0] ?? '';
        });
      }
      return Math.min(Math.max(0, step | 0), steps.length - 1);
    } catch { return 0; }
  };

  /* ---------- prefill from URL (?paket=plus&care=ja) ---------- */
  const params = new URLSearchParams(location.search);
  let start = restoreDraft();
  const pParam = params.get('paket');
  if (pParam === 'one' || pParam === 'plus') {
    const r = form.querySelector<HTMLInputElement>(`input[name="paket"][value="${pParam}"]`);
    if (r) r.checked = true;
    const cParam = params.get('care');
    if (cParam === 'ja' || cParam === 'nein') {
      const c = form.querySelector<HTMLInputElement>(`input[name="care"][value="${cParam}"]`);
      if (c) c.checked = true;
    }
    if (start === 0) start = 1; // package already chosen – go straight to step 2
  }

  /* ---------- validation ---------- */
  const inputFor = (field: string) => form.querySelector<HTMLElement>(`[name="${field}"]`);
  const clearErrors = (fields: readonly string[]) => {
    for (const f of fields) {
      const box = form.querySelector<HTMLElement>(`[data-field="${f}"]`);
      box?.removeAttribute('data-invalid');
      form.querySelectorAll(`[name="${f}"]`).forEach((el) => el.removeAttribute('aria-invalid'));
      const err = form.querySelector(`[data-error="${f}"]`);
      if (err) err.textContent = '';
    }
  };
  const isVisible = (f: string) => {
    const box = form.querySelector<HTMLElement>(`[data-field="${f}"]`);
    return !box || !box.hidden;
  };
  const validateStep = (i: number): Record<string, string> => {
    const fields = STEP_FIELDS[i] as readonly string[];
    clearErrors(fields);
    const result = orderSchema.safeParse(formDataToInput(new FormData(form)));
    const errors: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (fields.includes(key) && isVisible(key)) errors[key] ??= issue.message;
      }
    }
    for (const [f, msg] of Object.entries(errors)) {
      form.querySelector(`[data-field="${f}"]`)?.setAttribute('data-invalid', '');
      form.querySelectorAll(`[name="${f}"]`).forEach((el) => el.setAttribute('aria-invalid', 'true'));
      const err = form.querySelector(`[data-error="${f}"]`);
      if (err) err.textContent = msg;
    }
    return errors;
  };
  const showSummary = (errors: Record<string, string>) => {
    const entries = Object.entries(errors);
    if (!entries.length) { errsum.hidden = true; errsum.innerHTML = ''; return; }
    errsum.innerHTML = `${entries.length === 1 ? 'Eine Angabe fehlt noch' : `${entries.length} Angaben fehlen noch`}:<ul>${entries
      .map(([f, m]) => `<li><a href="#${esc(f)}" data-jump="${esc(f)}">${esc(m)}</a></li>`)
      .join('')}</ul>`;
    errsum.hidden = false;
    errsum.focus();
  };
  errsum.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-jump]');
    if (!a) return;
    e.preventDefault();
    const el = inputFor(a.dataset.jump!);
    el?.focus();
    el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // live: clear a field's error as soon as it becomes valid
  form.addEventListener('input', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (!name) return;
    const box = form.querySelector(`[data-field="${name}"]`);
    if (box?.hasAttribute('data-invalid')) {
      const res = orderSchema.safeParse(formDataToInput(new FormData(form)));
      const still = !res.success && res.error.issues.some((i) => i.path[0] === name);
      if (!still) clearErrors([name]);
    }
  });

  /* ---------- conditional fields ---------- */
  const conditionals = [...form.querySelectorAll<HTMLElement>('[data-show-if]')];
  const updateConditionals = () => {
    const fd = new FormData(form);
    for (const el of conditionals) {
      const [k, v] = el.dataset.showIf!.split('=');
      const show = fd.get(k) === v;
      el.hidden = !show;
      el.querySelectorAll<HTMLInputElement>('input, textarea, select').forEach((i) => (i.disabled = !show));
    }
  };

  /* ---------- cart, hints, counter ---------- */
  const updateCart = () => {
    const fd = new FormData(form);
    const p = fd.get('paket') as 'one' | 'plus' | null;
    const withCare = fd.get('care') === 'ja';
    $('[data-cart-pkg]').textContent = p ? packages[p].name : 'Noch kein Paket gewählt';
    $('[data-cart-pkg-price]').textContent = p ? fmt(packages[p].price) : '–';
    $('[data-cart-total]').textContent = p ? fmt(packages[p].price) : '–';
    $('[data-cart-care-row]').hidden = !withCare;
    $('[data-cart-mlabel]').textContent = p ? `${packages[p].name}${withCare ? ` + care (${fmt(care.price)}/Mt.)` : ''}` : 'Noch kein Paket gewählt';

    const n = fd.getAll('inhalte').length;
    const hint = $('[data-inhalte-hint]');
    hint.hidden = !(p === 'one' && n > 6);
    $('[data-inhalte-n]').textContent = String(n);

    // enforce max 3 moods gently: disable the rest
    const moods = form.querySelectorAll<HTMLInputElement>('input[name="stil"]');
    const picked = [...moods].filter((m) => m.checked).length;
    moods.forEach((m) => { m.disabled = !m.checked && picked >= 3; m.closest('label')?.toggleAttribute('data-disabled', m.disabled); });
  };
  const ta = form.querySelector<HTMLTextAreaElement>('[data-count]');
  const counter = form.querySelector('[data-counter]');
  const updateCounter = () => { if (ta && counter) counter.textContent = `${ta.value.trim().length} / mind. 30 Zeichen`; };

  /* ---------- summary ---------- */
  const renderSummary = () => {
    const fd = new FormData(form);
    const g = (k: string) => String(fd.get(k) ?? '').trim();
    const labels = (k: string, list: readonly { id: string; label: string }[]) =>
      fd.getAll(k).map((v) => list.find((x) => x.id === v)?.label ?? String(v)).join(', ');
    const map = { ja: 'Ja', nein: 'Nein', teilweise: 'Ein paar', habe: 'Ja', brauche: 'Nein, brauche eine', unsicher: 'Weiss nicht', spaeter: 'Später entscheiden' } as Record<string, string>;
    const p = g('paket') as 'one' | 'plus';
    const pkg = packages[p];
    const row = (dt: string, dd: string) => (dd ? `<div><dt>${esc(dt)}</dt><dd>${esc(dd)}</dd></div>` : '');
    const section = (title: string, step: number, rows: string) =>
      `<section><div class="sum__head"><h3>${title}</h3><button type="button" class="sum__edit" data-goto="${step}">Ändern<span class="sr-only">: ${title}</span></button></div><dl>${rows}</dl></section>`;
    const careTxt = g('care') === 'ja' ? `Ja, ${fmt(care.price)} pro Monat` : map[g('care')] ?? '';
    $('[data-summary]').innerHTML = [
      section('Paket', 0, row('Paket', pkg ? `${pkg.name}, ${fmt(pkg.price)} einmalig` : '') + row('tadaa! care', careTxt)),
      section('Business', 1, row('Unternehmen', g('firma')) + row('Branche', g('branche') === 'Andere' ? g('brancheAndere') : g('branche')) + row('Website', g('website')) + row('Beschreibung', g('beschreibung'))),
      section('Inhalte', 2, row('Inhalte', labels('inhalte', INHALTE)) + row('Notiz', g('inhalteNotiz'))),
      section('Look', 3, row('Stimmung', labels('stil', STILE)) + row('Farben', g('farben')) + row('Vorbilder', g('vorbilder')) + row('Logo', map[g('logo')] ?? '') + row('Eigene Fotos', map[g('bilder')] ?? '')),
      section('Kontakt', 4, row('Name', g('name')) + row('E-Mail', g('email')) + row('Telefon', g('telefon')) + row('Domain', [map[g('domain')], g('domainName')].filter(Boolean).join(': '))),
      `<section><div class="sum__head"><h3>Total</h3></div><dl>${row('Einmalig', pkg ? fmt(pkg.price) : '')}${g('care') === 'ja' ? row('Monatlich', fmt(care.price)) : ''}${row('Domain', 'separat ausgewiesen')}</dl></section>`,
    ].join('');
  };
  $('[data-summary]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-goto]');
    if (b) go(Number(b.dataset.goto), true);
  });

  /* ---------- navigation ---------- */
  function go(i: number, focus = true) {
    current = Math.max(0, Math.min(i, steps.length - 1));
    steps.forEach((s, k) => {
      const active = k === current;
      s.hidden = !active;
      s.classList.toggle('is-entering', active);
    });
    progress.querySelectorAll<HTMLElement>('[data-progress-step]').forEach((el, k) => {
      el.classList.toggle('is-done', k < current);
      el.classList.toggle('is-current', k === current);
      if (k === current) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
    count.textContent = `Schritt ${current + 1} von ${steps.length}: ${STEP_NAMES[current]}`;
    prevBtn.hidden = current === 0;
    nextBtn.hidden = current === steps.length - 1;
    submitBtn.hidden = current !== steps.length - 1;
    if (current === steps.length - 1) renderSummary();
    errsum.hidden = true;
    saveDraft();
    if (focus) {
      const legend = steps[current].querySelector<HTMLElement>('legend');
      legend?.setAttribute('tabindex', '-1');
      legend?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top + scrollY - 140;
      if (scrollY > top) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  nextBtn.addEventListener('click', () => {
    const errors = validateStep(current);
    if (Object.keys(errors).length) { showSummary(errors); return; }
    go(current + 1);
  });
  prevBtn.addEventListener('click', () => go(current - 1));

  form.addEventListener('change', () => { updateConditionals(); updateCart(); saveDraft(); });
  form.addEventListener('input', () => { updateCounter(); });
  // Enter in a text input advances instead of submitting early
  form.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Enter' && t instanceof HTMLInputElement && t.type !== 'checkbox' && t.type !== 'radio' && current < steps.length - 1) {
      e.preventDefault();
      nextBtn.click();
    }
  });

  /* ---------- submit ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitting) return;
    // validate every step; jump to the first one with problems
    for (let i = 0; i < steps.length; i++) {
      const errors = validateStep(i);
      if (Object.keys(errors).length) {
        if (i !== current) go(i);
        showSummary(errors);
        return;
      }
    }
    submitting = true;
    submitBtn.setAttribute('aria-disabled', 'true');
    status.classList.remove('is-error');
    status.textContent = 'Wird gesendet …';
    const fd = new FormData(form);
    const payload = { ...formDataToInput(fd), _hp: fd.get('_hp'), _t: fd.get('_t') };
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; message?: string; errors?: Record<string, string> };
      if (!res.ok || !data.ok) {
        if (data.errors) {
          const first = STEP_FIELDS.findIndex((fs) => (fs as readonly string[]).some((f) => data.errors![f]));
          if (first >= 0) { go(first); validateStep(first); showSummary(data.errors); }
        }
        throw new Error(data.message ?? 'Senden fehlgeschlagen.');
      }
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      form.hidden = true;
      errsum.hidden = true;
      document.querySelector<HTMLElement>('[data-cart]')!.hidden = true;
      progress.hidden = true;
      count.hidden = true;
      $('[data-success-id]').textContent = data.id ?? '';
      success.hidden = false;
      success.focus();
      success.scrollIntoView({ block: 'start' });
    } catch (err) {
      status.classList.add('is-error');
      status.textContent = `${(err as Error).message} Deine Eingaben sind noch da.`;
    } finally {
      submitting = false;
      submitBtn.removeAttribute('aria-disabled');
    }
  });

  updateConditionals();
  updateCart();
  updateCounter();
  go(start, false);
}
