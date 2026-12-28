// '동작 줄이기' 설정. motion 라이브러리의 같은 이름 훅은 첫 그리기부터 설정값을 돌려줘서, 미리 만들어 둔 HTML과 달라져 오류(React #418)가 났다.
// 여기서는 첫 그리기만 서버와 같은 값(false)을 쓰고 바로 실제 설정으로 바꾼다.
import { useSyncExternalStore } from 'react';

const Q = '(prefers-reduced-motion: reduce)';
const subscribe = (f: () => void) => { const m = window.matchMedia(Q); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => window.matchMedia(Q).matches, () => false);
