'use client';
// 이야기 페이지 블록. 인스타 카드 템플릿(template_id)마다 웹용 인터랙티브 블록 하나.
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { Slide, Cell, RankItem, PhotoRow } from '@/lib/content';
import { useWord, useText, useI18n } from '@/lib/i18n';
import Emblem from './Emblem';
import { CountUp, GrowBar, Reveal, EASE, useEnter } from './motion';
import s from './blocks.module.css';

const toNum = (c?: Cell) => (c?.v != null ? Number(String(c.v).replace(/,/g, '')) : NaN);

function Value({ c, win, align }: { c: Cell; win: boolean; align: 'l' | 'r' }) {
  const n = toNum(c);
  const { lang, ra } = useI18n();
  const w = useWord();
  const tx = useText();
  const m = c.sub?.match(/^([\d,]+)명 모집 · ([\d,]+)명 지원$/);
  const sub = lang === 'en' && m ? ra(+m[1].replace(/,/g, ''), +m[2].replace(/,/g, '')) : c.sub;
  const cls = `${s.vsVal} ${c.v == null ? s.na : win ? s.win : ''}`;
  return (
    <div className={cls} style={{ alignItems: align === 'r' ? 'flex-end' : 'flex-start' }}>
      <div className={`${s.vsBig} num`}>
        {c.v == null ? w(c.na ?? '없음') : Number.isNaN(n) ? tx(c.v) : <CountUp value={n} decimals={(String(c.v).split('.')[1] ?? '').length} />}
        {c.v != null && c.unit ? <small>{tx(c.unit)}</small> : null}
      </div>
      {sub ? <div className={s.vsSub}>{tx(sub)}</div> : null}
    </div>
  );
}

