# @lc/form

一个基于 Vue 3 和 uni-app 的轻量级表单组件库，提供完整的表单解决方案，包括输入框、选择器、日期选择器、单选框、复选框等常用表单组件。

## 📦 简介

`@lc/form` 是一个专为 uni-app 项目设计的表单组件库，支持多端运行（微信小程序、H5、App等）。组件采用 Vue 3 Composition API 开发，提供灵活的配置选项和优雅的交互体验。

## ✨ 特性

- 🎯 **完整的表单方案**：包含表单容器、表单项、输入框、选择器、日期选择器等常用组件
- 🔧 **灵活的配置**：支持多种模式、样式和布局配置
- ✅ **内置校验**：支持必填、正则、自定义校验函数
- 🎨 **主题定制**：通过 CSS 变量轻松定制主题色
- 📱 **多端适配**：完美支持微信小程序、H5、App 等多个平台
- 💪 **TypeScript 支持**：完整的类型定义

## 🔧 安装

### 使用 npm

```bash
npm install @lc/form
```

### 使用 yarn

```bash
yarn add @lc/form
```

### 使用 pnpm

```bash
pnpm add @lc/form
```

## 📋 依赖要求

### 必需依赖

- **Vue**: `^3.5.34`
- **uni-app**: 支持 uni-app 框架（需要 `@dcloudio/types`）

### 开发依赖

```json
{
  "@dcloudio/types": "^3.4.31",
  "vue": "^3.5.34"
}
```

## 🚀 快速开始

### 全局注册（推荐）

在 `main.ts` 或 `main.js` 中：

```typescript
import { createSSRApp } from 'vue'
import CommonForm from '@lc/form'

export function createApp() {
  const app = createSSRApp(App)
  
  // 全局注册所有组件
  app.use(CommonForm)
  
  return { app }
}
```

### 按需引入

```vue
<script setup>
import { LcForm, LcFormItem, LcInput } from '@lc/form'
</script>
```

## 📚 组件列表

| 组件名 | 说明 | 标签名 |
|--------|------|--------|
| LcForm | 表单容器 | `<lc-form>` |
| LcFormItem | 表单项 | `<lc-form-item>` |
| LcInput | 输入框 | `<lc-input>` |
| LcSelect | 选择器 | `<lc-select>` |
| LcDatepicker | 日期选择器 | `<lc-datepicker>` |
| LcTextarea | 多行文本框 | `<lc-textarea>` |
| LcCheckbox | 复选框 | `<lc-checkbox>` |
| LcRadio | 单选框 | `<lc-radio>` |

## 📖 组件使用

### LcForm 表单容器

表单的根容器，负责数据管理和表单校验。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| model | 表单数据对象 | `Record<string, any>` | `{}` |
| rules | 校验规则 | `Record<string, any>` | `{}` |
| customClass | 自定义类名 | `string` | `''` |
| customStyle | 自定义样式 | `Record<string, any>` | `{}` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| finish | 校验通过时触发 | `(values: Record<string, any>)` |
| finishFailed | 校验失败时触发 | `(errors: any[])` |

#### Methods

| 方法名 | 说明 | 参数 | 返回值 |
|--------|------|------|--------|
| validate | 执行表单校验 | - | `Promise<boolean \| any[]>` |
| submit | 提交表单（自动校验） | - | `Promise<void>` |

#### 示例

```vue
<template>
  <lc-form ref="formRef" :model="formData" :rules="rules" @finish="onFinish">
    <lc-form-item label="用户名" prop="username">
      <lc-input v-model="formData.username" placeholder="请输入用户名" />
    </lc-form-item>
    
    <button @tap="handleSubmit">提交</button>
  </lc-form>
</template>

<script setup>
import { ref } from 'vue'

const formRef = ref()
const formData = ref({
  username: ''
})

const rules = {
  username: [
    { required: true, message: '用户名不能为空' }
  ]
}

const handleSubmit = async () => {
  await formRef.value.submit()
}

const onFinish = (values) => {
  console.log('表单数据：', values)
}
</script>
```

---

### LcFormItem 表单项

表单项容器，用于包裹表单控件，提供标签、校验提示等功能。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| label | 标签文本 | `string` | - |
| prop | 对应 model 中的字段名 | `string` | - |
| required | 是否必填（显示红星） | `boolean` | `false` |
| layout | 布局方式 | `'vertical' \| 'horizontal'` | `'vertical'` |
| variant | 风格样式 | `'underline' \| 'none'` | `'underline'` |
| customClass | 自定义类名 | `string` | `''` |
| customStyle | 自定义样式 | `Record<string, any>` | `{}` |

