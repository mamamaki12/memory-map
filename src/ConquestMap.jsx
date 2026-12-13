import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { addBaseMap } from './baseMap.js';
import { computeProgress, indexCities } from './cityProgress.js';
import { IconLabel } from './Icon.jsx';
// The four main islands, from Kyushu's south to Hokkaido's east, so the whole country fits whatever the map's size.
const JAPAN = [
  [30.9, 129.4],
  [45.6, 145.9],
];
export default function ConquestMap({ photos, onShowPhotos }) {
  const host = useRef(null),
    mapRef = useRef(null),
    citiesLayer = useRef(null);
  // While the whole country is shown and not moved by hand, it stays whole when the map changes size (e.g. "攻略について" opens).
  const national = useRef(true),
    fitting = useRef(false);
  const fit = (bounds, options) => {
    fitting.current = true;
    mapRef.current.fitBounds(bounds, { animate: false, ...options });
    fitting.current = false;
  };
  const showJapan = () => {
    national.current = true;
    // Room at the top for the colour key and at the bottom for the map credits (two lines on the narrowest phones).
    const credits = mapRef.current.attributionControl?.getContainer().offsetHeight || 16;
    fit(JAPAN, { paddingTopLeft: [12, 36], paddingBottomRight: [12, credits + 8] });
  };
  const [dataset, setDataset] = useState(null),
    [error, setError] = useState(''),
    [retry, setRetry] = useState(0);
  const [prefecture, setPrefecture] = useState(''),
    [selection, setSelection] = useState(null);
  useEffect(() => {
    const abort = new AbortController();
    setError('');
    fetch(import.meta.env.BASE_URL + 'city-boundaries.json', { signal: abort.signal })
      .then((response) => {
        if (!response.ok) throw new Error('行政区域データを取得できませんでした。');
        return response.json();
      })
      .then((value) => {
        if (!value.features?.length) throw new Error('行政区域データが不正です。');
        setDataset(value);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => abort.abort();
  }, [retry]);
  const index = useMemo(() => (dataset ? indexCities(dataset) : []), [dataset]);
  const progress = useMemo(() => computeProgress(index, photos), [index, photos]);
  const prefectures = useMemo(
    () => [...new Set(index.map((c) => c.feature.properties.prefecture))],
    [index],
  );
  const visibleCities = useMemo(
    () => index.filter((c) => !prefecture || c.feature.properties.prefecture === prefecture),
    [index, prefecture],
  );
  const completedVisible = visibleCities.filter((c) =>
    progress.completed.has(c.feature.properties.code),
  ).length;
  useEffect(() => {
    const map = L.map(host.current, { preferCanvas: true, zoomSnap: 0.25 });
    mapRef.current = map;
    showJapan();
    map.on('dragstart', () => {
      national.current = false;
    });
    map.on('zoomstart', () => {
      if (!fitting.current) national.current = false;
    });
    addBaseMap(map, {
      attribution: ' · <a href="https://nlftp.mlit.go.jp/ksj/">国土数値情報（加工）</a>',
    });
    const resize = new ResizeObserver(() => {
      map.invalidateSize();
      if (national.current) showJapan();
    });
    resize.observe(host.current);
    return () => {
      resize.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);
  useEffect(() => {
    if (!dataset) return;
    const layer = L.geoJSON(
      { type: 'FeatureCollection', features: visibleCities.map((c) => c.feature) },
      {
        style: (feature) => ({
          color: progress.completed.has(feature.properties.code) ? '#11765f' : '#98afa6',
          weight: 1,
          fillColor: progress.completed.has(feature.properties.code) ? '#24ae82' : '#e4ece7',
          fillOpacity: progress.completed.has(feature.properties.code) ? 0.55 : 0.15,
        }),
        onEachFeature(feature, polygon) {
          polygon.on('click', () => setSelection(feature.properties));
          polygon.bindTooltip(feature.properties.name);
        },
      },
    ).addTo(mapRef.current);
    citiesLayer.current = layer;
    if (prefecture && layer.getBounds().isValid()) {
      national.current = false;
      fit(layer.getBounds(), { padding: [15, 15], maxZoom: 10, animate: true });
    }
    return () => {
      layer.remove();
      citiesLayer.current = null;
    };
  }, [dataset, visibleCities, progress, prefecture]);
  const entry = selection ? progress.completed.get(selection.code) : null;
  return (
    <section className="conquest-view" aria-label="全国の市の攻略マップ">
      <div className="quest-dashboard">
        <div className="quest-progress-row">
          <h2>全国攻略</h2>
          <strong>
            {dataset ? progress.completed.size : '—'}
            <small> / {index.length || '—'} 市</small>
          </strong>
          <span>
            {index.length ? ((progress.completed.size / index.length) * 100).toFixed(1) : '0'}%
          </span>
          <progress
            value={progress.completed.size}
            max={index.length || 1}
            aria-label="全国の攻略率"
          />
        </div>
        <div className="quest-filter-row">
          <select
            aria-label="都道府県を選択"
            value={prefecture}
            onChange={(e) => {
              setPrefecture(e.target.value);
              setSelection(null);
            }}
          >
            <option value="">全国</option>
            {prefectures.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button
            title="全国を表示"
            aria-label="全国を表示"
            onClick={() => {
              setPrefecture('');
              setSelection(null);
              showJapan();
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6" />
            </svg>
          </button>
        </div>
      </div>
      <div className="conquest-map-wrap">
        <div ref={host} className="conquest-map" />
        <span className="quest-legend">
          <i />
          攻略済 <i className="unvisited" />
          未攻略
        </span>
        {!dataset && !error && (
          <p className="conquest-loading" role="status">
            全国の市を読み込んでいます…
          </p>
        )}
        {error && (
          <div className="conquest-loading" role="alert">
            {error}
            <button
              className="has-icon icon-only"
              title="再読み込み"
              onClick={() => setRetry((n) => n + 1)}
            >
              <IconLabel icon="refresh" label="再読み込み" />
            </button>
          </div>
        )}
        {dataset && !photos.length && !selection && (
          <div className="conquest-empty">
            <h3>
              写真を撮った市が、<span className="phrase">緑になります</span>
            </h3>
            <p>
              写真の地図で、<span className="phrase">写真を追加しましょう</span>
            </p>
            {onShowPhotos && (
              <button className="primary has-icon" onClick={onShowPhotos}>
                <IconLabel icon="album" label="写真の地図へ" short="写真へ" />
              </button>
            )}
          </div>
        )}
        {selection && (
          <div className="conquest-city">
            <button
              className="conquest-close"
              aria-label="市の詳細を閉じる"
              onClick={() => setSelection(null)}
            >
              ×
            </button>
            <small>{selection.prefecture}</small>
            <h3>{selection.name}</h3>
            <strong>{entry ? '✓ コンプリート' : 'まだ訪れていません'}</strong>
            <p>
              {entry
                ? entry.photos.length + '枚の写真があります。'
                : 'この市で写真を保存すると攻略済みになります。'}
            </p>
            {entry && (
              <p>
                最初の記録：
                {new Date(Math.min(...entry.photos.map((p) => p.createdAt))).toLocaleDateString(
                  'ja-JP',
                )}
              </p>
            )}
          </div>
        )}
      </div>
      <details className="quest-info">
        <summary>
          <span>
            {prefecture || '全国'}：{completedVisible} / {visibleCities.length} 市
          </span>
          <span className="quest-info-label">攻略について</span>
        </summary>
        <div className="quest-info-body">
          <p>
            自分の保存写真の撮影場所から判定します。町・村・東京23区は対象外。政令指定都市は市全体で1つです。
          </p>
          <p>
            境界は2021年の行政区域データを簡略化したものです。境界付近や海岸では判定できない場合があります。
            {dataset && progress.unmatched > 0
              ? '市として判定されなかった写真：' + progress.unmatched + '枚。'
              : ''}
          </p>
        </div>
      </details>
    </section>
  );
}
