<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import BaseRangeSlider from "@/components/BaseRangeSlider/BaseRangeSlider.vue";

import { useZoom } from "@embedpdf/plugin-zoom/vue";

/**
 * A zoom-slider to be used with BasePdfViewer. Works in logarithmic space.
 */
defineOptions({
  name: "BasePdfZoom",
});

const props = defineProps({
  /**
   * id of the document in embedPDF
   */
  documentId: {
    type: String,
    default: "",
  },

  /**
   * Minimal zoom on the slider. Will be rounded to the nearest exp of 2.
   */
  min: {
    type: Number,
    default: 2 ** -3,
  },

  /**
   * Maximal zoom on the slider. Will be rounded to the nearest exp of 2.
   */
  max: {
    type: Number,
    default: 2 ** 3,
  },

  /**
   * Step width in the log2 space
   */
  logStep: {
    type: Number,
    default: 0.5,
  },
});

// Pass the documentId as a getter function
const { provides: zoomProvides, state: zoomState } = useZoom(
  () => props.documentId
);

const sliderValue = ref(0);
/* Used to prevent the zoomState watcher from resetting the handle if a 
 * debounced zoom request finishes while the pointer is still down.
*/
const isSliderInteracting = ref(false);
let zoomTimeout;

watch(
  [() => zoomState.value.currentZoomLevel, isSliderInteracting],
  ([currentZoomLevel, isInteracting]) => {
    if (!isInteracting && zoomTimeout === undefined) {
      sliderValue.value = Math.log2(currentZoomLevel);
    }
  },
  { immediate: true }
);

/**
 * Call to provides.setZoom, debounced to avoid the performance cost of overlapping renders
 * @param zoom
 */
function setZoom(zoom) {
    sliderValue.value = zoom;
    if(zoomTimeout !== undefined) {
        clearTimeout(zoomTimeout);
    }
    zoomTimeout = setTimeout(() => {
        zoomTimeout = undefined
        zoomProvides.value.requestZoom(2 ** zoom)
    }, 200)
}

onBeforeUnmount(() => clearTimeout(zoomTimeout));
</script>

<template>
  <BaseRangeSlider
    v-if="zoomProvides"
    :min="Math.round(Math.log2(min))"
    :max="Math.round(Math.log2(max))"
    :step="logStep"
    :model-value="sliderValue"
    @pointerdown.capture="isSliderInteracting = true"
    @pointerup.capture="isSliderInteracting = false"
    @pointercancel.capture="isSliderInteracting = false"
    @update:model-value="(value) => setZoom(value)" />
</template>