#### 示例

```vue
<!-- 垂直布局 + 下划线 -->
<lc-form-item label="姓名" prop="name" required>
  <lc-input v-model="formData.name" />
</lc-form-item>

<!-- 水平布局 + 无边框 -->
<lc-form-item label="性别" prop="gender" layout="horizontal" variant="none">
  <lc-radio v-model="formData.gender" :options="genderOptions" />
</lc-form-item>
```

---

### LcInput 输入框

支持文本、数字、搜索、区间等多种模式的输入框组件。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值 | `string \| number` | - |
| minValue | 最小值（区间模式） | `string \| number` | - |
| maxValue | 最大值（区间模式） | `string \| number` | - |
| mode | 输入模式 | `'text' \| 'number' \| 'range' \| 'search'` | `'text'` |
| type | 输入类型 | `string` | `'text'` |
| placeholder | 占位文本 | `string` | `'请输入'` |
| align | 文本对齐 | `'left' \| 'center' \| 'right'` | `'left'` |
| clearable | 是否显示清除按钮 | `boolean` | `true` |
| prefixIcon | 前缀图标 | `string` | - |
| prefixImage | 前缀图片 | `string` | - |
| suffixIcon | 后缀图标 | `string` | - |
| suffixImage | 后缀图片 | `string` | - |
| disableDecimal | 禁用小数（数字模式） | `boolean` | `false` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值变化时触发 | `(value: string \| number)` |
| input | 输入时触发 | `(value: string \| number)` |
| blur | 失焦时触发 | `(value: string \| number)` |
| clear | 清除时触发 | - |
| change | 区间值变化时触发 | `({ min, max })` |

#### 示例

```vue
<!-- 普通文本输入 -->
<lc-input v-model="formData.name" placeholder="请输入姓名" />

<!-- 搜索框 -->
<lc-input v-model="keyword" mode="search" placeholder="搜索内容" />

<!-- 数字输入 -->
<lc-input v-model="formData.age" mode="number" placeholder="请输入年龄" />

<!-- 区间输入 -->
<lc-input 
  v-model:minValue="formData.minPrice" 
  v-model:maxValue="formData.maxPrice" 
  mode="range"
  minPlaceholder="最低价"
  maxPlaceholder="最高价"
/>

<!-- 带图标 -->
<lc-input 
  v-model="formData.phone" 
  prefixIcon="phone" 
  suffixIcon="checkmarkempty"
/>
```

---

### LcSelect 选择器

支持列表和树形结构的选择器组件，支持搜索、可编辑等功能。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值 | `any` | - |
| list / options | 选项数据 | `any[]` | `[]` |
| mode | 选择模式 | `'list' \| 'tree'` | `'list'` |
| editable | 是否可编辑 | `boolean` | `false` |
| filterable | 是否可搜索 | `boolean` | `false` |
| showClose | 是否显示清除按钮 | `boolean` | `false` |
| showArrow | 是否显示箭头 | `boolean` | `true` |
| emitMode | 返回值模式 | `'value' \| 'object' \| 'both'` | `'value'` |
| labelField | 标签字段名 | `string` | `'text'` |
| valueField | 值字段名 | `string` | `'id'` |
| placeholder | 占位文本 | `string` | `'请选择'` |
| align | 文本对齐 | `'left' \| 'center' \| 'right'` | `'left'` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值变化时触发 | `(value: any)` |
| change | 选择变化时触发 | `(item: any)` |
| blur | 失焦时触发 | - |

#### 示例

```vue
<!-- 普通列表选择 -->
<lc-select 
  v-model="formData.city" 
  :list="cityList" 
  placeholder="请选择城市"
/>

<!-- 树形选择 -->
<lc-select 
  v-model="formData.department" 
  :list="departmentTree" 
  mode="tree"
  placeholder="请选择部门"
/>

<!-- 可搜索 -->
<lc-select 
  v-model="formData.product" 
  :list="productList" 
  filterable
  placeholder="搜索产品"
/>

<!-- 可编辑 -->
<lc-select 
  v-model="formData.tag" 
  :list="tagList" 
  editable
  placeholder="输入或选择标签"
/>

<script setup>
const cityList = [
  { id: 1, text: '北京' },
  { id: 2, text: '上海' },
  { id: 3, text: '广州' }
]

const departmentTree = [
  {
    id: 1,
    text: '技术部',
    children: [
      { id: 11, text: '前端组' },
      { id: 12, text: '后端组' }
    ]
  }
]
</script>
```

