import { pointRadius, heatRadius, heatBlur, togglePoints, toggleHeat, kpiView } from "./dom.js";

let map;
let pointsLayer;
let heatLayer = null;

export function initMap() {
  map = L.map("map", { zoomControl: true, worldCopyJump: true }).setView(
    [20, 0],
    2,
  );

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  pointsLayer = L.layerGroup().addTo(map);
}

export function buildPoints(points) {
  pointsLayer.clearLayers();
  const r = Number(pointRadius.value);

  for (const p of points) {
    L.circleMarker([p.lat, p.lon], {
      radius: r,
      weight: 0,
      fillOpacity: 0.75,
    }).addTo(pointsLayer);
  }
}

export function buildHeat(points) {
  const r = Number(heatRadius.value);
  const b = Number(heatBlur.value);

  if (heatLayer) map.removeLayer(heatLayer);

  const heatData = points.map((p) => [p.lat, p.lon, p.w]);

  heatLayer = L.heatLayer(heatData, { radius: r, blur: b, maxZoom: 10 });
  if (toggleHeat.checked) heatLayer.addTo(map);
}

export function refitBounds(points) {
  const latlngs = points.map((p) => [p.lat, p.lon]);
  if (!latlngs.length) return;
  map.fitBounds(L.latLngBounds(latlngs).pad(0.15));
}

export function updateLayerVisibility() {
  const showPoints = togglePoints.checked;
  const showHeat = toggleHeat.checked;

  if (showPoints) {
    if (!map.hasLayer(pointsLayer)) map.addLayer(pointsLayer);
  } else {
    if (map.hasLayer(pointsLayer)) map.removeLayer(pointsLayer);
  }

  if (heatLayer) {
    if (showHeat) {
      if (!map.hasLayer(heatLayer)) map.addLayer(heatLayer);
    } else {
      if (map.hasLayer(heatLayer)) map.removeLayer(heatLayer);
    }
  }

  const view =
    showPoints && showHeat
      ? "Points + Heat"
      : showPoints
        ? "Points"
        : showHeat
          ? "Heat"
          : "Hidden";

  if (kpiView) kpiView.textContent = view;
}
