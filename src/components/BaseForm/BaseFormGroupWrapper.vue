<script setup>
import { computed, defineAsyncComponent, ref, toRef, useId, useTemplateRef } from 'vue';
import BaseFormFieldCreator from '@/components/BaseFormFieldCreator/BaseFormFieldCreator.vue';
import { useForwardSlots } from '@/composables/useForwardSlots.js';
import { useElementObserver, useI18n } from '@/composables/index.js';
const BaseIcon = defineAsyncComponent(() =>
  import('@/components/BaseIcon/BaseIcon.vue').then(m => m.default || m)
);
const BaseButton = defineAsyncComponent(() =>
  import('@/components/BaseButton/BaseButton.vue').then(m => m.default || m)
);
const BaseExpandTransition = defineAsyncComponent(() =>
  import('@/components/BaseExpandTransition/BaseExpandTransition.vue').then(m => m.default || m)
);
const BaseNoWrapper = defineAsyncComponent(() => import('@/components/BaseNoWrapper/BaseNoWrapper.vue')
  .then(m => m.default || m));

defineOptions({
  inheritAttrs: false,
});

const valueList = defineModel({
  type: [Array, Object],
  required: true,
});

const props = defineProps({
  /**
   * provide an OpenAPI schema definition for the group
   */
  schema: {
    type: Object,
    required: true,
  },
  // TODO: calc field props internally!
  fieldProps: {
    type: Object,
    default: () => ({}),
  },
  /**
   * **fieldGroupLabel**: add a short description for a field group label that is read before
   *  the actual label (especially relevant if form group is 'expandable'
   * **formGroupFilled**: if form is expandable, an icon if data in form are present will be shown
   *  next to group label, add information text for screen reader here
   */
  assistiveText: {
    type: Object,
    default: () => ({
      fieldGroupLabel: 'form field group',
      formGroupFilled: 'data present',
    }),
  },
});


const emit = defineEmits([
  // events are just passed from BaseFormFieldCreator to parent and listeners
  // are bound via v-bind="$attrs"
  'update:model-value',
  // component internal events but actual functionality also still left
  // in BaseForm for now
  'add-field-group',
  'remove-field-group',
]);

//#region ----- COMMON -----
/**
 * get a unique identifier for collapsible element ids
 * @type {string}
 */
const idInt = useId();
/**
 * get a list of slots that should be passed on to BaseFormFieldCreator
 * @type {{forwardSlots: ComputedRef<{[p: string]: function(...[any]): VNode[]}>}}
 */
const { forwardSlots } = useForwardSlots({
  // TODO also add include as option?
  exclude: [
    // excluded because child slots are used here
    'input-field-inline-before',
    'input-field-addition-after',
    // should not be settable from outside
    'below-form-group',
  ],
});
/**
 * get the x-attrs provided in the field schema definition
 * @type {ComputedRef<Object>}
 */
const xAttrs = computed(() => props.schema?.['x-attrs'] || {});

/** INTERNATIONALIZATION */
const { getI18nTerm } = useI18n(toRef(props, 'language'));
//#endregion
//#region ----- DISPLAY SETTINGS -----
/**
 * should label row be shown - will receive a class hidden if x-attrs `show_label` was
 * set false and it is not needed for expand functionality
 * @type {ComputedRef<unknown>}
 */
const hideLabel = computed(() => !xAttrs.value.show_label && !isExpandable.value);
/**
 * needed for repeatable field button display and expandable content indicator
 * @type {ComputedRef<boolean[]>}
 */
const fieldGroupsHaveContent = computed(() => {
  return fieldGroupArray.value.map((value) => hasValues(value, props.schema));
});
/**
 * variable to store how many groups are present (relevant if
 * form group repeatable or expandable)
 * @type {ComputedRef<number>}
 */
const valueListLength = computed(() => fieldGroupArray.value.length);
/**
 * provide localized texts for repeatable group buttons
 * TODO: make text settable from outside base form and do not rely on vue-i18n being available
 * @type {ComputedRef<string>}
 */
const addButtonText = computed(() =>  getI18nTerm('form.addGroup', -1, { fieldType: props.fieldProps.label }));
const clearButtonText = computed(() => getI18nTerm('form.clearField') || 'Clear');
const removeButtonText = computed(() => getI18nTerm('form.removeField', -1, { fieldType: props.fieldProps.label }));
//#endregion

//#region ----- REPEATABLE FUNCTIONALITY -----
/**
 * is group repeatable? this adds the 'add group' button on the bottom
 * @type {ComputedRef<boolean>}
 */
const isGroupRepeatable = computed(() => {
  // field group is repeatable if it is schema definition type is 'array'
  return props.schema.type === 'array';
});
/**
 * in order to be able to use the same template structure for repeatable and single
 * form field groups make sure value list is provided in an array
 * @type {ComputedRef<*[]>}
 */
