# 语言特性速览

GoX 保留所有标准 Go 语法，在此之上增加语法糖。下表速览主要特性及其降级产物。

| 特性 | GX 写法 | 生成的 Go |
|---|---|---|
| **pub 导出** | `pub func greet(){}` | `func Greet(){}`（引用处作用域感知还原） |
| **枚举** | `pub enum color { red, green }` | `type Color int` + `const(ColorRed…)` + `String()`/`ParseColor()` |
| **JSX** | `<div class="box">hi</div>` | `gxscene.Render(gxscene.Template{Ops:[…]})` opcode 模板 + getter |
| **外部符号** | `http.NewRequest`、`URL` | 原样保留；小写形式 `http.newRequest` 机械还原 |
| **集合链式** | `xs.map(f).filter(g)` | `list.List[T].Map(f).Filter(g)`，切片按需提升 |
| **is 类型守卫** | `if (x is float64) { … }` | `if v, ok := x.(float64); ok { x := v; … }` |
| **联合类型** | `func f(v int \| string)` | `func f(v any)`（擦除为 any，配合 is 守卫窄化） |
| **参数默认值** | `func f(x int = 5)` | 调用点补全 `f()` → `f(5)`（区分未传与零值） |
| **Lambda** | `x => x+1` | `func(x int) int { return x+1 }` |
| **模板字符串** | `` `hi ${name}` `` | `"hi " + fmt.Sprint(name)`（自动 import fmt） |
| **对象字面量** | `{ name: "x", age: 1 }` | `struct{ name string; age int }{...}` 或有期望类型时的具名字面量 |
| **对象解构** | `{ name, age } := p` | `name := p.name; age := p.age`（逐字段校验） |
| **Signal 响应式** | `sig n = 0` / `Signal.effect(() => ...)` | `Signal.New(0)` + 函数式读写 + 依赖追踪自动重跑 |

## 条件分支与列表

JSX 内支持条件与 keyed 列表，编译为细粒度 opcode：

```go
// 条件分支写在 JSX children 内：切换时只重建该区域
view := <div>
  if visible { <Loading/> } else { <Content/> }
</div>

// 等价的属性指令形式（连续兄弟构成一条链）
view2 := <>
  <Loading if={visible}/>
  <Content else/>
</>

// Keyed 列表：按 key 复用节点，每元素独立 Owner
list := <For each={items} key={(x) => x.id}>
  {(item) => <Item data={item}/>}
</For>
```

- `if` / `else-if` / `else` 是编译期指令，不当 Props 传递。
- `For` 编译为 `gxscene.OpFor` + `ForGetterOfSignal[T]`，元素类型从 `each` 自动推断。

## Signal 响应式

```go
sig count = 0                            // 声明响应式信号
let doubled = Signal.computed(() => count * 2)  // 派生（只读信号）

Signal.effect(() => println(`count = ${count}`))
```

- `sig` 声明降级为 `Signal.New(...)`；读写都写普通变量形式（`count * 2`、`count = 5`），编译器自动补 `()`。
- 派生信号用 `let d = Signal.computed(() => expr)`；`let` 即短声明，无新语义。
- 缺失的 `sig` 字段由编译器按初始值补零值，运行时不会 nil panic。
- `Signal` 是保留标识符，勿用作变量名。

## 组件与 Props

组件 Props 用结构体声明，`sig` 字段表达响应式属性：

```go
import gxscene "github.com/robertpanvip/gox-core/runtime/scene"

type CardProps struct {
  sig title string = "标题"
  width string = "200"
}

func Card(props CardProps) *gxscene.Instance {
  return <div class="card">{props.title}</div>
}
```

调用点直接传入结构体，缺失的字段由编译器补全：

```go
_ = <Card title="你好" width="320"/>
```

- 普通值类型字段的默认值：≤5 个时在调用点内联，>5 个时集中到 `genD<Type>` 函数 + bitmask，避免重复膨胀。
- `sig` 字段默认值在调用点内联 `Signal.New(...)`，不进 bitmask。

> 完整语言规范见 [gox-core 语言规范](https://github.com/robertpanvip/gox-core/blob/main/docs/language-spec.md)。
