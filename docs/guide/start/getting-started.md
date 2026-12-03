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

`gox init` 生成 `go.mod`（自动声明自有运行时依赖 `github.com/robertpanvip/gox-core`）和最小 `main.gx`；`gox run` 转译后直接 `go run`，产物放临时目录、不污染源码树。第三方依赖照常 `go get`；升级自有运行时用 `gox mod upgrade vX.Y.Z`。

## 你的第一个响应式组件

```go
package main

import (
  gxscene "github.com/robertpanvip/gox-core/runtime/scene"
  "github.com/robertpanvip/gox-core/runtime/signal"
)

func Counter() any {
  sig count = 0
  return <button onClick={() => count++}>
    点击 {count} 次
  </button>
}

func main() {
  view := <Counter/>
  view.BindReactive(signal.Effect)
}
```

`sig count = 0` 声明一个响应式信号；`count++` 更新它，`count` 读取它（读写都写普通变量形式，编译器自动补全信号调用）。JSX 里 `{count}` 把信号作为动态子节点插值。点击按钮触发重绘，只有文本节点被更新。

## 编译产物

转译器生成等价的标准 Go 代码，可直接 `go build`：

```bash
gox build main.gx      # 转译为 .go，产物在临时目录
gox run main.gx        # 转译 + go run
```

生成的 `.go` 不混入源码树，双向 sourcemap 让错误精准回溯到 `.gx`。

## 下一步

- [语言特性](/guide/language/features)：pub 导出、枚举、JSX、Signal、集合链式等语法糖速览。
- [CLI 命令](/api/commands)：gox 全部命令参考。
