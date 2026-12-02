<script setup>
import { ref } from 'vue';
import { useExtractAttrs } from '@/composables/index.js';

/**
 * Re-usable expand transition element made with Vue Transition
 */

defineOptions({
  name: 'BaseExpandTransition',
  // vue transition can not inherit attributes
  inheritAttrs: false,
});
defineProps({
  /**
   * control expand state
   */
  isExpanded: {
    type: Boolean,
    default: false
  },
  /**
   * specify the HTML element the expand container should be rendered as
   * only native HTML elements are supported
   */
  renderAs: {
    type: String,
    default: 'div'
  },
});
/**
 * vue transition element can not inherit just any attributes - so forward
 * any attributes set on the component to the transition div except
 * the transition event listeners that should be usable on parent to do
 * additional stuff
 */
const { rootAttrs, forwardAttrs } = useExtractAttrs({
  filterAttrs: [
    'onBeforeEnter',
    'onEnter',
    'onAfterEnter',
    'onBeforeLeave',
    'onLeave',
    'onAfterLeave',
  ],
});
//#region ----- RESIZE OBSERVER -----
/**
 * in order to adjust the transition to any element changes that happen AFTER
 * transition has started we observe the element while resizing
 * @type {Ref<any>}
 */
const resizeObserver = ref();
/**
 * store the last set element scrollHeight so the 'max-height' style attribute
 *  is really only updated when changed during resize
 * @type {Ref<UnwrapRef<number>, UnwrapRef<number> | number>}
 */
const previousScrollHeight = ref(0);
//#endregion

//#region ----- TRANSITION FUNCTION HANDLERS -----
/**
 * Vue Transition event called before enter transition start
 * @param {HTMLElement} el - the transition child element
 */
function beforeEnter(el) {
  // set starting height to 0
  resetMaxHeight(el);
  // add the resize observer on transition start
  resizeObserver.value = new ResizeObserver(() => {
    // Only update while maxHeight is actively controlled.
    if (el.style.maxHeight && el.scrollHeight !== previousScrollHeight.value) {
      setMaxHeight(el);
    }
  });
  resizeObserver.value.observe(el);
}
/**
 * Vue Transition event called on enter transition start
 * @param {HTMLElement} el - the transition child element
 */
function enter(el) {
  // determine and set the desired max-height
  setMaxHeight(el);
}
/**
 * Vue Transition event called when enter transition has finished
 * @param {HTMLElement} el - the transition child element
 */
function afterEnter(el) {
  // remove the inline style again
  el.style.removeProperty('max-height');
  // remove resize observer when the transition is complete
  if (resizeObserver.value) {
    resizeObserver.value.disconnect();
  }
}
/**
 * Vue Transition event called before leave transition start
 * @param {HTMLElement} el - the transition child element
 */
function beforeLeave(el) {
  // set the current max-height
  setMaxHeight(el);
}
function leave(el) {
  // set the desired end-state of max-height 0
  resetMaxHeight(el);
}
/**
 * Vue Transition event called after leave transition has finished
 * @param {HTMLElement} el - the transition child element
 */
function afterLeave(el) {
  resizeObserver.value.disconnect();
  el.style.removeProperty('max-height');
}
//#endregion

//#region ----- HELPER FUNCTIONS -----
/**
 * function setting the transition element max-height to scrollHeight
 * @param {HTMLElement} el - the transition child element
 */
function setMaxHeight(el) {
  el.style.setProperty('max-height', `${el.scrollHeight}px`);
  previousScrollHeight.value = el.scrollHeight;
}
/**
 * set element max-height to 0
 * @param {HTMLElement} el - the transition child element
 */
function resetMaxHeight(el) {
  el.style.setProperty('max-height', '0px');
}
//#endregion
</script>

<template>
  <Transition
    name="base-expand"
    v-bind="rootAttrs"
    @before-enter="beforeEnter"
    @enter="enter"
    @after-enter="afterEnter"
    @leave="leave"
    @before-leave="beforeLeave"
    @after-leave="afterLeave">
    <!-- Suspense is needed in case there are async loaded components in the slot so that
      scrollHeight is still set correctly -->
    <Suspense v-if="isExpanded">
      <!-- adding a wrapper element here to have more control over slot content (e.g. because Transition
      requires exactly one child element -->
      <component
        :is="renderAs"
        v-bind="forwardAttrs"
        class="base-expand-transition">
        <!-- @slot add content that should be expanded here. Please be advised that slot availability might depend on prop `renderAs` if a Vue Component was specified -->
        <slot />
      </component>
    </Suspense>
  </Transition>
</template>

<style scoped lang="scss">
// set some basics here however desired transition state needs to be added
// via js dynamically since max-height needs to be calculated (from scrollHeight)
.base-expand-enter-active,
.base-expand-leave-active {
  // only set transition attribute DURING actual transition to prevent unwanted side effects
  // (transition animation occurring when the element has changes in max-height for other reasons)
  transition: max-height var(--expand-transition-duration, 300ms) ease-in-out;
  overflow: hidden;
}
</style>
