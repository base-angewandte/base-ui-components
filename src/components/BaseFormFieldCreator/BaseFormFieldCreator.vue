<script>
import { computed, defineAsyncComponent, ref, toRef, watch } from 'vue';
import { useI18n } from '@/composables/useI18n.js';
import { useExtractAttrs } from '@/composables/useExtractAttrs.js';

/**
 * A component for form field creation via [openAPI](https://spec.openapis.org/oas/v3.1.0/) standard
 */

export default {
  name: 'BaseFormFieldCreator',
  components: {
    BaseSwitchButton: defineAsyncComponent(() => import('@/components/BaseSwitchButton/BaseSwitchButton.vue')),
    BaseDropDown: defineAsyncComponent(() => import('@/components/BaseDropDown/BaseDropDown.vue')),
    BaseDateInput: defineAsyncComponent(() => import('@/components/BaseDateInput/BaseDateInput.vue')),
    BaseToggle: defineAsyncComponent(() => import('@/components/BaseToggle/BaseToggle.vue')),
    BaseLink: defineAsyncComponent(() => import('@/components/BaseLink/BaseLink.vue')),
    BaseInsertTextAsHtml: defineAsyncComponent(() => import('@/components/BaseInsertTextAsHtml/BaseInsertTextAsHtml.vue')),
    BaseIcon: defineAsyncComponent(() => import('@/components/BaseIcon/BaseIcon.vue')),
    BaseChipsTranslatePopUp: defineAsyncComponent(() => import('@/components/BaseFormFieldCreator/BaseChipsTranslatePopUp.vue')),
    BaseButton: defineAsyncComponent(() => import('@/components/BaseButton/BaseButton.vue')),
  },
  inheritAttrs: false,
  props: {
    /**
     * a key to uniquely identify the field
     */
    fieldKey: {
      type: [Number, String],
      required: true,
    },
    /**
     * field information as provided in [openAPI](https://spec.openapis.org/oas/v3.1.0#schema-object) standard
     */
    field: {
      type: Object,
      required: true,
    },
    /**
     * the field value
     */
    modelValue: {
      type: [Object, String, Array, Date, Number, Boolean, null],
      required: true,
    },
    /**
     * add properties any input field can take and set values - find the possible variables at the
     * respective input components:
     * [BaseInput](BaseInput)
     * [BaseAutocompleteInput](BaseAutocompleteInput)
     * [BaseMultilineTextInput](BaseMultilineTextInput)
     * [BaseChipsInput](BaseChipsInput)
     * [BaseChipsBelow](BaseChipsBelow)
     * [BaseDateInput](BaseDateInput)
     * [BaseToggle](BaseToggle)
     *
     * **Caveat**: this means several input field properties are settable via separate props as well
     * as via `fieldProps` (e.g. `language`, `required`, `sortText`) the logic here is the following:
     *  separate props will have priority over `fieldProps` values **unless** the separate
     *  prop has a default value other than ones evaluating to `false` (boolean false,
     *  empty string).
     *  Field props that are set via `x-attrs` (e.g. `allowUnknownEntries`) in the OpenAPI definition
     *  have priority over `fieldProps` set values.
     *  Fields for which a unified appearance makes sense (e.g. `clearable`, `showErrorIcon`) or that
     *  are modified internally (e.g. `input`, `selectedList`) might not be settable
     *  via `fieldProps`.
     */
    fieldProps: {
      type: Object,
      default: () => ({}),
    },
    /**
     * a label for the field
     */
    label: {
      type: String,
      default: '',
    },
    /**
     * define if field label should be shown
     */
    showLabel: {
      type: Boolean,
      default: true,
    },
    /**
     * a placeholder for the field
     * per default the placeholder attribute in OpenAPI `x-attrs` field will be used
     * (no need to specify that)
     */
    placeholder: {
      type: [String, Object],
      default: '',
    },
    /**
     * provide an options list for `autocomplete`, `chips` or `chips-below` fields
     * for field type `group` provide a nested object with field names
     * as properties and an array for each field to ensure the correct options are assigned
     * even if field names within different groups are identical
     */
    dropDownList: {
      type: [Array, Object],
      default: () => [],
    },
    /**
     * provide a second options list (needed e.g. for texts field (text type) or
     * contributors field (roles)
     */
    secondaryDropdown: {
      type: Array,
      default: () => [],
    },
    /**
     * possibility to steer field loading (`chips`, `autocomplete`) from outside
     */
    autocompleteLoading: {
      type: Boolean,
      default: false,
    },
    /**
     * set the current language
     */
    language: {
      type: String,
      default: 'en',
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
     * set a sorting text
     */
    sortText: {
      type: String,
      default: 'Sort A - Z',
    },
    /**
     * pass down all necessary options for potential subform.
     *   see [BaseForm props](BaseForm)
     */
    fieldGroupParams: {
      type: Object,
      default: () => ({}),
    },
    /**
     * add possibility to make form group label optional
     */
    useInternalFieldGroupLabel: {
      type: Boolean,
      default: true,
    },
    /**
     * mark as required field
     *
     * **Caveat**: currently the required prop is only used to trigger [BaseChipsBelow](BaseChipsBelow) validation -
     *             for all other form fields it is only used for the `aria-required` attributes
     * **Note**: if required is also set via OpenAPI definition x-attrs (provided by prop `field`) this will overwrite the prop!
     * value can be an object if `field_type` date has several values
     */
    required: {
      type: [Boolean, Object],
      default: false,
    },
    /**
     * set `true` if input field should be disabled
     * for an example see [BaseInput](BaseInput)
     * value can be an object if `field_type` date has several values
     */
    disabled: {
      type: [Boolean, Object],
      default: false,
    },
    /**
     * mark the form field as invalid and ideally also provide an error message
     * to display below the form field.
     * for an example see [BaseInput](BaseInput)
     * value can be an object if `field_type` date has several values
     */
    invalid: {
      type: [Boolean, Object],
      default: false,
    },
    /**
     * add an error message to be displayed below form field if field is invalid.
     * for an example see [BaseInput](BaseInput)
     * for `field_type` 'group' an Object with the fields can be passed on or
     * value can be an object if `field_type` date has several values
     */
    errorMessage: {
      type: [String, Object],
      default: '',
    },
    /**
     * define validation texts to be displayed below form field if input is invalid.
     * for an example see [BaseInput](BaseInput)
     */
    validationTexts: {
      type: Object,
      default: () => ({
        text: {
          min: 'Value must be greater than or equal to {value}.',
          max: 'Value must be less than or equal to {value}.',
          minLength: 'Text must be at least {value} character(s) long.',
          maxLength: 'Text cannot be longer than {value} characters.',
        },
        chips: {
          required: 'Select an option.',
        },
      }),
      // checking if all necessary properties are part of the provided object
      validator: val => !Object.keys(val).length || (['text'].every(prop => Object.keys(val).includes(prop))
        && ['min', 'max', 'minLength', 'maxLength']
          .every(prop => Object.keys(val.text).includes(prop))),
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
     * if `true` a remove icon will be shown allowing to remove
     * all input at once.
     * for an example see [BaseInput](BaseInput)
     */
    clearable: {
      type: Boolean,
      default: true,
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
    /**
     * this prop gives the option to add assistive text for screen readers
     * properties:
     *
     * Options for all input types (except `boolean`):
     * **clearInput**: text read for remove input icon if prop `clearable` is set `true`
     *
     * Options for types 'text', 'autocomplete', 'multiline':
     * **inputLangSwitchLabel**: add a language switch buttons legend (needed if `x-attrs.translatable`
     *  is set `true`). use string '{fieldLabel}' to include the field label in the text.
     *
     * Options for inputs type `autocomplete`, `chips`, `chips-below`:
     * **loaderActive**: text that is announced when options are being fetched (prop
     *  `isLoading` is set `true`)
     *
     * Options for inputs type `chips`:
     * **optionToRemoveSelected**: text read when option is marked active for removal (by using
     *  backspace in empty input field). string {label} could be added to be replaced
     *  by the actual chip label (value in [`labelPropertyName`])
     *
     * Options for inputs type `chips`:
     * **translationsButtonDescription**: add a more descriptive text that also includes the field name for the
     *  translations button (if `x-attrs.translatable` is set `true`). use string '{fieldLabel}' to
     *  include the field label in the text.
     *
     * Options for inputs type `chips`, `chips-below`:
     * **resultsRetrieved**: text that is announced when results were retrieved (drop down
     *  list changed)
     * **optionAdded**: text read when option was added to the selected list. string {label}
     *  could be added to be replaced by the actual chip label (value in [`labelPropertyName`])
     * **optionRemoved**: text read when option was removed from the selected list. string {label}
     *  could be added to be replaced by the actual chip label (value in [`labelPropertyName`])
     *
     * Options for type `group`
     * **fieldGroupLabel**: add a short description for a field group label that is read before
     *  the actual label (especially relevant if form group is 'expandable'
     */
    assistiveText: {
      type: Object,
      default: () => ({
        loaderActive: 'loading.',
        clearInput: 'Clear input',
        resultsRetrieved: '{number} options in drop down.',
        optionAdded: 'option {label} added to selected list.',
        optionToRemoveSelected: 'option {label} from selected list marked for removal. Press delete or backspace to remove.',
        optionRemoved: 'option {label} removed.',
        fieldGroupLabel: 'form field group',
        inputLangSwitchLabel: 'Switch {fieldlabel} input language',
        translationsButtonDescription: 'show and edit translations for {fieldLabel} values',
      }),
    },
    /**
     * add text customization (and internationalization!) for the chips translate feature here
     * **buttonText**: text displayed for the translations button triggering the pop-up
     * **popUpHeaderText**: pop up header text
     * **popUpDescription**: description displayed in the pop-up
     * **popUpButtonCancelText**: button text for left pop up button
     * **popUpButtonSubmitText**: button text used for the right pop-up button
     * **popUpFieldEmptyMessage** message displayed if input field is left empty
     */
    chipsTranslationTexts: {
      type: Object,
      default: () => ({
        buttonText: 'Translations',
        popUpHeaderText: 'Translations for field {fieldLabel}',
        popUpDescription: 'Edit translations for custom values and view translations for controlled vocabulary here.',
        popUpButtonCancelText: 'Cancel',
        popUpButtonSubmitText: 'Submit Changes',
        popUpFieldEmptyMessage: 'Field can not be left empty',
      }),
      validator: (val) => {
        const requiredKeys = ['buttonText', 'popUpHeaderText', 'popUpDescription', 'popUpButtonCancelText', 'popUpButtonSubmitText', 'popUpFieldEmptyMessage'];
        const propKeys = Object.keys(val);
        return requiredKeys.length === propKeys.length && !requiredKeys.some((key) => !propKeys.includes(key));
      }
    },
  },
  emits: ['input-complete', 'fetch-autocomplete', 'update:model-value'],
  setup(props) {
    /** INTERNATIONALIZATION */
    const { getLangLabel, hasI18n, getI18nTerm, setLangLabels } = useI18n(toRef(props, 'language'));

    /** ATTRS HANDLING */
    const { rootAttrs, forwardAttrs } = useExtractAttrs({
      filterAttrs: [
        'class',
        'style',
        'data-base-id',
        'role',
      ]
    });

    //#region ----- INPUT VALUE HANDLING -----
    /**
     * internal representation of field value
     * @type {any}
     */
    const fieldValueInt = ref(null);
    //#endregion */

    //#region ----- FORM FIELD ATTRIBUTES -----
    /**
     * consider different sources for displaying the input field label, priorities:
     * 1. label set directly via props
     * 2. label set via props `fieldProps`
     * 3. the openAPI field `title`
     * 4. a vue-i18n key in the form of 'form.[fieldkey]'
     * 5. if everything else fails the fieldkey will be returned
     * @type {ComputedRef<*>}
     */
    const labelInt = computed(() => {
      if (props.label || props.fieldProps.label) {
        return props.label || props.fieldProps.label;
      }
      return props.field.title || getI18nTerm(props.field.name ? `form.${props.field.name}` : props.field.name);
    });
    /**
     * provides the x-attrs of the form field schema definition
     * (x-attrs should exist however just in case if not return an empty object
     *  so that ['x-attrs'][xAttrProperty] does not throw errors)
     * @type {ComputedRef<Object>}
     */
    const formFieldXAttrs = computed(() => props.field['x-attrs'] || {});

    /**
     * parse the field type from x-attrs - if not set assume it is 'text'
     * @type {ComputedRef<string>}
     */
    const fieldType = computed(() => formFieldXAttrs.value.field_type || 'text');
    //#endregion

    //#region ----- TRANSLATE COMMON -----
    /**
     * flag for localization feature, retrieving value from x-attrs
     * @type {ComputedRef<*>}
     */
    const isTranslatable = computed(() => formFieldXAttrs.value.translatable);
    /**
     * since props validator can not access other props (like `availableLocales`) we are doing
     *  validation of prop `localeLabels` manually here
     */
    watch(() => props.localeLabels, (value) => {
      // only necessary if translatable
      if (!isTranslatable.value) return;
      const labelKeys = Object.keys(value);
      if (!props.availableLocales.every((lang) => labelKeys.includes(lang))) {
        console.warn(`Prop 'localeLabels' should contain labels for all locales available via 'availableLocales' prop! Available Locales: ${props.availableLocales.join(', ')} // Available Labels: ${labelKeys.join(', ')}`);
      }
    }, { immediate: true });
    //#endregion

    //#region ----- TRANSLATE TEXT FIELDS (TEXT, AUTOCOMPLETE, MULTILINE) -----
    /**
     * currently active language tab
     * @type {Ref<UnwrapRef<string>, UnwrapRef<string> | string>}
     */
    const activeLanguageTabValue = ref(props.availableLocales.includes(props.language)
      ? props.language : props.availableLocales[0]);
    /**
     * get a label for the tab switch button (ideally set via props.assistiveText)
     * @type {ComputedRef<string>}
     */
    const switchButtonLabel = computed(() => {
      const switchLabel = props.assistiveText?.inputLangSwitchLabel || '';
      // check if label was set and provide hint in console if not
      if (!switchLabel) {
        // concerning `props.field.name || labelInt.value` prefer field key - however that is only added in BaseForm and might not always be available
        // so alternatively use label value!
        console.warn(`Field ${props.field.name || labelInt.value} is localizable but the switch button label is not set! Please add a text string for prop 'assistiveText.inputLangSwitchLabel.'`);
      }
      // either way include field name in the label
      return (switchLabel).replace('{fieldlabel}', labelInt.value) || 'Switch language';
    });
    /**
     * determines if the field is a valid localizable field according to openAPI schema
     * caveat: this is currently not 100% possible for multiline fields (we only are attempting
     *  rudimentary checks for Portfolio 'text' fields now, needs to be adapted if we ever get multiline
     *  fields with a different structure)
     * @type {ComputedRef<boolean>}
     */
    const isValidLocalizedTextField = computed(() => {
      // check if field config is set translatable and has the correct type otherwise just return default value
      if (!isTranslatable.value
        || !['text', 'autocomplete', 'multiline'].includes(fieldType.value)) return false;
      // if set translatable check
      // 1. if type is correct (object or array if field is repeatable)
      // 2. if object has properties 'de' and 'en'
      // 3. or is multiline 'text' field (see below for details)
      if (isTranslatable.value) {
        const jsonFieldType = props.field.type;
        const isFieldRepeatable = jsonFieldType === 'array';
        const fieldProps = isFieldRepeatable ? props.field.items?.properties : props.field.properties;
        if ((isFieldRepeatable && jsonFieldType !== 'array')
          || (!isFieldRepeatable && jsonFieldType !== 'object')
          || (fieldType.value !== 'multiline' && !props.availableLocales.every((lang) => Object.hasOwn(fieldProps, lang)))
          // TODO: this is now a very specialized check for the structure our multiline fields have for Portfolio 'text' fields
          // should we ever have a different structure this needs to be adapted!!
          // if field is multiline then it needs to 1. have a property 'data' that is type array and
          || (fieldType.value === 'multiline' && (!fieldProps.data?.items?.properties
            // 2. data fields need to have the properties 'text' and 'language'
            || !['text', 'language'].every((prop) => Object.hasOwn(fieldProps.data.items.properties, prop))))) {
          // if data structure is not right issue a warning and just return the original value
          // concerning `props.field.name || labelInt.value` prefer field key - however that is only added in BaseForm and might not always be available
          // so alternatively use label value!
          console.warn(`Form field ${props.field.name || labelInt.value} is configured translatable but data type does not match the necessary requirements! Please provide an object with properties: ${props.availableLocales.join(', ')}!`);
          return false;
        }
      }
      return true;
    });
    /**
     * generate the config needed by BaseTabSwitch
     * @type {ComputedRef<{label: *, value: *}[]>}
     */
    const baseLangSwitchOptions = computed(() => props.availableLocales
      .map((locale) => ({
        label: props.localeLabels[locale],
        value: locale,
      })))
    /**
     * we need to handle the mapping between input string and translatable value object here
     * @type {WritableComputedRef<string, string>}
     */
    const textFieldInputValue = computed({
      /**
       * get the localized value for text input fields with translate feature
       * @returns {string}
       */
      get() {
        if (isValidLocalizedTextField.value) {
          return fieldValueInt.value?.[activeLanguageTabValue.value] || '';
        }
        if (fieldType.value === 'multiline') {
          return fieldValueInt.value.data?.text || '';
        }
        return fieldValueInt.value;
      },
      /**
       *
       * @param {string} inputString
       */
      set(inputString) {
        if (isValidLocalizedTextField.value) {
          // special case multiline - do not overwrite other properties (e.g. type)
          if (fieldType.value === 'multiline') {
            fieldValueInt.value = {
              ...fieldValueInt.value,
              [activeLanguageTabValue.value]: inputString,
            }
          } else {
            fieldValueInt.value[activeLanguageTabValue.value] = inputString;
          }
        } else {
          if (fieldType.value === 'multiline') {
            fieldValueInt.value = {
              ...fieldValueInt.value,
              data: { text: inputString },
            }
          } else {
            fieldValueInt.value = inputString;
          }
        }
      },
    });
    const fieldsHaveContent = computed(() => {
      return props.availableLocales.reduce((prev, lang) => ({
        ...prev,
        [lang]: fieldValueInt.value?.data?.[lang] || fieldValueInt.value?.[lang],
      }), {});
    });
    //#endregion

    //#region ----- TRANSLATE CHIPS -----
    /**
     * handle pop up visibility
     * @type {Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>}
     */
    const showTranslatePopUp = ref(false);
    /**
     * chips list sent to the translation pop-up, who's values are altered in the
     * pop-up
     * @type {Ref<UnwrapRef<Object[]>, UnwrapRef<Object[]> | Object[]>}
     */
    const chipsTranslateModelValue = ref([]);
    /**
     * add field label to the translations button description
     * @type {ComputedRef<string>}
     */
    const chipsTranslateButtonDescription = computed(() => {
      return props.assistiveText.translationsButtonDescription.replace('{fieldLabel}', labelInt.value);
    })
    /**
     * separate computed variable so values are just mapped once and not on
     * every pop-up open
     * TODO: is this better (but it means re-compute on every fieldValueInt change) or
     *  on pop-up open?
     * @type {ComputedRef<Object[]>}
     */
    const chipsTranslateValue = computed(() => {
      // map the value list to the structure needed by pop up
      return fieldValueInt.value.map((val) => {
        // if its controlled vocabulary use the value as is
        if (val[props.identifierPropertyName]) return val;
        // otherwise label is only set in one locale (the current props.language) by BaseChipsInput
        // (e.g. { label: { de: 'string' } }) so we need to fill other locales as well
        // get the label object
        const labelValues = val[props.labelPropertyName] || {};
        // get the value that is filled
        // a) if locale was not switched label is filled in the currently set language
        const filledLabelString = labelValues[props.language]
          // b) else try to find a value in any other available locale
          || labelValues[props.availableLocales.find((lang) => !!labelValues[lang])]
          // c) if something is completely wrong and labelValues is actually a string use that one
          // or d) set empty string
          || (typeof labelValues === 'string' ? labelValues : '');
        return ({
          ...val,
          // replace the label values with object values for all available locales
          [props.labelPropertyName]: Object.fromEntries(props.availableLocales.map((lang) => {
            return [lang, labelValues[lang] || filledLabelString || ''];
          }))
        });
      });
    });
    /**
     * validation for chips translate feature, only show translation button if it passes,
     * otherwise warning to console
     * @type {ComputedRef<boolean>}
     */
    const isValidLocalizedChipsField = computed(() => {
      if (!isTranslatable.value || fieldType.value !== 'chips') return false;
      const formFieldProperties = props.field.items?.properties || props.field.properties;
      // IF field is translatable (set via x-attrs) the following conditions must be met:
      if (isTranslatable.value
        // field must be an object or an array of objects
        && !(['object', 'array'].includes(props.field.type)
          // that includes a property with [labelPropertyName]
          && formFieldProperties && Object.hasOwn(formFieldProperties, props.labelPropertyName)
          // [labelPropertyName] must again be an object
          && formFieldProperties[props.labelPropertyName].type === 'object'
          // with properties covering all `props.availableLocales` (most likely 'de' and 'en')
          && props.availableLocales.every((lang) => Object.hasOwn(formFieldProperties[props.labelPropertyName].properties, lang)))) {
        // otherwise issue a warning
        // concerning `props.field.name || labelInt.value` prefer field key - however that is only added in BaseForm and might not always be available
        // so alternatively use label value!
        console.warn(`Form field ${props.field.name || labelInt.value} is configured translatable but data type does not match the necessary requirements! Please provide a '${props.labelPropertyName}' object with properties: ${props.availableLocales.join(', ')}!`);
        return false;
      }
      return true;
    });
    /**
     * function called on translate pop-up open
     */
    function openTranslatePopUp() {
      // set the pop up form field values, update with latest computed values before
      // pop-up is opened
      chipsTranslateModelValue.value = JSON.parse(JSON.stringify(chipsTranslateValue.value));
      // show pop-up
      showTranslatePopUp.value = true;
    }
    /**
     * function called when translate pop up changes are submitted
     */
    function submitTranslations() {
      fieldValueInt.value = chipsTranslateModelValue.value;
      showTranslatePopUp.value = false;
    }
    /**
     * function called when translate pop up changes are dismissed by 'cancel' or 'x'
     */
    function closePopUp() {
      showTranslatePopUp.value = false;
      // reset the (potentially) modified pop-up values
      chipsTranslateModelValue.value = [];
    }

    //#endregion
    return {
      getLangLabel,
      hasI18n,
      getI18nTerm,
      setLangLabels,
      rootAttrs,
      forwardAttrs,
      // input value handling
      fieldValueInt,
      // form field attributes
      labelInt,
      formFieldXAttrs,
      fieldType,
      // translations general
      isTranslatable,
      // translations text,
      textFieldInputValue,
      switchButtonLabel,
      activeLanguageTabValue,
      isValidLocalizedTextField,
      baseLangSwitchOptions,
      fieldsHaveContent,
      // translations chips
      showTranslatePopUp,
      chipsTranslateModelValue,
      chipsTranslateButtonDescription,
      chipsTranslateValue,
      isValidLocalizedChipsField,
      openTranslatePopUp,
      submitTranslations,
      closePopUp,
    };
  },
  data() {
    return {
      /**
       * variable for current text input in chips fields
       * @type {string}
       */
      textInput: '',
      /**
       * internal loading indicator
       * @type {boolean}
       */
      fetchingData: false,
      /**
       * internal active tab for multiline text field
       * @type {string}
       */
      activeTab: '',
      /**
       * store a copy of fieldValueInt to only trigger event when value
       *  has changed
       *  @type {any}
       */
      originalFieldValueInt: null,
    };
  },
  computed: {
    /**
     * need internal variable to be able to add event listeners
     * @returns {Object}
     */
    fieldPropsInt() {
      return {
        ...this.forwardAttrs,
        ...this.fieldProps,
      };
    },
    /**
     * need internal variable to be able to add event listeners
     * @returns {Object}
     */
    fieldGroupParamsInt() {
      return {
        ...this.forwardAttrs,
        ...this.fieldGroupParams,
        formFieldJson: this.groupFormFields,
        modelValue: this.fieldValueInt,
        formId: `${this.fieldKey}_${this.field.name}`,
        fieldProps: this.fieldProps,
        dropDownLists: this.fieldGroupDropDownLists,
        // if type is 'group' error messages need to be passed on - otherwise leave empty object
        errorMessagesObject: typeof this.errorMessage === 'string' ? {} : this.errorMessage,
      };
    },
    /**
     * import the relevant component
     * @returns {{readonly default?: {name: string, components: {BaseIcon: {name: string, props: {name: {type: String | StringConstructor, default: null, validator(*): *}, title: {type: String | StringConstructor, default: string}, desc: {type: String | StringConstructor, default: string}}, setup(): {internalId: *}, data(): {baseIcons: null}, computed: {icon(): string, ariaAttribute(): *}, mounted(): void}, BaseLoader: {new(): {$: ComponentInternalInstance, $data: {}, $props: {readonly textOnLoaderShow: string, readonly hide: boolean, readonly position: Object, readonly loaderColor: string}, $attrs: Data, $refs: {readonly loader: RefObject<HTMLElement|null> | RefCallback<HTMLElement|null>, [p: string]: unknown}, $slots: (UnwrapSlotsType<any>&{}), $root: ComponentPublicInstance | null, $parent: ComponentPublicInstance | null, $host: Element | null, $emit: (event: string, ...args: any[]) => void, $el: any, $options: any, $forceUpdate: () => void, $nextTick: typeof nextTick, $watch<T extends string | ((...args: any) => any)>(source: T, cb: T extends ((...args: any) => infer R) ? ((...args: [R, R, OnCleanup]) => any) : ((...args: [any, any, OnCleanup]) => any), options?: WatchOptions): WatchStopHandle, readonly textOnLoaderShow: string, readonly hide: boolean, readonly position: Object, readonly loaderColor: string}, readonly default?}}, inheritAttrs: boolean, props: {modelValue: {type: [String | StringConstructor,Number | NumberConstructor], default: string}, label: {type: String | StringConstructor, required: boolean}, showLabel: {type: Boolean | BooleanConstructor, default: boolean}, inputId: {type: String | StringConstructor, default: string}, placeholder: {type: String | StringConstructor, default: string}, required: {type: Boolean | BooleanConstructor, default: boolean}, invalid: {type: Boolean | BooleanConstructor, default: boolean}, errorMessage: {type: String | StringConstructor, default: string}, showErrorIcon: {type: Boolean | BooleanConstructor, default: boolean}, fieldType: {type: String | StringConstructor, default: string, validator: function(*): *}, dropDownListId: {type: String | StringConstructor, default: string}, linkedListOption: {type: [Number | NumberConstructor,String | StringConstructor], default: null}, hideInputField: {type: Boolean | BooleanConstructor, default: boolean}, isActive: {type: Boolean | BooleanConstructor, default: null}, showInputBorder: {type: Boolean | BooleanConstructor, default: boolean}, useFormFieldStyling: {type: Boolean | BooleanConstructor, default: boolean}, clearable: {type: Boolean | BooleanConstructor, default: boolean}, loadable: {type: Boolean | BooleanConstructor, default: boolean}, isLoading: {type: Boolean | BooleanConstructor, default: boolean}, useFadeOut: {type: Boolean | BooleanConstructor, default: boolean}, inputClass: {type: String | StringConstructor, default: string}, language: {type: String | StringConstructor, default: string, validator: function(*): *}, setFocusOnActive: {type: Boolean | BooleanConstructor, default: boolean}, disabled: {type: Boolean | BooleanConstructor, default: boolean}, minLength: {type: Number | NumberConstructor, default: null}, maxLength: {type: Number | NumberConstructor, default: null}, decimals: {type: Number | NumberConstructor, default: null}, decimalSeparator: {type: String | StringConstructor, default: string}, min: {type: Number | NumberConstructor, default: null}, max: {type: Number | NumberConstructor, default: null}, validationTexts: {type: Object | ObjectConstructor, default: function(): {min: string, max: string, minLength: string, maxLength: string}, validator: function(*): *}, assistiveText: {type: Object | ObjectConstructor, default: function(): {loaderActive: string}}, ignoreClickOutside: {type: Array | ArrayConstructor, default: function(): []}}, emits: string[], setup(*, {emit: *, slots: *}): {idInt: RefObject<string extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? string : (string extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Map<any, any>>>) : (string extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakMap<any, any>>>) : (string extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Set<any>>>) : (string extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakSet<any>>>) : (string extends ReadonlyArray<any> ? {[K in keyof string]: UnwrapRefSimple<string[K]>} : (string extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof string]: P extends symbol ? string[P] : UnwrapRef<string[P]>} : string)))))) | number extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? number : (number extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof Map<any, any>>>) : (number extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof WeakMap<any, any>>>) : (number extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof Set<any>>>) : (number extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof WeakSet<any>>>) : (number extends ReadonlyArray<any> ? {[K in keyof number]: UnwrapRefSimple<number[K]>} : (number extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof number]: P extends symbol ? number[P] : UnwrapRef<number[P]>} : number))))))> | RefCallback<string extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? string : (string extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Map<any, any>>>) : (string extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakMap<any, any>>>) : (string extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Set<any>>>) : (string extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakSet<any>>>) : (string extends ReadonlyArray<any> ? {[K in keyof string]: UnwrapRefSimple<string[K]>} : (string extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof string]: P extends symbol ? string[P] : UnwrapRef<string[P]>} : string)))))) | number extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? number : (number extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof Map<any, any>>>) : (number extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof WeakMap<any, any>>>) : (number extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof Set<any>>>) : (number extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<number, keyof WeakSet<any>>>) : (number extends ReadonlyArray<any> ? {[K in keyof number]: UnwrapRefSimple<number[K]>} : (number extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof number]: P extends symbol ? number[P] : UnwrapRef<number[P]>} : number))))))>, rootAttrs: ComputedRef<{}>, forwardAttrs: ComputedRef<{}>, showLabelRow: ComputedRef<boolean>, showRemoveIcon: ComputedRef<boolean>, inputInt: RefObject<string extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? string : (string extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Map<any, any>>>) : (string extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakMap<any, any>>>) : (string extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Set<any>>>) : (string extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakSet<any>>>) : (string extends ReadonlyArray<any> ? {[K in keyof string]: UnwrapRefSimple<string[K]>} : (string extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof string]: P extends symbol ? string[P] : UnwrapRef<string[P]>} : string))))))> | RefCallback<string extends (Builtin | Ref | RefUnwrapBailTypes[keyof RefUnwrapBailTypes] | {[RawSymbol]?: true}) ? string : (string extends Map<infer K, infer V> ? (Map<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Map<any, any>>>) : (string extends WeakMap<infer K, infer V> ? (WeakMap<K, UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakMap<any, any>>>) : (string extends Set<infer V> ? (Set<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof Set<any>>>) : (string extends WeakSet<infer V> ? (WeakSet<UnwrapRefSimple<V>> & UnwrapRef<Omit<string, keyof WeakSet<any>>>) : (string extends ReadonlyArray<any> ? {[K in keyof string]: UnwrapRefSimple<string[K]>} : (string extends (object & {[ShallowReactiveMarker]?: never}) ? {[P in keyof string]: P extends symbol ? string[P] : UnwrapRef<string[P]>} : string))))))>, inputMode: ComputedRef<string|null>, input: RefObject<HTMLElement extends ShallowRef<infer V, unknown> ? V : (HTMLElement extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<HTMLElement>) | null extends ShallowRef<infer V, unknown> ? V : (null extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<null>)> | RefCallback<HTMLElement extends ShallowRef<infer V, unknown> ? V : (HTMLElement extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<HTMLElement>) | null extends ShallowRef<infer V, unknown> ? V : (null extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<null>)>, inputElement: ComputedRef<HTMLElement|null>, inputFrame: [null] extends [Ref] ? IfAny<null, Ref<null>, null> : Ref<UnwrapRef<null>, UnwrapRef<null> | null>, isActiveInt: Ref<UnwrapRef<boolean>, UnwrapRef<boolean> | boolean>, labelLocalized: ComputedRef<Object|string>, internalValidationMessage: Ref<UnwrapRef<string>, UnwrapRef<string> | string>, errorMessageInt: ComputedRef<Object|string>, setFieldState: function(boolean): void}, data(): {previousInput: (string|number), internalValidationFailed: boolean}, computed: {isFieldTypeNumber(): boolean, invalidInt(): boolean}, watch: {modelValue: {handler(*): void, immediate: boolean}, isActive: {handler(*): void, immediate: boolean}, isActiveInt(boolean): void, invalidInt(boolean): void}, mounted(): void, methods: {onKeydown(*): void, onInput(InputEvent): void, updateModelValue(): void, onInputBlur(FocusEvent): void, blurInput(KeyboardEvent): void, clickedInside((FocusEvent|MouseEvent)): void, removeInput(): void, handleInputTab(*): void, validate(string): (string|undefined), translateFloat((number|string)): string, stringToFloat(string): number, inputIsNaN(string): boolean, roundDecimals(*): string, removeMultipleChars(String, String): string}}}|null|{new(): {$: ComponentInternalInstance, $data: {}, $props: {readonly assistiveText: Object, readonly highlightStringTags: *[], readonly highlightStringMatch: boolean, readonly dynamicFetch: boolean, readonly dropDownNoOptionsInfo: string, readonly labelPropertyName: string, readonly identifierPropertyName: string, readonly disabled: boolean, readonly language: string, readonly isLoading: boolean, readonly loadable: boolean, readonly clearable: boolean, readonly useFormFieldStyling: boolean, readonly showInputBorder: boolean, readonly isActive: boolean, readonly showErrorIcon: boolean, readonly errorMessage: string, readonly invalid: boolean, readonly required: boolean, readonly placeholder: string, readonly inputId: string, readonly showLabel: boolean, readonly label: string, readonly list: *[], readonly modelValue: string|number}, $attrs: Data, $refs: {readonly autocompleteInput: RefObject<HTMLElement extends ShallowRef<infer V, unknown> ? V : (HTMLElement extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<HTMLElement>) | null extends ShallowRef<infer V, unknown> ? V : (null extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<null>)> | RefCallback<HTMLElement extends ShallowRef<infer V, unknown> ? V : (HTMLElement extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<HTMLElement>) | null extends ShallowRef<infer V, unknown> ? V : (null extends Ref<infer V, unknown> ? UnwrapRefSimple<V> : UnwrapRefSimple<null>)>, [p: string]: unknown}, $slots: (UnwrapSlotsType<any>&{readonly 'drop-down-entry'?: Slot, readonly 'label-addition'?: Slot, readonly 'pre-input-field'?: Slot, readonly 'input-field-addition-before'?: Slot, readonly 'input-field-inline-before'?: Slot, readonly 'input-field-addition-after'?: Slot, readonly 'post-input-field'?: Slot, readonly 'error-icon'?: Slot, readonly 'remove-icon'?: Slot}), $root: ComponentPublicInstance | null, $parent: ComponentPublicInstance | null, $host: Element | null, $emit: (event: ("update:model-value" | "fetch-dropdown-entries" | "update:is-active" | "selected"), ...args: any[]) => any, $el: any, $options: any, $forceUpdate: () => void, $nextTick: typeof nextTick, $watch<T extends string | ((...args: any) => any)>(source: T, cb: T extends ((...args: any) => infer R) ? ((...args: [R, R, OnCleanup]) => any) : ((...args: [any, any, OnCleanup]) => any), options?: WatchOptions): WatchStopHandle, readonly assistiveText: Object, readonly highlightStringTags: *[], readonly highlightStringMatch: boolean, readonly dynamicFetch: boolean, readonly dropDownNoOptionsInfo: string, readonly labelPropertyName: string, readonly identifierPropertyName: string, readonly disabled: boolean, readonly language: string, readonly isLoading: boolean, readonly loadable: boolean, readonly clearable: boolean, readonly useFormFieldStyling: boolean, readonly showInputBorder: boolean, readonly isActive: boolean, readonly showErrorIcon: boolean, readonly errorMessage: string, readonly invalid: boolean, readonly required: boolean, readonly placeholder: string, readonly inputId: string, readonly showLabel: boolean, readonly label: string, readonly list: *[], readonly modelValue: string|number}, readonly default?}}
     */
    fieldElement() {
      if (this.fieldType === 'text' || this.fieldType === 'integer' || this.fieldType === 'float') {
        return defineAsyncComponent(() => import('@/components/BaseInput/BaseInput.vue'));
      } if (this.fieldType === 'multiline') {
        return defineAsyncComponent(() => import('@/components/BaseMultilineTextInput/BaseMultilineTextInput.vue'));
      } if (this.fieldType === 'autocomplete') {
        return defineAsyncComponent(() => import('@/components/BaseAutocompleteInput/BaseAutocompleteInput.vue'));
      } if (this.fieldType === 'chips') {
        return defineAsyncComponent(() => import('@/components/BaseChipsInput/BaseChipsInput.vue'));
      } if (this.fieldType === 'chips-below') {
        return defineAsyncComponent(() => import('@/components/BaseChipsBelow/BaseChipsBelow.vue'));
      } if (this.fieldType === 'group') {
        return defineAsyncComponent(() => import('@/components/BaseForm/BaseForm.vue'));
      }
      return null;
    },
    /**
     * determine if the value was set in x-attrs or fieldProps to not overwrite the default
     * @returns {boolean|undefined}
     */
    fieldIsSortable() {
      // if x-attrs value is set - return this value (as also specified in props `fieldProps` description
      // x-attrs have priority over fieldProps)
      if (typeof this.formFieldXAttrs.sortable === 'boolean') {
        return this.formFieldXAttrs.sortable;
      }
      // if fieldProps property is set - return that value
      if (typeof this.fieldProps.sortable === 'boolean') {
        return !!this.fieldProps.sortable;
      }
      // otherwise set sortable undefined so the prop default value will be used
      return undefined;
    },
    /**
     * determine if BaseMultilineTextInput has drop down options
     * TODO: currently hardcoded as 'type'
     * @returns {boolean}
     */
    multilineHasDropdownOptions() {
      return !!(this.field.items?.properties?.type || this.field.properties?.type);
    },
    /**
     * determine if BaseMultilineTextInput has tabs
     * @returns {boolean}
     */
    multilineHasTabs() {
      return !!this.tabs?.length;
    },
    /**
     * check which date field type was provided and set type accordingly
     * @returns {string}
     */
    dateType() {
      // check if date is an Object with properties or just string (= single date)
      // also need to check items in case date field is repeatable
      const props = this.field.properties || (this.field.items && this.field.items.properties)
        ? Object.keys(this.field.properties || this.field.items.properties) : [];
      if (!this.field.properties && (!this.field.items || !this.field.items.properties)) {
        return 'single';
      }
      if (props.includes('date_to') && props.includes('time_to')) {
        return 'daterangetimerange';
      }
      if (props.includes('date') && props.includes('time_to')) {
        return 'datetimerange';
      }
      if (props.includes('time')) {
        return 'datetime';
      }
      if (props.includes('date_to')) {
        return 'daterange';
      }
      if (props.includes('time_from') && props.includes('time_to')) {
        return 'timerange';
      }
      return 'single';
    },
    dateErrorMessage() {
      if (this.fieldType !== 'date') return '';
      if (typeof this.errorMessage === 'object') {
        return Object.fromEntries(Object.entries(this.errorMessage).map(([key, value]) => {
          return [key, typeof value === 'object' && value.length ? value.join(' ') : value];
        }));
      }
      return this.errorMessage;
    },
    dateInvalid() {
      if (this.fieldType !== 'date') return false;
      if (this.invalid) return this.invalid;
      if (typeof this.dateErrorMessage === 'object' && Object.keys(this.dateErrorMessage).length) {
        return Object.fromEntries(Object.entries(this.dateErrorMessage).map(([key, value]) => [key, !!value]));
      }
      return this.fieldProps.invalid || false;
    },
    /**
     * get field properties from swagger info - necessary for subforms
     * @returns {Object}
     */
    groupFormFields() {
      // check if field group is a list (=repeatable) or not
      if (this.field.type === 'array') {
        return this.field.items.properties;
      }
      return this.field.properties;
    },
    /**
     * function to check if dropdowns for field groups are nested. Nesting was necessary
     * to ensure every field group gets their own dropdown even if field names are identical.
     * For backwards compatibility keep using direct base level fieldName array as fallback.
     * @returns {{ [fieldName]: Object[] }}
     */
    fieldGroupDropDownLists() {
      // get field name
      const fieldName = this.field.name;
      // get parent BaseForm $props.dropDownLists that were passed to BaseFormFieldCreator
      // as fieldGroupParams
      const { dropDownLists } = this.fieldGroupParams;
      // check if the nested object with the fieldName exists, if not fall back to use
      // field name directly
      return dropDownLists && dropDownLists[fieldName]
        ? dropDownLists[fieldName] : dropDownLists;
    },
    // the type default for texts field
    textTypeDefault() {
      return {
        // map the language specific labels for no value selected to the default
        [this.labelPropertyName]: this.setLangLabels('form.noTextType', this.availableLocales),
        [this.identifierPropertyName]: '',
      };
    },
    // compute the texts type drop down list specific for texts
    textTypeOptions() {
      return [this.textTypeDefault].concat(this.secondaryDropdown);
    },
    // for chips input fields - check if it is a contributors field
    isContributorOrEquivalent() {
      return this.field.name === 'contributors'
        || this.formFieldXAttrs.equivalent === 'contributors';
    },
    // to determine text display for chips input
    fieldInput() {
      return this.textInput && this.textInput.length > 2;
    },
    // check if chips input is a single select field
    isChipsSingleSelect() {
      return (this.fieldType
        && this.fieldType.includes('chips')
        && this.field.type === 'object');
    },
    // check if placeholder was specified - if not defer from
    // title or check if there is a localized term
    placeholderInt() {
      if (this.placeholder || this.fieldProps.placeholder) {
        return this.placeholder || this.fieldProps.placeholder;
      }
      const internalPlaceholder = this.formFieldXAttrs.placeholder || '';
      return internalPlaceholder || `${this.hasI18n ? this.getI18nTerm('form.select') : 'Select'} ${this.labelInt}`;
    },
    tabs() {
      if (this.field.items && this.field.items.properties && this.field.items.properties.data
        && this.field.items.properties.data.items
        && this.field.items.properties.data.items.properties
        && this.field.items.properties.data.items.properties.language) {
        return Object.keys(this.field.items.properties
          .data.items.properties
          .language.properties
          .label.properties).filter(lang => this.availableLocales.includes(lang));
      }
      // if tabs are not set via language in the openAPI JSON check the fieldProps
      // or just set an empty array
      return this.fieldProps.tabs || [];
    },
    /**
     * check if field is either type integer of float
     * @returns {boolean}
     */
    isNumberField() {
      // get OpenAPI json field type and check if its a repeatable field (array)
      const openAPIFieldType = this.field.items ? this.field.items.type : this.field.type;
      // valid OpenAPI number field types are 'integer' and 'number'
      return ['integer', 'number'].includes(openAPIFieldType)
        // include 'text' here for backwards compatibility
        && ['integer', 'float', 'text'].includes(this.fieldType);
    },
    /**
     * check allowed number of decimals
     * @returns {number|null}
     */
    allowedDecimals() {
      // check if decimals were configured with priority for x-attrs
      const decimals = this.formFieldXAttrs.decimals || this.fieldProps.decimals;
      // get OpenAPI definition field type and also consider repeatable fields
      const numberFieldType = this.field.type === 'array' ? this.field.items.type : this.field.type;
      // get the OpenAPI definition field format
      const numberFieldFormat = this.field.type === 'array' ? this.field.items.format : this.field.format;
      // for OpenAPI data type 'number', that have format specified allow endless decimals
      // only 'float' and 'double' are defined in OpenAPI but it is an "open string-valued property"
      // so adding 'decimal' since backend model has data type Decimal
      if ((numberFieldType === 'number' && ['float', 'double', 'decimal'].includes(numberFieldFormat))
        && !(decimals || decimals === 0)) {
        return -1;
      }
      // for type float and decimals set limit to decimals
      if ((numberFieldType === 'number' || this.fieldProps.fieldType === 'number')
        && ['float', 'double', 'decimal'].includes(numberFieldFormat) && (decimals || decimals === 0)) {
        return decimals;
      }
      // for type integer prevent decimals
      if (numberFieldType === 'integer' || this.fieldProps.fieldType === 'number' || decimals === 0) {
        return 0;
      }
      return null;
    },
    /**
     * create the assistiveText object as required by the input component
     * depending on field type
     * @returns {{loaderActive: (string|*)}|Object|undefined|{}}
     */
    assistiveTextInt() {
      if (this.fieldType === 'chips') {
        return this.assistiveText;
      }
      if (this.fieldType === 'autocomplete') {
        return {
          loaderActive: this.assistiveText.loaderActive || '',
          clearInput: this.assistiveText.clearInput || '',
        };
      }
      if (this.fieldType === 'chips-below') {
        const textObject = { ...this.assistiveText };
        delete textObject.optionToRemoveSelected;
        return textObject;
      }
      return {
        clearInput: this.assistiveText.clearInput || '',
      };
    },
  },
  watch: {
    modelValue: {
      handler(val) {
        if (JSON.stringify(this.fieldValueInt) !== JSON.stringify(val)) {
          this.setFieldValue(val);
          if (this.multilineHasTabs) {
            this.activeTab = this.setActiveTab();
          }
        }
      },
      deep: true,
    },
    fieldValueInt: {
      handler(val) {
        // prevent event being fired when change comes from outside
        if (val !== undefined && JSON.stringify(this.modelValue) !== JSON.stringify(val)) {
          /**
           * Event emitted when field value changed internally
           *
           * @event update:model-value
           * @property {Object, Array, String, Number} - the changed field value
           */
          this.$emit('update:model-value', JSON.parse(JSON.stringify(val)));
        }
      },
      deep: true,
    },
    dropDownList: {
      handler() {
        this.fetchingData = false;
      },
    },
  },
  created() {
    // set the fieldValueInt immediately on creation so the initial value 'null'
    // never reaches the input components
    // the first time the field is mounted set the initial field value
    // and tabs (if applicable)
    this.setFieldValue(this.modelValue);
    if (this.multilineHasTabs) {
      this.activeTab = this.setActiveTab();
    }
  },
  methods: {
    // function for setting internal field value breaking all potential links to
    // value passed from parent
    setFieldValue(val) {
      if (val && typeof val === 'object') {
        // check if it is array
        if (val.length >= 0) {
          this.fieldValueInt = [].concat(JSON.parse(JSON.stringify(val)));
          // else assume it is object
        } else {
          this.fieldValueInt = { ...JSON.parse(JSON.stringify(val)) };
        }
        // or simply assign directly if string
      } else {
        this.fieldValueInt = val;
      }
    },
    /**
     * called by chips input autocomplete
     * @param {Object} event - the spread object emitted
     * @property {string} event.value - the string in the input field
     */
    fetchAutocomplete({ value }) {
      this.fetchingData = true;
      this.textInput = value;
      /**
       * Event emitted for text input on autocomplete fields (field types `autocomplete`,
       * `chips`, `chips-below`)
       *
       * @event fetch-autocomplete
       * @property {string} value - the string to autocomplete
       * @property {string} name - the name of the field
       * @property {string} fieldKey - a unique identifier for the field, that was specified as prop and is assigned to the native <input> field
       * @property {string} source - the url to request the data from
       * @property {?string} equivalent - string specified for related fields e.g. for contributor roles equivalent is 'contributor'
       * @property {?string[]} parentFields - in case the autocomplete event originates from a subform the subform id's (field property names) are specified in this array (most nested property last)
       */
      this.$emit('fetch-autocomplete', {
        value,
        name: this.field.name,
        fieldKey: this.fieldKey,
        source: this.formFieldXAttrs.source,
        equivalent: this.formFieldXAttrs.equivalent,
      });
    },
    /**
     * called from subform - already contains all the information to pass
     * to parent (see above for details)
     * @param {Object} autocompleteInformation
     */
    subFormFetchAutocomplete(autocompleteInformation) {
      const parentFieldsArary = autocompleteInformation.parentFields || [];
      parentFieldsArary.unshift(this.field.name);
      this.$emit('fetch-autocomplete', {
        ...autocompleteInformation,
        parentFields: parentFieldsArary,
      });
    },
    /**
     * function getting label from all possible label structures (lang object (--> get
     // correct lang) or simple string)
     * @param {string|Object} value - the language string or object - if object it contains
     * all the languages e.g. { de: '', en: '' }
     * @returns {string}
     */
    getLabel(value) {
      return this.getLangLabel(value, this.language, true);
    },
    // functionality for multiline text input with language tabs
    setActiveTab() {
      // check which locales have content
      const localesWithContent = this.availableLocales.filter(lang => !!this.fieldValueInt[lang]);
      // if none of the locales has content or the current locale has content
      // - return current locale - else first alternative
      return !localesWithContent.length || this.fieldValueInt[this.language]
        ? this.language : localesWithContent[0];
    },
    // function for mulitline text input to set drop down field correctly
    setMultilineDropDown(val) {
      // set texts type value if present - otherwise set empty
      // TODO: source is still hardcoded here??
      this.fieldValueInt.type = val.source ? val : null;
      this.emitCompletedInputValues();
    },
    // prevent default action for everything except multiline
    onEnter(event) {
      if (this.fieldType !== 'multiline') {
        event.preventDefault();
        // also emit event that input was completed (e.g. for triggering search)
        this.emitCompletedInputValues();
      }
    },
    /**
     * function to trigger event informing parent that input on that specific input field was completed
     */
    emitCompletedInputValues() {
      // check if the value actually changed
      if (JSON.stringify(this.fieldValueInt) !== JSON.stringify(this.originalFieldValueInt)) {
        // store the new reference value in the original variable
        this.originalFieldValueInt = JSON.parse(JSON.stringify(this.fieldValueInt));
        /**
         * event emitted once an input was completed (e.g. an option selected in chips input or
         *  an enter key triggered in BaseInput or after a date was validated)
         *  @event input-complete
         *  @property {string, number, Object, Array} - the updated value
         */
        this.$emit('input-complete', JSON.parse(JSON.stringify(this.fieldValueInt)));
      }
    },
  },
};
</script>

<template>
  <div
    v-bind="rootAttrs">
    <!-- TEXT FIELD -->
    <!-- AUTOCOMPLETE -->
    <!-- MULTILINE -->
    <component
      :is="fieldElement"
      v-if="fieldType !== 'date' && fieldType !== 'chips'
        && fieldType !== 'chips-below' && fieldType !== 'group'
        && fieldType !== 'boolean'"
      v-model="textFieldInputValue"
      :input-id="fieldKey"
      v-bind="fieldPropsInt"
      :label="labelInt"
      :show-label="fieldProps.showLabel !== undefined ? fieldProps.showLabel : showLabel"
      :placeholder="placeholderInt"
      :list="fieldType === 'autocomplete'
        ? dropDownList?.length ? dropDownList : fieldProps.list || [] : null"
      :is-loading="autocompleteLoading"
      :loadable="fieldType === 'autocomplete' && fieldProps.loadable !== false"
      :input-type="isNumberField ? 'number' : fieldProps.fieldType || 'text'"
      :invalid="invalid || fieldProps.invalid"
      :required="required || fieldProps.required"
      :error-message="errorMessage || fieldProps.errorMessage"
      :validation-texts="fieldProps.validationTexts
        ? (fieldProps.validationTexts[!isNumberField ? fieldType : 'text']
          || fieldProps.validationTexts)
        : validationTexts[!isNumberField ? fieldType : 'text']"
      :show-error-icon="showErrorIcon"
      :clearable="clearable"
      :min-length="field.minLength || fieldProps.minLength"
      :max-length="field.maxLength || fieldProps.maxLength"
      :min="typeof formFieldXAttrs.min !== 'undefined' ? formFieldXAttrs.min : fieldProps.min"
      :max="typeof formFieldXAttrs.max !== 'undefined' ? formFieldXAttrs.max : fieldProps.max"
      :decimals="allowedDecimals"
      :decimal-separator="fieldProps.decimalSeparator || language === 'de' ? ',' : '.'"
      :assistive-text="assistiveTextInt"
      @keydown.enter="onEnter"
      @blur="emitCompletedInputValues"
      @fetch-dropdown-entries="$emit('fetch-autocomplete', {
        value: $event,
        name: field.name,
        fieldKey: fieldKey,
        source: formFieldXAttrs.source,
      })">
      <template #label-addition>
        <div class="base-form-field-creator__label-additions">
          <!-- @slot to add drop down needed for text input field (base specific) or any other element deemed necessary -->
          <slot name="label-addition" />
          <!-- MULTILINE TYPE -->
          <BaseDropDown
            v-if="fieldType === 'multiline' && multilineHasDropdownOptions"
            :id="fieldKey"
            :model-value="fieldValueInt && fieldValueInt.type && fieldValueInt.type.source
              ? fieldValueInt.type : textTypeDefault"
            :options="textTypeOptions"
            :label="getI18nTerm('form.texttype')"
            :language="language"
            value-prop="source"
            class="base-form-field-creator__multiline-dropdown"
            @update:model-value="setMultilineDropDown" />
          <!-- LOCALIZATION -->
          <BaseSwitchButton
            v-if="isValidLocalizedTextField"
            v-model="activeLanguageTabValue"
            :options="baseLangSwitchOptions"
            :label="switchButtonLabel"
            class="base-form-field-creator__lang-tabs">
            <template
              #right-of-content="tab">
              <BaseIcon
                v-if="fieldsHaveContent[tab.value]"
                class="base-form-field-creator__lang-text-icon"
                name="text" />
            </template>
          </BaseSwitchButton>
        </div>
      </template>
      <template #pre-input-field>
        <!-- @slot slot to add elements within the form field but in a row before the actual input field. for an example see [BaseInput](BaseInput)
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="pre-input-field" />
      </template>
      <template
        #input-field-addition-before>
        <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>)
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="input-field-addition-before" />
      </template>
      <template #input-field-inline-before>
        <!-- @slot to add elements directly inline before the input (contrary to input-field-addition-before this does not wrap). for an example see [BaseInput](BaseInput)
          @binding {string} field-name - the name of the current field for identification purposes-->
        <slot
          :field-name="field.name"
          name="input-field-inline-before" />
      </template>
      <template #input-field-addition-after>
        <!-- @slot for adding elements after input
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="input-field-addition-after" />
      </template>
      <template #post-input-field>
        <!-- @slot for adding elements at the end covering the whole height
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="post-input-field" />
      </template>
      <template #error-icon>
        <!-- @slot use a custom icon instead of standard error/warning icon -->
        <slot
          name="error-icon" />
      </template>
      <template #remove-icon>
        <!-- @slot use a custom icon instead of standard remove icon -->
        <slot
          name="remove-icon" />
      </template>
      <template #below-input>
        <!-- @slot below-input slot added to e.g. add drop down
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="below-input" />
      </template>
      <template #drop-down-entry="{ item }">
        <template v-if="fieldType === 'autocomplete'">
          <!-- @slot customize the form field drop down options
            @binding {object} option - the option object -->
          <slot
            :field-name="field.name"
            :option="item"
            name="drop-down-entry" />
        </template>
      </template>
    </component>

    <!-- DATE FIELD -->
    <fieldset
      v-else-if="fieldType === 'date'"
      class="base-form-field-creator__date-fieldset">
      <div class="base-form-field-creator__date-field-wrapper">
        <!-- if any date is included in the object (`date`, `date_from` `date_to`) this component is
          rendered -->
        <BaseDateInput
          v-if="dateType === 'single' || dateType.includes('date')"
          v-model="fieldValueInt"
          :input-id="fieldKey"
          v-bind="fieldPropsInt"
          :label="labelInt"
          :show-label="fieldProps.showLabel !== undefined ? fieldProps.showLabel : showLabel"
          :placeholder="placeholderInt"
          :range-separator="fieldProps.rangeSeparator || getI18nTerm('form.until')"
          :format="formFieldXAttrs.date_format || fieldProps.format"
          :date-type="dateType.includes('timerange') ? dateType.includes('daterange')
            ? 'daterange' : 'single' : dateType"
          :date-format-labels="fieldProps.dateFormatLabels
            || {
              date: getI18nTerm('form.date'),
              month: getI18nTerm('form.month'),
              year: getI18nTerm('form.year'),
            }"
          :format-tabs-legend="fieldProps.formatTabsLegend || getI18nTerm('form.dateTabsLegend')"
          :language="language"
          :invalid="dateInvalid"
          :required="required || fieldProps.required"
          :error-message="dateErrorMessage || fieldProps.errorMessage"
          :clearable="clearable"
          :assistive-text="assistiveTextInt"
          class="base-form-field-creator__date-field"
          @value-validated="emitCompletedInputValues">
          <template
            #label-addition>
            <!-- @slot Slot to allow for additional elements on the right side of the label row <div> (e.g. language tabs))
              @binding {string} field-name -->
            <slot
              :field-name="field.name"
              name="label-addition" />
          </template>
          <template #pre-input-field>
            <!-- @slot slot to add elements within the form field but in a row before the actual input field. for an example see [BaseInput](BaseInput)
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="pre-input-field" />
          </template>
          <template
            #input-field-addition-before>
            <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>)
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="input-field-addition-before" />
          </template>
          <template #input-field-inline-before>
            <!-- @slot to add elements directly inline before the input (contrary to input-field-addition-before this does not wrap). for an example see [BaseInput](BaseInput)
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="input-field-inline-before" />
          </template>
          <template #input-field-addition-after>
            <!-- @slot for adding elements after input
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="input-field-addition-after" />
          </template>
          <template #post-input-field>
            <!-- @slot for adding elements at the end covering the whole height
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="post-input-field" />
          </template>
          <template #error-icon>
            <!-- @slot use a custom icon instead of standard error/warning icon -->
            <slot
              name="error-icon" />
          </template>
          <template #remove-icon>
            <!-- @slot use a custom icon instead of standard remove icon -->
            <slot
              name="remove-icon" />
          </template>
          <template #below-input>
            <!-- @slot below-input slot added to e.g. add drop down
              @binding {string} field-name - the name of the current field for identification purposes -->
            <slot
              :field-name="field.name"
              name="below-input" />
          </template>
        </BaseDateInput>
        <!-- if any time range is included in the object this component is
          rendered -->
        <BaseDateInput
          v-if="dateType.includes('timerange')"
          v-model="fieldValueInt"
          :input-id="fieldKey + '_time'"
          v-bind="fieldPropsInt"
          :label="dateType !== 'timerange' && field.properties.time_from.title
            ? field.properties.time_from.title : labelInt"
          :show-label="!dateType.includes('date')"
          :placeholder="placeholderInt.time || placeholderInt"
          :range-separator="fieldProps.rangeSeparator || getI18nTerm('form.until')"
          :invalid="dateInvalid"
          :required="required || fieldProps.required"
          :error-message="dateErrorMessage || fieldProps.errorMessage"
          :clearable="clearable"
          :assistive-text="assistiveTextInt"
          date-type="timerange"
          :class="['base-form-field-creator__date-field',
                   { 'base-form-field-creator__date-field--spacing': dateType.includes('date') }]"
          @value-validated="emitCompletedInputValues">
          <!-- only add slot here if it there is no first (date) field row -->
          <template
            #label-addition>
            <!-- @slot Slot to allow for additional elements on the right side of the label row <div> (e.g. language tabs))
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="label-addition" />
          </template>
          <template #pre-input-field>
            <!-- @slot slot to add elements within the form field but in a row before the actual input field. for an example see [BaseInput](BaseInput)
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="pre-input-field" />
          </template>
          <template
            #input-field-addition-before>
            <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>)
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added)-->
            <slot
              :field-name="`${field.name}-time`"
              name="input-field-addition-before" />
          </template>
          <template #input-field-inline-before>
            <!-- @slot to add elements directly inline before the input (contrary to input-field-addition-before this does not wrap). for an example see [BaseInput](BaseInput)
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="input-field-inline-before" />
          </template>
          <template #input-field-addition-after>
            <!-- @slot for adding elements after input
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="input-field-addition-after" />
          </template>
          <template #post-input-field>
            <!-- @slot for adding elements at the end covering the whole height
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="post-input-field" />
          </template>
          <template #error-icon>
            <!-- @slot use a custom icon instead of standard error/warning icon -->
            <slot
              name="error-icon" />
          </template>
          <template #remove-icon>
            <!-- @slot use a custom icon instead of standard remove icon -->
            <slot
              name="remove-icon" />
          </template>
          <template #below-input>
            <!-- @slot below-input slot added to e.g. add drop down
              @binding {string} field-name - the name of the current field for identification purposes (for time range fields there is a '-time' suffix added) -->
            <slot
              :field-name="`${field.name}-time`"
              name="below-input" />
          </template>
        </BaseDateInput>
      </div>
    </fieldset>

    <!-- CHIPS INPUT -->
    <component
      :is="fieldElement"
      v-else-if="fieldType === 'chips' || fieldType === 'chips-below'"
      :ref="fieldType + fieldKey"
      v-model="fieldValueInt"
      :input-id="fieldKey"
      v-bind="fieldPropsInt"
      :placeholder="placeholderInt"
      :label="labelInt"
      :show-label="fieldProps.showLabel !== undefined ? fieldProps.showLabel : showLabel"
      :list="dropDownList.length ? dropDownList : fieldProps.list || []"
      :allow-dynamic-drop-down-entries="formFieldXAttrs.dynamic_autosuggest
        || !!fieldProps.allowDynamicDropDownEntries"
      :allow-multiple-entries="!isChipsSingleSelect"
      :allow-unknown-entries="formFieldXAttrs.allow_unknown_entries
        || !!fieldProps.allowUnknownEntries"
      :draggable="!!fieldProps.draggable || !isChipsSingleSelect"
      :sortable="fieldIsSortable"
      :is-loading="autocompleteLoading"
      :sort-text="fieldProps.sortText || sortText"
      :sort-name="fieldProps.sortName || isContributorOrEquivalent"
      :language="formFieldXAttrs.set_label_language
        || fieldType === 'chips-below' ? language : ''"
      :drop-down-no-options-info="fieldProps.dropDownNoOptionsInfo || getI18nTerm('form.noMatch')"
      :additional-prop-options="fieldType === 'chips-below' ? secondaryDropdown : undefined"
      :additional-prop-placeholder="fieldType === 'chips-below'
        ? fieldProps.additionalPropPlaceholder || getI18nTerm('form.selectRoles') : null"
      :additional-property-name="fieldType === 'chips-below'
        ? fieldProps.additionalPropertyName || 'roles' : null"
      :additional-prop-required="fieldType === 'chips-below'
        ? formFieldXAttrs.additional_prop_required : null"
      :invalid="invalid || fieldProps.invalid"
      :required="required || fieldProps.required"
      :error-message="errorMessage || fieldProps.errorMessage"
      :clearable="clearable"
      :validation-texts="validationTexts.chips || fieldProps.validationTexts.chips"
      :show-error-icon="showErrorIcon"
      :identifier-property-name="fieldProps.identifierPropertyName || identifierPropertyName"
      :label-property-name="fieldProps.labelPropertyName || labelPropertyName"
      :assistive-text="assistiveTextInt"
      @update:model-value="emitCompletedInputValues"
      @fetch-dropdown-entries="fetchAutocomplete"
      @input="textInput = $event">
      <template
        #drop-down-entry="{ item }">
        <!-- @slot customize the form field drop down options
          @binding {object} option - the option object -->
        <slot
          :field-name="field.name"
          :option="item"
          name="drop-down-entry">
          <BaseInsertTextAsHtml
            :render-element-as="'span'"
            :text="getLabel(item[labelPropertyName])"
            :interpret-text-as-html="fieldProps.interpretChipsLabelAsHtml" />
          <span class="base-form-field-creator__chips-dropdown-second">
            {{ item.additional }}
          </span>
          <span class="base-form-field-creator__chips-dropdown-third">
            {{ item.source_name }}
          </span>
        </slot>
      </template>
      <template #no-options>
        <span v-if="formFieldXAttrs.dynamic_autosuggest && !fieldInput">
          {{ getI18nTerm('form.startTyping') }}
        </span>
        <span v-else-if="!formFieldXAttrs.dynamic_autosuggest && textInput">
          {{ getI18nTerm('form.noMatch') }}
        </span>
        <span v-else-if="fieldInput && !fetchingData && !autocompleteLoading">
          {{ getI18nTerm('form.noResult') }}
        </span>
        <span v-else>
          {{ getI18nTerm('form.fetchingResults') }}
        </span>
      </template>
      <template
        #label-addition>
        <div>
          <!-- @slot Slot to allow for additional elements on the right side of the label row <div> (e.g. language tabs))
            @binding {string} field-name - the name of the current field for identification purposes -->
          <slot
            :field-name="field.name"
            name="label-addition" />
          <BaseButton
            v-if="isValidLocalizedChipsField"
            :text="chipsTranslationTexts.buttonText"
            :description="chipsTranslateButtonDescription"
            :disabled="!fieldValueInt.length"
            :style="{
              // disable the .base-button set height so it fits the label row
              minHeight: 'unset',
            }"
            :has-background-color="false"
            icon="translation"
            icon-size="large"
            icon-position="right"
            class="base-form-field-creator__chips-translate-button"
            @clicked="openTranslatePopUp" />
        </div>
      </template>
      <template #pre-input-field>
        <!-- @slot slot to add elements within the form field but in a row before the actual input field. for an example see [BaseInput](BaseInput)
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="pre-input-field" />
      </template>
      <template
        #input-field-addition-before>
        <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>)
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="input-field-addition-before" />
      </template>
      <template #input-field-inline-before>
        <!-- @slot to add elements directly inline before the input (contrary to input-field-addition-before this does not wrap). for an example see [BaseInput](BaseInput)
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="input-field-inline-before" />
      </template>
      <template #input-field-addition-after>
        <!-- @slot for adding elements after input
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="input-field-addition-after" />
      </template>
      <template #post-input-field>
        <!-- @slot for adding elements at the end covering the whole height
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="post-input-field" />
      </template>
      <template #error-icon>
        <!-- @slot use a custom icon instead of standard error/warning icon -->
        <slot
          name="error-icon" />
      </template>
      <template #remove-icon>
        <!-- @slot use a custom icon instead of standard remove icon -->
        <slot
          :field-name="field.name" />
      </template>
      <template #below-input>
        <!-- @slot below-input slot added to e.g. add drop down
          @binding {string} field-name - the name of the current field for identification purposes -->
        <slot
          :field-name="field.name"
          name="below-input" />
      </template>
    </component>

    <!-- FIELD GROUPS -->
    <div
      v-else-if="fieldType === 'group'"
      class="base-form-field-creator__field-array">
      <div
        v-if="useInternalFieldGroupLabel && labelInt"
        :class="[
          'base-form-field-creator__field-array-label-row',
          { 'hide': !formFieldXAttrs.show_label },
        ]">
        <!-- added to have a bit more information on what this is with screen reader -->
        <span class="hide">{{ assistiveText.fieldGroupLabel || 'form field group' }}</span>
        <!-- also for accessibility - only hide label but still render (if show label false) -->
        <span>
          {{ labelInt }}
        </span>
      </div>
      <component
        :is="fieldElement"
        v-bind="fieldGroupParamsInt"
        class="base-form-field-creator__subform"
        @update:model-value="setFieldValue"
        @input-complete="emitCompletedInputValues"
        @fetch-autocomplete="subFormFetchAutocomplete">
        <template
          #label-addition="{ fieldName, groupNames, index }">
          <!-- @slot Slot to allow for additional elements on the right side of the label row <div> (e.g. language tabs))
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="label-addition" />
        </template>
        <template #pre-input-field="{ fieldName, groupNames, index }">
          <!-- @slot slot to add elements within the form field but in a row before the actual input field. for an example see [BaseInput](BaseInput)
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="pre-input-field" />
        </template>
        <template
          #input-field-addition-before="{ fieldName, groupNames, index }">
          <!-- @slot Slot to allow for additional elements in the input field <div> (before <input>)
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="input-field-addition-before" />
        </template>
        <template #input-field-inline-before="{ fieldName, groupNames, index }">
          <!-- @slot to add elements directly inline before the input (contrary to input-field-addition-before this does not wrap). for an example see [BaseInput](BaseInput)
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="input-field-inline-before" />
        </template>
        <template #input-field-addition-after="{ fieldName, groupNames, index }">
          <!-- @slot for adding elements after input
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="input-field-addition-after" />
        </template>
        <template #post-input-field="{ fieldName, groupNames, index }">
          <!-- @slot for adding elements at the end covering the whole height
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="post-input-field" />
        </template>
        <template #error-icon>
          <!-- @slot use a custom icon instead of standard error/warning icon -->
          <slot
            name="error-icon" />
        </template>
        <template #remove-icon>
          <!-- @slot use a custom icon instead of standard remove icon -->
          <slot
            name="remove-icon" />
        </template>
        <template #below-input="{ fieldName, groupNames, index }">
          <!-- @slot below-input slot added to e.g. add drop down
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names
            @binding {number} index - in case field is repeatable the index of the field -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :index="index"
            name="below-input" />
        </template>
        <template #drop-down-entry="{ option, fieldName, groupNames }">
          <!-- @slot customize the form field drop down options
            @binding {object} option - the option object
            @binding {string} field-name - the name of the current field for identification purposes
            @binding {string[]} groupNames - in case the slot is for a subform (form group) field, `groupNames` contains the parent field groups names -->
          <slot
            :field-name="fieldName"
            :group-names="(groupNames ? groupNames : []).concat(field.name)"
            :option="option"
            name="drop-down-entry" />
        </template>
      </component>
      <slot
        name="below-form-group" />
    </div>

    <!-- FIELD BOOLEAN -->
    <BaseToggle
      v-else-if="fieldType === 'boolean'"
      v-model="fieldValueInt"
      v-bind="fieldPropsInt"
      :input-id="fieldKey"
      :name="fieldKey"
      :label="labelInt"
      :bind-slot-to-state="fieldProps.bindSlotToState || true"
      :input-type="isNumberField ? 'number' : fieldProps.fieldType || 'text'"
      :invalid="invalid || fieldProps.invalid"
      :required="required || fieldProps.required"
      :error-message="errorMessage || fieldProps.errorMessage"
      :show-error-icon="showErrorIcon"
      class="base-form-field-creator__toggle"
      @update:model-value="emitCompletedInputValues">
      <BaseLink
        v-if="formFieldXAttrs.subtext && formFieldXAttrs.subtext.value"
        :identifier-property-value="formFieldXAttrs.subtext.source || ''"
        :url="formFieldXAttrs.subtext.url || ''"
        :value="formFieldXAttrs.subtext.value" />
    </BaseToggle>
    <!-- CHIPS TRANSLATE POP UP -->
    <BaseChipsTranslatePopUp
      v-if="isValidLocalizedChipsField && showTranslatePopUp"
      v-model="chipsTranslateModelValue"
      :texts="{
        headerText: chipsTranslationTexts.popUpHeaderText.replace('{fieldLabel}', labelInt),
        description: chipsTranslationTexts.popUpDescription,
        cancelText: chipsTranslationTexts.popUpButtonCancelText,
        submitText: chipsTranslationTexts.popUpButtonSubmitText,
        fieldEmptyMessage: chipsTranslationTexts.popUpFieldEmptyMessage,
      }"
      :available-locales="availableLocales"
      :locale-labels="localeLabels"
      :identifier-property-name="identifierPropertyName"
      :label-property-name="labelPropertyName"
      @close="closePopUp"
      @submit="submitTranslations" />
  </div>
