'use client';
// 사이트 머리(로고·페이지 메뉴·테마)와 꼬리. 2026-12-04: 홈(소개·채널·문의)과 About(브랜드) 두 페이지.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import c from './chrome.module.css';
import ChannelIcon from './ChannelIcon';
import { CHANNELS, CONTACT_EMAIL } from './site';

const MENU = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' }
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
  const pathname = usePathname();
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
  }, [pathname]);   // 페이지를 옮기면 전환 표시를 다시 찾는다
  useMotionValueEvent(scrollY, 'change', v => { if (!hasTrigger.current) setScrolled(v > 8); });

  return (
    <header className={`${c.header} ${scrolled ? c.scrolled : ''}`}>
      <div className={c.bar}>
        <div className={c.in}>
          <Link href="/" className={c.logo} aria-label="WIU Magazine 홈"><i />WIU<span className={c.logoTxt}>Magazine</span></Link>
          <nav className={c.nav} aria-label="페이지">
            {MENU.map(x => <Link key={x.href} href={x.href} aria-current={(pathname.replace(/\/$/, '') || '/') === x.href ? 'page' : undefined}>{x.label}</Link>)}
          </nav>
          <div className={c.tools}>
            <a className={c.lang} href="/#contact">문의</a>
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
      <div className={c.footTop}>
        <b>WIU Magazine</b>
        <div className={c.footCh}>
          {CHANNELS.map(ch => (
            <a key={ch.id} href={ch.href} target="_blank" rel="noreferrer" aria-label={ch.name} title={ch.name}><ChannelIcon id={ch.id} size={20} /></a>
          ))}
        </div>
      </div>
      <span>Way In University · 대학으로 가는 길을 함께 정리하는 입시 매거진</span>
      <a className={c.footMail} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </footer>
  );
}
