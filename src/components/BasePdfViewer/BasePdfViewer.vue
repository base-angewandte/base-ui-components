<script setup>
import { computed } from "vue";
import BaseLoader from "@/components/BaseLoader/BaseLoader.vue";
import BasePdfViewerError from "./BasePdfViewerError.vue";
import BasePdfZoom from "./BasePdfZoom.vue";

//#region EmbedPDF ------------------
import { usePdfiumEngine } from "@embedpdf/engines/vue";
import { EmbedPDF } from "@embedpdf/core/vue";
import { createPluginRegistration } from "@embedpdf/core";
import { ViewportPluginPackage, Viewport } from "@embedpdf/plugin-viewport/vue";
import { ScrollPluginPackage, Scroller } from "@embedpdf/plugin-scroll/vue";
import {
  ZoomPluginPackage,
  ZoomMode,
  ZoomGestureWrapper,
} from "@embedpdf/plugin-zoom/vue";
import {
  DocumentManagerPluginPackage,
  DocumentContent,
} from "@embedpdf/plugin-document-manager/vue";
import { RenderLayer, RenderPluginPackage } from "@embedpdf/plugin-render/vue";
//#endregion ------------------------

/** 
 * An custom embedPDF-based PDF viewer. It comes with a zoom slider,
 * scroll- and zoomable viewport, as well as basic error handling.
 */
defineOptions({
  name: "BasePdfViewer",
});

const props = defineProps({
  /**
   * path or URL to the PDF file to display
   */
  src: {
    type: String,
    required: true,
  },

  /**
   * additional info text below file name shown
   * in the case of an error
   */
  additionalInfo: {
    type: Array,
    default: () => [],
  },

  /**
   * the text to show to the user if the engine or the PDF fails to load
   */
  errorMessageText: {
    type: String,
    default: "The PDF couldn't be opened in the PDF-viewer"
  },

  /**
   * Determines whether there is a visible UI element that allows controlling the zoom.
   * Even if it's hidden, the pinch and ctrl+wheel zoom still works.
   */
  showZoomSlider: {
    type: Boolean,
    default: true,
  },

  /**
   * Determines if the zoom slider is aligned with the border box or content box of the viewport,
   * i.e. whether it is offset by the padding that embedPDF uses, or in in less technical terms
   * whether the slider is aligned with the top of the first page (internal) or other elements next 
   * to the PdfViewer (external). With the default transparent background that is a trade-off; another
   * way ot resolve it, is by setting a background-color (or border) on the BasePdfViewer and
   * using "internal", thus getting visual alignment both internally and externally.
   */
  alignZoomSlider: {
    type: String,
    validator: (value) => ['external', 'internal'].includes(value),
    default: 'internal',
  },
});

// Defines the minimum zoom level. Zoom happens in log-space, hence the `**`
const minZoom = 2 ** -3;

// Defines the maximum zoom level. Zoom happens in log-space, hence the `**`
const maxZoom = 2 ** 3;

// 1. Initialize the engine with the Vue composable
const { engine, isLoading, error } = usePdfiumEngine();

// 2. Register the plugins we need
const plugins = [
  createPluginRegistration(DocumentManagerPluginPackage, {
    initialDocuments: [{ url: props.src }],
  }),
  createPluginRegistration(ViewportPluginPackage),
  createPluginRegistration(ScrollPluginPackage, {
    // limits virtual items (~non-visible pages or page spreads) 
    // to two on either side (down from the default of 4). This 
    // reduces memory impact at the cost of scrolling smoothness
    defaultBufferSize: 2,
  }),
  createPluginRegistration(ZoomPluginPackage, {
    defaultZoomLevel: ZoomMode.FitPage,
    minZoom,
    maxZoom,
  }),
  createPluginRegistration(RenderPluginPackage),
];

// The name of the file, without the folder path
const filename = computed(() => props.src?.split("/").pop());

/**
 * Suppresses propagation for drag events if the PDF viewer can handle them.
 * In particular this pertains to horizontal scroll, to prevent clashing with
 * horizontal drag handlers of parents, like when using the viewer inside of `BaseMediaCarousel`
 * @param event 
 */
function handleViewportDragStart(event) {
  if (!["pointerdown", "mousedown", "touchstart"].includes(event.type)) return;
  const viewport = event.currentTarget;
  const canScrollHorizontally = viewport.scrollWidth > viewport.clientWidth;
  const isTouchEvent = (
    event.type === "touchstart" ||
    (event.type === "pointerdown" && event.pointerType === "touch")
  );
  const isMouseEvent = event.type === "mousedown" ||
    (event.type === "pointerdown" && event.pointerType === "mouse");
  const scrollbarHeight = (viewport.offsetHeight - viewport.clientHeight) || 16;
  const startsOnHorizontalScrollbar = isMouseEvent
    && event.target === viewport
    && event.offsetY >= viewport.clientHeight - scrollbarHeight;

  if (
    canScrollHorizontally &&
    (isTouchEvent || startsOnHorizontalScrollbar)
  ) {
    event.stopPropagation();
  }
}
</script>

