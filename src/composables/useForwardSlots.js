import { useSlots, computed } from 'vue';
/**
 * easily pass on all slots except 'excluded' to children via
 *       <template
 *         v-for="(_, slotName) in forwardSlots"
 *         :key="slotName"
 *         #[slotName]="slotProps">
 *         <!-- @slot all slots available in [BaseFormFieldCreator](BaseFormFieldCreator) are also available here. -->
 *         <slot
 *           :name="slotName"
 *           v-bind="slotProps" />
 *       </template>
 *
 * @param {string[]} exclude - provide slot names which will be excluded from slots available via
 *  `forwardSlots`
 * @returns {{forwardSlots: ComputedRef<{[p: string]: function(...[any]): VNode[]}>}}
 */
export function useForwardSlots({ exclude } = {
  exclude: [],
}) {
  // get all slots that were set by parent
  const slots = useSlots();
  /**
   * filter out the ones that are used in this component (otherwise internally set html
   *  elements will be overwritten!
   * @type {ComputedRef<{[p: string]: (...args: IfAny<any, any[], [any] | []>) => VNode[]}>}
   */
  const forwardSlots = computed(() => {
    if (exclude.length) {
      return Object.fromEntries(Object.entries(slots)
        .filter(([key]) => !exclude.includes(key)))
    }
    return slots;
  });

  return {
    forwardSlots,
  }
}
