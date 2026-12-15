# 快速开始

前置要求：**Go 1.27+**。GoX 是 Go 的转译层，产物最终由 Go 工具链编译，因此本机必须装 Go——这是 prerequisite，不是 gox 打包的内容。

## 安装 gox

Linux / macOS 一键脚本（会校验 SHA256）：

```bash
curl -fsSL https://raw.githubusercontent.com/robertpanvip/gox-core/main/scripts/install.sh | bash
```

Windows PowerShell：

```powershell
irm https://raw.githubusercontent.com/robertpanvip/gox-core/main/scripts/install.ps1 | iex
```

或用 Go 原生方式安装：

```bash
go install github.com/robertpanvip/gox-core/cmd/gox@latest
```

## 三步跑起来

```bash
gox init myapp
cd myapp
gox run main.gx
```

`gox init` 生成 `go.mod` 和最小 `main.gx`，并通过 Go 模块代理查询**最新已发布运行时**写入依赖；`gox run` 转译后直接 `go run`，产物放临时目录、不污染源码树。第三方依赖照常 `go get`。需要固定或升级运行时时显式指定版本：

```bash
gox mod upgrade            # 升级到当前最新已发布运行时
gox mod upgrade v0.5.0     # 固定到指定版本
```

如果本机有多个 Go 版本，请确保 `go version` 为 1.27 或更高；自动下载工具链时不要设置 `GOTOOLCHAIN=local`。

## 你的第一个响应式组件

下面的组件使用 Web 后端。先安装后端模块，**不需要配置 `replace`**：

```bash
go get github.com/gox-projects/gox-backend/web@latest
```

然后将下面代码保存为 `main.gx`：

```go
package main

import (
  app "github.com/robertpanvip/gox-core/runtime/app"
  scene "github.com/robertpanvip/gox-core/runtime/scene"
  web "github.com/gox-projects/gox-backend/web"
)

func Button() *scene.Instance {
  sig count = 0
  inc := func() { count = count + 1 }
  return <button
    onClick={inc}
    padding="10px 18px"
    borderRadius="8"
    bg="#2563eb"
    color="#ffffff"
    fontSize="14"
    weight="600"
    cursor="pointer"
  >
    点击 {count} 次
  </button>
}

func main() {
  handle := app.use(web.NewBackend())
  _, err := handle.render(
    () => <Button/>,
    {title: "Gox", width: 800, height: 600},
  )
  if err != nil { panic(err) }
  if err := handle.run(); err != nil { panic(err) }
}
```

`sig count = 0` 声明响应式信号。读取写 `count`，更新写 `count = count + 1`；不要写 `count++` 或 `count()++`，当前编译器会生成对函数返回值的非法赋值。无状态或无外部输入的组件直接声明 `func Button() *scene.Instance`，调用写 `<Button/>`，编译器生成 `Button()`，不需要 `scene.Props` 参数。组件内部的小写 `<button>` 是原生节点，大写 `<Button/>` 是自定义组件。事件使用普通函数值。

入口统一为「注入后端 → render 建树 → run 主循环」：

- `app.use(web.NewBackend())` 注入后端并返回 `*Handle`。
- `handle.render(build, cfg)` 收建树函数而非已建好的树，在根 Owner 下建树并接线响应式。
- `handle.run()` 启动 Host 主循环；不要再调用 `app.run()` 或 `app.close()`。当前窗口由 Host 驱动，`Window.Run()` 不再是应用启动入口。

窗口配置使用裸对象字面量 `{title: "Gox", width: 800}`。编译器根据 `handle.render` 的第二个参数推断期望类型，自动补全为 `app.WindowConfig{Title: "Gox", Width: 800}`，字段名同步转换为导出名。

> Web 后端在原生平台（直接 `gox run main.gx`）使用内存 DOM 驱动，不会弹出可见窗口；它适合无头测试。要看到并点击真实页面，请按下一节编译为 WASM 在浏览器运行。桌面原生窗口请使用 [Rust 后端](/guide/desktop/backends#rust-后端使用预编译产物)。

### 在浏览器运行 Web 示例

Web 后端运行在 `js/wasm`，直接执行 `gox run main.gx` 只会按本机平台构建，不会打开网页。如果尚未安装后端依赖：

```bash
go get github.com/gox-projects/gox-backend/web@latest
```

把上面的组件代码保存为 `main.gx`，然后在项目目录创建 `index.html`：

```html
<!doctype html>
<html>
  <head><meta charset="utf-8"><title>Gox Web</title></head>
  <body>
    <div id="app"></div>
    <script src="wasm_exec.js"></script>
    <script>
      const go = new Go();
      WebAssembly.instantiateStreaming(fetch("main.wasm"), go.importObject)
        .then((result) => go.run(result.instance));
    </script>
  </body>
</html>
```

构建并启动本地服务器：

```bash
gox build main.gx
GOOS=js GOARCH=wasm go build -o main.wasm .
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" .
python3 -m http.server 8080
```

打开 http://localhost:8080 。页面应显示按钮，每次点击计数加一。`#app` 是 Web 后端默认挂载容器；需要换容器时使用 `web.NewBackendWithSelector("#root")`。不要用 `file://` 直接打开 HTML，浏览器无法通过 `fetch` 加载 WASM。

## 编译产物

转译器生成等价的标准 Go 代码，可直接 `go build`：

```bash
gox build main.gx      # 转译为 main.gx.go，产物生成在源码旁
gox run main.gx        # 转译 + go run，产物走临时目录
```

`gox build` 默认在当前源码旁生成同名 `.go`（如 `main.gx.go`），可用 `-o out.go` 指定输出路径；`gox run` 则把产物放临时目录、不污染源码树。双向 sourcemap 让错误精准回溯到 `.gx`。

## 下一步

- [语言特性](/guide/language/features)：pub 导出、枚举、JSX、Signal、集合链式等语法糖速览。
- [CLI 命令](/api/commands)：gox 全部命令参考。
