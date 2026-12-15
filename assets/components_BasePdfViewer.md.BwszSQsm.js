import{bQ as r,aZ as n,aL as o,u as l,G as d,I as i,v as t,H as s}from"./chunks/framework.B1ZKnx4d.js";const b=JSON.parse('{"title":"BasePdfViewer","description":"","frontmatter":{},"headers":[],"relativePath":"components/BasePdfViewer.md","filePath":"components/BasePdfViewer.md","lastUpdated":null}'),h={name:"components/BasePdfViewer.md"};function p(c,e,k,g,f,m){const a=n("vue-live");return o(),l("div",null,[e[0]||(e[0]=d(`<h1 id="basepdfviewer" tabindex="-1">BasePdfViewer <a class="header-anchor" href="#basepdfviewer" aria-label="Permalink to &quot;BasePdfViewer&quot;">​</a></h1><blockquote><p>An custom embedPDF-based PDF viewer. It comes with a zoom slider, scroll- and zoomable viewport, as well as basic error handling.</p></blockquote><h2 id="props" tabindex="-1">Props <a class="header-anchor" href="#props" aria-label="Permalink to &quot;Props&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Prop name</th><th>Description</th><th>Type</th><th>Values</th><th>Default</th></tr></thead><tbody><tr><td>src</td><td>path or URL to the PDF file to display</td><td>string</td><td>-</td><td></td></tr><tr><td>additionalInfo</td><td>additional info text below file name shown<br>in the case of an error</td><td>array</td><td>-</td><td>[]</td></tr><tr><td>errorMessageText</td><td>the text to show to the user if the engine or the PDF fails to load</td><td>string</td><td>-</td><td>&quot;The PDF couldn&#39;t be opened in the PDF-viewer&quot;</td></tr><tr><td>showZoomSlider</td><td>Determines whether there is a visible UI element that allows controlling the zoom.<br>Even if it&#39;s hidden, the pinch and ctrl+wheel zoom still works.</td><td>boolean</td><td>-</td><td>true</td></tr><tr><td>alignZoomSlider</td><td>Determines if the zoom slider is aligned with the border box or content box of the viewport,<br>i.e. whether it is offset by the padding that embedPDF uses, or in in less technical terms<br>whether the slider is aligned with the top of the first page (internal) or other elements next <br>to the PdfViewer (external). With the default transparent background that is a trade-off; another<br>way ot resolve it, is by setting a background-color (or border) on the BasePdfViewer and<br>using &quot;internal&quot;, thus getting visual alignment both internally and externally.</td><td>string</td><td><code>external</code>, <code>internal</code></td><td>&#39;internal&#39;</td></tr></tbody></table><h2 id="slots" tabindex="-1">Slots <a class="header-anchor" href="#slots" aria-label="Permalink to &quot;Slots&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Name</th><th>Description</th><th>Bindings</th></tr></thead><tbody><tr><td>error</td><td>Error message: If an error occurs, e.g. either the PDF viewer fails to initialize, the PDF fails to load, or to open an error message is rendered instead of the PDF. Overwrite this slot, if you want to provide your own style of error message.</td><td><strong>filename</strong> <code>string</code> - as split off the path of the src prop, e.g. &quot;myfile.pdf&quot;<br><br><strong>error</strong> <code>string</code> - the error message</td></tr></tbody></table><hr><h2 id="ssr-nuxt" tabindex="-1">SSR / Nuxt <a class="header-anchor" href="#ssr-nuxt" aria-label="Permalink to &quot;SSR / Nuxt&quot;">​</a></h2><p>Please note that this component should be rendered client side (important for SSR projects). So for example if you have a Nuxt project you will have to wrap the component in a <code>&lt;ClientOnly&gt;</code> tag.</p><p>Example:</p><div class="language-html vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">html</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#B31D28;--shiki-light-font-style:italic;--shiki-dark:#FDAEB7;--shiki-dark-font-style:italic;">ClientOnly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  &lt;</span><span style="--shiki-light:#B31D28;--shiki-light-font-style:italic;--shiki-dark:#FDAEB7;--shiki-dark-font-style:italic;">BasePdfViewer</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> src</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;/document.pdf&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> /&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  &lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">template</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> #fallback</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    &lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;Loading PDF viewer…&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  &lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">template</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;/</span><span style="--shiki-light:#B31D28;--shiki-light-font-style:italic;--shiki-dark:#FDAEB7;--shiki-dark-font-style:italic;">ClientOnly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span></code></pre></div><h2 id="demo" tabindex="-1">Demo <a class="header-anchor" href="#demo" aria-label="Permalink to &quot;Demo&quot;">​</a></h2><p>Parse and render PDFs pages.<br> See also the implementation in <a href="./BaseMediaCarousel">BaseMediaCarousel</a></p>`,13)),i(a,{layoutProps:{lang:"vue"},code:`<template>
  <div class="container">
    <BasePdfViewer
      src="/base-ui-components/files/file-sample_150kB.pdf"
      :additionalInfo="['Taken from https://file-examples.com']"
    />
  </div>
</template>

<style lang="scss" scoped>
.container {
  height: 600px;
  background: rgb(240, 240, 240);
}
</style>
`,requires:{}}),e[1]||(e[1]=t("h3",{id:"error-ui",tabindex:"-1"},[s("Error UI "),t("a",{class:"header-anchor",href:"#error-ui","aria-label":'Permalink to "Error UI"'},"​")],-1)),i(a,{layoutProps:{lang:"vue"},code:`<template>
  <div class="container">
    <BasePdfViewer
      src="/base-ui-components/files/non-existing-file.pdf"
      :additionalInfo="['Taken from https://file-examples.com']"
    />
  </div>
</template>

<style lang="scss" scoped>
.container {
  height: 300px;
  background: rgb(240, 240, 240);
}
</style>
`,requires:{}}),e[2]||(e[2]=t("h3",{id:"custom-error-handler",tabindex:"-1"},[s("Custom error handler "),t("a",{class:"header-anchor",href:"#custom-error-handler","aria-label":'Permalink to "Custom error handler"'},"​")],-1)),i(a,{layoutProps:{lang:"vue"},code:`<template>
  <div class="container">
    <BasePdfViewer
      src="/base-ui-components/files/non-existing-file.pdf"
      :additionalInfo="['Taken from https://file-examples.com']"
    >
      <template #error="{ filename, error, additionalInfo }">
        <h3>Error Slot Demo</h3>
        <p>
          Loading {{ filename }} encountered the following error: {{ error }}
        </p>
        <p>Additional infos: {{ additionalInfo.join("//") }}</p>
      </template>
    </BasePdfViewer>
  </div>
</template>

<style lang="scss" scoped>
.container {
  height: 300px;
  background: rgb(240, 240, 240);
  padding: calc(8rem / 19);
}
h3,
p {
  background: white;
  padding: calc(8rem / 19);
}
</style>
`,requires:{}})])}const E=r(h,[["render",p]]);export{b as __pageData,E as default};
