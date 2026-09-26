// 헤더 전환 지점. 이 표시가 헤더 아래쪽 선에 닿으면 헤더가 떠 있는 바로 바뀐다(components/Chrome.tsx).
// 페이지에서 '본문이 시작되는 자리'에 두면, 그 전까지는 헤더가 화면에 붙은 한 줄로 남는다.
// 표시가 없는 페이지는 조금만 내려도 바뀐다.
export default function HeaderTrigger() {
  return <div id="hdr-trigger" aria-hidden style={{ width: 1, height: 1, margin: 0 }} />;
}