<template>
  <div class="fill-parent">
    <div
      v-if="isLoading || !engine"
      class="fill-parent">
      <BaseLoader style="top: 50%" />
    </div>

    <!--Engine loading error-->
    <!-- @slot Error message: If an error occurs, e.g. either the PDF viewer fails to initialize, the PDF fails to load, or to open an error message is rendered instead of the PDF. Overwrite this slot, if you want to provide your own style of error message. 
    @binding filename {string} - as split off the path of the src prop, e.g. "myfile.pdf"
    @binding additionalInfo {string[]} - as the additionalInfo prop passed to the BasePdfViewer component
    @binding error {string} - the error message -->
    <slot
      v-else-if="error"
      name="error"
      :filename="filename"
      :additional-info="props.additionalInfo"
      :error="'The PDF Engine failed to load: ' + error.message">
      <BasePdfViewerError
        class="fill-parent"
        :title="filename"
        :additional-info="props.additionalInfo"
        :error="errorMessageText" />
    </slot>

    <!-- 3. Wrap our UI with the <EmbedPDF> provider -->
    <EmbedPDF
      v-else
      v-slot="{ activeDocumentId }"
      :engine="engine"
      :plugins="plugins">
      <DocumentContent
        v-if="activeDocumentId"
        v-slot="{ isLoaded, isError, documentState }"
        :document-id="activeDocumentId">
        <!-- PDF loading error-->
        <!-- @slot Error message: If an error occurs, e.g. either the PDF viewer fails to initialize, the PDF fails to load, or to open an error message is rendered instead of the PDF. Overwrite this slot, if you want to provide your own style of error message. 
        @binding filename {string} - as split off the path of the src prop, e.g. "myfile.pdf"
        @binding additionalInfo {string[]} - as the additionalInfo prop passed to the BasePdfViewer component
        @binding error {string} - the error message -->
        <slot
          v-if="isError"
          name="error"
          :filename="filename"
          :additional-info="props.additionalInfo"
          :error="'PDF failed to load: ' + documentState.error">
          <BasePdfViewerError
            v-if="isError"
            class="fill-parent"
            :title="filename"
            :additional-info="props.additionalInfo"
            :error="errorMessageText" />
        </slot>

        <div
          v-else-if="!isLoaded"
          class="fill-parent">
          <BaseLoader style="top: 50%" />
        </div>
        <div
          v-else
          class="fill-parent new-layout-context">
          <BasePdfZoom
            v-if="showZoomSlider"
            :document-id="activeDocumentId"
            :min="minZoom"
            :max="maxZoom"
            :class="[
              'top-left-overlay',
              alignZoomSlider === 'internal' ? 'tlo--offset-by-embedpdf-padding' : '',
              'box-shadow-with-hover',
            ]" />
          <Viewport
            :document-id="activeDocumentId"
            class="fill-parent"
            @pointerdown="handleViewportDragStart"
            @mousedown="handleViewportDragStart"
            @touchstart="handleViewportDragStart">
            <!--^ Viewport is the element that contains the pages. embedPDF adds 
            inline sizes here, so the fill class is redundant, but left here for 
            the sake of clarity and ensurance -->
            <div class="cover-parent center-left">
              <!--
              ^ embedPDF handles horizontal positioning through a margin-left, 
              so we just need to center vertically 
              -->
              <ZoomGestureWrapper :document-id="activeDocumentId">
                <Scroller :document-id="activeDocumentId">
                  <template #default="{ page }">
                    <div
                      :style="{
                        width: page.width + 'px',
                        height: page.height + 'px',
                      }">
                      <!-- The RenderLayer is responsible for drawing the page -->
                      <RenderLayer
                        :document-id="activeDocumentId"
                        :page-index="page.pageIndex" />
                    </div>
                  </template>
                </Scroller>
              </ZoomGestureWrapper>
            </div>
          </Viewport>
        </div>
      </DocumentContent>
    </EmbedPDF>
  </div>
</template>

<style lang="scss" scoped>
@use "@/styles/variables" as *;

.fill-parent {
  width: 100%;
  height: 100%;
}

/*
 * Fills the parent and allowing overfilling
 */
.cover-parent {
  width: max-content;
  height: max-content;
  min-width: 100%;
  min-height: 100%;
}

.center-left {
  display: grid;
  // center along column axis
  align-items: center;
  // put them at the start of the row without stretching/compressing
  justify-items: start;
}

.new-layout-context {
  // establishes a new stacking context
  // makes this element the reference for position:absolute in descendants
  position: relative;

  // new container context
  // makes this element the reference for container queries in descendants
  container-type: size;

  // new stacking context
  // makes this element the reference for z-indices in descendants
  z-index: 0;
}

.top-left-overlay {
  position: absolute;
  z-index: 10;
}

.tlo--offset-by-embedpdf-padding {
  // align with the automatically added 10px padding
  // on the viewport
  top: 10px;
  left: 10px;
}

.box-shadow-with-hover {
  box-shadow: $box-shadow-hov;

  &:hover {
    box-shadow: $box-shadow-edit;
  }
}
</style>
