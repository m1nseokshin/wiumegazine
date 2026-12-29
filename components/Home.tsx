'use client';
// 홈: 브랜드 인트로 영상(화면 가득 → 스크롤하면 카드로, 반복 재생) → 벤토(우리 콘텐츠 장면이 타일마다 반복) → 한 줄 소개 → 채널 바로가기(인스타·틱톡·유튜브) → 문의 메일.
// 브랜드 설명은 /about(BrandIdentity)에 둔다. 2026-12-04 사이트를 두 페이지로 나눔.
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { useReducedMotion } from './reducedMotion';
import { useEffect, useRef, useState } from 'react';
import { Reveal, SplitLines } from './motion';
import { Symbol } from './brand';
import ChannelIcon from './ChannelIcon';
import Bento from './Bento';
import { Arrow, ButtonLink, CopyButton, btn, btnRow } from './Button';
import MotionToggle, { usePaused } from './MotionToggle';
import { CHANNELS, CONTACT_EMAIL, INTRO_VIDEO, INTRO_VIDEO_DARK } from './site';
import h from './home.module.css';

/* ── 인트로 영상 칸 (seed-design.io 방식) ──
   처음엔 화면 전체를 채우고, 내리면 가운데 16:9 둥근 카드로 줄어든다. 줄어드는 동안 바깥은 옅은 회색으로 바뀌어 카드 경계가 드러난다.
   영상은 빈 바탕으로 시작·끝나서 칸 바탕도 같은 색(밝은 화면 흰색, 다크 #17171a. 영상도 두 벌이다). 데스크톱은 contain(잘리는 곳 없음), 모바일은 cover(빈 여백만 잘림). */
function IntroStage() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [vp, setVp] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    // 높이는 CSS와 같은 --vh에서 읽는다(layout.tsx). 앱 안 브라우저의 주소줄이 접혀도 칸 크기가 바뀌지 않는다
    const read = () => {
      const w = window.innerWidth, h = Math.round((parseFloat(document.documentElement.style.getPropertyValue('--vh')) || window.innerHeight / 100) * 100);
      setVp(v => (v.w === w && v.h === h ? v : { w, h }));
    };
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const sp = useSpring(scrollYProgress, { stiffness: 220, damping: 34, mass: 0.3 });
  const still = useMotionValue(1);
  const p = reduce ? still : sp;

  // 데스크톱: 화면 가득 → 좌우 여백을 둔 16:9 카드(최대 1200px, 위아래도 화면 안).
  // 모바일(세로 화면): 16:9를 그대로 넣으면 로고가 손톱만 해져서, 영상을 화면보다 크게 채우고(cover, 잘리는 건 빈 흰 여백뿐)
  //   시작 칸은 폭 × 1.05배 높이(로고가 화면 폭의 8할쯤), 끝 카드는 정사각형으로 줄인다.
  const mobile = vp.w < 768;
  const margin = mobile ? 20 : vp.w < 1280 ? 40 : 64;
  let cw = Math.min(1200, vp.w - margin * 2);
  let ch = mobile ? cw : (cw * 9) / 16;
  const maxH = vp.h - 176;
  if (!mobile && ch > maxH) { ch = maxH; cw = (ch * 16) / 9; }
  const sw = vp.w;
  const sh = mobile ? Math.min(vp.h, vp.w * 1.05) : vp.h;

  const width = useTransform(p, [0, 0.8], [sw, cw]);
  const height = useTransform(p, [0, 0.8], [sh, ch]);
  const radius = useTransform(p, [0, 0.8], [0, mobile ? 24 : 32]);
  const shadow = useTransform(p, [0, 0.8], ['0 0px 0px -40px rgba(0,0,0,0)', '0 40px 90px -40px rgba(0,30,90,0.28)']);
  const backdrop = useTransform(p, [0.05, 0.7], [0, 1]);
  // 영상 한 편에 '흰 화면 → 파란 원이 위에서 커지며 뿅 → 원본 인트로 → 흰 화면'이 다 들어 있어 그대로 반복 재생하면 매번 뿅부터 나온다.
  // 동작 줄이기 설정이면 재생하지 않고 원이 자리 잡은 장면(1초)에 멈춰 둔다.
  const still1s = (e: React.SyntheticEvent<HTMLVideoElement>) => { if (reduce) e.currentTarget.currentTime = 1; };

  // 처음에는 <source media>가 시스템 설정에 맞는 영상을 고른다. 헤더 버튼으로 화면 색을 바꿨으면 여기서 맞춰 끼우고, 보던 자리에서 이어 재생한다.
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const root = document.documentElement, v = video.current;
    if (!v) return;
    const sync = () => {
      const want = root.dataset.theme === 'dark' ? INTRO_VIDEO_DARK : INTRO_VIDEO;
      const now = v.currentSrc ? new URL(v.currentSrc).pathname : matchMedia('(prefers-color-scheme: dark)').matches ? INTRO_VIDEO_DARK : INTRO_VIDEO;
      if (now === want) return;
      const at = v.currentTime, stopped = v.paused; v.src = want; v.currentTime = at;
      if (stopped) v.pause(); // 멈춰 둔 채로 색만 바꿨으면 그대로 멈춰 있게
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  const paused = usePaused();
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reduce) { v.pause(); if (v.readyState > 1) v.currentTime = 1; return; }   // 원이 자리 잡은 장면에 멈춰 둔다
    if (paused) v.pause(); else v.play().catch(() => {});
  }, [paused, reduce]);

  return (
    <section ref={ref} className={h.hero} aria-label="WIU 인트로">
      <div className={h.heroSticky}>
        <motion.div className={h.heroBg} style={{ opacity: backdrop }} aria-hidden />
        <motion.div className={h.stage} style={{ width, height, borderRadius: radius, boxShadow: shadow }}>
          {INTRO_VIDEO
            ? <video ref={video} onLoadedData={still1s} className={h.video} autoPlay={!reduce} loop={!reduce} muted playsInline preload="auto" aria-label="WIU 브랜드 인트로 영상">
                <source src={INTRO_VIDEO_DARK} media="(prefers-color-scheme: dark)" type="video/mp4" />
                <source src={INTRO_VIDEO} type="video/mp4" />
              </video>
            : <div className={h.slot}><span>브랜드 인트로 영상이 들어갈 자리</span></div>}
        </motion.div>
        <MotionToggle className={h.pause} />
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className={h.intro}>
      <p className={h.kicker}>WIU Magazine</p>
      <SplitLines as="h1" className={h.title} text={'대학으로 가는 길을\n함께 정리해요'} />
      <Reveal delay={0.15}>
        <p className={h.lead}>WIU(Way Into University)는 입시를 준비하는 사람들을 위한 매거진이에요. 흩어진 경쟁률과 <span className="nowrap">입결(합격생 성적)</span>을 모아, 비교할 수 있는 기준으로 정리해요. 카드뉴스는 인스타그램에서, 영상은 유튜브와 틱톡에서도 볼 수 있어요.</p>
      </Reveal>
      <Reveal delay={0.25}>
        <div className={h.more}><ButtonLink href="/about" arrow>브랜드 이야기 보기</ButtonLink></div>
      </Reveal>
    </section>
  );
}

