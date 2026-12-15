import{bQ as r,aZ as n,aL as o,u as l,G as d,I as i,v as t,H as s}from"./chunks/framework.B1ZKnx4d.js";const b=JSON.parse('{"title":"BasePdfViewer","description":"","frontmatter":{},"headers":[],"relativePath":"components/BasePdfViewer.md","filePath":"components/BasePdfViewer.md","lastUpdated":null}'),h={name:"components/BasePdfViewer.md"};function p(c,e,k,g,f,m){const a=n("vue-live");return o(),l("div",null,[e[0]||(e[0]=d("",13)),i(a,{layoutProps:{lang:"vue"},code:`<template>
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
