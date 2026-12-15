import{bQ as a,aZ as n,aL as o,u as d,G as s,I as i}from"./chunks/framework.B1ZKnx4d.js";const m=JSON.parse('{"title":"BaseExpandTransition","description":"","frontmatter":{},"headers":[],"relativePath":"components/BaseExpandTransition.md","filePath":"components/BaseExpandTransition.md","lastUpdated":null}'),r={name:"components/BaseExpandTransition.md"};function l(p,t,c,h,u,x){const e=n("vue-live");return o(),d("div",null,[t[0]||(t[0]=s("",10)),i(e,{layoutProps:{lang:"vue"},code:`<template>
  <div class="expand-transition-background">
    <BaseButton
      text="Toggle Expand"
      class="expand-button"
      @clicked="isExpanded = !isExpanded"
    />
    <BaseExpandTransition :is-expanded="isExpanded">
      <div class="expand-box-content">My expand Box Content</div>
    </BaseExpandTransition>
    <div class="non-expand-element">Another element</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isExpanded: false,
    };
  },
};
<\/script>

<style lang="scss" scoped>
.expand-transition-background {
  background-color: white;
  padding: 16px;
  display: flex;
  flex-direction: column;
  --expand-transition-duration: 1000ms;

  .expand-button {
    width: 0 0 auto;
  }
}
.expand-box-content {
  height: 200px;
  width: 100%;
  background-color: cornflowerblue;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 16px 0 0;
}
.non-expand-element {
  margin-top: 16px;
  background-color: pink;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}
</style>
`,requires:{}})])}const f=a(r,[["render",l]]);export{m as __pageData,f as default};
