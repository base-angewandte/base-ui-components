<script>
import { defineAsyncComponent, toRef, useTemplateRef, computed } from 'vue';
import BaseInput from '@/components/BaseInput/BaseInput.vue';
import { useId } from '@/composables/useId.js';
import { useExtractAttrs } from '@/composables/useExtractAttrs.js';
import { useElementFadeOut } from '@/composables/useElementFadeOut.js';

/**
 * A multiline textfield base component
 */

export default {
  name: 'BaseMultilineTextInput',
  components: {
    BaseInput,
    BaseIcon: defineAsyncComponent(() => import('@/components/BaseIcon/BaseIcon.vue')),
    BaseSwitchButton: defineAsyncComponent(() => import('@/components/BaseSwitchButton/BaseSwitchButton.vue')),
  },
  inheritAttrs: false,
  props: {
    /**
     * input displayed in the textarea.
     *   if `tabs` prop is set, this needs to be an object with properties corresponding to
     *   tab names.
     */
    modelValue: {
      type: [Object, String],
      default: '',
    },
    /**
     * set the label for the input component
     */
    label: {
      type: String,
      default: '',
    },
    /**
     * set `true` if label should be visible
     */
    showLabel: {
      type: Boolean,
      default: true,
    },
    /**
     * set input field placeholder
     */
    placeholder: {
      type: String,
      default: '',
    },
    /**
     * set tabs for the input field
     */
    tabs: {
      type: Array,
      default: () => ['default'],
    },
    /**
     * give the possibility to specify what should be displayed in the tabs
     */
    tabLabels: {
      type: Array,
      default: () => [],
    },
    /**
     * set the currently active tab (specify the property of the object not the label)
     */
    activeTab: {
      type: String,
      default: '',
    },
    /**
     * set a legend for the tabs to be read (for accessibility only, hidden)
     */
    tabsLegend: {
      type: String,
      default: 'Radiogroup',
    },
    /**
     * set id which is used for label + id
     */
    inputId: {
      type: [String, Number],
      default: '',
    },
    /**
     * set a language (ISO 639-1)
     */
    language: {
      type: String,
      default: '',
    },
    /**
     * mark as required field (currently only used for `aria-required`)
     */
    required: {
      type: Boolean,
      default: false,
    },
    /**
     * mark the form field as invalid and ideally also provide an error message
     * to display below the form field.
     * for an example see [BaseInput](BaseInput)
     */
    invalid: {
      type: Boolean,
      default: false,
    },
    /**
     * set true if input field should be disabled.
     * for an example see [BaseInput](BaseInput)
     */
    disabled: {
      type: Boolean,
      default: false,
    },
    /**
     * add an error message to be displayed below form field if field is invalid.
     * for an example see [BaseInput](BaseInput)
     */
    errorMessage: {
      type: String,
      default: '',
    },
    /**
     * define if error icon should be shown.
     * for an example see [BaseInput](BaseInput)
     */
    showErrorIcon: {
      type: Boolean,
      default: true,
    },
    /**
     * if true a remove icon will be shown allowing to remove
     * all input at once.
     * for an example see [BaseInput](BaseInput)
     */
    clearable: {
      type: Boolean,
      default: false,
    },
    /**
     * provide assistive text for screen readers
     * **clearInput**: text read for remove input icon if prop `clearable` is set `true`
     */
    assistiveText: {
      type: Object,
      default: () => ({
        clearInput: 'Clear input',
      }),
    },
  },
  emits: ['update:model-value'],
  setup(props) {
    /** INTERNAL ID */
    /**
     * create a permanent id (also suitable for ssr)
     * @type {Ref<UnwrapRef<string>> | Ref<UnwrapRef<number>>}
     */
    const idInt = toRef(props.inputId);
    // check if one was provided by prop or create one
    if (!idInt.value) {
      idInt.value = useId();
    }

    /** ATTRS HANDLING */
    // split up the $attrs to leave class style and data-base-id at root level
    const { rootAttrs, forwardAttrs } = useExtractAttrs();

    /** INPUT ELEMENT */
    /**
     * get the reference to the BaseInput component
     * @type {Readonly<ShallowRef<HTMLElement | null>>}
     */
    const baseInput = useTemplateRef('baseInputEl');
    /**
     * get the native input element from BaseInput
     * @type {ComputedRef<HTMLElement>}
     */
    const inputElement = computed(() => baseInput.value?.inputElement || null);

    /** FADE OUT HANDLING */
    /**
     * variable to store a reference the textarea element
     * @type {Readonly<ShallowRef<HTMLElement | null>>}
     */
    const textarea = useTemplateRef('textareaEl');
    const { boxFadeOut } = useElementFadeOut(textarea, {
      // TODO: refactor to use build in classes and pseudo elements
      className: '',
    });

    return {
      idInt,
      rootAttrs,
      forwardAttrs,
      textarea,
      inputElement,
      boxFadeOut,
    };
  },
  data() {
    return {
      activeTabInt: this.tabs[0],
      fieldContent: {},
      isActive: false,
    };
  },
  computed: {
    /**
     * map the switch options to the format required by BaseSwitchButton (an object with label
     * value and (optionally) icon)
     * @returns {{value: string, label: string}[]}
     */
    switchTabs() {
      return this.tabs.map((tab, index) => ({ value: tab, label: this.tabLabels[index] || tab }));
    },
    /**
     * calc if fade out should be visible which is if textarea height is overflown (calculated in
     * composable) AND only if the input is not active
     * @returns {boolean}
     */
    showFadeOut() {
      return !this.isActive && (this.boxFadeOut.top || this.boxFadeOut.bottom);
    },
  },
  watch: {
    // watch for input changes from outside
    modelValue: {
      handler(val) {
        if ((typeof val === 'object' && JSON.stringify(val) !== JSON.stringify(this.fieldContent))
          || (typeof val === 'string' && val !== this.fieldContent[this.activeTabInt])) {
          // if input changes set internal fieldContent variable
          this.setFieldContent(val);
        }
      },
      immediate: true,
      deep: true,
    },
    // get updates for active tab from outside
    activeTab: {
      handler(val) {
        this.activeTabInt = val || this.tabs[0] || 'default';
      },
      immediate: true,
    },
  },
  methods: {
    /**
     * forward the input
     */
    onInput() {
      /**
       * Event emitted on input, passing input string or input object
       *
       * @event update:model-value
       * @param {string, Object} - the altered field input
       */
      this.$emit('update:model-value', this.emitFieldContent());
    },
    setFieldContent(val) {
      if (this.tabs.length < 2) {
        const propName = this.activeTabInt || 'default';
        this.fieldContent[propName] = typeof val === 'string' ? val : val[propName];
      } else {
        this.tabs.forEach((tab) => {
          this.fieldContent[tab] = val[tab];
        });
      }
    },
    emitFieldContent() {
      if (typeof this.modelValue === 'object') {
        return this.fieldContent;
      }
      return this.fieldContent[this.activeTabInt];
    },
    hasText(val) {
      return !!this.fieldContent[val];
    },
  },
};
</script>

