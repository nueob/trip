import { useEffect } from "react";
import type L from "leaflet";
import type { ExpressionSpecification, Map as GLMap } from "maplibre-gl";
import { useMap } from "react-leaflet";

/** 키 없이 쓰는 OpenFreeMap 벡터 지도. 지명을 한국어(name:ko)로, 없으면 현지 이름으로 보여 준다 */
const STYLE = "https://tiles.openfreemap.org/styles/liberty";
const KO: ExpressionSpecification = [
  "coalesce",
  ["get", "name:ko"],
  ["get", "name"],
];
const ATTR =
  '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

/** 지명 글자(text-field)가 이름 계열이면 한국어 우선 식으로 바꾼다. 도로 번호·번지수는 그대로 */
export function koreanize(gl: Pick<GLMap, "getStyle" | "setLayoutProperty">) {
  for (const l of gl.getStyle()?.layers || []) {
    if (l.type !== "symbol") continue;
    const tf = l.layout?.["text-field"];
    if (tf == null || !/name/.test(JSON.stringify(tf))) continue;
    gl.setLayoutProperty(l.id, "text-field", KO);
  }
}

export function KoBaseMap({ onFail }: { onFail(): void }) {
  const map = useMap();
  useEffect(() => {
    let layer: L.MaplibreGL | null = null;
    let loaded = false;
    let failed = false;
    const fail = () => {
      if (failed || loaded) return;
      failed = true;
      onFail();
    };
    // 8초 안에 못 그리면(막힌 네트워크, WebGL 없음 등) OSM 래스터로 바꾼다
    const timer = setTimeout(fail, 8000);
    let gone = false;
    // 지도 엔진(약 1MB)은 따로 받아서 핀·동선이 먼저 보이게
    Promise.all([
      import("@maplibre/maplibre-gl-leaflet"),
      import("maplibre-gl/dist/maplibre-gl.css"),
    ])
      .then(([mod]) => {
        if (gone) return;
        layer = mod.maplibreGL({
          style: STYLE,
          // 한글·한자·가나는 기기 글꼴로 그려서 빠르고 또렷하게
          localIdeographFontFamily:
            "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Pretendard Variable', sans-serif",
        });
        layer.addTo(map);
        const gl = layer.getMaplibreMap();
        gl.on("style.load", () => koreanize(gl));
        gl.once("load", () => {
          loaded = true;
          clearTimeout(timer);
        });
        gl.on("error", (e) => {
          if (!loaded) fail();
          else console.warn("[map]", e.error?.message);
        });
        map.attributionControl?.addAttribution(ATTR);
      })
      .catch(fail);
    return () => {
      gone = true;
      clearTimeout(timer);
      map.attributionControl?.removeAttribution(ATTR);
      if (layer) map.removeLayer(layer);
    };
  }, [map, onFail]);
  return null;
}
