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

组件接受结构体 Props，直接以 JSX 属性传入；缺失字段由编译器按默认值补全：

```go
package main

import (
    scene "github.com/robertpanvip/gox-core/runtime/scene"
    . "github.com/robertpanvip/gox-core/widgets"
)

func Demo() *scene.Instance {
    sig name = "GoX"
    return <div style={{padding: 24, gap: 12}}>
        <Button title="点击我" onClick={() => println(name())}/>
        <Input value={name} placeholder="输入名字"/>
        <Card title="卡片">
            <Badge text="new"/>
        </Card>
    </div>
}
```

- `sig` 字段（如 `Input.value`）传响应式信号，值变化即精确更新对应视图，不重建整棵树。
- 普通值字段的默认值：≤5 个在调用点内联，>5 个集中到 `genD<Type>` 函数 + bitmask，避免生成代码膨胀。

## 苹果主题

`widgets` 内置 `apple_theme.gx` / `theme.gx` / `tokens.gx`，提供苹果风格的配色、间距、圆角、字体令牌。三端（Web / Rust / GPUI）对照实现，主题组件（下拉框、输入框、编辑器等）在交互细节上保持一致：

- **下拉框**：Select 的 trigger 挂点击打开、浮层锚定定位，可选中项。
- **输入框**：点击聚焦、键盘输入、中文 IME 组字态回传。
- **编辑器**：`Editor` 组件自绘，显示 preedit 组字态，支持中文输入。

> 主题规格见 [gox-core APPLE_DESIGN.md](https://github.com/robertpanvip/gox-core/blob/main/docs/APPLE_DESIGN.md)。
