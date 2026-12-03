# 样式系统

GoX 的 JSX 用 `style` 属性写样式，编译期降级为 `scene.Style` 字段，由各后端统一渲染。样式属性名在 `.gx` 里用 **camelCase**（`backgroundColor`、`borderRadius`），编译器映射到标准 CSS 风格的 kebab-case 字段。

## 基本写法

```go
func Demo() *scene.Instance {
    return <div style={{
        width: 200,
        height: 100,
        backgroundColor: "#2b8a3e",
        color: "#fff",
        borderRadius: 12,
        padding: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    }}>
        你好
    </div>
}
```

`style={{...}}` 是裸对象字面量，编译器按 `style` 参数期望类型补全为 `scene.Style`，字段名同步转换。

## 字段分组

`scene.Style`（`gox-core/runtime/scene/style.go`）覆盖以下分组，均为 `StyleValue` 类型：

| 分组 | 代表字段 |
|---|---|
| 颜色 / 背景 | `color`、`bg` / `background`、`backgroundImage`、`backgroundSize`、`backgroundPosition`、`backgroundRepeat` |
| 尺寸 | `width`、`height` |
| 字体 | `fontSize`、`fontFamily`、`weight` |
| 内边距 | `padding`、`paddingLeft/Right/Top/Bottom`、`paddingHorizontal/Vertical` |
| 外边距 | `margin`、`marginLeft/Right/Top/Bottom`、`marginHorizontal/Vertical` |
| 边框 | `border`、`borderWidth`、`borderColor`、`borderTop/Right/Bottom/LeftWidth`、`borderTop/Right/Bottom/LeftColor` |
| 圆角 | `borderRadius`、`borderTopLeftRadius`、`borderTopRightRadius`、`borderBottomLeftRadius`、`borderBottomRightRadius` |
| 布局 | `flexDirection`、`flexWrap`、`justifyContent`、`alignItems`、`alignContent`、`flex`、`flexBasis`、`gap`、`rowGap`、`columnGap` |
| 定位 | `position`、`top`、`right`、`bottom`、`left` |
| 滚动 / 溢出 | `overflow`、`scrollTop`、`scrollLeft` |
| 效果 / 动画 | `opacity`、`transform`、`transition`、`boxShadow` |

**简写与级联**：`padding` 简写 → `paddingHorizontal/Vertical` → 逐边 `paddingLeft/...` 依次覆盖，最后写入者胜；margin 同理。统一 `border` / `borderColor` / `borderWidth` 作为四边默认值，单边属性（如 `borderBottomWidth`）覆盖对应边——这是 React Native 列表分隔线 `borderBottomWidth: 0.5 + borderColor` 写法的由来，三端后端均已支持。

**四角圆角**：`borderRadius` 是统一圆角；设置任一 `borderTopLeftRadius` 等四角字段后，后端逐角绘制，未设置的角沿用统一值。

## 跨端一致性

同一份 style 由 Web / Skia / Rust / GPUI 四后端解析，语义对齐 CSS / React Native：

- `backgroundImage` 支持 `url(...)` 或 data URI，由 `imgutil` / Rust `image.rs` 解析；`backgroundSize` 取 `cover` / `contain` / 长度 / 百分比。
- `flex` / `flexBasis`、`fontWeight` 别名、`textDecoration` 等在三端均有对应实现。
- `animation` / `transition` 支持字符串简写与对象形式（含内嵌 keyframes），编译期 lower 为 JSON 协议，各后端解析采样。

> 完整字段表与级联规则见 [gox-core STYLE.md](https://github.com/robertpanvip/gox-core/blob/main/docs/STYLE.md)。
