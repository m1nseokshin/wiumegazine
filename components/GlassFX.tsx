'use client';
// 리퀴드 글래스(.lg) 보조 스크립트. Apple Liquid Glass 원칙을 웹으로 옮긴다:
//   ① 굴절: 가장자리에서 뒤 내용이 렌즈처럼 휘어 보인다. 요소 크기마다 변위 지도(SVG feDisplacementMap)를 만들어
//      backdrop-filter에 건다. backdrop-filter: url()은 크로미움만 지원해서 그 외 브라우저는 흐림·반사광만 쓴다.
//   ② 반응: 포인터 위치를 --mx/--my로 넘겨 반사광이 손가락을 따라온다(globals.css의 .lg).
//   '투명도 줄이기'를 켠 사용자에게는 굴절을 끈다.
import { useEffect } from 'react';

const NS = 'http://www.w3.org/2000/svg';

// 가장자리일수록 R(가로)·G(세로)가 0 또는 1로 치우치고, 안쪽은 0.5(움직임 없음)인 지도
function mapURI(w: number, h: number, r: number, edge: number) {
  const inset = edge * 0.5;
  const svg = `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<defs><linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>`
    + `<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>`
    + `<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(edge / 2.4).toFixed(1)}"/></filter></defs>`
    + `<rect width="${w}" height="${h}" fill="#000"/>`
    + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>`
    + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>`
    + `<rect x="${inset}" y="${inset}" width="${Math.max(0, w - inset * 2)}" height="${Math.max(0, h - inset * 2)}" rx="${Math.max(0, r - inset)}" fill="rgb(128,128,128)" filter="url(#b)"/>`
    + `</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export default function GlassFX() {
  useEffect(() => {
    const root = document.documentElement;
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.lg') as HTMLElement | null;
      if (!el) return;
      const b = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`);
    };
    document.addEventListener('pointermove', move, { passive: true });

    type UAData = { brands?: { brand: string }[] };
    const chromium = !!(navigator as Navigator & { userAgentData?: UAData }).userAgentData?.brands?.some(b => /Chromium/i.test(b.brand));
    const lowTransparency = matchMedia('(prefers-reduced-transparency: reduce)').matches;
    if (!chromium || lowTransparency) return () => document.removeEventListener('pointermove', move);

    root.dataset.lg = 'refract';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const defs = document.createElementNS(NS, 'defs');
    svg.appendChild(defs); document.body.appendChild(svg);

    let seq = 0;
    const ids = new WeakMap<Element, string>();
    const sizes = new WeakMap<Element, string>();
    const queue = new Set<HTMLElement>();
    let raf = 0;
    const build = (el: HTMLElement) => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const cs = getComputedStyle(el);
      const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, h / 2, w / 2);
      const key = `${w}x${h}x${r}`;
      if (sizes.get(el) === key) return;
      sizes.set(el, key);
      const refract = parseFloat(cs.getPropertyValue('--lg-refract')) || 26;
      const edge = Math.min(h / 2, w / 2, Math.max(10, Math.min(w, h) * 0.32));
      let id = ids.get(el);
      if (!id) { id = `lg-${seq++}`; ids.set(el, id); }
      let f = defs.querySelector<SVGFilterElement>(`#${id}`);
      if (!f) { f = document.createElementNS(NS, 'filter') as SVGFilterElement; f.id = id; defs.appendChild(f); }
      f.setAttribute('filterUnits', 'userSpaceOnUse');
      f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', String(w)); f.setAttribute('height', String(h));
      f.setAttribute('color-interpolation-filters', 'sRGB');
      // 음수 배율: 가장자리가 안쪽 내용을 끌어와 렌즈처럼 부풀어 보인다(바깥의 빈 영역을 읽지 않는다)
      f.innerHTML = `<feImage href="${mapURI(w, h, r, edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
        + `<feDisplacementMap in="SourceGraphic" in2="m" scale="${-refract}" xChannelSelector="R" yChannelSelector="G"/>`;
      el.style.setProperty('--lg-filter', `url(#${id})`);
    };
    const flush = () => { raf = 0; queue.forEach(build); queue.clear(); };
    const ro = new ResizeObserver(entries => {
      for (const e of entries) queue.add(e.target as HTMLElement);
      if (!raf) raf = requestAnimationFrame(flush);
    });
    const seen = new WeakSet<Element>();
    const scan = () => document.querySelectorAll<HTMLElement>('.lg').forEach(el => { if (!seen.has(el)) { seen.add(el); ro.observe(el); } });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener('pointermove', move);
      mo.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); svg.remove(); delete root.dataset.lg;
    };
  }, []);
  return null;
}