export function VersusBlock({ slide }: { slide: Slide }) {
  const w = useWord();
  const tx = useText();
  const sides = slide.sides ?? [];
  const rows = (slide.rows ?? []) as { label: string; note?: string; a: Cell; b: Cell; better: 'a' | 'b' | null }[];
  return (
    <div className={s.vs}>
      <div className={s.vsHead}>
        {sides.map((x, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <div className={s.vsSide} style={i === 1 ? { flexDirection: 'row-reverse', textAlign: 'right' } : undefined}>
              <Emblem id={x.mark} size={56} name={x.name} />
              <div><div className={s.vsName}>{w(x.name)}</div>{x.tag ? <div className={s.vsTag}>{tx(x.tag)}</div> : null}</div>
            </div>
          </Reveal>
        ))}
      </div>
      {rows.map((r, i) => {
        const a = toNum(r.a), b = toNum(r.b);
        const ratio = r.a.unit?.includes(':') && r.b.unit?.includes(':') && a > 0 && b > 0;
        return (
          <Reveal key={i} delay={0.05 * i}>
            <div className={s.vsRow}>
              <div className={s.vsLabel}><b>{w(r.label)}</b>{r.note ? <small>{tx(r.note)}</small> : null}</div>
              <div className={s.vsVals}>
                <Value c={r.a} win={r.better === 'a'} align="l" />
                <Value c={r.b} win={r.better === 'b'} align="r" />
              </div>
              {ratio ? (
                <div className={s.tug} aria-hidden>
                  <motion.div className={s.tugA} style={{ background: r.better === 'a' ? 'var(--accent)' : 'var(--accent-3)' }}
                    initial={{ flexGrow: 1 }} whileInView={{ flexGrow: a }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
                  <div style={{ width: 3, background: 'var(--paper)' }} />
                  <motion.div className={s.tugB} style={{ background: r.better === 'b' ? 'var(--accent)' : 'var(--accent-3)' }}
                    initial={{ flexGrow: 1 }} whileInView={{ flexGrow: b }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
                </div>
              ) : null}
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export function RankBlock({ slide }: { slide: Slide }) {
  const w = useWord();
  const { ra, lang } = useI18n();
  const tx = useText();
  const enter = useEnter();
  const rankUnit = lang === 'en' ? '' : '위';
  const items = slide.items ?? [];
  const max = Math.max(...items.map(i => i.ratio ?? 0), 1);
  const isMove = items.some(i => i.r27_label);
  return (
    <ol className={s.rank} style={{ listStyle: 'none' }}>
      {items.map((it: RankItem, i) => {
        const no = it.rank ?? it.krank ?? i + 1;
        const top = (it.rank ?? 99) <= 3;
        return (
          <motion.li key={i} className={`${s.rRow} ${top ? s.top : ''}`} initial={enter ? { opacity: 0, x: -24 } : false} whileInView={enter ? { opacity: 1, x: 0 } : undefined}
            viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.55, delay: i * 0.06, ease: EASE }}>
            <div className={s.rNo}>{no}</div>
            <Emblem id={it.mark ?? it.univ_mark} size={44} name={it.univ} />
            <div className={s.rWho}>
              <div className={s.rUni}>{w(it.univ)}{it.chip ? <span className={s.chip}>{w(it.chip)}</span> : null}{it.company ? <span className={s.chip}>{tx(it.company)}</span> : null}</div>
              {it.unit ? <div className={s.rUnit}>{tx(it.unit)}</div> : null}
            </div>
            <div className={s.rNum}>
              {typeof it.ratio === 'number' ? (
                <>
                  <div className={`${s.rVal} num`}><CountUp value={it.ratio} decimals={2} delay={i * 0.06} /><small>: 1</small></div>
                  {it.recruit != null ? <div className={`${s.rCnt} num`}>{ra(it.recruit, it.applicants ?? 0)}</div> : null}
                </>
              ) : isMove ? (
                <>
                  <div className={`${s.rVal} num`}>{it.r27_label}<small>{rankUnit}</small></div>
                  <div className={s.rCnt}>2026 {it.r26_label}{rankUnit} {it.change ? <span className={it.change > 0 ? s.up : s.down}>{it.change > 0 ? `▲${it.change}` : `▼${-it.change}`}</span> : null}</div>
                </>
              ) : null}
            </div>
            {typeof it.ratio === 'number' ? <div className={s.rBar} aria-hidden><GrowBar pct={it.ratio / max} height={3} track="transparent" color={top ? 'var(--accent)' : 'var(--accent-3)'} delay={0.2 + i * 0.06} /></div> : null}
          </motion.li>
        );
      })}
    </ol>
  );
}

export function PointsBlock({ slide, instagram }: { slide: Slide; instagram?: string | null }) {
  const { t } = useI18n();
  const tx = useText();
  return (
    <>
      <div className={s.points}>
        {(slide.points ?? []).map((p, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <div className={s.point}><div className={s.pNo}>{i + 1}</div><h3>{tx(p.h)}</h3>{p.p ? <p>{tx(p.p)}</p> : null}</div>
          </Reveal>
        ))}
      </div>
      {slide.cta ? (
        <Reveal delay={0.2}>
          <div className={s.cta}>
            <div><b>{tx(slide.cta)}</b>{slide.cta_sub ? <span>{tx(slide.cta_sub)}</span> : null}</div>
            {instagram ? <a className={s.btn} href={instagram} target="_blank" rel="noreferrer">{t('saveOnIg')} →</a> : null}
          </div>
        </Reveal>
      ) : null}
    </>
  );
}

const TIER_COLOR: Record<string, string> = { S: 'var(--tier-s)', A: 'var(--tier-a)', B: 'var(--tier-b)', C: 'var(--tier-c)', D: 'var(--tier-d)' };
export function TierBlock({ slide }: { slide: Slide }) {
  const w = useWord();
  return (
    <div className={s.tiers}>
      {(slide.tiers ?? []).map((t, i) => (
        <Reveal key={t.tier} delay={i * 0.08}>
          <div className={s.tier}>
            <motion.div className={s.badge} style={{ background: TIER_COLOR[t.tier] ?? 'var(--ink-low)' }}
              initial={{ scale: 0.6, rotate: -8 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: i * 0.08 }}>{t.tier}</motion.div>
            <div className={s.tUs}>
              {t.items.map((u, k) => (
                <motion.div key={k} className={s.tU} whileHover={{ y: -4 }}>
                  <div className={s.tM}><Emblem id={u.mark} size={52} name={u.name} /></div>{w(u.name)}
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function GroupsBlock({ slide }: { slide: Slide }) {
  const w = useWord();
  const tx = useText();
  return (
    <div className={s.groups}>
      {(slide.groups ?? []).map((g, i) => (
        <Reveal key={i} delay={i * 0.1}>
          <div className={`${s.group} ${g.hi ? s.hi : ''}`}>
            <div className={s.gLabel}>{tx(g.label)}</div>{g.note ? <div className={s.gNote}>{tx(g.note)}</div> : null}
            <div className={s.gItems}>{g.items.map((u, k) => <div key={k} className={s.tU}><div className={s.tM}><Emblem id={u.mark} size={g.hi ? 56 : 44} name={u.name} /></div>{w(u.name)}</div>)}</div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function PhotoBlock({ slide }: { slide: Slide }) {
  const tx = useText();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const src = slide.photo ? '/' + slide.photo.replace(/^\/?/, '') : null;
  return (
    <div className={s.photo}>
      <div ref={ref} className={s.photoImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <motion.img src={src} alt="" style={{ y }} /> : null}
      </div>
      <div className={s.photoBody}>
        {slide.mark ? <Emblem id={slide.mark} size={56} /> : null}
        {(slide.body ?? []).map((l, i) => <Reveal key={i} delay={i * 0.06}><p className={l.hi ? s.hi : ''}>{tx(l.t)}</p></Reveal>)}
        {slide.credit ? (
          <div className={s.credit}>
            {slide.creditUrl
              ? <a href={slide.creditUrl} target="_blank" rel="noreferrer">{tx(slide.credit)} ↗</a>
              : tx(slide.credit)}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function PhotoListBlock({ slide }: { slide: Slide }) {
  const w = useWord();
  const tx = useText();
  const rows = (slide.rows ?? []) as PhotoRow[];
  return (
    <>
      <div className={s.plist}>
        {rows.map((r, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <div className={s.pRow}><Emblem id={r.mark} size={56} name={r.name} /><div><b>{w(r.name)}</b>{r.head ? <p><strong>{tx(r.head)}</strong></p> : null}{r.desc ? <p>{tx(r.desc)}</p> : null}</div></div>
          </Reveal>
        ))}
      </div>
      {slide.others ? (
        <div className={s.group} style={{ marginTop: 14 }}>
          <div className={s.gLabel}>{tx(slide.others.label)}</div>
          <div className={s.gItems}>{slide.others.items.map((u, k) => <div key={k} className={s.tU}><div className={s.tM}><Emblem id={u.mark} size={44} name={u.name} /></div>{w(u.name)}</div>)}</div>
        </div>
      ) : null}
    </>
  );
}

export function SlideSection({ slide, index, instagram }: { slide: Slide; index: number; instagram?: string | null }) {
  const tx = useText();
  const t = slide.template_id;
  const block =
    t === 'versus' ? <VersusBlock slide={slide} /> :
    t === 'rank-list' || t === 'contract-list' || t === 'reels-rank' || t === 'rank-move' || t === 'rank-slope' ? <RankBlock slide={slide} /> :
    t === 'explainer' ? <PointsBlock slide={slide} instagram={instagram} /> :
    t === 'tier-list' ? <TierBlock slide={slide} /> :
    t === 'univ-groups' ? <GroupsBlock slide={slide} /> :
    t === 'photo-split' ? <PhotoBlock slide={slide} /> :
    t === 'photo-list' ? <PhotoListBlock slide={slide} /> :
    t === 'cta-outro' ? (slide.sub ? <Reveal><p style={{ fontSize: 19, color: 'var(--ink-2)', maxWidth: 720 }}>{tx(slide.sub)}</p></Reveal> : null) : null;
  return (
    <section className={s.section}>
      <div className={s.secHead}>
        <div className={s.secNo}>{String(index).padStart(2, '0')}</div>
        <div>
          {slide.kicker ? <div className="kicker">{tx(slide.kicker)}</div> : null}
          {slide.headline ? <Reveal y={18}><h2 className={s.secTitle}>{tx(slide.headline)}</h2></Reveal> : null}
        </div>
      </div>
      {block}
      {slide.basis || slide.note || slide.footnote ? (
        <div className={s.foot}>
          <div className={s.basis}>{tx(slide.basis ?? slide.note ?? '')}</div>
          <div className="src">{tx(slide.footnote)}</div>
        </div>
      ) : null}
    </section>
  );
}
