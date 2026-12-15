import{bQ as d,aZ as a,aL as r,u as n,G as i,I as o}from"./chunks/framework.B1ZKnx4d.js";const m=JSON.parse('{"title":"BaseMultilineTextInput","description":"","frontmatter":{},"headers":[],"relativePath":"components/BaseMultilineTextInput.md","filePath":"components/BaseMultilineTextInput.md","lastUpdated":1679928144000}'),l={name:"components/BaseMultilineTextInput.md"};function s(p,t,u,h,c,f){const e=a("vue-live");return r(),n("div",null,[t[0]||(t[0]=i("",10)),o(e,{layoutProps:{lang:"vue"},code:`<template>
  <div>
    <BaseMultilineTextInput
      label="Simple Multiline Label"
      placeholder="Enter Text here"
      v-model="textInput"
    />
    <div>{{ "Your text was: " + textInput }}</div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      textInput: "",
    };
  },
};
<\/script>
`,requires:{}})])}const x=d(l,[["render",s]]);export{m as __pageData,x as default};
