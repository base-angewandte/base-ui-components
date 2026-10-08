<script setup></script>

<script setup>
import { ref } from "vue";
import { PDFViewer } from "@embedpdf/vue-pdf-viewer";

const props = defineProps({
  /**
   * path or URL to the PDF file to display
   * @type {string}
   */
  src: {
    type: String,
    default: "",
  },
  /**
   * setting this to true will show the toolbar for the PDF viewer
   * @type {boolean}
   */
  showToolbar: {
    type: Boolean,
    default: false,
  },
});

const container = ref(null);
const handleInit = (c) => {
  container.value = c;
};
const handleReady = (registry) => {
  const ui = registry.getPlugin("ui")?.provides();
  const schema = ui?.getSchema();
  if (!props.showToolbar && ui && schema) {
    ui.mergeSchema({
      toolbars: {
        "main-toolbar": {
          id: "main-toolbar",
          items: [],
        },
      },
      selectionMenus: {
        ...schema.selectionMenus,
        selection: {
          ...schema.selectionMenus.selection,
          id: "selection",
        },
      },
    });
  }
};
</script>

<template>
  <div style="height: 600px">
    <PDFViewer
      :config="{
        src: src,
        theme: { preference: 'light' },
        tabBar: 'never',
        disabledCategories: [
          'annotation',
          'form',
          'redaction',
          'insert',
          'document',
          'panel',
          'selection',
          'history',
          'tools',
          'navigation',
        ],
      }"
      :style="{ width: '100%', height: '100%' }"
      @init="handleInit"
      @ready="handleReady" />
  </div>
</template>
