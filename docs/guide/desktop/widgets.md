# 组件库

`gox-core/widgets` 提供一套与语言核心一起发布的预制组件，遵循苹果主题设计，跨 Web / Skia / Rust / GPUI 四端一致渲染。组件 Props 用结构体声明，`sig` 字段表达响应式属性。

## 组件清单

| 分类 | 组件 |
|---|---|
| 基础 | `Button`（`PrimaryButton` / `SecondaryButton`）、`Card`、`Badge`、`Avatar`、`Divider`、`EmptyState`、`Alert` |
| 表单 | `Input`、`Checkbox`、`Radio`、`Switch`、`Select`、`Slider`、`Form`、`FormContainer` |
| 导航 | `Nav`、`Tabs`、`Breadcrumb` |
| 浮层 | `Modal`、`Popover`、`Tooltip`、`Context`、`Dropdown` |
| 数据展示 | `Table`、`VirtualList`、`List`、`Timeline`、`Stat` |
| 文件与时间 | `FilePicker`、`TimePicker`、`DateTimePicker` |
| 文本 / 媒体 | `Editor`（自绘编辑器，支持 IME 组字态）、`Canvas`、`Video`、`Icon` |
| 反馈 | `Toast`、`Progress`、`Spinner`、`Skeleton` |

此外内置整套图标组件（`IconHome`、`IconSearch`、`IconArrowDown` 等几十个），统一走 `Icon` 渲染管线。

## 使用方式

预制组件使用强类型结构体 Props。**当前 `.gx` 中直接写 `<widgets.button .../>` 还不能用**：通用 JSX 属性降级按 `scene.Props` 处理，而 `widgets.Button` 需要 `widgets.ButtonProps`；在 `.gx` 中直接调用 `signal.New` 也会被 `no-raw-signal-api` 语义检查拒绝。因此目前没有一份能通过默认 `gox build` 的 GX 组件示例。

当前可运行方式是：

1. 在 Go 文件中使用 `signal.New(...)` 构造 `widgets.*Props` 并调用组件函数。
2. 将返回的 `*scene.Instance` 接入场景树，或直接参考 [gox-core/showcase](https://github.com/robertpanvip/gox-core/blob/main/showcase/showcase.go) 的完整组件装配。
3. 等 GX 编译器支持专用 Props 构造与语法糖后，再使用声明式组件写法。

Props 形状示例（**Go 代码，不是 `.gx`**）：

```go
button := widgets.Button(widgets.ButtonProps{
    Label: signal.New("点击我"),
    Variant: signal.New("primary"),
    Width: signal.New(""),
    Height: signal.New(""),
    Icon: signal.New(""),
    OnClick: scene.Handler(func(scene.EventContext) { /* ... */ }),
})
```

- 按钮文字字段是 `Label`，徽章文字字段也是 `Label`；不要凭组件显示名称猜测字段。
- 响应式 Props 字段类型是 `signal.Signal[T]`，值变化会精确更新对应视图。
- 上面代码需要放在手写 `.go` 文件中；复制到 `.gx` 会因 JSX/信号 API 限制而失败。

## 苹果主题

`widgets` 内置 `apple_theme.gx` / `theme.gx` / `tokens.gx`，提供苹果风格的配色、间距、圆角、字体令牌。三端（Web / Rust / GPUI）对照实现，主题组件（下拉框、输入框、编辑器等）在交互细节上保持一致：

- **下拉框**：Select 的 trigger 挂点击打开、浮层锚定定位，可选中项。
- **输入框**：点击聚焦、键盘输入、中文 IME 组字态回传。
- **编辑器**：`Editor` 组件自绘，显示 preedit 组字态，支持中文输入。

> 主题规格见 [gox-core APPLE_DESIGN.md](https://github.com/robertpanvip/gox-core/blob/main/docs/APPLE_DESIGN.md)。
