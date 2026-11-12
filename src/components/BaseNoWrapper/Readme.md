## Demo

do
```html
<component
  :is="renderElement ? SomeRealComponent : BaseTemplateWrapper">
</component>
```
and it results in

```html

<ParentElement>
  <SomeRealComponent>
    <ChildElement />
  </SomeRealComponent>
</ParentElement>

```

or

```html
<ParentElement>
  <ChildElement />
</ParentElement>
```