---

### LcDatepicker 日期选择器

支持单日期和日期范围选择的日期选择器组件。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值（开始日期） | `string` | - |
| endValue | 结束日期（范围模式） | `string` | - |
| mode | 选择模式 | `'single' \| 'range'` | `'single'` |
| type | 日期类型 | `'year' \| 'month' \| 'date' \| 'datetime'` | `'date'` |
| placeholder | 占位文本 | `string` | `'请选择日期'` |
| startPlaceholder | 开始日期占位文本 | `string` | `'开始日期'` |
| endPlaceholder | 结束日期占位文本 | `string` | `'结束日期'` |
| customClass | 自定义类名 | `string` | `''` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 开始日期变化 | `(value: string)` |
| update:endValue | 结束日期变化 | `(value: string)` |
| change | 日期变化时触发 | `({ start, end })` |

#### 示例

```vue
<!-- 单日期选择 -->
<lc-datepicker 
  v-model="formData.birthday" 
  placeholder="请选择生日"
/>

<!-- 日期范围选择 -->
<lc-datepicker 
  v-model="formData.startDate" 
  v-model:endValue="formData.endDate"
  mode="range"
  startPlaceholder="开始日期"
  endPlaceholder="结束日期"
/>
```

---

### LcTextarea 多行文本框

多行文本输入组件，支持自动高度。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值 | `string` | - |
| placeholder | 占位文本 | `string` | `'请输入内容...'` |
| clearable | 是否显示清除按钮 | `boolean` | `true` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值变化时触发 | `(value: string)` |
| input | 输入时触发 | `(value: string)` |
| blur | 失焦时触发 | - |

#### 示例

```vue
<lc-textarea 
  v-model="formData.description" 
  placeholder="请输入描述信息"
/>
```

---

### LcCheckbox 复选框

单个复选框组件。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值 | `boolean \| number` | - |
| label | 标签文本 | `string` | - |
| activeValue | 选中时的值 | `any` | `1` |
| inactiveValue | 未选中时的值 | `any` | `0` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值变化时触发 | `(value: any)` |
| change | 状态变化时触发 | `(value: any)` |

#### 示例

```vue
<lc-checkbox 
  v-model="formData.agree" 
  label="我已阅读并同意用户协议"
  :activeValue="true"
  :inactiveValue="false"
/>
```

---

### LcRadio 单选框

单选框组组件。

#### Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 绑定值 | `any` | - |
| options | 选项数据 | `any[]` | `[]` |
| disabled | 是否禁用 | `boolean` | `false` |
| labelField | 标签字段名 | `string` | `'label'` |
| valueField | 值字段名 | `string` | `'value'` |

#### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:modelValue | 值变化时触发 | `(value: any)` |
| change | 选择变化时触发 | `(value: any)` |

#### 示例

```vue
<lc-radio 
  v-model="formData.gender" 
  :options="genderOptions"
/>

<script setup>
const genderOptions = [
  { label: '男', value: 1 },
  { label: '女', value: 2 }
]
</script>
```

---

## 🎨 主题定制

组件库使用 CSS 变量进行主题定制，你可以在项目中覆盖这些变量：

```css
/* 在 App.vue 或全局样式文件中 */
:root {
  --lc-primary-color: #3b77ff;           /* 主题色 */
  --lc-text-main: #000000d9;             /* 主文本颜色 */
  --lc-text-label: #727A8E;              /* 标签文本颜色 */
  --lc-text-placeholder: #abb1be;        /* 占位文本颜色 */
  --lc-text-error: #FB2526;              /* 错误文本颜色 */
  --lc-border-color: #f1f4f8;            /* 边框颜色 */
  --lc-border-color-divider: #f2f2f2;    /* 分割线颜色 */
  --lc-bg-grey: #f8f9fb;                 /* 灰色背景 */
  --lc-font-size-label: 28rpx;           /* 标签字号 */
  --lc-font-size-input: 28rpx;           /* 输入框字号 */
}
```

## 📝 表单校验

### 校验规则

支持以下校验规则：

```javascript
const rules = {
  username: [
    { required: true, message: '用户名不能为空' },
    { pattern: /^[a-zA-Z0-9_]{4,16}$/, message: '用户名格式不正确' }
  ],
  age: [
    { 
      validator: (value) => {
        if (value < 18) return '年龄必须大于18岁'
        return true
      }
    }
  ]
}
```

### 校验规则类型

