<script setup>
import BaseIcon from '@/components/BaseIcon/BaseIcon.vue';
/**
 * A simple error message component for use with the BasePdfViewer.
 * Currently it is a very simple stack of boxes with one for the title and error message,
 * and another for additional info text below.
 */
defineOptions({
  name: "BasePdfViewerError",
});

const props = defineProps({
  /**
   * path or URL to the PDF file to display
   * @type {string}
   */
  title: {
    type: String,
    default: "",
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
   * The error message to display
   * @type {string}
   */
  error: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <section
    class="base-pdf-error column-with-width-limit"
    aria-labelledby="base-pdf-error__title">
    <div class="column-centered not-full-width box text-centered">
      <p
        id="base-pdf-error-title__title"
        class="base-pdf-error__title">
        {{ title }}
      </p>
      <p
        v-for="line in props.additionalInfo"
        :key="line">
        {{ line }}
      </p>
    </div>
    <div class="row-baseline gap-small not-full-width box">
      <BaseIcon
        name="attention"
        class="base-pdf-error__icon icon-small" />
      <span class="font-small">
        {{ props.error }}
      </span>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use "@/styles/variables" as *;

//#region COMPOSITION / LAYOUT ----
.column-with-width-limit {
  display: grid;
  justify-content: center;
  align-content: center;

  container-type: inline-size;

  --_item-max: var(--base-cwwl-item-max-desktop, 40%);
  grid-template-columns: fit-content(var(--_item-max));
  @media (max-width: $tablet) {
    --_item-max: var(--base-cwwl-item-max-tablet, 60%);
  }
  @media (max-width: $mobile) {
    --_item-max: var(--base-cwwl-item-max-mobile, 75%);
  }
  & > * {
    min-width: var(--base-cwwl-item-min, 200px);
  }
}
.row-baseline {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  justify-content: center;
  :where(&) {
    // a default value, overwritten by any other class. the `where` lowers specificity to 0.
    gap: $spacing;
  }
}
.column-centered {
  display: flex;
  flex-direction: column;
  align-items: center;
  :where(&) {
    // a default value, overwritten by any other class. the `where` lowers specificity to 0.
    gap: $spacing;
  }
}
.gap-small {
    gap: $spacing-small
}
//#endregion

//#region COMPOSITION / STYLE ------
.box {
  padding: $spacing-small $spacing;
  margin-top: $spacing-small;
  background-color: $overlay-background-light;
  color: white;
}

.icon-small {
  width: $icon-small;
  height: $icon-small;
  min-width: $icon-small;
  min-height: $icon-small;
}

.font-small {
  font-size: $font-size-small;
}
.text-centered {
    text-align: center;
}
//#endregion

//#region BLOCKS ----------------
.base-pdf-error__title {
  font-weight: 600;
  word-break: break-all;
}
///// #endregion
</style>
