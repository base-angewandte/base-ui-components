## Demo

```vue live
<template>
  <div>
    <BaseMultilineTextInput
      label="Simple Multiline Label"
      placeholder="Enter Text here"
      v-model="textInput"/>
    <div>{{ 'Your text was: ' + textInput }}</div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      textInput: '',
    };
  },
};
</script>

```