| 规则 | 说明 | 类型 |
|------|------|------|
| required | 必填校验 | `boolean` |
| message | 错误提示信息 | `string` |
| pattern | 正则表达式校验 | `RegExp` |
| validator | 自定义校验函数 | `(value, model) => boolean \| string` |

## 🌍 支持环境

- ✅ 微信小程序
- ✅ H5
- ✅ App (iOS/Android)
- ✅ 支付宝小程序
- ✅ 百度小程序
- ✅ 字节跳动小程序
- ✅ QQ 小程序

## 📦 完整示例

```vue
<template>
  <view class="page">
    <lc-form 
      ref="formRef" 
      :model="formData" 
      :rules="rules"
      @finish="onFinish"
      @finishFailed="onFinishFailed"
    >
      <!-- 用户名 -->
      <lc-form-item label="用户名" prop="username" required>
        <lc-input 
          v-model="formData.username" 
          placeholder="请输入用户名"
          prefixIcon="person"
        />
      </lc-form-item>

      <!-- 密码 -->
      <lc-form-item label="密码" prop="password" required>
        <lc-input 
          v-model="formData.password" 
          type="password"
          placeholder="请输入密码"
          prefixIcon="locked"
        />
      </lc-form-item>

      <!-- 性别 -->
      <lc-form-item label="性别" prop="gender" layout="horizontal">
        <lc-radio 
          v-model="formData.gender" 
          :options="genderOptions"
        />
      </lc-form-item>

      <!-- 城市 -->
      <lc-form-item label="所在城市" prop="city">
        <lc-select 
          v-model="formData.city" 
          :list="cityList"
          filterable
          placeholder="请选择城市"
        />
      </lc-form-item>

      <!-- 生日 -->
      <lc-form-item label="生日" prop="birthday">
        <lc-datepicker 
          v-model="formData.birthday" 
          placeholder="请选择生日"
        />
      </lc-form-item>

      <!-- 价格区间 -->
      <lc-form-item label="价格区间" prop="priceRange">
        <lc-input 
          v-model:minValue="formData.minPrice" 
          v-model:maxValue="formData.maxPrice"
          mode="range"
        />
      </lc-form-item>

      <!-- 个人简介 -->
      <lc-form-item label="个人简介" prop="bio">
        <lc-textarea 
          v-model="formData.bio" 
          placeholder="请输入个人简介"
        />
      </lc-form-item>

      <!-- 同意协议 -->
      <lc-form-item prop="agree">
        <lc-checkbox 
          v-model="formData.agree" 
          label="我已阅读并同意用户协议"
          :activeValue="true"
          :inactiveValue="false"
        />
      </lc-form-item>

      <!-- 提交按钮 -->
      <view class="submit-btn" @tap="handleSubmit">
        提交
      </view>
    </lc-form>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const formRef = ref()

const formData = ref({
  username: '',
  password: '',
  gender: 1,
  city: '',
  birthday: '',
  minPrice: '',
  maxPrice: '',
  bio: '',
  agree: false
})

const rules = {
  username: [
    { required: true, message: '用户名不能为空' },
    { pattern: /^[a-zA-Z0-9_]{4,16}$/, message: '用户名为4-16位字母数字下划线' }
  ],
  password: [
    { required: true, message: '密码不能为空' },
    { 
      validator: (value) => {
        if (value.length < 6) return '密码长度不能少于6位'
        return true
      }
    }
  ],
  city: [
    { required: true, message: '请选择城市' }
  ],
  agree: [
    {
      validator: (value) => {
        if (!value) return '请先同意用户协议'
        return true
      }
    }
  ]
}

const genderOptions = [
  { label: '男', value: 1 },
  { label: '女', value: 2 }
]

const cityList = [
  { id: 1, text: '北京' },
  { id: 2, text: '上海' },
  { id: 3, text: '广州' },
  { id: 4, text: '深圳' }
]

const handleSubmit = async () => {
  await formRef.value.submit()
}

const onFinish = (values) => {
  console.log('表单提交成功：', values)
  uni.showToast({
    title: '提交成功',
    icon: 'success'
  })
}

const onFinishFailed = (errors) => {
  console.log('表单校验失败：', errors)
  uni.showToast({
    title: errors[0].message,
    icon: 'none'
  })
}
</script>

<style lang="scss" scoped>
.page {
  padding: 32rpx;
}

.submit-btn {
  margin-top: 60rpx;
  height: 88rpx;
  background: var(--lc-primary-color);
  color: #fff;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}
</style>
```

## 📄 License

ISC

## 👨‍💻 Author

codeboy

---

如有问题或建议，欢迎提交 Issue 或 PR！
