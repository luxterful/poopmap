<template>
  <div class="relative w-screen h-dvh overflow-hidden">
    <div id="map" class="w-full h-full" />

    <!-- Centered pin cursor (visible in placement mode) -->
    <div
      v-if="placing"
      class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-4xl pointer-events-none z-20"
    >
      📍
    </div>

    <!-- Header -->
    <div
      class="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur shadow safe-top"
    >
      <h1 class="text-base sm:text-lg font-bold truncate mr-3">
        Poopmap Neubrunn
      </h1>
      <div v-if="!modalMode" class="flex items-center gap-2">
        <select
          v-if="!placing"
          v-model="filterDays"
          class="px-2 py-2 sm:px-3 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option v-for="opt in filterOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        <button
          v-if="placing"
          class="shrink-0 px-3 py-2 sm:px-4 rounded-lg text-sm sm:text-base font-semibold border border-gray-300 text-gray-700 active:bg-gray-100 transition-colors"
          @click="cancelPlacing"
        >
          Cancel
        </button>
        <button
          class="shrink-0 px-3 py-2 sm:px-4 rounded-lg text-white text-sm sm:text-base font-semibold active:scale-95 transition-transform"
          :class="placing ? 'bg-green-600' : 'bg-amber-700'"
          @click="handleButton"
        >
          {{ placing ? "Confirm" : "Add 💩" }}
        </button>
      </div>
    </div>

    <!-- New Poop Modal -->
    <div
      v-if="modalMode === 'new'"
      class="absolute inset-0 z-30 flex items-end sm:items-center justify-center bg-black/50"
      @click.self="cancelModal"
    >
      <div
        class="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5 sm:p-6 w-full sm:mx-4 sm:max-w-sm space-y-4 safe-bottom max-h-[90dvh] overflow-y-auto"
      >
        <h2 class="text-lg font-bold">New Poop</h2>

        <div class="flex items-start justify-between">
          <div class="text-sm text-gray-600 space-y-1">
            <p>Lat: {{ pendingLat?.toFixed(6) }}</p>
            <p>Lng: {{ pendingLng?.toFixed(6) }}</p>
          </div>
          <button
            class="text-sm text-amber-700 font-semibold active:text-amber-900"
            @click="changeLocation"
          >
            Change location
          </button>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Photo (required)</label
          >
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            capture="environment"
            class="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            @change="onFileChange"
          />
          <img
            v-if="imagePreview"
            :src="imagePreview"
            class="mt-2 rounded-lg max-h-40 sm:max-h-48 w-full object-cover"
          />
        </div>

        <div class="flex gap-3">
          <button
            class="flex-1 px-4 py-3 sm:py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold active:bg-gray-100 transition-colors"
            @click="cancelModal"
          >
            Cancel
          </button>
          <button
            class="flex-1 px-4 py-3 sm:py-2 rounded-lg text-white font-semibold active:scale-95 transition-transform"
            :class="
              selectedFile ? 'bg-green-600' : 'bg-gray-300 cursor-not-allowed'
            "
            :disabled="!selectedFile || submitting"
            @click="submitPoop"
          >
            {{ submitting ? "Saving..." : "Confirm" }}
          </button>
        </div>
      </div>
    </div>

    <!-- View Poop Modal -->
    <div
      v-if="modalMode === 'view' && viewPoop"
      class="absolute inset-0 z-30 flex items-end sm:items-center justify-center bg-black/50"
      @click.self="cancelModal"
    >
      <div
        class="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5 sm:p-6 w-full sm:mx-4 sm:max-w-sm space-y-4 safe-bottom max-h-[90dvh] overflow-y-auto"
      >
        <h2 class="text-lg font-bold">💩 Poop</h2>

        <img
          :src="`/api/uploads/${viewPoop.image}`"
          class="rounded-lg max-h-56 sm:max-h-64 w-full object-cover"
        />

        <p class="text-sm text-gray-600">
          {{ formatDate(viewPoop.created_at) }}
        </p>

        <button
          class="w-full px-4 py-3 sm:py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold active:bg-gray-100 transition-colors"
          @click="cancelModal"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import mapboxgl from "mapbox-gl";

interface Poop {
  id: number;
  lat: number;
  lng: number;
  image: string;
  created_at: string;
}

const config = useRuntimeConfig();
let map: mapboxgl.Map | null = null;
let activeMarkers: mapboxgl.Marker[] = [];
let allPoops: Poop[] = [];

