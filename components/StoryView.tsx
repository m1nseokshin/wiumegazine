'use client';
// 이야기 페이지 본문(한/영 전환 반영). 커버 → 섹션들 → 에디터 노트 → 다음·이전 이야기.
import Link from 'next/link';
import { posts, fmtDate, type Post } from '@/lib/content';
import { useI18n, usePostText, useText, useHasKorean } from '@/lib/i18n';
import { useSeriesName } from './Chrome';
import Emblem from './Emblem';
import { SlideSection } from './blocks';
import HeaderTrigger from './HeaderTrigger';
import { ScrollProgress, SplitLines, Reveal } from './motion';
import st from './story.module.css';

function MiniCard({ p, label }: { p: Post; label: string }) {
  const pt = usePostText(); const x = pt(p);
  return (
    <Link href={`/story/${p.slug}/`} className={st.mini}>
      <span className={st.miniL}>{label}</span><span className={st.miniK}>{x.kicker}</span><b>{x.title}</b>
    </Link>
  );
}

export default function StoryView({ slug }: { slug: string }) {
  const { t, lang } = useI18n();
  const pt = usePostText();
  const tx = useText();
  const hasKorean = useHasKorean();
  const sn = useSeriesName();
  const post = posts.find(p => p.slug === slug)!;
  const x = pt(post);
  const cover = post.slides.find(s => s.template_id === 'cover-hook');
  const body = post.slides.filter(s => s.template_id !== 'cover-hook');
  const i = posts.findIndex(p => p.slug === post.slug);
  const [newer, older] = [posts[i - 1], posts[i + 1]];
  // 캡션은 통째로 번역해 두었다(줄 단위로는 사전에 없다) → 번역 후 줄을 나눈다
  const note = tx(post.caption).split('\n').slice(1).filter(Boolean);
  return (
    <>
      <ScrollProgress />
      <article className="wrap">
        <header className={st.hero}>
          <Link href="/" className={st.back}>← {t('backHome')}</Link>
          <div className={st.meta}><span className={st.cat}>{sn(post.series)}</span><span>{fmtDate(post.date)}</span></div>
          <div className="kicker" style={{ marginTop: 18 }}>{x.kicker}</div>
          <SplitLines key={lang} text={x.headline} className={st.title} />
          {x.sub ? <Reveal delay={0.2}><p className={st.sub}>{x.sub}</p></Reveal> : null}
          {post.emblems.length ? <div className={st.em}>{post.emblems.slice(0, 4).map((e, k) => <Reveal key={k} delay={0.25 + k * 0.06} y={12}><Emblem id={e.mark} size={52} name={e.name} /></Reveal>)}</div> : null}
          {cover?.footnote ? <div className="src" style={{ marginTop: 18 }}>{tx(cover.footnote)}</div> : null}
          {/* 안내 문구는 '실제로 한국어가 남은' 이야기에만 붙인다 */}
          {lang === 'en' && hasKorean(post.caption, ...post.slides.flatMap(s => [s.headline, s.basis, s.note, s.footnote, s.sub, ...(s.points ?? []).flatMap(p => [p.h, p.p])])) ? <div className={st.koNote}>{t('koOnly')}</div> : null}
        </header>
        {/* 여기부터가 본문 — 헤더에 닿으면 헤더가 바 형태로 바뀐다 */}
        <HeaderTrigger />
        {body.map((sl, k) => <SlideSection key={k} slide={sl} index={k + 1} instagram={post.instagram} />)}
        <section className={st.end}>
          <div className={st.note}>
            <div className="eyebrow">{t('editorNote')}</div>
            {note.map((l, k) => <p key={k}>{l}</p>)}
            <div className={st.tags}>{post.hashtags.map(tg => <span key={tg}>{tx(tg)}</span>)}</div>
            {post.instagram ? <div><a className={st.btn} href={post.instagram} target="_blank" rel="noreferrer">{t('onInstagram')} ↗</a></div> : null}
          </div>
          <div className={st.np}>
            {newer ? <MiniCard p={newer} label={t('next')} /> : <div />}
            {older ? <MiniCard p={older} label={t('prev')} /> : <div />}
          </div>
        </section>
      </article>
    </>
  );
}
