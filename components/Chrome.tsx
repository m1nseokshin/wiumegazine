'use client';
// 사이트 머리(로고·페이지 메뉴·테마)와 꼬리. 2026-12-04: 홈(소개·채널·문의)과 About(브랜드) 두 페이지.
// 2026-12-07 모바일(767px 이하): 바 없이 투명, 왼쪽 로고 + 오른쪽 문의·햄버거 아이콘. 메뉴는 화면 전체로 펼친다.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import c from './chrome.module.css';
import ChannelIcon from './ChannelIcon';
import { LogoMark } from './brand';
import { toTop } from './SmoothScroll';
import { CHANNELS, CONTACT_EMAIL, asset } from './site';

const MENU = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' }
] as const;

// 페이지 링크. 이미 그 페이지에 있으면 맨 위로 올라간다(로고·메뉴·꼬리 로고 공통).
function PageLink({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const here = (usePathname().replace(/\/$/, '') || '/') === href;
  return <Link href={href} {...rest} onClick={e => {
    onClick?.(e);
    if (!here || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // 새 탭으로 여는 누르기는 그대로 둔다
    e.preventDefault();
    if (location.hash) history.replaceState(null, '', location.pathname);
    toTop();
  }} />;
}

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
  // 스크롤마다 위치를 직접 잰다(IntersectionObserver는 앵커 이동처럼 한 번에 멀리 뛰면 지나간 걸 놓친다).
  const trigger = useRef<HTMLElement | null>(null);
  const check = () => setScrolled(trigger.current ? trigger.current.getBoundingClientRect().top <= HEADER_H : window.scrollY > 8);
  useEffect(() => {
    trigger.current = document.getElementById('hdr-trigger');
    check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);   // 페이지를 옮기면 전환 표시를 다시 찾는다
  // 모바일: 내릴 때 숨고 올릴 때 다시 나타난다(바가 투명해서 내용과 겹치지 않게). 맨 위 80px 안에서는 늘 보인다.
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY, d = y - lastY.current;
      if (y < 80) setHidden(false);
      else if (d > 6) setHidden(true);
      else if (d < -6) setHidden(false);
      if (Math.abs(d) > 6 || y < 80) lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useMotionValueEvent(scrollY, 'change', check);

  // 모바일 메뉴: Esc·링크·페이지 이동으로 닫고, 열린 동안 뒤 화면 스크롤을 막고, 닫히면 메뉴 버튼으로 초점을 돌린다
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) { if (wasOpen.current) menuBtn.current?.focus(); wasOpen.current = false; return; }
    wasOpen.current = true;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const mq = window.matchMedia('(min-width: 768px)');
    const onMq = () => { if (mq.matches) setOpen(false); };
    window.addEventListener('keydown', onKey); mq.addEventListener('change', onMq);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); mq.removeEventListener('change', onMq); };
  }, [open]);

  return (
    <header className={`${c.header} ${scrolled ? c.scrolled : ''} ${open ? c.menuOpen : ''} ${hidden && !open ? c.mHidden : ''}`}>
      <div className={c.bar}>
        <div className={c.in}>
          <PageLink href="/" className={c.logo} aria-label="WIU Magazine 홈" onClick={() => setOpen(false)}><LogoMark height={20} color="var(--accent)" title="WIU" /><span className={c.logoTxt}>WIU Magazine</span></PageLink>
          <nav className={c.nav} aria-label="페이지">
            {MENU.map(x => <PageLink key={x.href} href={x.href} aria-current={(pathname.replace(/\/$/, '') || '/') === x.href ? 'page' : undefined}>{x.label}</PageLink>)}
          </nav>
          <div className={c.tools}>
            <a className={c.lang} href={asset('/#contact')}>문의</a>
            <ThemeToggle />
          </div>
          {/* 모바일(767px 이하): 바 없이 투명, 오른쪽에 문의·메뉴 아이콘만 */}
          <div className={c.mTools}>
            <a className={c.mIcon} href={asset('/#contact')} aria-label="문의" title="문의">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></svg>
            </a>
            <button ref={menuBtn} className={c.mIcon} onClick={() => setOpen(o => !o)} aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open} aria-controls="m-menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <motion.path initial={false} animate={open ? { d: 'M6 6 18 18' } : { d: 'M4 7h16' }} transition={{ duration: 0.25 }} />
                <motion.path initial={false} animate={open ? { opacity: 0 } : { opacity: 1 }} d="M4 12h16" transition={{ duration: 0.15 }} />
                <motion.path initial={false} animate={open ? { d: 'M6 18 18 6' } : { d: 'M4 17h16' }} transition={{ duration: 0.25 }} />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="m-menu" className={c.mMenu} role="dialog" aria-modal="true" aria-label="메뉴"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <nav className={c.mNav} aria-label="페이지">
              {MENU.map((x, i) => (
                <motion.div key={x.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06, type: 'spring', stiffness: 380, damping: 30 }}>
                  <PageLink href={x.href} onClick={() => setOpen(false)} aria-current={(pathname.replace(/\/$/, '') || '/') === x.href ? 'page' : undefined}>{x.label}</PageLink>
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.17, type: 'spring', stiffness: 380, damping: 30 }}>
                <a href={asset('/#contact')} onClick={() => setOpen(false)}>문의</a>
              </motion.div>
            </nav>
            <motion.div className={c.mFoot} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
              <div className={c.mCh}>
                {CHANNELS.map(ch => <a key={ch.id} href={ch.href} target="_blank" rel="noreferrer" aria-label={ch.name}><ChannelIcon id={ch.id} size={20} /></a>)}
              </div>
              <ThemeToggle />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={`wrap ${c.footer}`}>
      <div className={c.footTop}>
        <PageLink href="/" className={c.footLogo} aria-label="WIU Magazine 홈"><LogoMark height={18} color="var(--accent)" title="WIU" /></PageLink>
        <div className={c.footCh}>
          {CHANNELS.map(ch => (
            <a key={ch.id} href={ch.href} target="_blank" rel="noreferrer" aria-label={ch.name} title={ch.name}><ChannelIcon id={ch.id} size={20} /></a>
          ))}
        </div>
      </div>
      <a className={c.footMail} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <small className={c.footCopy}>© 2026 WIU Magazine. All rights reserved.</small>
    </footer>
  );
}
