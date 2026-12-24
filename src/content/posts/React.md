---
title: React 学习笔记
published: 2026-11-30
description: React 核心语法、组件通信和 Hooks 的学习整理。
tags: [React]
category: 前端
draft: false
---

# React

## React核心语法

学习教程：[30分钟学会React18核心语法-吴悠讲编程](https://www.bilibili.com/zh-Hans/video/BV1pF411m7wV/?spm_id_from=333.1007.top_right_bar_window_history.content.click&vd_source=c08a6d0502d75eab102ad7cc0ce0eae8)

### 创建react项目

- 方式一：引入核心文件(比如 react.js)
- 方式二：使用脚手架（常用）
  - 创建项目：npx create-react-app 项目名
  -  进入项目目录：cd 项目名
  - 启动项目：npm start

### 项目结构

- public目录存放静态项目资源
- src目录存放源码
  - 两个重要文件（其他文件都可以把相应文件和引入删掉）
    - 入口文件index.js
      - 引入 React 和 ReactDom 库
      - 通过 ReactDom 库的 createRoot 方法创建 ReactDOMRoot 实例
      - 通过 render 进行根组件的渲染
      - React.StrictMode 是 react 的一个严格模式，用来进行组建内部功能审查（排错）
    - 根组件 App.js

> react 组件就是一个函数形式，有两种创建方式：
>
> - 类组件（书写起来比较复杂冗余，且包含了很多更加复杂的生命周期）
> - 函数式组件（官方主推）

### JSX

JSX 语法：直接将javascript语法和html语法书写在一起的一种模版语法

#### JSX基本用法

- reaturn 后面的小括号：换行写必须加括号，单行则不用（不过建议都加上）

- JSX 只能返回一个根元素（即return里不能再放一个div等其他元素）
  - 方式一：最外面包一个大容器
  - 方式二：使用JSX提供的空标签![image-20261125102454448](./static/image-20261125102454448.png)

#### 数据渲染方式：插值

- 可以使用的位置：标签内容 和 标签属性
  - ![image-20261125103027764](./static/image-20261125103027764.png)

- 条件渲染
  - ![image-20261125103437407](./static/image-20261125103437407.png)

- 列表渲染

  - ![image-20261125105252304](./static/image-20261125105252304.png)

  - ![image-20261125110007227](./static/image-20261125110007227.png)

#### 事件处理

- ![image-20261125110527178](./static/image-20261125110527178.png)

#### useState 状态处理

- react框架中没有响应式更新的状态机制，要使用 useState 进行操作

- 状态值采用**字符串**形式

  - 一种普通的状态方式：content 表示本次渲染的数据内容，setContent 是一个用来去修改这个状态的函数

    ```jsx
    const [content, setContent] = useState（'标签的默认内容'）
    function handleClick () {
	setContent（'新内容'）
    }
    return (
      <>
        <div>{content}</div>
        <button onClick={handleClick}>按钮</button>
      </>
    )
    ```

- 状态值采用**对象**形式

  - 对象结构是不能在视图直接呈现的（比如下面直接写`<div>{data}</div>`会报错）

  - 在进行对象值替换时需要写全，哪怕有些值不需要修改（比如下面的title）

    - 使用展开运算符进行书写的简化，同名属性后面的会覆盖前面的，要变更的属性记得写在后面

    ```jsx
    const [data, setData] = useState（{
      title:'默认标题',
      content:'默认内容'
    }）
    function handleClick () {
	setData（{
        ...data,
        content: '新内容'
      }）
    }
    return (
      <>
        <div title={data.title}>{data.content}</div>
        <button onClick={handleClick}>按钮</button>
      </>
    )
    ```

- 状态值采用**数组**形式

  ```jsx
  const [data, setData] = useState（{
    {id: 1, name: '小吴'},
    {id: 2，name: '小李'},
    {id: 3，name: '小花'}
  }）
  const listData = data.map(item => (
    <li key={item.id}>{item.name}</li>
  ))

  let id = 3
  function handleClick () {
	setData（[
      {id: ++id, name: '小花猫'},
      ...data
    ]）
  }
  return (
    <>
      <ul>{listData}</ul>
      <button onClick={handleClick}>按钮</button>
    </>
  )
  ```

## 组件通信

React中组件类型

- React Dom 组件：React支持的所有的html和svg标签
- React 自定义组件：开发者自行定义的函数组件或类组件
- React 内置组件：React 官方提供的具有特定功能的组件

### React DOM 组件

- 地址属性的设置

  - 采用import的导入方式

    ```jsx
    import image from './logo.svg'
    <img src={image}  />
    ```

  - 采用url方式

- 类属性的设置（CSS类名）

  - `className=“small"`

- 样式的设置

  - 直接写在style里，或者新写入一个变量在style中进行引用

  ```jsx
  const imgStyle0bj = {
    width: 200,
    height: 200,
    backgroundColor:'grey'
  }
  <img style={imgStyle0bj}/>
  ```

- JSX 的展开操作

  - 可以将所有的属性提前预制为一个JS对象，其中 alt 不能单独提出来

  - 并不是es6里的展开运算符，{... imgData} 这里的大括号只是JSX的语法标记

    ```jsx
    import image from './logo.svg'
    const imgData = {
      className:'small',
      style: {
        width: 200,
        height: 200,
        backgroundColor:'grey'
      }
    }
    return (
      <div>
        <img
          src={image}
          alt=""
          {... imgData}
        />
      </div>
    )
    ```

### React 自定义组件

- React 自定义组件示例
  - Article 参数里的`props`也可以采用解构的方式进行处理，如 `function Article (title, content)`
  - `active`表示文章是否激活。如果写上，默认值是 true，不写的话就默认 false

```jsx
function Article (props) {
  return (
    <div>
	<h2>{props.title}</h2>
      <p>{props.content}</p>
      <p>状态: {props.active ? '显示中':'已隐藏'}</p>
    </div>
    )
}
export default function App () {
  return (
    <Article
      title="标题"
      content="内容"
      active
    />
  )
}
```

- 展开 Props 的使用场景
  - 可以在组件里再套子组件

```jsx
function Detail ({content, active}) {
  return (
    <>
      <p>{content}</p>
      <p>状态:{active ? '显示中':'已隐藏'}</p>
    </>
  )
}
function Article ({title, detailData}) {
  return (
    <div>
	<h2>{title}</h2>
      <Detail {...detailData}/>
    </div>
    )
}
export default function App () {
  const articleData = {
    title: '标题1',
    detailData: {
      content: '内容1',
	  active: true
    }
  }
  return (
    <Article
      {...articleData}
    />
  )
}
```

- 将 JSX 作为 Props 传递（组件插槽）

  ```jsx
  function List ({ children }) {
    return (
      <ul>
	{children}
      </ul>
    )
  }
  export default function App () {
    return (
      <>
        <List>
          <li>列表项</li>
          <li>列表项</li>
          <li>列表项</li>
        </List>
      </>
    )
  }
  ```

  - 向多个位置传递 JSX

  ```jsx
  function List ({ children, title }) {
    return (
      <>
	<h2>{title}</h2>
        <ul>
          {children}
        </ul>
      </>
    )
  }
  export default function App () {
    return (
      <>
        <List title="列表">
          <li>列表项</li>
          <li>列表项</li>
          <li>列表项</li>
        </List>
      </>
    )
  }
  ```


- 子组件向父组件传值

  - onActive={handleActive}  传递的是函数本身

  ```jsx
  import { useState } from "react"
  function Detail ({onActive}) {
    const [status, setStatus] = useState(false)
    function handleClick () {
      setStatus(!status)
      onActive（status)
    }
    return (
      <div>
        <button onClick={handleClick}>按钮</button>
        <p style={{
	display: status ? 'block': 'none'
        }}>Detail的内容</p>
      </div>
    )
  }
  export default function App () {
    function handleActive (status) {
      console.log(status)
    }
    return (
	<>
        <Detail
          onActive={handleActive}
        />
	</>
    )
  }
  ```

- 同级组件之间传值往往借助父组件进行中转

- 组件层级多时，使用Context（一个react hook）进行多级组件传值

  ```jsx
  import { createContext, useContext } from 'react'

  // 创建 Context
  const UserContext = createContext(null)

  function UserInfo() {
    // 获取 Context 中的数据
    const username = useContext(UserContext)

    return <p>用户名：{username}</p>
  }

  function Content() {
    return <UserInfo />
  }

  function Page() {
    return <Content />
  }

  export default function App() {
    const username = 'Tom'

    return (
      <UserContext.Provider value={username}>
        <Page />
      </UserContext.Provider>
    )
  }
  ```

## React Hooks

- 以 `use` 开头的函数被称为 **Hook**，`useState` 是 React 提供的一个内置 Hook
- 可以通过组合现有的 Hook 来自定义 Hook。
- Hook 比普通函数更为严格，只能在你的组件（或其他 Hook）的 **顶层** 调用 Hook。如果想在一个条件或循环中使用 `useState`，请提取一个新的组件并在组件内部使用它。

### useReducer

- Reducer用于统一管理状态的操作方式

  - useReducer（参数一，参数二）
    - 参数一：设置的reducer函数，即对状态的一些操作方式
    - 参数二：表示状态的默认值
    - 返回值一：状态当前值
    - 返回值二：用来进行状态修改的一个触发器

  ```jsx
  import { useState } from "react"

  function countReducer(state, action){
    switch (action.type) {
      case "increment":
	return state + 1
      case "decrement":
	return state - 1
      default:
	throw new Error()
    }
  }
  export default function App () {
    // 计数器
    const [state, dispatch] = useReducer(countReducer, 0)
    const [count,setCount] = useState(0)
    const handleIncrement = () => dispatch({ type: "increment" })
    const handleDecrement = () => dispatch({ type: "decrement" })
    return (
      <div style={{ padding: 10 }}>
        <button onClick={handleIncrement}>-</button>
        <span> {count} </span>
        <button onClick={handleDecrement}>+</button>
      </div>
    )
  }

  ```

### useRef

useRef 功能

- 使用useRef 引用之前的状态值

  ```jsx
  import { useState } from 'react
  export default function App () {
    const [count, setCount] = useState(0)
    const prevCount = useRef()

    function handleClick(){
      prevCount.current = count
	setCount(count + 1)
    }
    return (
      <div>
        <p>最新的count: {count}</p>
        <p>上次的count: {prevCount.current}</p>
        <button onClick={handleClick}>增大count</button>
      </div>
    )
  }

  ```

- 使用useRef 引用页面中的标签

  ```jsx
  import { useState, useRef } from 'react'
  export default function App () {
    const inputRef = useRef(null)
    function handleClick() {
	inputRef.current.focus()
    }
    return(
	<div>
		<input type="text" ref={inputRef} />
        <button onClick={handleClick}>按钮</button>
      </div>
    )
  }

  ```

- 使用useRef 获取其他子组件

  ```jsx
  import { useRef, useImperativeHandle } from 'react'
  const Child = forwardRef(function(props, ref){
    useImperativeHandle（ref, () => ({
      //暴露给父组件的方法
      handleClick: () => {
	console.log（'子组件'）
      }
    }))
    return (
	<div>子组件</div>
    )
  }
  export default function App () {
    const childRef = useRef()
    function handleClick() {

      }
    return (
      <div>
        <Child ref={childRef} />
        <button onClick={handleClick}>按钮</button>
      </div>
    )
  }
  ```
