## SSR / Nuxt

Please note that this component should be rendered client side (important for SSR projects). So for example if you have a Nuxt project you will have to wrap the component in a `<ClientOnly>` tag.

Example:

```html
<ClientOnly>
  <BasePdfViewer src="/document.pdf" />
  <template #fallback>
    <div>Loading PDF viewer…</div>
  </template>
</ClientOnly>
```

## Demo

Parse and render PDFs pages.<br>
See also the implementation in [BaseMediaCarousel](BaseMediaCarousel)

```vue live
<template>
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
```

### Error UI

```vue live
<template>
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
```

### Custom error handler

```vue live
<template>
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
```
