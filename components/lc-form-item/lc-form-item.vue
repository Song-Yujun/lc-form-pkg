<!-- D:\LCKD\yjj\lc-form-pkg\components\lc-form-item\lc-form-item.vue -->
<template>
	<view class="lc-form-item" :class="[`layout-${layout}`, variant ? `variant-${variant}` : '', { 'is-error': !!errorMsg }, customClass]" :style="[customStyle]">
		<view class="lc-label-area" v-if="label">
			<text class="lc-label">{{ label }}</text>
			<text v-if="isRequired" class="lc-required">*</text>
		</view>

		<view class="lc-content-area">
			<view class="lc-slot-container">
				<slot></slot>
			</view>
			<view v-if="errorMsg" class="lc-error-msg">{{ errorMsg }}</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { inject, ref, onMounted, computed, provide } from "vue";

interface Props {
	label?: string;
	prop?: string;
	required?: boolean;
	layout?: "vertical" | "horizontal";
	variant?: "underline" | "none";
	customClass?: string;
	customStyle?: Record<string, any> | string;
}

const props = withDefaults(defineProps<Props>(), {
	layout: "vertical",
	variant: "underline",
	customClass: "",
	customStyle: () => ({}),
});

// --- 核心改动：向子组件声明当前处于 FormItem 环境 ---
provide("lcFormItemContext", {
	insideFormItem: true,
	layout: props.layout,
});

const formContext: any = inject("lcFormContext", null);
const errorMsg = ref("");

const isRequired = computed(() => {
	if (props.required) return true;
	if (formContext?.rules && props.prop) {
		const rules = formContext.rules[props.prop];
		return Array.isArray(rules) && rules.some((r: any) => r.required);
	}
	return false;
});

const validate = () => {
	if (!props.prop || !formContext) return true;
	const value = formContext.model[props.prop];
	const rules = formContext.rules?.[props.prop];
	if (rules && Array.isArray(rules)) {
		for (const rule of rules) {
			if (rule.required && (value === "" || value === null || value === undefined)) {
				errorMsg.value = rule.message || `${props.label}不能为空`;
				return errorMsg.value;
			}
			if (rule.pattern && !rule.pattern.test(value)) {
				errorMsg.value = rule.message || `${props.label}格式不正确`;
				return errorMsg.value;
			}
		}
	}
	errorMsg.value = "";
	return true;
};

onMounted(() => {
	if (props.prop) formContext?.registerField({ prop: props.prop, validate });
});
</script>

<style lang="scss" scoped>
@import "../../styles/vars.css";
.lc-form-item {
	display: flex;
	box-sizing: border-box;
	position: relative;
	width: 100%;
	padding: 24rpx 0;
	transition: all 0.2s;
	&.variant-underline {
		border-bottom: 1rpx solid var(--lc-border-color-divider, #f2f2f2);
	}
	&.layout-horizontal {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		.lc-label-area {
			margin-bottom: 0;
			margin-right: 24rpx;
			flex-shrink: 0;
		}
		.lc-content-area {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: flex-end;
		}
		.lc-slot-container {
			width: 100%;
		}
	}
	&.layout-vertical {
		flex-direction: column;
		.lc-label-area {
			margin-bottom: 16rpx;
		}
		.lc-content-area {
			width: 100%;
		}
	}
	.lc-label {
		font-size: 30rpx;
		color: var(--lc-text-main, #000000d9);
		line-height: 1.4;
	}
	.lc-required {
		color: var(--lc-text-error, #fb2526);
		margin-left: 6rpx;
		font-weight: bold;
	}
	.lc-content-area {
		position: relative;
		min-height: 40rpx;
	}
	.lc-error-msg {
		font-size: 22rpx;
		color: var(--lc-text-error, #ff4d4f);
		margin-top: 8rpx;
		text-align: left;
		width: 100%;
	}
}
</style>
