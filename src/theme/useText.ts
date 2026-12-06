import { useEffect } from 'react';
import { HEAD_FONTS, usePrefs } from '../store/prefsStore';

/** 글씨 설정을 <html>의 CSS 변수로 옮긴다 */
export function useApplyText() {
  const text = usePrefs((s) => s.text);
  useEffect(() => {
    const st = document.documentElement.style;
    st.setProperty('--font-head', HEAD_FONTS[text.headFont].css);
    st.setProperty('--fs-head', String(text.headScale));
    st.setProperty('--fs-body', String(text.bodyScale));
  }, [text]);
}