<template>
  <BaseInput
    ref="baseInputEl"
    v-model="fieldContent[activeTabInt]"
    v-model:is-active="isActive"
    v-bind="rootAttrs"
    :input-id="idInt"
    :label="label"
    :show-label="showLabel"
    :placeholder="placeholder"
    :required="required"
    :invalid="invalid"
    :disabled="disabled"
    :show-error-icon="showErrorIcon"
    :error-message="errorMessage"
    :clearable="clearable"
    :assistive-text="assistiveText"
    :use-fade-out="false"
    class="base-multiline-text-input">
    <template #label-addition>
      <div class="base-multiline-text-input__additions">
        <!-- @slot to add drop down needed for text input field (base specific) or any other element deemed necessary -->
        <slot name="label-addition" />
        <BaseSwitchButton
          v-if="tabs && tabs[0] !== 'default'"
          v-model="activeTabInt"
          :options="switchTabs"
          :label="tabsLegend"
          class="base-multiline-text-input__tabs">
          <template
            #right-of-content="tab">
            <BaseIcon
              v-if="hasText(tab.value)"
              class="base-multiline-text-input__text-icon"
              name="text" />
          </template>
        </BaseSwitchButton>
      </div>
    </template>
    <template #input>
      <div
        :class="['base-multiline-text-input__textarea-wrapper',
                 { 'base-multiline-text-input__textarea-wrapper__fade-out': showFadeOut },
                 { 'base-multiline-text-input__textarea-wrapper__fade-out--top': boxFadeOut.top },
                 { 'base-multiline-text-input__textarea-wrapper__fade-out--bottom': boxFadeOut.bottom }]">
        <!-- need to disable because label is there - it is just in BaseInput component -->
        <!-- eslint-disable-next-line  vuejs-accessibility/form-control-has-label -->
        <textarea
          :id="idInt"
          ref="textareaEl"
          v-model="fieldContent[activeTabInt]"
          v-bind="forwardAttrs"
          :required="required"
          :aria-required="required"
          :aria-describedby="idInt"
          :aria-invalid="invalid"
          :disabled="disabled"
          :aria-disabled="disabled"
          :placeholder="placeholder"
          class="base-multiline-text-input__textarea"
          @keydown.tab="isActive = false"
          @input="onInput" />
      </div>
    </template>
    <template
      #input-field-addition-before>
      <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>) -->
      <slot name="input-field-addition-before" />
    </template>
    <template #input-field-addition-after>
      <!-- @slot for adding elements after input -->
      <slot name="input-field-addition-after" />
    </template>
    <template #post-input-field>
      <!-- @slot elements after the actual input element but within the input field container. for an example see [BaseChipsInputField](BaseChipsInputField)-->
      <slot name="post-input-field" />
    </template>
    <template #error-icon>
      <!-- @slot use a custom icon instead of standard error/warning icon. for an example see [BaseChipsInputField](BaseChipsInputField)-->
      <slot name="error-icon" />
    </template>
    <template #remove-icon>
      <!-- @slot use a custom icon instead of standard remove icon. for an example see [BaseChipsInputField](BaseChipsInputField)-->
      <slot name="remove-icon" />
    </template>
  </BaseInput>
