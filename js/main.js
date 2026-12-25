import { state } from "./state.js";
import {
  statEl,
  errEl,
  kpiMembers,
  kpiLocations,
  growthRow,
  joinCutoff,
  joinCutoffLabel,
  btnPlay,
  btnRefit,
  pointRadius,
  heatRadius,
  heatBlur,
  togglePoints,
  toggleHeat,
} from "./dom.js";
import {
  normalizePoints,
  collectJoinDays,
  pointsJoinedBy,
  formatDay,
} from "./data.js";
import {
  initMap,
  buildPoints,
  buildHeat,
  refitBounds,
  updateLayerVisibility,
} from "./map.js";

const POINTS_URL = "./out/members_points.json";

let playTimer = null;

function showError(msg) {
  errEl.style.display = "block";
  errEl.textContent = msg;
}

function clearError() {
  errEl.style.display = "none";
  errEl.textContent = "";
}

function currentCutoffDay() {
  if (!state.joinDays.length) return null;
  const i = Math.min(
    state.joinDays.length - 1,
    Math.max(0, Number(joinCutoff.value)),
  );
  return state.joinDays[i];
}

function updateKpis(points) {
  const members = points.reduce((sum, p) => sum + p.w, 0);
  if (kpiMembers) kpiMembers.textContent = String(members);
  if (kpiLocations) kpiLocations.textContent = String(points.length);

  const day = currentCutoffDay();
  if (joinCutoffLabel) joinCutoffLabel.textContent = day ? formatDay(day) : "";
}

function updateSummary() {
  const members = state.allPoints.reduce((sum, p) => sum + p.w, 0);
  const parts = [`${members} members`, `${state.allPoints.length} locations`];
  if (state.joinDays.length) {
    const first = formatDay(state.joinDays[0]);
    const last = formatDay(state.joinDays[state.joinDays.length - 1]);
    parts.push(
      first === last ? `joined ${first}` : `joined ${first} to ${last}`,
    );
  }
  statEl.textContent = parts.join(" · ");
}

function setupGrowthSlider() {
  state.joinDays = collectJoinDays(state.allPoints);
  if (!growthRow || !joinCutoff) return;

  if (!state.joinDays.length) {
    growthRow.hidden = true;
    return;
  }

  growthRow.hidden = false;
  joinCutoff.min = "0";
  joinCutoff.max = String(state.joinDays.length - 1);
  joinCutoff.value = String(state.joinDays.length - 1);
}

function render() {
  const points = pointsJoinedBy(state.allPoints, currentCutoffDay());
  buildPoints(points);
  buildHeat(points);
  updateLayerVisibility();
  updateKpis(points);
}

function stopPlay() {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
  if (btnPlay) btnPlay.textContent = "Play";
}

function startPlay() {
  if (!state.joinDays.length) return;
  const last = state.joinDays.length - 1;
  if (Number(joinCutoff.value) >= last) joinCutoff.value = "0";
  render();

  const interval = Math.max(40, Math.min(400, 6000 / state.joinDays.length));

  if (btnPlay) btnPlay.textContent = "Pause";
  playTimer = setInterval(() => {
    const next = Number(joinCutoff.value) + 1;
    joinCutoff.value = String(next);
    render();
    if (next >= last) stopPlay();
  }, interval);
}

async function main() {
  try {
    clearError();
    statEl.textContent = "Loading data…";

    const res = await fetch(POINTS_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to fetch ${POINTS_URL}`);

    const raw = await res.json();
    state.allPoints = normalizePoints(raw);

    setupGrowthSlider();
    render();
    refitBounds(state.allPoints);
    updateSummary();
  } catch (err) {
    console.error(err);
    showError(String(err));
    statEl.textContent = "Could not load data.";
  }
}

initMap();

pointRadius.addEventListener("input", render);
heatRadius.addEventListener("input", render);
heatBlur.addEventListener("input", render);

togglePoints.addEventListener("change", updateLayerVisibility);
toggleHeat.addEventListener("change", updateLayerVisibility);

if (btnRefit) {
  btnRefit.addEventListener("click", () => refitBounds(state.allPoints));
}

if (joinCutoff) {
  joinCutoff.addEventListener("input", () => {
    stopPlay();
    render();
  });
}

if (btnPlay) {
  btnPlay.addEventListener("click", () =>
    playTimer ? stopPlay() : startPlay(),
  );
}

main();
