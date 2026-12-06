import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import type { LatLngTuple } from 'leaflet';
import { dayColor } from '../../../constants';
import { hasLL } from '../../../lib/geo';
import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';
import { KoBaseMap } from './KoBaseMap';
import { pinIcon } from './pinIcon';
import { PickBar } from './PickBar';
import './map.css';

export function TripMap({ trip: t }: { trip: Trip }) {
  const day = useUi((s) => s.day);
  const picking = useUi((s) => s.picking);
  const [tileFail, setTileFail] = useState(false);
  // 한국어 벡터 지도가 안 되면 OSM 래스터(현지어 지명)로
  const [glFail, setGlFail] = useState(false);
  const onGlFail = useCallback(() => setGlFail(true), []);
  const idx = day < 0 ? t.days.map((_, i) => i) : [day];

  const pts = useMemo(() => {
    const out: LatLngTuple[] = [];
    idx.forEach((i) => t.days[i]?.items.forEach((p) => hasLL(p) && out.push([p.lat as number, p.lng as number])));
    if (day < 0) t.stays.forEach((s) => hasLL(s) && out.push([s.lat as number, s.lng as number]));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, day]);

  return (
    <div className="mapbox">
      <MapContainer
        className={'map' + (tileFail ? ' notiles' : '') + (picking ? ' picking' : '')}
        center={[37.55, 126.98]}
        zoom={11}
        zoomControl={false}
        attributionControl
      >
        {glFail ? (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            eventHandlers={{ tileerror: () => setTileFail(true) }}
          />
        ) : (
          <KoBaseMap onFail={onGlFail} />
        )}
        <ZoomRight />
        {idx.map((i) => {
          const items = t.days[i]?.items || [];
          const c = dayColor(i);
          const ll = items.filter(hasLL).map((p) => [p.lat, p.lng] as LatLngTuple);
          return (
            <Fragment key={i}>
              {ll.length > 1 && (
                <Polyline positions={ll} pathOptions={{ color: c, weight: 4, opacity: 0.9, dashArray: '2 8', lineCap: 'round' }} />
              )}
              {items.map((p, k) =>
                hasLL(p) ? (
                  <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(c, String(k + 1))}>
                    <Tooltip>{`${i + 1}일차 ${k + 1}. ${p.name}`}</Tooltip>
                  </Marker>
                ) : null,
              )}
            </Fragment>
          );
        })}
        {t.stays.filter(hasLL).map((s) => (
          <Marker key={s.id} position={[s.lat as number, s.lng as number]} icon={pinIcon('#222', 'H', true)}>
            <Tooltip>{'숙소 · ' + s.name}</Tooltip>
          </Marker>
        ))}
        <FitTo pts={pts} tripId={t.id} day={day} />
        <ClickPick />
        <AutoResize />
      </MapContainer>
      {tileFail && (
        <div className="mapnote">배경 지도를 불러오지 못해 핀과 동선만 보여요. 각 일차의 ‘구글맵으로 동선 보기’로 실제 지도를 열 수 있어요.</div>
      )}
      {!pts.length && (
        <div className="mapempty">
          장소에 위치를 넣으면
          <br />
          여기에 핀과 동선이 그려져요
        </div>
      )}
      {picking && <PickBar />}
    </div>
  );
}

function ZoomRight() {
  const map = useMap();
  useEffect(() => {
    const z = L.control.zoom({ position: 'bottomright' });
    z.addTo(map);
    return () => {
      z.remove();
    };
  }, [map]);
  return null;
}

/** 여행/일차가 바뀔 때만 핀이 다 보이게 맞춘다 (장소를 고칠 때마다 움직이지 않게) */
function FitTo({ pts, tripId, day }: { pts: LatLngTuple[]; tripId: string; day: number }) {
  const map = useMap();
  const key = tripId + ':' + day + ':' + (pts.length ? 1 : 0);
  useEffect(() => {
    if (pts.length === 1) map.setView(pts[0], 14);
    else if (pts.length) map.fitBounds(pts, { padding: [36, 36], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function ClickPick() {
  useMapEvents({
    click(e) {
      const ui = useUi.getState();
      if (ui.picking) ui.endPick(e.latlng);
    },
  });
  return null;
}

/** 레이아웃이 바뀌면(모바일↔데스크톱) 지도 크기를 다시 잰다 */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}