</template>

<style lang="scss" scoped>
@use "sass:map";
@use "@/styles/variables" as *;

.base-multiline-text-input {
  font-family: inherit;
  font-size: inherit;

  .base-multiline-text-input__additions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    margin-bottom: -$spacing-small-half;

    .base-multiline-text-input__tabs {
      align-self: center;
      flex-shrink: 0;

      .base-multiline-text-input__text-icon {
        height: $icon-text;
        width: $icon-text;
        color: $font-color-second;
        fill: $font-color-second;
      }
    }
  }

  .base-multiline-text-input__textarea-wrapper {
    width: 100%;

    &.base-multiline-text-input__textarea-wrapper__fade-out::after,
    &.base-multiline-text-input__textarea-wrapper__fade-out::before {
      content: '';
      width: 100%;
      height: $fade-out-width;
      position: absolute;
      pointer-events: none;
      z-index: map.get($zindex, fadeout);
    }

    &.base-multiline-text-input__textarea-wrapper__fade-out--bottom::after {
      bottom: 1px;
      left: 0;
      background: linear-gradient(to bottom, rgba(255, 255, 255, 0) , white);
    }

    &.base-multiline-text-input__textarea-wrapper__fade-out--top::before {
      top: 1px;
      left: 0;
      background: linear-gradient(to top, rgba(255, 255, 255, 0) , white);
    }

    .base-multiline-text-input__textarea {
      width: 100%;
      line-height: $line-height;
      padding: $spacing-small-half 0;
      margin: 0;
      height: 240px;
      appearance: none;
      resize: none;
      -ms-overflow-style: none;  /* Internet Explorer 10+ */
      scrollbar-width: none;  /* Firefox */

      &::-webkit-scrollbar {
        display: none;  /* Safari and Chrome */
      }
    }
  }
}

@media screen and (max-width: $tablet) {
  .base-multiline-text-input {
    .base-multiline-text-input__additions {
      justify-content: flex-end;
    }
  }
}

@media screen and (max-width: $mobile) {
  .base-multiline-text-input
  .base-multiline-text-input__additions {
    margin-bottom: -$spacing-small;
  }
}

</style>
