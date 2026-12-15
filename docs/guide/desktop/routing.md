# 路由与多窗口

## 路由

`gox-core/runtime/router` 提供声明式路由，支持路径参数、历史栈与转场动画。

```go
import (
    router "github.com/robertpanvip/gox-core/runtime/router"
)

func App() *scene.Instance {
    r := router.New(router.WithTransition(router.Fade(200 * time.Millisecond)))
    r.Register("/",         Home)
    r.Register("/about",    About)
    r.Register("/user/:id", User)
    return r.View()
}
```

路由 API：

| 方法 | 作用 |
|---|---|
| `Register(pattern, view)` | 注册路由模式与视图，`pattern` 支持 `:param` 动态段 |
| `Navigate(path)` / `Replace(path)` | 前进 / 替换当前历史项 |
| `Back()` / `Forward()` | 历史后退 / 前进，返回 bool |
| `CanBack()` / `CanForward()` | 历史栈可退 / 可进判断 |
| `Params()` / `Param(key)` | 读取当前路由参数（`Param` 返回响应式信号） |
| `Current()` / `History()` | 当前路径 / 历史列表 |
| `SetTransition(t)` | 设置转场（`Fade` / `Slide` / `DefaultTransition` / `NoTransition`） |
| `View()` | 返回当前视图的 `*scene.Instance`，放进场景树 |

视图里读参数、跳转、后退：

```go
func User(r *router.Router) *scene.Instance {
    id := r.Param("id")
    return <div>
        <p>id = {id()}</p>
        <button onClick={() => r.Navigate("/user/2")}>切换</button>
        <button onClick={() => r.Back()}>返回</button>
    </div>
}
```

转场支持平台帧时钟驱动：`r.SetFrameScheduler(app.RouterFrames())`，在 Web 用 rAF、Rust 用帧循环、Skia 用宿主重绘。

## 多窗口

`app.Handle` 通过 `Host()` 暴露多窗口能力。第一扇窗口由 `handle.render` 创建；额外窗口先用同一个后端实例调用 `NewWindow`，再交给 `host.OpenWindow` 纳入 Host 管理。

```go
handle := app.use(web.NewBackend())
host := handle.Host()

mainWin, err := handle.render(
    () => <MainView/>,
    app.WindowConfig{Title: "主窗口", Width: 800, Height: 600},
)
if err != nil { panic(err) }

win, err := backend.NewWindow(app.WindowConfig{Title: "副窗口", Width: 400, Height: 300})
if err != nil { panic(err) }
second, err := host.OpenWindow(
    app.WindowConfig{Title: "副窗口", Width: 400, Height: 300},
    win,
)
if err != nil { panic(err) }

if err := handle.run(); err != nil { panic(err) }
```

`OpenBackendWindow` 是旧注册表便利接口，不会自动复用 `app.use` 注入的实例；新代码使用上面的 `NewWindow + OpenWindow` 组合。是否支持多窗口由后端能力决定，Rust/GPUI 等后端可能明确声明 `MultiWindow=false`。

Host 多窗口 API（`gox-core/runtime/app/host.go`）：

| 方法 | 作用 |
|---|---|
| `OpenWindow(cfg, win)` | 用给定 `Window` 实例开一扇窗 |
| `OpenBackendWindow(cfg)` | 旧注册表接口：按 `cfg.Backend` 查找已注册工厂，不复用 `Use` 注入实例 |
| `CloseWindow(app)` | 关闭指定窗口 |
| `Windows()` | 列出当前所有 `*App` 窗口 |
| `WindowOf(app)` / `Run()` / `Close()` | 取窗口实现 / 启动 Host 主循环 / 关闭全部 |

`Backend.NewWindow(cfg)` 在每扇窗口创建时调用一次，后端可据此为每窗分配独立资源。Web 后端用 `NewBackendWithSelector` 为每窗指定 DOM 容器。`host.OpenWindow` 要求窗口实现 `app.HostedWindow`，由 Host 轮询驱动，而不是窗口自行运行事件循环。

> 路由完整说明见 [gox-core ROUTER.md](https://github.com/robertpanvip/gox-core/blob/main/docs/ROUTER.md)。
