'use client';
// 소개 페이지. 스크롤 위치에 모션을 묶었다(scroll-scrubbed): 되감으면 되돌아간다.
//   ⓞ 타이틀 시퀀스 — 전체화면에서 재생되고 내리면 줄며 사라진다(components/Film.tsx)
//   ① 선언 — 단어가 스크롤에 따라 하나씩 진해진다
//   ② 원칙 — 카드가 겹겹이 쌓이며 앞 카드는 뒤로 물러난다
//   ③ 만드는 법 — 세로 스크롤을 가로 이동으로 바꾼 파이프라인 5단계
//   ④ 지금까지 — 숫자 카운트업 · 연재 · 인스타그램
// '동작 줄이기' 설정이면 스크롤 연출 없이 최종 상태를 보여 준다.
import Link from 'next/link';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import stats from '@/content/stats.json';
import { posts, SERIES } from '@/lib/content';
import { useI18n, usePostText } from '@/lib/i18n';
import { useSeriesName } from './Chrome';
import { CountUp, EASE, useEnter } from './motion';
import Film from './Film';
import TextMotions from './TextMotions';
import a from './about.module.css';

const IG = 'https://www.instagram.com/wiumagazine/';


const T = {
  ko: {
    kicker: 'ABOUT', manifesto: '대학으로 가는 길은 모두 달라요. 그래서 WIU는 정답 대신 정확한 숫자를 드려요. 고르는 건 언제나 여러분이에요.'.split(' '),
    scroll: '스크롤해서 읽기',
    prinK: '철학', prinT: 'WIU가\n믿는 것',
    principles: [
      { h: '모든 수험생의 편에 서요', p: '어느 지역에서 어느 학교를 다니는지, 지금 성적이 얼마인지로 줄 세우지 않아요. 대학에 가려는 사람이라면 누구에게나 같은 정보를 같은 속도로 전해요.' },
      { h: '권하지 않고, 보여 줘요', p: '어느 대학이 더 좋다고 말하지 않아요. 숫자를 있는 그대로 두고 나란히 놓을 뿐이에요. 무엇을 고를지는 읽는 사람이 정해요.' },
      { h: '가장 빠르게, 그리고 틀리지 않게', p: '경쟁률이 올라오면 그날 정리해요. 대신 1차 출처에서 확인되지 않은 숫자는 하나도 올리지 않아요. 빠른 것보다 맞는 것이 먼저예요.' },
      { h: '숫자로 겁주지 않아요', p: '경쟁률은 합격 난이도가 아니에요. 622대 1 옆에는 언제나 몇 명을 뽑고 몇 명이 지원했는지를 같이 적어, 그 숫자가 어디서 왔는지 보이게 해요.' }
    ],
    howK: '만드는 법', howT: '한 편이 나오기까지',
    steps: [
      { h: '원문 모으기', p: `${stats.universities ?? 184}개 대학의 2027 수시 경쟁률 페이지와 모집요강을 원문 그대로 저장해요.` },
      { h: '원문 대조', p: '뽑은 숫자를 원문 문자열과 다시 맞춰 봐요. 사람 눈이 아니라 코드가 확인해요.' },
      { h: '카드 디자인', p: '같은 디자인 시스템으로 카드를 그리고, 대학 엠블럼은 실제 마크 크기로 시각 보정해요.' },
      { h: '모션', p: '릴스는 숫자가 올라가고 표가 차례로 드러나는 10초 영상으로 만들어요.' },
      { h: '매거진', p: '인스타그램 카드와 같은 데이터로 이 사이트를 만들어요. 새 이야기가 나오면 여기에도 바로 올라와요.' }
    ],
    nowK: '지금까지', nowT: '숫자로 본 WIU',
    counters: [['stories', '편의 이야기'], ['universities', '개 대학 경쟁률 조사'], ['emblems', '개 대학 엠블럼'], ['series', '개 연재']] as const,
    seriesT: '연재', ctaT: '가장 빠른 소식은\n인스타그램에서', ctaIg: '인스타그램 팔로우', ctaRead: '최신 기사 읽기'
  },
  en: {
    kicker: 'ABOUT', manifesto: 'Every road to university is different. So WIU gives you accurate numbers, not answers. The choice is always yours.'.split(' '),
    scroll: 'Scroll to read',
    prinK: 'Philosophy', prinT: 'What WIU\nbelieves',
    principles: [
      { h: 'On every applicant’s side', p: 'Where you live, which school you attend, what your grades are right now — none of it changes what you get from us. Everyone aiming for university gets the same information at the same speed.' },
      { h: 'We show, we do not recommend', p: 'We never say one university is better. We put the numbers side by side and leave them as they are. The choice is yours.' },
      { h: 'As fast as possible, and not wrong', p: 'When ratios land, we publish the same day. But we print nothing we cannot check against a primary source. Being right comes before being first.' },
      { h: 'No scaring you with numbers', p: 'A ratio is not the difficulty of getting in. Next to 622 to 1 we always print how many seats there were and how many applied, so you can see where the number came from.' }
    ],
    howK: 'How we make it', howT: 'From source to story',
    steps: [
      { h: 'Collect', p: `We save the 2027 early-admission ratio pages of ${stats.universities ?? 184} universities, untouched.` },
      { h: 'Verify', p: 'Every extracted number is matched against the original text — by code, not by eye.' },
      { h: 'Design', p: 'One design system for every card, with university emblems optically sized by their actual marks.' },
      { h: 'Motion', p: 'Reels become 10-second films where numbers count up and tables reveal row by row.' },
      { h: 'Magazine', p: 'This site is built from the same data as the Instagram cards, so new stories land here too.' }
    ],
    nowK: 'So far', nowT: 'WIU in numbers',
    counters: [['stories', 'stories'], ['universities', 'universities surveyed'], ['emblems', 'university emblems'], ['series', 'series']] as const,
    seriesT: 'Series', ctaT: 'The fastest news\nis on Instagram', ctaIg: 'Follow on Instagram', ctaRead: 'Read the latest'
  }
};

