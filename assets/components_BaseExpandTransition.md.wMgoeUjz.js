import{bQ as a,aZ as n,aL as o,u as d,G as s,I as i}from"./chunks/framework.B1ZKnx4d.js";const m=JSON.parse('{"title":"BaseExpandTransition","description":"","frontmatter":{},"headers":[],"relativePath":"components/BaseExpandTransition.md","filePath":"components/BaseExpandTransition.md","lastUpdated":null}'),r={name:"components/BaseExpandTransition.md"};function l(p,t,c,h,u,x){const e=n("vue-live");return o(),d("div",null,[t[0]||(t[0]=s('<h1 id="baseexpandtransition" tabindex="-1">BaseExpandTransition <a class="header-anchor" href="#baseexpandtransition" aria-label="Permalink to &quot;BaseExpandTransition&quot;">​</a></h1><blockquote><p>Re-usable expand transition element made with Vue Transition</p></blockquote><h2 id="props" tabindex="-1">Props <a class="header-anchor" href="#props" aria-label="Permalink to &quot;Props&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Prop name</th><th>Description</th><th>Type</th><th>Values</th><th>Default</th></tr></thead><tbody><tr><td>isExpanded</td><td>control expand state</td><td>boolean</td><td>-</td><td>false</td></tr><tr><td>renderAs</td><td>specify the HTML element the expand container should be rendered as<br>only native HTML elements are supported</td><td>string</td><td>-</td><td>&#39;div&#39;</td></tr></tbody></table><h2 id="slots" tabindex="-1">Slots <a class="header-anchor" href="#slots" aria-label="Permalink to &quot;Slots&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Name</th><th>Description</th><th>Bindings</th></tr></thead><tbody><tr><td>default</td><td>add content that should be expanded here. Please be advised that slot availability might depend on prop <code>renderAs</code> if a Vue Component was specified</td><td></td></tr></tbody></table><hr><h2 id="css-configuration-options" tabindex="-1">CSS configuration options <a class="header-anchor" href="#css-configuration-options" aria-label="Permalink to &quot;CSS configuration options&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>--expand-transition-duration: 300ms;</span></span></code></pre></div><h2 id="demo" tabindex="-1">Demo <a class="header-anchor" href="#demo" aria-label="Permalink to &quot;Demo&quot;">​</a></h2>',10)),i(e,{layoutProps:{lang:"vue"},code:`<template>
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