</template>

<style lang="scss" scoped>
@use "sass:map";
@use "@/styles/variables" as *;

  .base-form-field-creator__field-array {
    display: flex;
    flex-direction: column;

    .base-form-field-creator__field-array-label-row {
      color: $font-color-second;
      margin-bottom: $spacing-small;
      z-index: map.get($zindex, boxcontent);
    }

    .base-form-field-creator__subform {
      border-right: 3px solid rgb(240, 240, 240);
      border-left: 3px solid rgb(240, 240, 240);
      padding: $spacing-small-half 0;
      flex: 1 1 auto;
      position: relative;
      width: 100%;

      :deep(.base-form__body) {
        padding: 0 $spacing;
      }
    }
  }

  // this class is used in BaseForm.vue!
  .base-form-field-creator__date-field-wrapper {
    display: flex;
    flex-direction: row;
    gap: $spacing;

    @media screen and (max-width: 1260px) {
      flex-direction: column;
    }

    @media screen and (max-width: $mobile) {
      gap: $spacing-small;
    }

    .base-form-field-creator__date-field--spacing {
      @media screen and (min-width: 1261px) {
        margin-top: calc(#{$line-height} + #{$spacing-small});
      }
    }
  }

  .base-form-field-creator__multiline-dropdown {
    text-transform: capitalize;
    max-height: calc(#{$row-height-small} - #{$spacing-small-half});
  }

  .base-form-field-creator__label-additions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    margin-bottom: -$spacing-small-half;
    flex: 1 1 auto;

    @media screen and (max-width: $mobile) {
      margin-bottom: calc(-#{$spacing-small} - #{$spacing-small-half});
    }

    .base-form-field-creator__lang-tabs {
      align-self: center;
      flex-shrink: 0;

      .base-form-field-creator__lang-text-icon {
        height: $icon-text;
        width: $icon-text;
        color: $font-color-second;
        fill: $font-color-second;
      }
    }
  }

  .base-form-field-creator__chips-dropdown-second {
    margin-left: $spacing;
    color: $font-color-second;
    font-size: $font-size-small;
    margin-top: 1px;
    flex-grow: 2;
  }

  .base-form-field-creator__chips-dropdown-third {
    color: $font-color-third;
    font-size: $font-size-small;
    margin-top: auto;
    white-space: nowrap;
  }

  .base-form-field-creator__date-fieldset {
    display: contents;
  }

  .base-form-field-creator__chips-translate-button {
    @media screen and (max-width: $mobile) {
      // align button text with row label on mobile
      margin-bottom: calc(-#{$spacing-small-half} / 2);
    }
  }

  .base-form-field-creator__toggle {
    &:deep(.base-toggle__container) {
      min-height: $row-height-small;
    }
  }
</style>