// ① 선언: 단어마다 스크롤 구간을 나눠 흐림 → 진함
function Word({ p, range, children }: { p: MotionValue<number>; range: [number, number]; children: string }) {
  const o = useTransform(p, range, [0.14, 1]);
  const y = useTransform(p, range, [8, 0]);
  return <motion.span style={{ opacity: o, y, display: 'inline-block', marginRight: '0.26em' }}>{children}</motion.span>;
}
function Manifesto({ words, kicker, hint }: { words: readonly string[]; kicker: string; hint: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const hintO = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const n = words.length;
  return (
    <section ref={ref} className={a.manifesto}>
      <div className={a.sticky}>
        <div className="wrap">
          <div className={a.kicker}>{kicker}</div>
          <p className={a.bigText}>
            {words.map((w, i) => <Word key={i} p={scrollYProgress} range={[0.05 + (i / n) * 0.8, 0.05 + ((i + 1) / n) * 0.8]}>{w}</Word>)}
          </p>
          <motion.div className={a.hint} style={{ opacity: hintO }}>{hint} ↓</motion.div>
        </div>
      </div>
    </section>
  );
}

// ② 원칙: 쌓이는 카드. 다음 카드가 올라오면 앞 카드는 작아지고 흐려진다.
function StackCard({ i, n, p, h, body }: { i: number; n: number; p: MotionValue<number>; h: string; body: string }) {
  const start = i / n, end = 1;
  const scale = useTransform(p, [start, end], [1, 1 - (n - i) * 0.035]);
  // 뒤로 물러난 카드는 내용만 흐리게(카드 바탕은 불투명 — 겹친 글자가 비치지 않게)
  const dim = useTransform(p, [start + 1 / n, end], [1, 0.35]);
  return (
    <div className={a.stackItem} style={{ top: `calc(12vh + ${i * 22}px)` }}>
      <motion.div className={a.card} style={{ scale }}>
        <motion.div style={{ opacity: i < n - 1 ? dim : 1, display: 'grid', gap: 14 }}>
          <span className={a.cardNo}>{String(i + 1).padStart(2, '0')}</span>
          <h3>{h}</h3><p>{body}</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
function Principles({ t }: { t: (typeof T)['ko'] | (typeof T)['en'] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section className={a.prin}>
      <div className="wrap">
        <div className={a.kicker}>{t.prinK}</div>
        <h2 className={a.h2}>{t.prinT}</h2>
        <div ref={ref} className={a.stack}>
          {t.principles.map((x, i) => <StackCard key={i} i={i} n={t.principles.length} p={scrollYProgress} h={x.h} body={x.p} />)}
        </div>
      </div>
    </section>
  );
}

// ③ 만드는 법: 세로 스크롤 → 가로 이동
function HowWeMake({ t }: { t: (typeof T)['ko'] | (typeof T)['en'] }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const calc = () => { const tr = track.current; if (tr) setDist(Math.max(0, tr.scrollWidth - window.innerWidth + 48)); };
    calc(); window.addEventListener('resize', calc); return () => window.removeEventListener('resize', calc);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);
  return (
    <section ref={ref} className={a.how}>
      <div className={a.sticky}>
        <div className="wrap">
          <div className={a.kicker}>{t.howK}</div>
          <h2 className={a.h2}>{t.howT}</h2>
          <div className={a.bar}><motion.i style={{ scaleX: bar }} /></div>
        </div>
        <motion.div ref={track} className={a.track} style={{ x }}>
          {t.steps.map((s, i) => (
            <div key={i} className={a.step}>
              <span className={a.stepNo}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.h}</h3><p>{s.p}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function SoFar({ t }: { t: (typeof T)['ko'] | (typeof T)['en'] }) {
  const sn = useSeriesName();
  const pt = usePostText();
  const enter = useEnter();
  const val: Record<string, number> = { stories: stats.posts, universities: stats.universities ?? 0, emblems: stats.emblems, series: Object.keys(stats.series).length };
  return (
    <section className={a.sofar}>
      <div className="wrap">
        <div className={a.kicker}>{t.nowK}</div>
        <h2 className={a.h2}>{t.nowT}</h2>
        <div className={a.counters}>
          {t.counters.map(([k, label], i) => (
            <motion.div key={k} className={a.counter} initial={enter ? { opacity: 0, y: 24 } : false} whileInView={enter ? { opacity: 1, y: 0 } : undefined} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}>
              <b><CountUp value={val[k]} decimals={0} duration={1.4} /></b><span>{label}</span>
            </motion.div>
          ))}
        </div>
        <div className={a.seriesList}>
          <div className={a.kicker}>{t.seriesT}</div>
          {SERIES.filter(s => s.id !== 'all').map((s, i) => {
            const latest = posts.find(p => p.series === s.id);
            return (
              <motion.div key={s.id} initial={enter ? { opacity: 0, x: -20 } : false} whileInView={enter ? { opacity: 1, x: 0 } : undefined} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}>
                <Link href={`/news/?s=${s.id}`} className={a.seriesRow}>
                  <b>{sn(s.id)}</b><span>{latest ? pt(latest).title : ''}</span><em>{stats.series[s.id as keyof typeof stats.series]}</em>
                </Link>
              </motion.div>
            );
          })}
        </div>
        <a className={a.cta} href={IG} target="_blank" rel="noreferrer" aria-label={t.ctaIg}>
          <h2 className={a.ctaT}>{t.ctaT}</h2>
          <span className={a.ctaArrow} aria-hidden>
            {/* 오른쪽 위로 향하는 화살표(외부 링크) */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7" /><path d="M8 7h9v9" />
            </svg>
          </span>
        </a>
        <div className={a.ctaBtns}>
          <Link className={`${a.btn} ${a.ghost}`} href="/news/">{t.ctaRead}</Link>
        </div>
      </div>
    </section>
  );
}

export default function AboutView() {
  const { lang } = useI18n();
  const t = T[lang];
  return (
    <div className={a.page}>
      <Film key={`film-${lang}`} />
      <TextMotions key={`tm-${lang}`} />
      <Manifesto key={lang} words={t.manifesto} kicker={t.kicker} hint={t.scroll} />
      <Principles t={t} />
      <HowWeMake t={t} />
      <SoFar t={t} />
    </div>
  );
}
