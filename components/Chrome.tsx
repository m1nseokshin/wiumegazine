'use client';
// 사이트 머리(로고·카테고리·검색·언어·테마)와 꼬리. eyesmag처럼 한 줄 헤더에 카테고리와 도구를 나란히 둔다.
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { posts, SERIES, fmtDate } from '@/lib/content';
import { useI18n, usePostText } from '@/lib/i18n';
import Thumb from './Thumb';
import c from './chrome.module.css';

const IG = 'https://www.instagram.com/wiumagazine/';
const SERIES_EN: Record<string, string> = { top10: 'Top 10', versus: 'Match-ups', tier: 'Regional Tiers', issue: 'Issues', all: 'All' };
export function useSeriesName() {
  const { lang } = useI18n();
  return (id: string) => (lang === 'en' ? SERIES_EN[id] : SERIES.find(s => s.id === id)?.label) ?? id;
}

function ThemeToggle() {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  const toggle = () => {
    const next = !dark; setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try { localStorage.setItem('wiu-theme', next ? 'dark' : 'light'); } catch {}
  };
  return (
    <button className={c.icon} onClick={toggle} aria-label={dark ? t('themeLight') : t('themeDark')} title={dark ? t('themeLight') : t('themeDark')}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg key={dark ? 'sun' : 'moon'} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
          {dark ? (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>) : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}

function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return <button className={c.lang} onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')} aria-label={lang === 'ko' ? 'Switch to English' : '한국어로 보기'}>{t('lang')}</button>;
}

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

// 검색: 아이콘 버튼을 누르면 헤더 위에서 패널이 부드럽게 내려온다(애플 방식).
// 제목·키커·부제·캡션·해시태그를 한/영 모두에서 찾는다. '/' 로 열고 Esc로 닫는다. ↑↓ Enter로 이동.
function Search() {
  const { t, lang } = useI18n();
  const pt = usePostText();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const index = useMemo(() => posts.map(p => ({ p, hay: (p.kicker + ' ' + p.title + ' ' + p.sub + ' ' + p.caption + ' ' + p.hashtags.join(' ')).toLowerCase() })), []);
  const res = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    const words = k.split(/\s+/);
    return index.filter(({ p, hay }) => { const en = pt(p); const h = hay + ' ' + (en.kicker + ' ' + en.title + ' ' + en.sub).toLowerCase(); return words.every(w => h.includes(w)); }).slice(0, 8).map(x => x.p);
  }, [q, index, pt]);

  // '/' 로 열기 (입력 중일 때는 통과)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  // 열리면 입력에 포커스, 배경 스크롤 잠금
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => ref.current?.focus());
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { cancelAnimationFrame(id); document.body.style.overflow = prev; };
  }, [open]);

  const close = () => { setOpen(false); setQ(''); setSel(0); };
  const go = (slug: string) => { close(); router.push(`/story/${slug}/`); };

  return (
    <>
      <button className={c.icon} onClick={() => setOpen(true)} aria-label={t('search')} title={t('search')} aria-expanded={open}>
        <SearchIcon />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div className={c.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <motion.div className={c.scrim} onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} aria-hidden />
            <motion.div className={c.panel} role="search"
              initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.9 }}>
              <div className={`wrap ${c.panelIn}`}>
                <div className={c.field}>
                  <SearchIcon />
                  <input ref={ref} value={q} placeholder={t('search')} aria-label={t('search')}
                    onChange={e => { setQ(e.target.value); setSel(0); }}
                    onKeyDown={e => {
                      if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, res.length - 1)); }
                      if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
                      if (e.key === 'Enter' && res[sel]) go(res[sel].slug);
                      if (e.key === 'Escape') { e.preventDefault(); close(); }
                    }} />
                  {/* 닫기 버튼. Esc 키로 닫히는 동작은 그대로 둔다(위 onKeyDown·전역 keydown). */}
                  <button type="button" className={c.close} onClick={close} aria-label={lang === 'en' ? 'Close search' : '검색 닫기'} title="Esc">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {q.trim() ? (
                    <motion.div className={c.results} key="res"
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
                      <div className={c.resHead}>{t('results')} {res.length}</div>
                      {res.length ? res.map((p, i) => { const x = pt(p); return (
                        <button key={p.slug} className={`${c.res} ${i === sel ? c.on : ''}`} onMouseDown={() => go(p.slug)} onMouseEnter={() => setSel(i)}>
                          <Thumb p={p} size="sm" />
                          <span className={c.resTxt}>
                            <span className={c.resK}>{x.kicker}</span>
                            <span className={c.resT}>{x.title}</span>
                          </span>
                          <span className={c.resD}>{fmtDate(p.date)}</span>
                        </button>); }) : <div className={c.empty}>{t('searchEmpty')}</div>}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

const HEADER_H = 68;   // 붙어 있을 때 헤더 높이(chrome.module.css의 .in과 같은 값)

// 상단 메뉴. 기사 전체 목록과 연재 필터는 뉴스에 있다.
const MENU = [
  { href: '/', key: 'navHome' },
  { href: '/about/', key: 'navAbout' },
  { href: '/news/', key: 'navNews' },
  { href: '/calendar/', key: 'navCalendar' }
] as const;

export function Header() {
  const { t } = useI18n();
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  // 전환 지점: 페이지가 #hdr-trigger를 두면(소개 페이지의 타이틀 시퀀스) 그 표시가
  // 헤더를 지나갈 때 바 형태로 바뀐다. 표시가 없는 페이지는 조금만 내려도 바뀐다.
  const hasTrigger = useRef(false);
  useEffect(() => {
    const el = document.getElementById('hdr-trigger');
    hasTrigger.current = !!el;
    if (!el) { setScrolled(window.scrollY > 8); return; }
    // 표시가 헤더 아래쪽 선(HEADER_H)에 닿는 순간 바뀐다 — '본문이 헤더에 닿을 때'와 같은 지점이다.
    setScrolled(el.getBoundingClientRect().top <= HEADER_H);
    const io = new IntersectionObserver(([e]) => setScrolled(e.boundingClientRect.top <= HEADER_H),
      { rootMargin: `-${HEADER_H}px 0px 0px 0px`, threshold: [0, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);
  useMotionValueEvent(scrollY, 'change', v => { if (!hasTrigger.current) setScrolled(v > 8); });

  return (
    <header className={`${c.header} ${scrolled ? c.scrolled : ''}`}>
      <div className={c.bar}>
      <div className={c.in}>
        <Link href="/" className={c.logo} aria-label="WIU MAGAZINE"><i />WIU<span className={c.logoTxt}>MAGAZINE</span></Link>
        <nav className={c.nav} aria-label="Menu">
          {MENU.map(x => (
            <Link key={x.href} href={x.href} aria-current={pathname === x.href ? 'page' : undefined}>{t(x.key)}</Link>
          ))}
        </nav>
        <div className={c.tools}>
          <Search />
          <LangToggle />
          <ThemeToggle />
        </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className={`wrap ${c.footer}`}>
      <b>WIU MAGAZINE</b>
      <span>{t('tagline')} · <Link href="/about/" style={{ fontWeight: 700, color: 'var(--accent)' }}>{t('about')} →</Link> · <a href={IG} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Instagram ↗</a></span>
      <p>{t('footer1')}</p><p>{t('footer2')}</p>
    </footer>
  );
}
