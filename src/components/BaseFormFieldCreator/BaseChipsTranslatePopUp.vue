<script setup>
import BasePopUp from '@/components/BasePopUp/BasePopUp.vue';
import BaseInput from '@/components/BaseInput/BaseInput.vue';
import {computed, ref} from 'vue';

const modelValue = defineModel({
  type: Object,
});

const props = defineProps({
  /**
   * set pop up texts
   * **headerText**: pop up header text
   * **description**: description displayed in the pop-up
   * **cancelText**: button text for left pop up button
   * **submitText**: button text used for the right pop-up button
   * **fieldEmptyMessage**: message displayed if input field is left empty
   */
  texts: {
    type: Object,
    default: () => ({
      headerText: 'Translations for field {fieldLabel}',
      description: 'Edit translations for custom values and view translations for controlled vocabulary here.',
      cancelText: 'Cancel',
      submitText: 'Submit Changes',
      fieldEmptyMessage: 'Field can not be left empty',
    }),
  },
  /**
   * provide available locales
   */
  availableLocales: {
    type: Array,
    default: () => [],
  },
  /**
   * if `x-attrs.translatable` is set provide labels for locale displays
   * (type 'text', 'autocomplete', 'multiline', 'chips', 'chips-below')
   *
   * should be an object with all values of `availableLocales` as key and a label string as value
   */
  localeLabels : {
    type: Object,
    default: () => ({
      en: 'English',
      de: 'German',
    }),
  },
  /**
   * specify the object property that should be used as identifier
   */
  identifierPropertyName: {
    type: String,
    default: 'source',
  },
  /**
   * specify the object property that should be used as value to be displayed
   */
  labelPropertyName: {
    type: String,
    default: 'label',
  },
});

const emit = defineEmits(['close', 'submit']);

/**
 * variable needed for disabling pop up submit button in case
 *  not all custom translations are filled
 * @type {ComputedRef<boolean>}
 */
const isTranslationsMissing = computed(() => {
  // if pop-up values are not set this is not relevant
  if (!modelValue.value?.length) return false;
  // otherwise map through the values
  return modelValue.value.some((val) => {
    // we do not need to consider controlled vocabulary as they should always
    // have translations
    if (val[props.identifierPropertyName]) return false;
    // check if filled label values length is same as available languages
    return Object.values(val[props.labelPropertyName]).filter(Boolean).length !== props.availableLocales.length;
  })
});

const showInvalidMessage = ref(false);

function submitChanges() {
  // check if all fields are present
  if (isTranslationsMissing.value) {
    showInvalidMessage.value = true;
    return;
  }
  emit('submit');
}
</script>

<template>
  <Teleport to="body">
    <BasePopUp
      :title="texts.headerText"
      :overlay-background-visible="true"
      :button-left-text="texts.cancelText"
      :button-right-text="texts.submitText"
      :button-right-disabled="showInvalidMessage"
      description-element-id="translations-description"
      @button-left="emit('close')"
      @close="emit('close')"
      @button-right="submitChanges">
      <p
        v-if="texts?.description"
        id="translations-description"
        class="base-chips-translate-pop-up__description">
        {{ texts.description }}
      </p>
      <div
        :style="{
          // add as many columns as there are languages (most likely 2 for 'en' and 'de')
          // (might need a col min width and overflow at some point if too many lang!)
          gridTemplateColumns: `repeat(${availableLocales.length}, 1fr)`,
        }"
        class="base-chips-translate-pop-up__body">
        <div
          v-for="locale in availableLocales"
          :key="locale">
          {{ localeLabels[locale] || locale }}
        </div>
        <template
          v-for="(value, index) in modelValue"
          :key="`translate-${value.source || index}`">
          <div
            v-for="locale in availableLocales"
            :key="`translate-${value.source || index}-${locale}`">
            <BaseInput
              v-model="value[labelPropertyName][locale]"
              :label="localeLabels[locale] || locale"
              :show-label="false"
              :readonly="value[identifierPropertyName]"
              :show-error-message="true"
              :show-error-icon="false"
              :invalid="showInvalidMessage && !value[labelPropertyName][locale]"
              :error-message="texts.fieldEmptyMessage"
              :class="{ 'base-chips-translate-pop-up__input--readonly': !!value[identifierPropertyName] }"
              @input="showInvalidMessage=false" />
          </div>
        </template>
      </div>
    </BasePopUp>
  </Teleport>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;

.base-chips-translate-pop-up__description {
  margin-bottom: $spacing;
  text-align: center;
  padding: 0 $spacing $spacing;
  border-bottom: $separation-line;
}
.base-chips-translate-pop-up__body {
  display: grid;
  gap: $spacing;
  overflow-y: auto;
  max-height: calc(49vh - #{$spacing-large});

  @media screen and (max-height: 400px) {
    max-height: calc(38vh - #{$spacing-large});
  }

  @media screen and (max-height: 300px) {
    max-height: calc(25vh - #{$spacing-large});
  }

  .base-chips-translate-pop-up__input--readonly::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    // same as disabled styling in BaseInput
    background-color: rgba(245, 245, 245, 0.4);
    // to not overshadow input field border
    margin: 1px;
    pointer-events: none;
  }
}
</style>
