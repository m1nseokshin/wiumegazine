'use client';
// 사이트 머리(로고·섹션 바로가기·테마)와 꼬리. 2026-11-30: 기사는 웹에 올리지 않고 브랜드 소개만 둔다.
import Link from 'next/link';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import c from './chrome.module.css';

const IG = 'https://www.instagram.com/wiumagazine/';
// 페이지 섹션(components/BrandIdentity.tsx의 id)
const MENU = [
  { href: '#about', label: 'WIU' },
  { href: '#people', label: '사람' },
  { href: '#origin', label: '조형' },
  { href: '#logo', label: '로고' },
  { href: '#grid', label: '그리드' },
  { href: '#color', label: '컬러' },
  { href: '#type', label: '타이포' },
  { href: '#motion', label: '모션' }
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  const toggle = () => {
    const next = !dark; setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try { localStorage.setItem('wiu-theme', next ? 'dark' : 'light'); } catch {}
  };
  const label = dark ? '밝은 화면으로' : '어두운 화면으로';
  return (
    <button className={c.icon} onClick={toggle} aria-label={label} title={label}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg key={dark ? 'sun' : 'moon'} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
          {dark ? (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>) : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}

const HEADER_H = 68;   // 붙어 있을 때 헤더 높이(chrome.module.css의 .in과 같은 값)

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  // 페이지가 #hdr-trigger를 두면 그 표시가 헤더를 지나갈 때 바 형태로 바뀐다. 없으면 조금만 내려도 바뀐다.
  const hasTrigger = useRef(false);
  useEffect(() => {
    const el = document.getElementById('hdr-trigger');
    hasTrigger.current = !!el;
    if (!el) { setScrolled(window.scrollY > 8); return; }
    setScrolled(el.getBoundingClientRect().top <= HEADER_H);
    const io = new IntersectionObserver(([e]) => setScrolled(e.boundingClientRect.top <= HEADER_H),
      { rootMargin: `-${HEADER_H}px 0px 0px 0px`, threshold: [0, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useMotionValueEvent(scrollY, 'change', v => { if (!hasTrigger.current) setScrolled(v > 8); });

  return (
    <header className={`${c.header} ${scrolled ? c.scrolled : ''}`}>
      <div className={c.bar}>
        <div className={c.in}>
          <Link href="/" className={c.logo} aria-label="WIU"><i />WIU<span className={c.logoTxt}>BRAND</span></Link>
          <nav className={c.nav} aria-label="섹션">
            {MENU.map(x => <a key={x.href} href={x.href}>{x.label}</a>)}
          </nav>
          <div className={c.tools}>
            <a className={c.lang} href={IG} target="_blank" rel="noreferrer">Instagram ↗</a>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={`wrap ${c.footer}`}>
      <b>WIU</b>
      <span>Way In University · 대학으로 가는 길을 여는 입시 매거진 · <a href={IG} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: 'var(--accent)' }}>Instagram ↗</a></span>
      <p>이 사이트는 WIU 브랜드 아이덴티티를 소개해요. 콘텐츠는 인스타그램에서 볼 수 있어요.</p>
    </footer>
  );
}
