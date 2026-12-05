import L from 'leaflet';

/** 번호 핀 / 숙소 H 핀. 텍스트는 textContent로 넣는다 (XSS 방지) */
export function pinIcon(color: string, text: string, hotel = false): L.DivIcon {
  const el = document.createElement('div');
  el.className = 'pin' + (hotel ? ' h' : '');
  el.style.setProperty('--c', color);
  const s = document.createElement('span');
  s.textContent = text;
  el.appendChild(s);
  return L.divIcon({
    className: '',
    html: el,
    iconSize: [28, 28],
    iconAnchor: hotel ? [14, 14] : [3, 28],
    tooltipAnchor: [12, -14],
  });
}