const placing = ref(false);
const relocating = ref(false);
const modalMode = ref<"new" | "view" | null>(null);
const pendingLat = ref<number>();
const pendingLng = ref<number>();
const selectedFile = ref<File | null>(null);
const imagePreview = ref<string>();
const submitting = ref(false);
const fileInput = ref<HTMLInputElement>();
const viewPoop = ref<Poop | null>(null);

const filterOptions = [
  { value: 1, label: "1 day" },
  { value: 3, label: "3 days" },
  { value: 5, label: "5 days" },
  { value: 7, label: "7 days" },
  { value: 10, label: "10 days" },
  { value: 14, label: "14 days" },
  { value: 20, label: "20 days" },
  { value: 30, label: "30 days" },
  { value: 0, label: "All" },
];
const filterDays = ref(7);

function formatDate(dateStr: string) {
  return new Date(dateStr + "Z").toLocaleString();
}

function getPoopAgeDays(createdAt: string): number {
  const ageMs = Date.now() - new Date(createdAt + "Z").getTime();
  return ageMs / (1000 * 60 * 60 * 24);
}

function getPoopOpacity(ageDays: number, maxDays: number): number {
  if (maxDays === 0) return 1;
  if (ageDays > maxDays) return 0;
  return 0.25 + 0.75 * (1 - ageDays / maxDays);
}

function clearMarkers() {
  for (const marker of activeMarkers) {
    marker.remove();
  }
  activeMarkers = [];
}

function renderMarkers() {
  clearMarkers();
  if (!map) return;
  const days = filterDays.value;
  for (const poop of allPoops) {
    const ageDays = getPoopAgeDays(poop.created_at);
    const opacity = getPoopOpacity(ageDays, days);
    if (opacity <= 0) continue;
    const el = document.createElement("div");
    const inner = document.createElement("span");
    inner.textContent = "💩";
    inner.style.fontSize = "32px";
    inner.style.opacity = String(opacity);
    inner.style.display = "block";
    el.style.cursor = "pointer";
    el.appendChild(inner);
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      viewPoop.value = poop;
      modalMode.value = "view";
    });
    const marker = new mapboxgl.Marker({ element: el })
      .setLngLat([poop.lng, poop.lat])
      .addTo(map);
    activeMarkers.push(marker);
  }
}

watch(filterDays, () => {
  renderMarkers();
});

function getGeolocation(): Promise<GeolocationPosition | null> {
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5000 },
    );
  });
}

function cancelPlacing() {
  placing.value = false;
  relocating.value = false;
}

async function handleButton() {
  if (placing.value) {
    if (!map) return;
    const center = map.getCenter();
    pendingLat.value = center.lat;
    pendingLng.value = center.lng;
    placing.value = false;
    if (relocating.value) {
      relocating.value = false;
    }
    modalMode.value = "new";
    return;
  }

  const pos = await getGeolocation();
  if (pos) {
    pendingLat.value = pos.coords.latitude;
    pendingLng.value = pos.coords.longitude;
    modalMode.value = "new";
  } else {
    placing.value = true;
  }
}

function changeLocation() {
  modalMode.value = null;
  relocating.value = true;
  placing.value = true;
  if (map && pendingLat.value != null && pendingLng.value != null) {
    map.flyTo({ center: [pendingLng.value, pendingLat.value], zoom: 17 });
  }
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  selectedFile.value = file;
  imagePreview.value = URL.createObjectURL(file);
}

function cancelModal() {
  modalMode.value = null;
  selectedFile.value = null;
  imagePreview.value = undefined;
  viewPoop.value = null;
  relocating.value = false;
}

async function submitPoop() {
  if (
    !selectedFile.value ||
    pendingLat.value == null ||
    pendingLng.value == null
  )
    return;
  submitting.value = true;

  const form = new FormData();
  form.append("lat", String(pendingLat.value));
  form.append("lng", String(pendingLng.value));
  form.append("image", selectedFile.value);

  try {
    const created = await $fetch<Poop>("/api/poops", {
      method: "POST",
      body: form,
    });
    allPoops.unshift(created);
    renderMarkers();
    cancelModal();
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  mapboxgl.accessToken = config.public.mapboxToken;

  map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: [9.672210416618325, 49.73102260229567],
    zoom: 15,
  });

  allPoops = await $fetch<Poop[]>("/api/poops");
  renderMarkers();
});

onUnmounted(() => {
  map?.remove();
  map = null;
});
</script>

<style scoped>
.safe-top {
  padding-top: max(0.75rem, env(safe-area-inset-top));
}
.safe-bottom {
  padding-bottom: max(1.25rem, env(safe-area-inset-bottom));
}
</style>
