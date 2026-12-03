# 桌面平台能力

GoX 不只是语言转译层——它面向真实桌面应用，处理 DPI、高刷、中文输入、文件对话框、热更新与跨平台打包这些"脏活"。这些能力分散在核心运行时与各后端实现里，这里汇总索引。

## 高 DPI 与高刷

桌面后端按平台实际 DPI 缩放坐标与字体，避免高分屏模糊；渲染循环按显示器刷新率驱动，支持高刷屏。

- 核心在 `runtime/app/host.go` 里统一帧调度与窗口任务投递。
- Skia / Rust / GPUI 后端各自接入平台窗口系统的 DPI 度量与帧时钟；Web 后端用 DOM 度量与 rAF。
- 桌面启动时注入实测字宽，保证文本布局与绘制一致，不依赖估算。

## 中文输入（IME）

中文输入是端到端打通的，不是简单接收 `input` 事件：

1. **后端回传**：Rust / GPUI / Web 后端把 IME 组合事件（`ime_preedit`）回传给 Go 侧，含正在组合的文本与光标位置。
2. **组字态显示**：`widgets.Editor`（自绘编辑器）与输入框在 `preedit` 期间显示下划线组字态，确认后提交正式文本。
3. **编辑器支持**：自绘 `Editor` 组件同样接入组字态，可在富文本场景用中文输入。

相关实现：`runtime/scene/scene.go`（preedit 字段）、`runtime/probe`（输入法探测）、`widgets/editor.gx`、各后端 `native_input_driver` / `cdp_driver`。

## 文件对话框

文件选择走 `widgets.FilePicker` 组件 + 后端注册的实现：

```go
// 后端装配处注册原生文件对话框
skia.RegisterFileDialog()  // 或 rustbackend 的实现
```

`skia.NewNativeFileDialog()` 在 Windows 用 PowerShell 调 `.NET OpenFileDialog`，macOS / Linux 各有对应实现，Web 后端用浏览器原生文件选择。组件侧 `widgets.FileOptions` 描述过滤规则与多选模式。

## DEV 热更新

gox IDE（`gox-idea`）支持 `-dev` 模式：源码 `.gx` 编辑保存后自动重新转译并刷新预览，无需手动重启。状态栏显示 `[DEV 热更新]` 标识。文件监听对内容做去重——内容无变化时不触发重建，避免空转。

## Web Playground

`gox/examples/playground` 提供浏览器内运行 GoX 的 Playground，含 web / desktop / android / android-kotlin 多端工程与 ui 层。编译器 WASM 与标准库归档可在浏览器内完成编译链接，`.gx` 源码在网页里写、在网页里跑。

## Windows 打包

`gox-core/docs/windows-build.md` 给出 Windows exe 交叉编译的完整流程：安装交叉工具链 → 编译 Windows 版 yoga 静态库 → 本地模块副本 replace → 链接成自包含 exe。产物只依赖系统 DLL（GDI32 / KERNEL32 / OPENGL32 / SHELL32 / USER32 等），无第三方 DLL。

## 性能与体积

- 编译器对 animation / transition 字符串做内容寻址缓存，消除每帧重复解析与整树深拷贝。
- GPU 绘制路径优化每帧分配与渐变上传，降低 CPU 编码开销。
- `gox dist` 命令把源码与产物整体外迁，产物不混入 `.gx` 源码树。

> Windows 构建细节见 [windows-build.md](https://github.com/robertpanvip/gox-core/blob/main/docs/windows-build.md)，性能基线见 [PERFORMANCE_BASELINE.md](https://github.com/robertpanvip/gox-core/blob/main/docs/PERFORMANCE_BASELINE.md)。
