<script>
import BaseButton from '@/components/BaseButton/BaseButton.vue';
import BaseExpandListRow from '@/components/BaseExpandList/BaseExpandListRow.vue';
import { useId } from '@/composables/useId.js';
import { defineAsyncComponent, ref } from 'vue';

export default {
  name: 'BaseExpandList',
  components: {
    BaseButton,
    BaseExpandListRow,
  },
  props: {
    /**
     * should be an object array with the following properties:
     *  **label** `string` - the displayed label
     *  **id** `string` - an identifier
     *  **data** `Object[]` - an object array with the property:
     *    \* **label** `string` (renders component as
     *    expandable row) or
     *    * **value** `string` (renders component as entry row)
     *
     * optional properties:
     *  **count** `number` - used for the number shown in brackets
     *    (else the array length will be used)
     *  **hidden** `boolean` - used to set visibility and is set in edit mode to toggle item
     *
     *  the v-model directive might be used on this prop
     */
    data: {
      type: Array,
      default: () => [],
    },
    /**
     * set edit mode from outside
     */
    edit: {
      type: Boolean,
      default: false,
    },
    /**
     * specify number of minimal displayed items
     */
    minItems: {
      type: Number,
      default: 3,
    },
    /**
     * expand multiple items
     */
    multiple: {
      type: Boolean,
      default: false,
    },
    /**
     * button text to show more content
     */
    showMoreText: {
      type: String,
      default: 'Show all',
    },
    /**
     * button text to show less content
     */
    showLessText: {
      type: String,
      default: 'Show less',
    },
    /**
     * button text to hide item
     */
    editHideText: {
      type: String,
      default: 'Hide',
    },
    /**
     * button text to show item
     */
    editShowText: {
      type: String,
      default: 'Show',
    },
    /**
     * additional texts for screen-reader users to order items.
     *   object that needs to have the following properties:
     *   **activate**: Text read when item is focused, use variable {state} to
     *    announce item visibility - specify text used in properties 'hidden' and 'visible'
     *   **activated**: Text read after item was activated (selected by enter key)
     *   **description**: Text read on initial list focus
     *   **moved**: Text read after item was moved; can contain variables {pos} (for new position) and {total}
     *   **visible**: string substituted to 'activate' text for state variable if item is visible
     *   **hidden**: string substituted to 'activate' text for state variable if item is hidden
     *
     */
    assistiveText: {
      type: Object,
      default: () => ({
        activate: 'Use the Enter key to select item. Item is currently {state}',
        activated: 'Item selected. Use arrow keys to order item.',
        description: 'Use Tab key to navigate to item an order item.',
        moved: 'Item moved: {pos} of {total}',
        visible: 'visible',
        hidden: 'hidden',
      }),
      validator: val => Object.keys(val)
        .every(key => ['activate', 'activated', 'description', 'moved', 'visible', 'hidden'].includes(key)),
    },
    /**
     * specify the type of visibility switch in edit mode
     *  **button**: a [BaseButton](BaseButton) without text
     *  **toggle**: a [BaseToggle](BaseToggle) element without text
     */
    controlType: {
      type: String,
      default: 'button',
      validator: val => ['button', 'toggle'].includes(val),
    },
    /**
     * define which items are expanded
     * v-model might be used on this property
     */
    expanded: {
      type: Array,
      default: () => [],
    },
    /**
     * option to disable the edit functionalities of the element (toggle and draggable)
     */
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    'saved',
    'update:expanded',
    'update:data',
    /**
     * triggered when async component is initialized
     *
     * @event update:edit-mode-is-ready
     * @param {boolean} - the current loading state
     */
    'update:edit-mode-is-ready'],
  setup(props, { emit }) {
    /** HANDLE ASYNC COMPONENT */
    // store state if component is loaded
    const draggableIsLoaded = ref(false);
    // load draggable component asynchronously, emit state when ready
    const Draggable = defineAsyncComponent({
      loader: async () => {
        emit('update:edit-mode-is-ready', false);
        const component = await import('vue-draggable-plus').then(m => m.VueDraggable);
        emit('update:edit-mode-is-ready', true);
        draggableIsLoaded.value = true;
        return component;
      },
    });

    /** INTERNAL ID */
    const internalId = useId();

    return {
      Draggable,
      draggableIsLoaded,
      internalId,
    };
  },
  data() {
    return {
      assertiveText: '',
      showAll: false,
      dataSorted: null,
      originalData: null,
      dragHandle: '',
    };
  },
  computed: {
    // the data array computed for draggable
    dataInt: {
      get() {
        return this.dataSorted || this.data;
      },
      set(val) {
        this.dataSorted = val;
      },
    },
    /**
     * evaluate if editable list is displayed
     * @returns {boolean}
     */
    showEditableList() {
      return this.edit && this.draggableIsLoaded;
    },
    /**
     * evaluate if expandable list is displayed
     * @returns {boolean}
     */
    showList() {
      return (!this.draggableIsLoaded) || (!this.edit && this.draggableIsLoaded);
    },
    /**
     * evaluate if a ghost component to load the draggable component asynchronously is displayed
     * @returns {boolean}
     */
    showDraggableLoader() {
      return this.edit && !this.draggableIsLoaded;
    }
  },
  watch: {
    dataSorted: {
      handler(val) {
        // check if update is actually done by user during edit mode
        // (this is the only time internal data should change!)
        if (this.edit && JSON.stringify(val) !== JSON.stringify(this.data)) {
          /**
           * event emitted when data change internally (e.g. sorting, toggling hidden, etc.).
           *  the v-model directive may be used on the corresponding prop
           *
           * @event update:data
           * @param {Object[]} - the modified data (e.g. from sorting)
           */
          this.$emit('update:data', val);
        }
      },
      deep: true,
    },
    data: {
      handler(val) {
        if (JSON.stringify(val) !== JSON.stringify(this.dataSorted)) {
          this.dataInt = JSON.parse(JSON.stringify(val));
        }
      },
      deep: true,
      immediate: true,
    },
    /**
     * watch edit to create a copy of the data for the reset function
     */
    edit(val) {
      this.assertiveText = '';
      if (val) {
        // save a copy of original data in variable on edit activation
        this.originalData = JSON.parse(JSON.stringify(this.data));

        if (this.draggableIsLoaded) {
          this.$emit('update:edit-mode-is-ready', true);
          this.$nextTick(() => {
            // set focus draggable area on edit start
            this.$refs.baseExpandListDraggable.focus({ preventScroll: true });
          });
        }
      }
    },
    /**
     * watch expanded state and expand items
     */
    expanded(val) {
      this.expandItems(val);
    },
  },
  mounted() {
    // set draggable area depending on device touch capabilities
    // ssr: check when component is mounted because isTouchCapable() uses window object
    this.dragHandle = this.isTouchCapable()
      ? ['.base-expand-item__handle']
      : ['.base-expand-item__handle', '.base-expand-item__label'];
  },
  methods: {
    /**
     * expand items
     *
     * @param {Array} state - expanded state, eg: [0, 1]: level1 first item,
     *  level2 second item is expanded
     */
    expandItems(state) {
      if (!state.length) {
        return;
      }

      // show all list items
      if (state[0] >= this.minItems
        && this.$refs.baseExpandListRow[state[0]]) {
        this.showAll = true;
      }

      // first level
      if (state[0] !== undefined
        && this.$refs.baseExpandListRow[state[0]]) {
        this.$refs.baseExpandListRow[state[0]].expanded = true;
      }

      // second level
      if (state[1] !== undefined
        && this.$refs.baseExpandListRow[state[0]].$refs.baseExpandListRow[state[1]]) {
        this.$refs.baseExpandListRow[state[0]].$refs.baseExpandListRow[state[1]].expanded = true;
      }
    },
    /**
     * emit expanded state of items
     * each array element represents the index of the expanded item per level
     * eg: [0, 1]: level1 first item, level2 second item is expanded
     *
     * @param {Array} value - value to emit
     */
    emitExpandedState(value) {
      /**
       * event triggered when expanded state changes
       *
       * @event update:expanded
       * @param {Array} - array with indices of the expanded item per level; eg: [0, 1]: level1 first item, level2 second item is expanded
       */
      this.$emit('update:expanded', value);
    },
    /**
     * when a row is opened other rows should be closed if multiple is not set true
     * so loop through all baseExpandListRow components to close them
     */
    closeRows() {
      if (!this.multiple && this.$refs.baseExpandListRow?.length) {
        this.$refs.baseExpandListRow.forEach((row) => {
          // eslint-disable-next-line no-param-reassign
          row.expanded = false;
        });
      }
    },
    /**
     * function called from BaseExpandListRow in case a prop of the data variable
     * changes (e.g. hidden)
     * @param {Object} rowData - the updated data of the BaseExpandListRow
     * @param {number} index - the index in the dataInt array
     */
    updateData(rowData, index) {
      this.dataSorted[index] = rowData;
    },
    /**
     * sort list
     *
     * @param {object} obj
     * @property {string} obj.direction - 'up' or 'down'
     * @param {number} index - the previous index of the item in the array
     */
    sort({ direction }, index) {
      // check list boundary
      if ((direction === 'up' && index - 1 < 0)
        || (direction === 'down' && index + 1 >= this.dataInt.length)) {
        // current movable item (focus) needs to stay the same
        this.$refs.baseExpandListRow[index].useAssistiveText = false;
        this.$refs.baseExpandListRow[index].movable = true;
        return;
      }

      // set object to new position
      const to = direction === 'up' ? index - 1 : index + 1;
      const from = index;
      const data = this.dataInt;
      data.splice(to, 0, data.splice(from, 1)[0]);
      this.dataInt = data;

      // set assertive text
      this.assertiveText = this.assistiveText.moved
        .replace('{pos}', to + 1)
        .replace('{total}', this.dataInt.length);

      // set current item movable (focus)
      this.$refs.baseExpandListRow[to].useAssistiveText = false;
      this.$refs.baseExpandListRow[to].movable = true;
    },
    /**
     * reset list data - this always restores the state of the data on
     * last save() triggered (=was triggered in parent)
     * @public
     */
    reset() {
      this.dataInt = JSON.parse(JSON.stringify(this.originalData));
      // watcher on sortedData is not triggered here (because edit is already false)
      // - need to propagate event to parent manually
      this.$emit('update:data', this.dataInt);
    },
    /**
     * save changed data
     * @public
     */
    save() {
      /**
       * triggered on button click
       * @event saved
       * @param {object} - the data altered and ready for saving
       */
      this.$emit('saved', this.dataInt);
      // update reset data copy
      this.originalData = JSON.parse(JSON.stringify(this.dataInt));
    },
    /**
     * set assistiveText for screen readers
     *
     * @param {string} type
     * @param {number} index
     */
    assistive(type, index) {
      const visibilityText = this.dataInt[index].hidden
        ? this.assistiveText.hidden : this.assistiveText.visible;
      const currentSupportString = this.assistiveText[type].replace('{state}', visibilityText);
      if (this.assertiveText === currentSupportString) {
        // clear temporary to trigger screen reader
        this.assertiveText = '';
        // screen reader needs delay to trigger aria-live message
        setTimeout(() => {
          this.assertiveText = currentSupportString;
        }, 1);
        return;
      }
      this.assertiveText = currentSupportString;
    },
    /**
     * check touch capabilities of current device
     *
     * @returns {boolean|*}
     */
    isTouchCapable() {
      return 'ontouchstart' in window
        || (window.DocumentTouch && document instanceof window.DocumentTouch)
        || navigator.maxTouchPoints > 0
        || window.navigator.msMaxTouchPoints > 0;
    },
  },
};
</script>