const fieldGroupArray = computed(() => [].concat(valueList.value));
/**
 * repeatable group can not be updated via v-model directly so on `update:model-value`
 * this function is called to set the new group values at the correct index
 * @param {Object} value - form group values
 * @param {number} index - index in the array of form groups
 */
function updateArrayValue(value, index) {
  if (isGroupRepeatable.value) {
    valueList.value.splice(index, 1, value);
  } else {
    valueList.value = value;
  }
}
/**
 * event triggered with 'remove group' or 'clear content' button
 * @param {number} index - the repeatable group index
 */
function removeFieldGroup(index) {
  /**
   * event triggered to remove a field group or clear its contents
   * @event remove-field-group
   * @property {Object} - the field schema
   * @property {number} - the field group index
   */
  emit('remove-field-group', props.schema, index)
}
/**
 * event triggered with 'add group' button
 * @param {number} index - the repeatable group index
 */
function addFieldGroup(index) {
  // set which group should receive focus once the elements are rendered
  // 'add group' button always renders element below the one where button was clicked
  focusOnMountedIndex.value = index + 1;
  /**
   * @event add-field-group
   * @property {Object} - the field schema
   * @property {number} - the field group index
   */
  emit('add-field-group', props.schema, index);
}
//#endregion
//#region ----- REPATABLE FIELD FOCUS -----
/**
 * the form field creator container element, needed to add a mutation observer to the
 *  element to find focusable input fields after instance was added for repeatable groups
 * (for repeatable groups after adding a new instance)
 * @type {TemplateRef<HTMLElement>}
 */
const formGroup = useTemplateRef('formGroupElement');
/**
 * reference on every BaseFormFieldCreatorComponent, needed to search for input fields to focus
 * (for repeatable groups after adding a new instance)
 * @type {TemplateRef<*>}
 */
const creatorField = useTemplateRef('baseFormField');
/**
 * store the index of the newly added field so it can be used for focusing
 *  input after field render
 * @type {Ref<UnwrapRef<number>, UnwrapRef<number> | number>}
 */
const focusOnMountedIndex = ref(-1);
/**
 * this is a temporary solution to focus the first input on adding a form group
 *  on the long run the input element itself should probably expose a focus method
 *  and handle focusing internally bzw propagate that up to BaseFormFieldCreator
 *  -> BaseForm etc.
 */
useElementObserver({
  type: 'mutation',
  target: formGroup,
  callback: () => {
    // check if index was set (=a field was recently added)
    if (focusOnMountedIndex.value >= 0) {
      // if yes get the unique identifier that is part of the input id
      const querySelectorId = `${props.fieldProps.fieldKey}-${focusOnMountedIndex.value}`;
      // get the HTML element
      const focusElement = creatorField.value?.[focusOnMountedIndex.value]?.$el?.querySelector(`
        input:not([disabled])[id*="${querySelectorId}"],
        textarea:not([disabled])[id*="${querySelectorId}"]`,
      );
      // check if an element was found
      if (focusElement) {
        // if yes focus
        focusElement.focus();
        // and delete the index again
        focusOnMountedIndex.value = -1;
      }
    }
  },
  options: {
    childList: true,
    subtree: true,
  }
});
//#endregion

//#region ----- EXPANDABLE FUNCTIONALITY -----
/**
 *
 * @type {ComputedRef<boolean>}
 */
const isExpandable = computed(() => xAttrs.value.expandable);
/**
 * variable to control the current expand state
 * @type {Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>}
 */
const isExpanded = ref(false);
/**
 * get if any field in the form group is filled
 * (needed for content present indicator in expand header)
 * @type {ComputedRef<boolean>}
 */
const expandableGroupHasContent = computed(() => fieldGroupsHaveContent.value.some((val) => val));
//#endregion

//#region ----- HELPERS -----
/**
 * loop through all field values depending on the type of value
 * @param {Object} values - the values assigned to a form field
 * @param {Object} fieldSchema - the openAPI field definition
 * @returns {boolean}
 */
function hasValues(values, fieldSchema) {
  const schemaProperties = fieldSchema.items?.properties || fieldSchema.properties;
  // fieldValues is always object because we are only considering form groups
  // but check first just in case
  if (!values || typeof values !== 'object' || !schemaProperties) {
    console.warn(`Something went wrong while computing field group content! ${values}, ${props.schema}`);
    return false;
  }
  // TODO: extract primitive fields first so we dont have to do recursive?
  // now loop through the fields until one with content is found
  return Object.entries(schemaProperties).some(([fieldKey, fieldAttributes]) => {
    // get relevant x-atttrs
    const { 'x-attrs': fieldXAttrs = {}, type } = fieldAttributes;
    // do not consider hidden fields
    if (fieldXAttrs.hidden) return false;
    // get the values for a single form field
    const fieldValues = values[fieldKey];
    // handle primitive values
    if (['boolean', 'string', 'number', 'float', 'integer'].includes(type)) {
      return fieldValues === 0 || !!fieldValues;
    }
    // check if type is 'object' or 'array'
    if (['object', 'array'].includes(type)) {
      // make sure fieldValues are defined
      if (!fieldValues) return false;
      // make sure object and array values can be handled
      const valueArray = [].concat(fieldValues);
      // and check every single field value for content
      return valueArray.some((arrayValue) => hasValues(arrayValue, fieldAttributes));
    }
    console.warn(`${type} is not a valid schema definition type`);
  });
}
</script>

