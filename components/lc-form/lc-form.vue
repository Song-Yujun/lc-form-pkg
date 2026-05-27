<template>
	<view class="lc-form" :class="[customClass]" :style="[customStyle]">
		<slot></slot>
	</view>
</template>

<script setup lang="ts">
import { provide } from "vue";

interface Props {
	model: Record<string, any>; // 表单数据对象
	rules?: Record<string, any>; // 校验规则
	customClass?: string; // 外部自定义类名
	customStyle?: Record<string, any> | string; // 外部自定义样式
}

const props = withDefaults(defineProps<Props>(), {
	model: () => ({}),
	rules: () => ({}),
	customClass: "",
	customStyle: () => ({}),
});

/**
 * 定义事件
 * finish: 校验通过时触发，传递 model
 * finishFailed: 校验失败时触发，传递错误信息
 */
const emit = defineEmits<{
	(e: "finish", values: Record<string, any>): void;
	(e: "finishFailed", errors: any[]): void;
}>();

// 收集所有子项的校验方法
const fields: any[] = [];
const registerField = (field: any) => fields.push(field);

// 向下提供表单上下文
provide("lcFormContext", {
	model: props.model,
	rules: props.rules,
	registerField,
});

/**
 * 核心逻辑：执行校验
 * 返回 true 或 错误数组
 */
const validate = async () => {
	let isPass = true;
	const errors: any[] = [];

	for (const field of fields) {
		const result = await field.validate();
		if (result !== true) {
			isPass = false;
			errors.push({
				prop: field.prop,
				message: result,
			});
		}
	}
	return isPass ? true : errors;
};

/**
 * 【新增】统一提交方法
 * 供外部调用，例如 formRef.value.submit()
 */
const submit = async () => {
	const result = await validate();
	if (result === true) {
		// 校验通过，抛出 finish 事件，带上当前最新的数据
		emit("finish", JSON.parse(JSON.stringify(props.model)));
	} else {
		// 校验失败，抛出失败事件
		emit("finishFailed", result);
	}
};

// 暴露属性和方法给父组件
defineExpose({
	validate,
	submit,
});
</script>

<style lang="scss">
@import "../../styles/vars.css";
.lc-form {
	width: 100%;
	box-sizing: border-box;
}
</style>
