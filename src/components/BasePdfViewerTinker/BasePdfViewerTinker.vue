<script setup>
import { usePdfiumEngine } from "@embedpdf/engines/vue";
import { EmbedPDF } from "@embedpdf/core/vue";
import { createPluginRegistration } from "@embedpdf/core";

// Import the essential plugins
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

const props = defineProps({
  /**
   * path or URL to the PDF file to display
   * @type {string}
   */
  src: {
    type: String,
    default: "",
  },
});

// 1. Initialize the engine with the Vue composable
const { engine, isLoading, error } = usePdfiumEngine();

// 2. Register the plugins you need
const plugins = [
  createPluginRegistration(DocumentManagerPluginPackage, {
    initialDocuments: [{ url: props.src }],
  }),
  createPluginRegistration(ViewportPluginPackage),
  createPluginRegistration(ScrollPluginPackage),
  createPluginRegistration(ZoomPluginPackage, {
    // automatic: the actual document width or the viewport width if it's smaller
    defaultZoomLevel: ZoomMode.Automatic,
  }),
  createPluginRegistration(RenderPluginPackage),
];
</script>

<template>
  <div class="base-pdf-viewer-tinker fill-parent">
    <div
      v-if="isLoading || !engine"
      class="fill-parent">
      <BaseLoader style="top: 50%" />
    </div>

    <BasePdfViewerError
      v-else-if="error"
      class="fill-parent"
      :error="`Unable to load PDF engine: ${error.message}`" />

    <!-- 3. Wrap your UI with the <EmbedPDF> provider -->
    <EmbedPDF
      v-else
      v-slot="{ activeDocumentId }"
      :engine="engine"
      :plugins="plugins">
      <DocumentContent
        v-if="activeDocumentId"
        v-slot="{ isLoaded, isError, documentState }"
        :document-id="activeDocumentId">
        <BasePdfViewerError
          v-if="isError"
          class="fill-parent"
          :error="`Unable to load PDF: ${documentState.error}`" />
        <div
          v-else-if="!isLoaded"
          class="fill-parent">
          <BaseLoader style="top: 50%" />
        </div>
        <Viewport
          v-else
          :document-id="activeDocumentId"
          class="fill-parent">
          <!--^ Viewport is the element that contains the pages. embedPDF adds 
            inline sizes here, so the fill class is redundant, but left here for 
            the sake of clarity and ensurance -->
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
        </Viewport>
      </DocumentContent>
    </EmbedPDF>
  </div>
</template>

<style lang="scss" scoped>
.fill-parent {
  width: 100%;
  height: 100%;
}
</style>