function Channels() {
  return (
    <section id="channels" className={h.section}>
      <header className={h.head}>
        <SplitLines as="h2" className={h.h2} text={'어디서든\nWIU를 만나요'} />
      </header>
      <div className={h.cards}>
        {CHANNELS.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.08}>
            <a href={c.href} target="_blank" rel="noreferrer" className={h.card} data-ch={c.id}>
              <span className={h.cardIcon}><ChannelIcon id={c.id} size={30} /></span>
              <span className={h.cardName}>{c.name}</span>
              <span className={h.cardHandle}>{c.handle}</span>
              <span className={h.cardDesc}>{c.desc}</span>
              <Arrow out size={24} className={h.cardArrow} />
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [blocked, setBlocked] = useState(false);   // 복사가 막힌 브라우저면 직접 복사하는 길을 알려 준다
  return (
    <section id="contact" className={h.contact}>
      <Reveal><Symbol size={72} tone="tile" /></Reveal>
      <SplitLines as="h2" className={h.h2} text={'제안과 제보는\n메일로 보내 주세요'} />
      <Reveal delay={0.1}><p className={h.contactNote}>광고나 제휴, 보고 싶은 주제, 틀린 내용이 있으면 알려 주세요.</p></Reveal>
      <Reveal delay={0.15}><a className={`num ${h.email}`} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></Reveal>
      <Reveal delay={0.2}>
        <div className={`${btnRow} ${h.actions}`}>
          <a className={btn('fill')} href={`mailto:${CONTACT_EMAIL}`}>메일 쓰기</a>
          <CopyButton text={CONTACT_EMAIL} label="주소 복사하기" done="복사했어요" onFail={setBlocked} />
        </div>
        <p className={h.copyHelp} role="status">{blocked ? '이 브라우저에서는 복사가 막혀 있어요. 위 주소를 선택해서 복사할 수 있어요.' : ''}</p>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <div className={h.page}>
      {/* 배경색이 바뀌는 곳은 위 구역의 아래 모서리만 둥글게 깎아 다음 색 위에 얹는다(seed-design 방식) */}
      <div className={h.upper}>
        <IntroStage />
        <div className={h.wrap}>
          <Bento />
          <Intro />
          <Channels />
        </div>
      </div>
      <Contact />
    </div>
  );
}
