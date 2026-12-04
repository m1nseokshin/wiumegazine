'use client';
// 홈: 브랜드 인트로 영상(자리만) → 한 줄 소개 → 채널 바로가기(인스타·틱톡·유튜브) → 문의 메일.
// 브랜드 설명은 /about(BrandIdentity)에 둔다. 2026-12-04 사이트를 두 페이지로 나눔.
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { Reveal, SplitLines } from './motion';
import { Symbol } from './brand';
import ChannelIcon from './ChannelIcon';
import { CHANNELS, CONTACT_EMAIL, INTRO_VIDEO } from './site';
import h from './home.module.css';

/* ── 인트로 영상 칸: 내리면 화면 가득한 칸이 둥근 카드로 물러난다 ── */
function IntroStage() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.9]);
  const radius = useTransform(scrollYProgress, [0, 1], reduce ? [28, 28] : [12, 40]);
  return (
    <section ref={ref} className={h.hero} aria-label="WIU 인트로">
      <motion.div className={h.stage} style={{ scale, borderRadius: radius }}>
        {INTRO_VIDEO
          ? <video className={h.video} src={INTRO_VIDEO} autoPlay={!reduce} muted playsInline preload="auto" aria-label="WIU 브랜드 인트로 영상" />
          : <div className={h.slot}><span>브랜드 인트로 영상이 들어갈 자리</span></div>}
      </motion.div>
    </section>
  );
}

function Intro() {
  return (
    <section className={h.intro}>
      <p className={h.kicker}>WIU Magazine</p>
      <SplitLines as="h1" className={h.title} text={'대학으로 가는 길을\n함께 정리해요'} />
      <Reveal delay={0.15}>
        <p className={h.lead}>WIU(Way Into University)는 입시를 준비하는 사람들을 위한 매거진이에요. 흩어진 경쟁률과 입결을 모아, 비교할 수 있는 기준으로 정리해요.</p>
      </Reveal>
      <Reveal delay={0.25}>
        <Link href="/about" className={`lg lg-tint ${h.more}`}>브랜드 이야기 보기 <span aria-hidden>→</span></Link>
      </Reveal>
    </section>
  );
}

function Channels() {
  return (
    <section id="channels" className={h.section}>
      <header className={h.head}>
        <p className={h.kicker}>채널</p>
        <SplitLines as="h2" className={h.h2} text={'어디서든\nWIU를 만나요'} />
      </header>
      <div className={h.cards}>
        {CHANNELS.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.08}>
            <motion.a href={c.href} target="_blank" rel="noreferrer" className={h.card} data-ch={c.id} whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 320, damping: 24 }}>
              <span className={h.cardIcon}><ChannelIcon id={c.id} size={30} /></span>
              <span className={h.cardName}>{c.name}</span>
              <span className={h.cardHandle}>{c.handle}</span>
              <span className={h.cardDesc}>{c.desc}</span>
              <span className={h.cardArrow} aria-hidden>↗</span>
            </motion.a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(CONTACT_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* 복사 권한이 없으면 메일 쓰기 버튼을 쓴다 */ }
  };
  return (
    <section id="contact" className={h.contact}>
      <Reveal><Symbol size={72} tone="tile" /></Reveal>
      <p className={h.kicker}>문의</p>
      <SplitLines as="h2" className={h.h2} text={'제안과 제보는\n메일로 보내 주세요'} />
      <Reveal delay={0.1}><p className={h.contactNote}>광고·제휴 제안, 다뤄 줬으면 하는 주제, 잘못된 정보 정정 요청 모두 받아요.</p></Reveal>
      <Reveal delay={0.15}>
        <button className={`lg ${h.email}`} onClick={copy} aria-label={`${CONTACT_EMAIL} 주소 복사`}>
          <span className="num">{CONTACT_EMAIL}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.em key={copied ? 'ok' : 'idle'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              {copied ? '복사했어요' : '눌러서 복사'}
            </motion.em>
          </AnimatePresence>
        </button>
      </Reveal>
      <Reveal delay={0.2}><a className={`lg lg-tint ${h.mail}`} href={`mailto:${CONTACT_EMAIL}`}>메일 쓰기</a></Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <div className={h.page}>
      <IntroStage />
      <div className={h.wrap}>
        <Intro />
        <Channels />
      </div>
      <Contact />
    </div>
  );
}
