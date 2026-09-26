'use client';
// 홈: eyesmag식 정보 위계를 텍스트 중심으로 옮겼다.
//   1) 상단 2단 — [주요 기사 | 에디터 픽] 탭(리드 1 + 목록 3) · 오른쪽 '숫자 랭킹'(1~7위, 급상승 자리)
//   3) 최신 기사 — 3열 텍스트 카드 + 시리즈 필터 + 더보기
import Link from 'next/link';

import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useState } from 'react';
import { posts, SERIES, headlineStat, type Post } from '@/lib/content';
import { useI18n, usePostText, useWord } from '@/lib/i18n';
import { useSeriesName } from './Chrome';
import { CountUp, EASE, useEnter } from './motion';
import BrandMotion from './BrandMotion';
import HeaderTrigger from './HeaderTrigger';
import { Meta, Stat, PostCard } from './cards';
import Thumb from './Thumb';
import h from './home.module.css';

const PICKS = ['post-036', 'post-014', 'post-010', 'post-005', 'post-006'];
const fmtRatio = (v: number) => v.toFixed(2);

function Lead({ p }: { p: Post }) {
  const pt = usePostText(); const x = pt(p);
  return (
    <Link href={`/story/${p.slug}/`} className={h.lead}>
      <Thumb p={p} size="lg" className={h.leadImg} />
      <div className={h.leadK}>{x.kicker}</div>
      <h2 className={h.leadT}>{x.title}</h2>
      {x.sub ? <p className={h.leadS}>{x.sub}</p> : null}
      <div className={h.leadF}><Meta p={p} /><Stat p={p} big /></div>
    </Link>
  );
}

// 목록 한 줄: 키 이미지 왼쪽, 제목·부제 오른쪽(가로 배열)
function Row({ p, i }: { p: Post; i: number }) {
  const pt = usePostText(); const x = pt(p);
  const enter = useEnter();
  return (
    <motion.li initial={enter ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 * i, ease: EASE }}>
      <Link href={`/story/${p.slug}/`} className={h.row}>
        <Thumb p={p} size="md" className={h.rowImg} />
        <div className={h.rowMain}>
          <div className={h.rowK}>{x.kicker}</div>
          <h3 className={h.rowT}>{x.title}</h3>
          {x.sub ? <p className={h.rowS}>{x.sub}</p> : null}
          <div className={h.rowF}><Meta p={p} /><Stat p={p} /></div>
        </div>
      </Link>
    </motion.li>
  );
}

function TopTabs() {
  const { t } = useI18n();
  const [tab, setTab] = useState<'top' | 'pick'>('top');
  const list = tab === 'top' ? posts.slice(0, 4) : PICKS.map(s => posts.find(p => p.slug === s)).filter(Boolean) as Post[];
  return (
    <div className={h.tabsBox}>
      <LayoutGroup>
        <div className={h.tabs} role="tablist">
          {(['top', 'pick'] as const).map(k => (
            <button key={k} role="tab" aria-selected={tab === k} className={h.tab} onClick={() => setTab(k)}>
              {t(k)}{tab === k ? <motion.i layoutId="tabline" className={h.tabLine} transition={{ type: 'spring', stiffness: 500, damping: 40 }} /> : null}
            </button>
          ))}
        </div>
      </LayoutGroup>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <Lead p={list[0]} />
          <ul className={h.rows}>{list.slice(1, 4).map((p, i) => <Row key={p.slug} p={p} i={i} />)}</ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Ranking() {
  const { t, lang } = useI18n();
  const w = useWord();
  const pt = usePostText();
  const top = posts.map(p => ({ p, st: headlineStat(p) })).filter(x => x.st).sort((a, b) => b.st!.value - a.st!.value).slice(0, 7);
  return (
    <aside className={h.rank}>
      <div className={h.asideHead}><b>{t('ranking')}</b><span>{t('rankingNote')}</span></div>
      <ol>
        {top.map(({ p, st }, i) => (
          <li key={p.slug}>
            <Link href={`/story/${p.slug}/`} className={h.rankRow}>
              <span className={h.rankNo}>{i + 1}</span>
              <span className={h.rankL}>{lang === 'en' ? `${w(st!.univ)} · ${(pt(p).kicker.split('·').pop() ?? '').trim()}` : st!.label}</span>
              <span className={`${h.rankV} num`}><CountUp value={st!.value} decimals={2} delay={i * 0.05} /></span>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}

// 최신 기사 — 홈에서는 필터 없이 앞에서 6편만 보여 주고, 전체는 뉴스로 보낸다.
function LatestBrief() {
  const { t, lang } = useI18n();
  const enter = useEnter();
  const list = posts.slice(0, 6);
  return (
    <section className={h.section} id="latest" style={{ scrollMarginTop: 80 }}>
      <div className={h.secHead}>
        <h2>{t('latest')}</h2>
        <Link href="/news/" className={h.seeAll}>{lang === 'en' ? 'All stories' : '전체 보기'} →</Link>
      </div>
      <div className={h.grid}>
        {list.map((p, i) => (
          <motion.div key={p.slug}
            initial={enter ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(i, 5) * 0.04, ease: EASE }}>
            <PostCard p={p} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default function HomeView() {
  return (
    <>
      <BrandMotion />
      {/* 여기부터가 본문 — 헤더에 닿으면 헤더가 바 형태로 바뀐다 */}
      <HeaderTrigger />
      <div className="wrap">
      <section className={h.top}>
        <TopTabs />
        <Ranking />
      </section>
      <LatestBrief />
      </div>
    </>
  );
}
