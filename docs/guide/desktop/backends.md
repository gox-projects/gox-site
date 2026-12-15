# 后端矩阵

GoX 把「语言核心」和「渲染后端」彻底分开：`gox-core` 只定义契约，不 import 任何具体后端；后端各自成仓，实现同一个 `app.Backend` 接口。同一份 `.gx` 场景树，换一行 import 就能在不同宿主上跑。

## 契约：app.Backend

所有后端都实现这个最小接口（定义在 `gox-core/runtime/app/backend.go`）：

```go
type Backend interface {
    Name() string
    NewWindow(cfg WindowConfig) (Window, error)
}
```

- `Name()` 返回后端标识，用于故障归因与调试输出。
- `NewWindow(cfg)` 为每扇窗口创建独立 `Window` 实例（事件循环 / 渲染上下文各自分配）。Host 负责 `Open` 和关闭；当前 Host 主循环轮询窗口事件并调度绘制，窗口自驱 `Run()` 不再是应用启动入口。

进程级能力（字体预热、协议握手等）通过**可选接口** `BackendInitializer` 按需实现，Host 装配时探测，不强制空实现。依赖方向严格单向：**后端 → 核心**，核心永不反向依赖后端。

## 四个官方后端

| 后端 | 仓库 / module | 构造函数 | 适用场景 |
|---|---|---|---|
| **Web** | `github.com/gox-projects/gox-backend/web` | `web.NewBackend()` | 浏览器，DOM + Canvas/WASM，默认挂 `#app` 容器 |
| **Skia** | `github.com/gox-projects/gox-backend/skia` | `skia.NewBackend()` | 桌面原生窗口，CPU/GPU Skia 绘制 |
| **Rust** | `github.com/gox-projects/gox-backend/rust/go` | `rustbackend.NewBackend()` | Rust 原生运行时，Go Adapter + Wire 协议，含 Android |
| **GPUI** | `github.com/gox-projects/gox-backend-gpui/go` | `gpubackend.NewBackend()` | GPUI 原生后端，GPU 渲染 + 原生窗口 |

Web 后端额外提供 `web.NewBackendWithSelector("#my-app")` 指定挂载容器，用于多窗口各自容器。

## 切换后端

入口三行是各后端统一的装配形态，只有 import 和构造函数不同：

```go
package main

import (
    app "github.com/robertpanvip/gox-core/runtime/app"
    scene "github.com/robertpanvip/gox-core/runtime/scene"
    web "github.com/gox-projects/gox-backend/web"
    // skia    "github.com/gox-projects/gox-backend/skia"
    // rust    "github.com/gox-projects/gox-backend/rust/go"
    // gpui    "github.com/gox-projects/gox-backend-gpui/go"
)

func View(props scene.Props) *scene.Instance {
    return <button onClick={() => println("hi")}>点击</button>
}

func main() {
    handle := app.use(web.NewBackend())   // 换这里：skia.NewBackend() / rustbackend.NewBackend() / gpubackend.NewBackend()
    _, err := handle.render(() => <View/>, app.WindowConfig{Title: "GoX", Width: 800, Height: 600})
    if err != nil { panic(err) }
    if err := handle.run(); err != nil { panic(err) }
}
```

- `app.use(backend)` 注入后端实例，返回 `*Handle`。
- `handle.render(build, cfg)` 在根 Owner 下建树并接线响应式；`cfg` 显式使用 `app.WindowConfig`。
- `handle.run()` 启动 Host 主循环，返回后按需调用 `handle.close()` 释放资源。

小写方法名（`use`/`render`/`run`）由编译器按 import 来源还原真实大小写；构造函数写大写（`NewBackend`）原样保留。Web 后端的完整 WASM 运行步骤见[快速开始](/guide/start/getting-started#在浏览器运行-web-示例)。

### Rust 后端：使用预编译产物

正式用户无需安装 Rust 或执行 `cargo build`。checkout 后端仓库后运行：

```bash
git clone https://github.com/gox-projects/gox-backend.git
cd gox-backend
bash scripts/install-rust-prebuilt.sh
```

脚本默认自动选择最新正式 `rust-v*` Release，校验 SHA256 并安装到 cgo 所需目录；可用 `GX_RUST_VERSION=rust-vX.Y.Z` 固定版本。Linux 仍需 GTK3、C 编译器和 pkg-config。业务项目通过 `go get github.com/gox-projects/gox-backend/rust/go@latest` 获取 Go Adapter，并按该模块 README 配置预编译静态库。

## 无头后端

核心内置 `app.HeadlessBackend()`，无需任何外部后端即可跑通 `use → render → run` 链路，适合测试和无窗口场景：

```go
handle := app.use(app.HeadlessBackend())
```

## 后端能力矩阵

各后端实现的能力有差异，选型时参考（以源码实现为准）：

| 能力 | Web | Skia | Rust | GPUI |
|---|---|---|---|---|
| 场景树 opcode 渲染 | ✅ | ✅ | ✅ | ✅ |
| Signal 细粒度更新 | ✅ | ✅ | ✅ | ✅ |
| 动画 / 过渡 | ✅ | ✅ | ✅ | ✅ |
| 四角圆角 / 单边边框 | ✅ | ✅ | ✅ | ✅ |
| IME 中文输入 | ✅ | ✅ | ✅ | ✅ |
| 文件对话框 | 浏览器原生 | ✅ | ✅ | ✅ |
| 离屏测宽 / DPI | DOM 度量 | ✅ | ✅ | ✅ |
| 多窗口 | 多容器 | ✅ | ✅ | ✅ |

> 各后端 module 版本与 go.work 配置见对应仓库 README；能力随版本演进，表格给出的是当前实现状态。
