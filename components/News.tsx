'use client';
// 뉴스 — 기사 전체 목록. 시리즈 칩으로 걸러 보고, 더보기로 늘린다.
// 홈에 있던 필터를 이곳으로 옮겼다(홈은 간결하게 둔다).
// 주소로도 고를 수 있다: /news/?s=top10
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { posts, SERIES, type Series } from '@/lib/content';
import { useI18n } from '@/lib/i18n';
import { useSeriesName } from './Chrome';
import HeaderTrigger from './HeaderTrigger';
import { PostCard } from './cards';
import { EASE, useEnter } from './motion';
import h from './home.module.css';
import n from './news.module.css';

const STEP = 9;

export default function NewsView() {
  const { t, lang } = useI18n();
  const sn = useSeriesName();
  const enter = useEnter();
  const sp = useSearchParams();
  const [f, setF] = useState<Series | 'all'>('all');
  const [shown, setShown] = useState(STEP);

  useEffect(() => {
    const s = sp.get('s');
    if (s && SERIES.some(x => x.id === s)) { setF(s as Series); setShown(STEP); }
  }, [sp]);

  const list = posts.filter(p => f === 'all' || p.series === f);
  const desc = SERIES.find(x => x.id === f)?.desc;

  return (
    <div className={`wrap ${n.page}`}>
      <div className={n.head}>
        <div className="eyebrow">{lang === 'en' ? 'News' : '뉴스'}</div>
        <h1 className={n.title}>{t('latest')}</h1>
        <p className={n.count}>{lang === 'en' ? `${list.length} stories` : `${list.length}편`}{f !== 'all' && desc && lang === 'ko' ? ` · ${desc}` : ''}</p>
      </div>

      <HeaderTrigger />

      <LayoutGroup>
        <div className={n.chips} role="group" aria-label={lang === 'en' ? 'Filter by series' : '연재별로 보기'}>
          {SERIES.map(x => (
            <button key={x.id} className={h.chip} aria-pressed={f === x.id} onClick={() => { setF(x.id); setShown(STEP); }}>
              {f === x.id ? <motion.span layoutId="chipbg" className={h.chipBg} transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
              <span>{sn(x.id)}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <motion.div layout className={h.grid}>
        <AnimatePresence mode="popLayout">
          {list.slice(0, shown).map((p, i) => (
            <motion.div key={p.slug} layout
              initial={enter ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.35, delay: Math.min(i % STEP, 8) * 0.03, ease: EASE }}>
              <PostCard p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {shown < list.length ? (
        <button className={h.more} onClick={() => setShown(s => s + STEP)}>{t('more')} ({list.length - shown})</button>
      ) : null}
    </div>
  );
}