<template>
  <div
    ref="formGroupElement"
    class="base-form-group-wrapper">
    <!-- LABEL ROW -->
    <!-- FOR EXPANDABLE FIELDS -->
    <button
      v-if="isExpandable"
      :id="`form-group-label-${idInt}`"
      :aria-expanded="isExpanded"
      :aria-controls="`form-group-body-${idInt}`"
      :class="[
        'base-form-group-wrapper__label-row',
        'base-form-group-wrapper__label-row--expandable',
      ]"
      @click="isExpanded = !isExpanded"
      @keydown.space.enter.prevent.stop="isExpanded = !isExpanded">
      <!-- added to have a bit more information on what this is with screen reader -->
      <span class="hide">{{ assistiveText.fieldGroupLabel || 'form field group' }}</span>
      <!-- also for accessibility - only hide label but still render (if show label false) -->
      <span
        :class="['base-form-group-wrapper__label', { 'hide': hideLabel }]">
        {{ fieldProps.label }}
      </span>
      <BaseIcon
        v-if="expandableGroupHasContent"
        :title="assistiveText.formGroupFilled || 'data present'"
        name="text"
        class="base-form-group-wrapper__label-row-icon base-form-group-wrapper__text-icon" />
      <span
        v-if="valueListLength > 1"
        class="base-form-group-wrapper__list-size">
        {{ '(' + valueListLength + ')' }}
      </span>
      <span
        class="base-form-group-wrapper__expand-line" />
      <BaseIcon
        name="drop-down"
        class="base-form-group-wrapper__label-row-icon base-form-group-wrapper__expand-icon" />
    </button>
    <!-- FOR NON-EXPANDABLE FIELDS -->
    <!-- added here as well instead of just using the one in BaseFormFieldCreator for unified styling -->
    <div
      v-else
      :id="`form-group-label-${idInt}`"
      :class="[
        'base-form-group-wrapper__label-row',
        { 'hide': hideLabel },
      ]">
      <!-- added to have a bit more information on what this is with screen reader -->
      <span class="hide">
        {{ assistiveText.fieldGroupLabel || 'form field group' }}
      </span>
      <!-- also for accessibility - only hide label but still render (if show label false) -->
      <span
        :class="[
          'base-form-group-wrapper__label',
          { 'hide': hideLabel },
        ]">
        {{ fieldProps.label }}
      </span>
    </div>
    <!-- FORM GROUP BODY -->
    <component
      :is="isExpandable ? BaseExpandTransition : (isGroupRepeatable ? 'ol' : BaseNoWrapper)"
      :is-expanded="isExpandable ? isExpanded : undefined"
      :render-as="isExpandable && isGroupRepeatable ? 'ol' : undefined"
      :aria-labelledby="`form-group-label-${idInt}`"
      :class="{ 'base-form-group-wrapper__repeatable-container': isGroupRepeatable }">
      <BaseFormFieldCreator
        v-for="(value, index) in fieldGroupArray"
        :key="`${schema.name}-${index}`"
        ref="baseFormField"
        v-bind="{
          ...fieldProps,
          ...$attrs,
        }"
        :model-value="value"
        :field="schema"
        :field-key="`${fieldProps.fieldKey}-${index}`"
        :field-props="fieldProps.fieldProps?.[index] || fieldProps.fieldProps || {}"
        :use-internal-field-group-label="false"
        :role="isGroupRepeatable ? 'listitem' : undefined"
        @update:model-value="updateArrayValue($event, index)">
        <!-- auto-render all slots provided by parent here -->
        <template
          v-for="(_, slotName) in forwardSlots"
          :key="slotName"
          #[slotName]="slotProps">
          <!-- @slot all slots available in [BaseFormFieldCreator](BaseFormFieldCreator) are also available here.
            @binding {number} index - additionally the index of the field is added if field is repeatable -->
          <slot
            :name="slotName"
            v-bind="slotProps"
            :index="index" />
        </template>
        <template #input-field-inline-before="{ fieldName, groupNames }">
          <!-- @slot to add elements directly inline before the input (contrary to `input-field-addition-before` this does not wrap. for an example see [BaseInput](BaseInput)
              @binding {string} field-name - the name of the displayed field (for time range fields there is a '-time' suffix added)
              @binding {string[]} group-names - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names -->
          <slot
            name="input-field-inline-before"
            :field-name="fieldName"
            :group-names="groupNames" />
          <span
            v-if="schema?.['x-attrs'] && schema?.['x-attrs'].text_before"
            class="base-form-group-wrapper__slot-text-before">
            {{ schema['x-attrs'].text_before }}
          </span>
        </template>
        <template #input-field-addition-after="{ fieldName, groupNames }">
          <span
            v-if="schema?.['x-attrs'] && schema?.['x-attrs'].text_after"
            class="base-form-group-wrapper__slot-text-after">
            {{ schema?.['x-attrs'].text_after }}
          </span>
          <!-- @slot for adding elements after input
              @binding {string} field-name - the name of the displayed field (for time range fields there is a '-time' suffix added)
              @binding {string[]} group-names - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names -->
          <slot
            name="input-field-addition-after"
            :field-name="fieldName"
            :group-names="groupNames" />
        </template>
        <template
          #below-form-group>
          <div
            class="base-form-group-wrapper__repeatable-buttons">
            <BaseButton
              v-if="isGroupRepeatable && fieldGroupsHaveContent[index] || valueListLength > 1"
              :text="valueListLength > 1 ? removeButtonText : clearButtonText"
              icon="remove"
              icon-position="right"
              class="base-form-group-wrapper__repeatable-button base-form-group-wrapper__remove-button"
              @clicked="removeFieldGroup(index)" />
            <BaseButton
              v-if="isGroupRepeatable"
              :text="addButtonText"
              icon="plus"
              icon-position="right"
              class="base-form-group-wrapper__repeatable-button base-form-group-wrapper__add-button"
              @clicked="addFieldGroup(index)" />
          </div>
        </template>
      </BaseFormFieldCreator>
    </component>
  </div>
</template>

<style scoped lang="scss">
@use "sass:map";
@use "@/styles/variables" as *;

.base-form-group-wrapper {
  // make the spacing between formgroups and other elements a bit tighter
  // but keep baseform padding at bottom
  &:not(:last-of-type) {
    margin-bottom: -$spacing-small;
  }
  // one class for expandable and not-expandable for a unified appearance
  .base-form-group-wrapper__label-row {
    color: $font-color-second;
    display: flex;
    flex-direction: row;
    align-items: center;
    // set the min-height in case label is not displayed after all (despite this not being recommended)
    min-height: calc(#{$line-height} + #{$spacing});
    // increase the clickable area for touch devices
    @media screen and (pointer: coarse) {
      min-height: calc(#{$row-height-small} + #{$spacing-small});
    }

    &.base-form-group-wrapper__label-row--expandable {
      justify-content: space-between;
      gap: $spacing-small;
      z-index: map.get($zindex, boxcontent);
      width: 100%;
      cursor: pointer;

      &:focus, &:active {
        .base-form-group-wrapper__expand-icon {
          fill: $app-color;
          color: $app-color;
        }
      }

      &[aria-expanded="true"] {
        .base-form-group-wrapper__expand-icon {
          transform: rotate(180deg);
        }
      }


      .base-form-group-wrapper__label-row-icon {
        flex-shrink: 0;
      }

      .base-form-group-wrapper__label {
        flex-shrink: 0;
      }

      .base-form-group-wrapper__list-size {
        font-size: $font-size-small;
      }

      .base-form-group-wrapper__text-icon {
        height: $icon-text;
        width: $icon-text;
      }

      .base-form-group-wrapper__expand-line {
        height: $border-width;
        background-color: $button-header-color;
        flex: 1 1 auto;
      }

      .base-form-group-wrapper__expand-icon {
        height: $icon-small;
        width: $icon-small;
        transition:  $drop-down-arrow-animation;
      }
    }
  }

  .base-form-group-wrapper__repeatable-container {
    // set color here so button:hover color is not overwritten
    .base-form-group-wrapper__repeatable-buttons {
      color: $font-color-second;
      .base-form-group-wrapper__repeatable-button {
        background: white;
        margin-right: auto;
        margin-left: -$spacing;

        &.base-form-group-wrapper__remove-button {
          margin-top: $spacing-small-half;
          margin-bottom: -$spacing-small-half;
        }
        &.base-form-group-wrapper__add-button {
          margin-bottom: $spacing-small-half;
        }
      }
    }


  }
  .base-form-group-wrapper__slot-text-before {
    margin-right: $spacing-small;
  }

  .base-form-group-wrapper__slot-text-after {
    margin-left: $spacing-small;
  }
}

.buttons-right {
  margin-left: $spacing-small-half;
  height: $row-height-large;
}
</style>
