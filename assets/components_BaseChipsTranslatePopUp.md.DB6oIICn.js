import{bQ as o,aZ as l,aL as s,u as i,G as n,I as a,v as r}from"./chunks/framework.B1ZKnx4d.js";const y=JSON.parse('{"title":"BaseChipsTranslatePopUp","description":"","frontmatter":{},"headers":[],"relativePath":"components/BaseChipsTranslatePopUp.md","filePath":"components/BaseChipsTranslatePopUp.md","lastUpdated":null}'),d={name:"components/BaseChipsTranslatePopUp.md"};function p(u,e,c,h,b,f){const t=l("vue-live");return s(),i("div",null,[e[0]||(e[0]=n('<h1 id="basechipstranslatepopup" tabindex="-1">BaseChipsTranslatePopUp <a class="header-anchor" href="#basechipstranslatepopup" aria-label="Permalink to &quot;BaseChipsTranslatePopUp&quot;">​</a></h1><h2 id="props" tabindex="-1">Props <a class="header-anchor" href="#props" aria-label="Permalink to &quot;Props&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Prop name</th><th>Description</th><th>Type</th><th>Values</th><th>Default</th></tr></thead><tbody><tr><td>texts</td><td>set pop up texts<br><strong>headerText</strong>: pop up header text<br><strong>description</strong>: description displayed in the pop-up<br><strong>cancelText</strong>: button text for left pop up button<br><strong>submitText</strong>: button text used for the right pop-up button<br><strong>fieldEmptyMessage</strong>: message displayed if input field is left empty</td><td>object</td><td>-</td><td>{<br> headerText: &#39;Translations for field {fieldLabel}&#39;,<br> description: &#39;Edit translations for custom values and view translations for controlled vocabulary here.&#39;,<br> cancelText: &#39;Cancel&#39;,<br> submitText: &#39;Submit Changes&#39;,<br> fieldEmptyMessage: &#39;Field can not be left empty&#39;<br>}</td></tr><tr><td>availableLocales</td><td>provide available locales</td><td>array</td><td>-</td><td>[]</td></tr><tr><td>localeLabels</td><td>if <code>x-attrs.translatable</code> is set provide labels for locale displays<br>(type &#39;text&#39;, &#39;autocomplete&#39;, &#39;multiline&#39;, &#39;chips&#39;, &#39;chips-below&#39;)<br><br>should be an object with all values of <code>availableLocales</code> as key and a label string as value</td><td>object</td><td>-</td><td>{<br> en: &#39;English&#39;,<br> de: &#39;German&#39;<br>}</td></tr><tr><td>identifierPropertyName</td><td>specify the object property that should be used as identifier</td><td>string</td><td>-</td><td>&#39;source&#39;</td></tr><tr><td>labelPropertyName</td><td>specify the object property that should be used as value to be displayed</td><td>string</td><td>-</td><td>&#39;label&#39;</td></tr></tbody></table><h2 id="events" tabindex="-1">Events <a class="header-anchor" href="#events" aria-label="Permalink to &quot;Events&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Event name</th><th>Properties</th><th>Description</th></tr></thead><tbody><tr><td>close</td><td></td><td></td></tr><tr><td>submit</td><td></td><td></td></tr></tbody></table><hr><p>With the FormFieldCreator component you can create any of the following form input fields with a <a href="https://spec.openapis.org/oas/v3.1.0/" target="_blank" rel="noreferrer">openAPI</a> specification:</p><ul><li><a href="./BaseInput">Plain Text</a> (type String or Number)</li><li><a href="./BaseAutocompleteInput">Autocomplete</a></li><li><a href="./BaseMultilineTextInput">Multiline Text Input</a> (=Textarea) - with or without language tabs</li><li><a href="./BaseChipsInput">Chips Input</a></li><li><a href="./BaseChipsBelow">Chips Input with selected Items below</a></li><li><a href="./BaseDateInput">Date Input</a></li><li><a href="./BaseToggle">BaseToggle</a> - a boolean value field</li><li>Nested Field Groups (a subform)</li></ul><p>For description of the <code>x-attrs</code> the field creation relies on, please see <a href="./BaseForm">BaseForm</a></p><blockquote><p>Please note that this component should be rendered client side (important for SSR projects). So for example if you have a Nuxt project you will have to wrap the component in a <code>&lt;client-only&gt;</code> tag.</p></blockquote><h2 id="demo" tabindex="-1">Demo <a class="header-anchor" href="#demo" aria-label="Permalink to &quot;Demo&quot;">​</a></h2><p>Example for a MultilineTextInput with type:</p>',12)),a(t,{layoutProps:{lang:"vue"},code:`<template>
  <div>
    <BaseFormFieldCreator
      v-model="value"
      field-key="aSingleMultilineTextField"
      :field="fieldJson"
      label="FormFieldCreator Multiline Text Field"
      placeholder="Enter Text"
      :secondary-dropdown="typeList"
      language="de"
      :available-locales="['de', 'en']"
    />
    <div>{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      fieldJson: {
        title: "Text",
        type: "object",
        properties: {
          type: {
            type: "object",
            properties: {
              label: {
                type: "object",
                properties: {
                  en: {
                    type: "string",
                  },
                  de: {
                    type: "string",
                  },
                  fr: {
                    type: "string",
                  },
                },
                additionalProperties: false,
              },
              source: {
                type: "string",
                "x-attrs": {
                  hidden: true,
                },
              },
            },
            additionalProperties: false,
            title: "Typ",
          },
          data: {
            type: "object",
            properties: {
              text: {
                type: "string",
                title: "Text",
              },
            },
          },
        },
        "x-nullable": true,
        "x-attrs": {
          field_type: "multiline",
          source_type: "/autosuggest/v1/texttypes/",
          prefetch: ["source_type"],
          order: 4,
          placeholder: "Text eintragen",
          translatable: false,
        },
      },
      typeList: [
        {
          label: "Biography",
          source: "http://base.uni-ak.ac.at/portfolio/biography",
        },
        {
          label: "Announcement",
          source: "http://base.uni-ak.ac.at/portfolio/announcement",
        },
      ],
      value: {},
    };
  },
  methods: {
    setValue(event) {
      this.value = { ...event };
    },
  },
};
<\/script>
`,requires:{}}),e[1]||(e[1]=r("p",null,"Example for a MultilineTextInput with type and language switch:",-1)),a(t,{layoutProps:{lang:"vue"},code:`<template>
  <div>
    <BaseFormFieldCreator
      v-model="value"
      field-key="aSingleMultilineTextField"
      :field="fieldJson"
      label="FormFieldCreator Multiline Text Field"
      placeholder="Enter Text"
      :secondary-dropdown="typeList"
      language="de"
      :available-locales="['de', 'en']"
    />
    <div>{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      fieldJson: {
        title: "Text",
        type: "array",
        items: {
          type: "object",
          properties: {
            type: {
              type: "object",
              properties: {
                label: {
                  type: "object",
                  properties: {
                    en: {
                      type: "string",
                    },
                    de: {
                      type: "string",
                    },
                    fr: {
                      type: "string",
                    },
                  },
                  additionalProperties: false,
                },
                source: {
                  type: "string",
                  "x-attrs": {
                    hidden: true,
                  },
                },
              },
              additionalProperties: false,
              title: "Typ",
            },
            data: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  language: {
                    type: "object",
                    properties: {
                      label: {
                        type: "object",
                        properties: {
                          en: {
                            type: "string",
                          },
                          de: {
                            type: "string",
                          },
                          fr: {
                            type: "string",
                          },
                        },
                        additionalProperties: false,
                      },
                      source: {
                        type: "string",
                        enum: [
                          "http://base.uni-ak.ac.at/portfolio/languages/en",
                          "http://base.uni-ak.ac.at/portfolio/languages/de",
                        ],
                        "x-attrs": {
                          hidden: true,
                        },
                      },
                    },
                    additionalProperties: false,
                  },
                  text: {
                    type: "string",
                    title: "Text",
                  },
                },
                required: ["text"],
                additionalProperties: false,
              },
            },
          },
          additionalProperties: false,
        },
        "x-nullable": true,
        "x-attrs": {
          field_type: "multiline",
          source_type: "/autosuggest/v1/texttypes/",
          prefetch: ["source_type"],
          order: 4,
          placeholder: "Text eintragen",
          translatable: true,
        },
      },
      typeList: [
        {
          label: "Biography",
          source: "http://base.uni-ak.ac.at/portfolio/biography",
        },
        {
          label: "Announcement",
          source: "http://base.uni-ak.ac.at/portfolio/announcement",
        },
      ],
      value: {},
    };
  },
  methods: {
    setValue(event) {
      this.value = { ...event };
    },
  },
};
<\/script>
`,requires:{}}),e[2]||(e[2]=r("p",null,"Example for a chips input:",-1)),a(t,{layoutProps:{lang:"vue"},code:`<template>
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
      @fetch-autocomplete="fetch"
    />
    <div>{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      field: {
        type: "array",
        items: {
          type: "object",
          properties: {
            roles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: {
                    type: "object",
                    properties: {
                      en: {
                        type: "string",
                      },
                      de: {
                        type: "string",
                      },
                      fr: {
                        type: "string",
                      },
                    },
                    additionalProperties: false,
                  },
                  source: {
                    type: "string",
                    "x-attrs": {
                      hidden: true,
                    },
                  },
                },
                additionalProperties: false,
              },
            },
            label: {
              type: "string",
            },
            source: {
              type: "string",
              "x-attrs": {
                hidden: true,
              },
            },
          },
          additionalProperties: false,
        },
        title: "Regie",
        "x-attrs": {
          default_role:
            "http://base.uni-ak.ac.at/portfolio/vocabulary/director",
          equivalent: "contributors",
          field_type: "chips",
          placeholder: "Regie eintragen",
          sortable: true,
          source: "/autosuggest/v1/contributors/",
          allow_unknown_entries: true,
          dynamic_autosuggest: true,
          order: 1,
        },
      },
      value: [],
      showInfo: false,
      timeout: null,
      list: [
        {
          source: "https://d-nb.info/gnd/139643028",
          label: "Gibson, Regie | Schriftsteller",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/172566460",
          label: "Stites, Regie Dean | 1955-",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/1041768044",
          label: "Schmidt, Jürgen | Regisseur",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/133665283",
          label: "Regier, Marc-Ulrich | 1976- | Arzt, Radiologe",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/172948134",
          label:
            "Morgenroth, Matthias | 1966- | Regisseur, Geschäftsführer, Dozent",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/1202447430",
          label: "Karrenbrock, Mirjam | Autorin",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/1021408786",
          label: "Fairfield, Reginald | Regie",
          source_name: "GND",
        },
        {
          source: "https://d-nb.info/gnd/130131903",
          label: "Regierer, Anne C. | Ärztin",
          source_name: "GND",
        },
      ],
    };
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
      }, 3000);
    },
  },
};
<\/script>
`,requires:{}}),e[3]||(e[3]=r("p",null,"Chips Input Example to demonstrate translate feature",-1)),a(t,{layoutProps:{lang:"vue"},code:`<template>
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
      @fetch-autocomplete="fetch"
    />
    <div>{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      field: {
        type: "array",
        items: {
          type: "object",
          properties: {
            roles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: {
                    type: "object",
                    properties: {
                      en: {
                        type: "string",
                      },
                      de: {
                        type: "string",
                      },
                      fr: {
                        type: "string",
                      },
                    },
                    additionalProperties: false,
                  },
                  source: {
                    type: "string",
                    "x-attrs": {
                      hidden: true,
                    },
                  },
                },
                additionalProperties: false,
              },
            },
            label: {
              type: "object",
              properties: {
                de: {
                  type: "string",
                },
                en: {
                  type: "string",
                },
              },
            },
            source: {
              type: "string",
              "x-attrs": {
                hidden: true,
              },
            },
          },
          additionalProperties: false,
        },
        title: "Keywords",
        "x-attrs": {
          field_type: "chips",
          placeholder: "Enter Keywords",
          sortable: true,
          source: "/autosuggest/v1/keywords/",
          allow_unknown_entries: true,
          dynamic_autosuggest: true,
          order: 1,
          translatable: true,
          set_label_language: true,
        },
      },
      value: [],
      showInfo: false,
      timeout: null,
      list: [
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_39281688",
          label: {
            en: "3D print",
            de: "3D-Druck",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_e41b910b",
          label: {
            de: "3D-Technologie",
            en: "3D technology",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_699b3d9e",
          label: {
            de: "Airbrush",
            en: "airbrushing",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_195eb13b",
          label: {
            de: "Aktion",
            en: "action",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_5a073903",
          label: {
            de: "Aktionskunst",
            en: "actionist art",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_d6bdfddd",
          label: {
            en: "animated cartoon",
            de: "Animationsfilm",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_f38c33a1",
          label: {
            de: "Aquarell",
            en: "aquarelle",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_d4e12f04",
          label: {
            en: "architecture",
            de: "Architektur",
          },
          source_name: "base",
        },
        {
          source: "http://base.uni-ak.ac.at/recherche/keywords/c_3cc7a082",
          label: {
            en: "assemblage",
            de: "Assemblage",
          },
          source_name: "base",
        },
      ],
    };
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
      }, 3000);
    },
  },
};
<\/script>
`,requires:{}}),e[4]||(e[4]=r("p",null,"Example for a field group:",-1)),a(t,{layoutProps:{lang:"vue"},code:`<template>
  <div>
    <BaseFormFieldCreator
      field-key="singleChipsInput"
      :field="field"
      :model-value="value"
      @update:model-value="value = { ...$event }"
    />
    <div class="value-display">{{ value }}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      field: {
        type: "array",
        items: {
          type: "object",
          properties: {
            location_description: {
              type: "string",
              title: "Ortsbeschreibung",
              "x-attrs": {
                field_format: "half",
                placeholder: "Ortsbeschreibung eintragen",
                field_type: "text",
                order: 1,
              },
            },
            date: {
              type: "string",
              title: "Datum",
              additionalProperties: false,
              pattern: "^\\d{4}(-(0[1-9]|1[0-2]))?(-(0[1-9]|[12]\\d|3[01]))?$",
              "x-attrs": {
                field_format: "half",
                field_type: "date",
                date_format: "date_year",
                placeholder: {
                  date: "Datum eintragen",
                },
                order: 2,
              },
            },
          },
          additionalProperties: false,
        },
        title: "Datum und Ort",
        "x-attrs": {
          field_type: "group",
          show_label: false,
          order: 1,
        },
      },
      value: {},
    };
  },
};
<\/script>

<style>
.value-display {
  margin-top: 16px;
}
</style>
`,requires:{}})])}const g=o(d,[["render",p]]);export{y as __pageData,g as default};
