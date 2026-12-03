With the FormFieldCreator component you can create any of the following form input fields with a [openAPI](https://spec.openapis.org/oas/v3.1.0/) specification:

* [Plain Text](BaseInput) (type String or Number)
* [Autocomplete](BaseAutocompleteInput)
* [Multiline Text Input](BaseMultilineTextInput) (=Textarea) - with or without language tabs
* [Chips Input](BaseChipsInput)
* [Chips Input with selected Items below](BaseChipsBelow)
* [Date Input](BaseDateInput)
* [BaseToggle](BaseToggle) - a boolean value field
* Nested Field Groups (a subform)

For description of the `x-attrs` the field creation relies on, please see [BaseForm](BaseForm)

>Please note that this component should be rendered client side (important for SSR projects). So for example if you have a Nuxt project you will have to wrap the component in a `<client-only>` tag.

## Demo

Example for a MultilineTextInput with type:

```vue live
<template>
  <div>
    <BaseFormFieldCreator
      v-model="value"
      field-key="aSingleMultilineTextField"
      :field="fieldJson"
      label="FormFieldCreator Multiline Text Field"
      placeholder="Enter Text"
      :secondary-dropdown="typeList"
      language="de"
      :available-locales="['de', 'en']" />
    <div>{{ value }}</div>
  </div>

</template>

<script>
export default {
  data() {
    return {
        fieldJson: {
            title: 'Text',
            type: 'object',
            properties: {
              type: {
                type: 'object',
                properties: {
                  label: {
                    type: 'object',
                    properties: {
                      en: {
                        type: 'string',
                      },
                      de: {
                        type: 'string',
                      },
                      fr: {
                        type: 'string',
                      },
                    },
                    additionalProperties: false,
                  },
                  source: {
                    type: 'string',
                    'x-attrs': {
                      hidden: true,
                    },
                  },
                },
                additionalProperties: false,
                title: 'Typ',
              },
              data: {
                type: 'object',
                properties: {
                  text: {
                    type: 'string',
                    title: 'Text',
                  },
                },
              },
            },
            'x-nullable': true,
            'x-attrs': {
              field_type: 'multiline',
              source_type: '/autosuggest/v1/texttypes/',
              prefetch: [
                'source_type',
              ],
              order: 4,
              placeholder: 'Text eintragen',
              translatable: false,
              },
        },
        typeList: [
            {
                label: 'Biography',
                source: 'http://base.uni-ak.ac.at/portfolio/biography',
            },
            {
                label: 'Announcement',
                source: 'http://base.uni-ak.ac.at/portfolio/announcement',
            },
        ],
        value: {},
    }
    },
    methods: {
        setValue(event) {
            this.value = { ...event };
        },
    },
}
</script>

```

Example for a MultilineTextInput with type and language switch:

```vue live
<template>
  <div>
    <BaseFormFieldCreator
      v-model="value"
      field-key="aSingleMultilineTextField"
      :field="fieldJson"
      label="FormFieldCreator Multiline Text Field"
      placeholder="Enter Text"
      :secondary-dropdown="typeList"
      language="de"
      :available-locales="['de', 'en']" />
    <div>{{ value }}</div>
  </div>

</template>

<script>
export default {
  data() {
    return {
        fieldJson: {
            title: 'Text',
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: {
                  type: 'object',
                  properties: {
                    label: {
                      type: 'object',
                      properties: {
                        en: {
                          type: 'string',
                        },
                        de: {
                          type: 'string',
                        },
                        fr: {
                          type: 'string',
                        },
                      },
                      additionalProperties: false,
                    },
                    source: {
                      type: 'string',
                      'x-attrs': {
                        hidden: true,
                      },
                    },
                  },
                  additionalProperties: false,
                  title: 'Typ',
                },
                data: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      language: {
                        type: 'object',
                        properties: {
                          label: {
                            type: 'object',
                            properties: {
                              en: {
                                type: 'string',
                              },
                              de: {
                                type: 'string',
                              },
                              fr: {
                                type: 'string',
                              },
                            },
                            additionalProperties: false,
                          },
                          source: {
                            type: 'string',
                            enum: [
                              'http://base.uni-ak.ac.at/portfolio/languages/en',
                              'http://base.uni-ak.ac.at/portfolio/languages/de',
                            ],
                            'x-attrs': {
                              hidden: true,
                            },
                          },
                        },
                        additionalProperties: false,
                      },
                      text: {
                        type: 'string',
                        title: 'Text',
                      },
                    },
                    required: [
                      'text',
                    ],
                    additionalProperties: false,
                  },
                },
              },
              additionalProperties: false,
            },
            'x-nullable': true,
            'x-attrs': {
              field_type: 'multiline',
              source_type: '/autosuggest/v1/texttypes/',
              prefetch: [
                'source_type',
              ],
              order: 4,
              placeholder: 'Text eintragen',
              translatable: true,
            },
        },
        typeList: [
            {
                label: 'Biography',
                source: 'http://base.uni-ak.ac.at/portfolio/biography',
            },
            {
                label: 'Announcement',
                source: 'http://base.uni-ak.ac.at/portfolio/announcement',
            },
        ],
        value: {},
    }
    },
    methods: {
        setValue(event) {
            this.value = { ...event };
        },
    },
}
</script>

```

Example for a chips input:

```vue live

<template>
  <div>
    <div v-if="showInfo">You have triggered the autcomplete event!</div>
        <BaseFormFieldCreator
          field-key="singleChipsInput"
          :field="field"
          :model-value="value"
          label="Select Director"
          :drop-down-list="list"
          :autocomplete-loading="showInfo"
          language="de"
          :available-locales="['de', 'en']"
          sort-text="Sort"
          @update:model-value="value = [...$event]"
          @fetch-autocomplete="fetch" />
    <div>{{ value }}</div>
  </div>

</template>

<script>
export default {
    data() {
        return {
            field: {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "roles": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "label": {
                            "type": "object",
                            "properties": {
                              "en": {
                                "type": "string"
                              },
                              "de": {
                                "type": "string"
                              },
                              "fr": {
                                "type": "string"
                              }
                            },
                            "additionalProperties": false
                          },
                          "source": {
                            "type": "string",
                            "x-attrs": {
                              "hidden": true
                            }
                          }
                        },
                        "additionalProperties": false
                      }
                    },
                    "label": {
                      "type": "string"
                    },
                    "source": {
                      "type": "string",
                      "x-attrs": {
                        "hidden": true
                      }
                    }
                  },
                  "additionalProperties": false
                },
                "title": "Regie",
                "x-attrs": {
                  "default_role": "http://base.uni-ak.ac.at/portfolio/vocabulary/director",
                  "equivalent": "contributors",
                  "field_type": "chips",
                  "placeholder": "Regie eintragen",
                  "sortable": true,
                  "source": "/autosuggest/v1/contributors/",
                  "allow_unknown_entries": true,
                  "dynamic_autosuggest": true,
                  "order": 1
                },
             },
             value: [],
             showInfo: false,
             timeout: null,
             list: [
                {
                "source":"https://d-nb.info/gnd/139643028",
                "label":"Gibson, Regie | Schriftsteller",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/172566460",
                "label":"Stites, Regie Dean | 1955-",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/1041768044",
                "label":"Schmidt, Jürgen | Regisseur",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/133665283",
                "label":"Regier, Marc-Ulrich | 1976- | Arzt, Radiologe",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/172948134",
                "label":"Morgenroth, Matthias | 1966- | Regisseur, Geschäftsführer, Dozent",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/1202447430",
                "label":"Karrenbrock, Mirjam | Autorin",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/1021408786",
                "label":"Fairfield, Reginald | Regie",
                "source_name":"GND"
                },
                {
                "source":"https://d-nb.info/gnd/130131903",
                "label":"Regierer, Anne C. | Ärztin",
                "source_name":"GND"
                },
            ],
         }
    },
    methods: {
        fetch() {
           this.showInfo = true;
           if (this.timeout) {
                clearTimeout(this.timeout);
                this.timeout = null;
            }
            this.timeout = setTimeout(() => {
                this.showInfo = false;
            }, 3000)
        },
    },

};
</script>


```
Chips Input Example to demonstrate translate feature
```vue live

<template>
  <div>
    <BaseFormFieldCreator
      field-key="chipsInputKeywords"
      :field="field"
      :model-value="value"
      label="Keywords"
      :drop-down-list="list"
      :autocomplete-loading="showInfo"
      language="de"
      :available-locales="['de', 'en']"
      sort-text="Sort"
      @update:model-value="value = [...$event]"
      @fetch-autocomplete="fetch" />
    <div>{{ value }}</div>
  </div>

</template>

<script>
export default {
    data() {
        return {
            field: {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "roles": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "label": {
                            "type": "object",
                            "properties": {
                              "en": {
                                "type": "string"
                              },
                              "de": {
                                "type": "string"
                              },
                              "fr": {
                                "type": "string"
                              }
                            },
                            "additionalProperties": false
                          },
                          "source": {
                            "type": "string",
                            "x-attrs": {
                              "hidden": true
                            }
                          }
                        },
                        "additionalProperties": false
                      }
                    },
                    "label": {
                      type: "object",
                      properties: {
                        de: {
                          "type": "string"
                        },
                        en: {
                          "type": "string"
                        }
                      }
                    },
                    "source": {
                      "type": "string",
                      "x-attrs": {
                        "hidden": true
                      }
                    }
                  },
                  "additionalProperties": false
                },
                "title": "Keywords",
                "x-attrs": {
                  "field_type": "chips",
                  "placeholder": "Enter Keywords",
                  "sortable": true,
                  "source": "/autosuggest/v1/keywords/",
                  "allow_unknown_entries": true,
                  "dynamic_autosuggest": true,
                  "order": 1,
                  translatable: true,
                  set_label_language: true,
                },
             },
             value: [],
             showInfo: false,
             timeout: null,
             list: [
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_39281688",
                 "label": {
                   "en": "3D print",
                   "de": "3D-Druck"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_e41b910b",
                 "label": {
                   "de": "3D-Technologie",
                   "en": "3D technology"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_699b3d9e",
                 "label": {
                   "de": "Airbrush",
                   "en": "airbrushing"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_195eb13b",
                 "label": {
                   "de": "Aktion",
                   "en": "action"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_5a073903",
                 "label": {
                   "de": "Aktionskunst",
                   "en": "actionist art"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_d6bdfddd",
                 "label": {
                   "en": "animated cartoon",
                   "de": "Animationsfilm"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_f38c33a1",
                 "label": {
                   "de": "Aquarell",
                   "en": "aquarelle"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_d4e12f04",
                 "label": {
                   "en": "architecture",
                   "de": "Architektur"
                 },
                 "source_name": "base"
               },
               {
                 "source": "http://base.uni-ak.ac.at/recherche/keywords/c_3cc7a082",
                 "label": {
                   "en": "assemblage",
                   "de": "Assemblage"
                 },
                 "source_name": "base"
               },
             ],
         }
    },
    methods: {
        fetch() {
           this.showInfo = true;
           if (this.timeout) {
                clearTimeout(this.timeout);
                this.timeout = null;
            }
            this.timeout = setTimeout(() => {
                this.showInfo = false;
            }, 3000)
        },
    },

};
</script>


```

Example for a field group:

```vue live

<template>
  <div>
        <BaseFormFieldCreator
          field-key="singleChipsInput"
          :field="field"
          :model-value="value"
          @update:model-value="value = {...$event}" />
    <div class="value-display">{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
        field: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              location_description: {
                type: 'string',
                title: 'Ortsbeschreibung',
                'x-attrs': {
                  field_format: 'half',
                  placeholder: 'Ortsbeschreibung eintragen',
                  field_type: 'text',
                  order: 1,
                },
              },
              date: {
                type: 'string',
                title: 'Datum',
                additionalProperties: false,
                pattern: '^\\d{4}(-(0[1-9]|1[0-2]))?(-(0[1-9]|[12]\\d|3[01]))?$',
                'x-attrs': {
                  field_format: 'half',
                  field_type: 'date',
                  date_format: 'date_year',
                  placeholder: {
                    date: 'Datum eintragen',
                  },
                  order: 2,
                },
              },
            },
            additionalProperties: false,
          },
          title: 'Datum und Ort',
          'x-attrs': {
            field_type: 'group',
            show_label: false,
            order: 1,
          },
        },
        value: {},
    }
  }
}
</script>

<style>
.value-display {
    margin-top: 16px;
}
</style>
```