<template>
  <div class="base-expand-list">
    <!-- List items with clickable head to expand body -->
    <div
      :class="['base-box-shadow', { 'base-box-shadow--edit': edit }]">
      <ul
        v-if="showList">
        <BaseExpandListRow
          v-for="(items, index) in data"
          v-show="index < (showAll ? data.length : minItems)"
          ref="baseExpandListRow"
          :key="index"
          :parent-index="index"
          :data="items"
          :multiple="multiple"
          render-as="li"
          @expanded-state="emitExpandedState"
          @close-rows="closeRows">
          <template
            #content="props">
            <!-- @slot a slot to provide customized entry row
              @binding {Object} data - an object in `data` array -->
            <slot
              name="content"
              :data="props.data" />
          </template>
        </BaseExpandListRow>
      </ul>

      <!-- Helper to load the draggable component asynchronously
           <suspense> needed to avoid an DOMException error in nuxt context -->
      <suspense v-if="showDraggableLoader">
        <component :is="Draggable" />
      </suspense>

      <!-- List items in draggable area -->
      <template
        v-if="showEditableList">
        <div
          aria-live="assertive"
          class="assistive-text">
          {{ assertiveText }}
        </div>

        <p
          :id="`draggable-${internalId}`"
          class="assistive-text">
          {{ assistiveText['description'] }}
        </p>

        <div
          ref="baseExpandListDraggable"
          tabindex="0"
          :aria-labelledby="`draggable-${internalId}`"
          class="base-expand-list__draggable">
          <component
            :is="Draggable"
            v-model="dataInt"
            :draggable="'.base-expand-list__draggable__item'"
            :handle="dragHandle"
            :disabled="disabled"
            animation="150"
            class="base-expand-list__draggable">
            <BaseExpandListRow
              v-for="(item, index) in dataInt"
              ref="baseExpandListRow"
              :key="index"
              :data="item"
              :edit="true"
              :edit-hide-text="editHideText"
              :edit-show-text="editShowText"
              :control-type="controlType"
              :disabled="disabled"
              class="base-expand-list__draggable__item"
              @assistive="assistive($event, index)"
              @sorted="sort($event, index)"
              @update:data="updateData($event, index)" />
          </component>
        </div>
      </template>
    </div>

    <BaseButton
      v-if="showList && data.length > minItems"
      :id="`base-expand-list-${internalId}`"
      :aria-expanded="showAll ? 'true' : 'false'"
      :has-background-color="false"
      icon="drop-down"
      icon-position="right"
      :text="showAll ? showLessText : showMoreText"
      :class="{ 'base-button--rotate-icon-180': showAll }"
      @clicked="showAll = !showAll" />
  </div>
</template>

<style lang="scss" scoped>
  .base-expand-list {
    &__draggable {
      outline: none;
    }
  }
</style>
