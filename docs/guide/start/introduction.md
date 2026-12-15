# GoX 简介

GoX（源码后缀 `.gx`）是一门**以 Go 为基底**的语言：所有标准 Go 语法原样可用，在此之上增加语法糖。转译器把 `.gx` 降级为**等价、可读、可 `go build` 的标准 Go 源码**，并产出双向 sourcemap。

> 需要 Go 1.27+（集合方法使用泛型方法）。

## 为什么是 GoX

- **零运行时魔法**：JSX 编译成 opcode 模板 + getter（常驻场景树），枚举只是具名类型 + const + `String`/`Parse`，集合只是切片类型提升 + 泛型方法。生成代码可直接提交、阅读、调试。
- **以 Go 为基底**：不另造类型系统和工具链，标准 Go 语法、标准库、`go get` 生态全部原样可用。
- **产物即标准 Go**：转译产物是可读、可 `go build` 的标准 Go，`gox build` 默认在源码旁生成同名 `.gx.go`（可用 `-o` 指定）；`gox run` 走临时目录、不碰源码树，`gox dist` 可整体外迁到独立目录。
- **响应式 UI**：`sig` 声明式响应式 + 依赖追踪自动重绘，条件分支与 Keyed For 精细重建。
- **多后端统一**：同一份 JSX 可渲染到 Web / Rust / GPUI 等后端，后端只依赖 `app.Backend` 契约。

## 书写约定

- **声明用 `pub` 显式导出**：`pub func greet(){}` → `func Greet(){}`（引用处作用域感知还原）。
- **标识符按 Go 真实拼写书写**：全大写缩写（如 `URL`）直接写大写、原样保留；小写形式兼容旧写法、机械还原，无需类型推导。

## 三仓结构

GoX 由三个仓库协作。**安装用户直接使用 Go 模块代理中的发布版本，不需要相邻放置或配置 `replace`**；只有同时开发多个仓库时，才在 `go.work` 中引用本地源码：

| 仓库 | 职责 |
|---|---|
| [gox-core](https://github.com/robertpanvip/gox-core) | 编译器、LSP、运行时与预制控件库，纯语言核心，对后端零编译依赖 |
| [gox-backend](https://github.com/gox-projects/gox-backend) | Skia / Rust / Web / GPU 渲染后端实现 |
| [gox-sample](https://github.com/robertpanvip/gox-sample) | 命令行工具与依赖后端的平台示例 |

后端只依赖本仓的 `app.Backend` 契约；想跑真实窗口示例请到 gox-sample 仓。

## 下一步

前往[快速开始](/guide/start/getting-started)安装 gox 并运行你的第一个程序。
