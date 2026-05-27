<template>
	<!-- 
		绑定 layout, variant(风格), is-error, 以及外部传入的 customClass 
	-->
	<view 
		class="lc-form-item" 
		:class="[
			`layout-${layout}`, 
			variant ? `variant-${variant}` : '', 
			{ 'is-error': !!errorMsg }, 
			customClass
		]" 
		:style="[customStyle]"
	>
		<!-- Label 区域 -->
		<view class="lc-label-area" v-if="label">
			<text class="lc-label">{{ label }}</text>
			<text v-if="isRequired" class="lc-required">*</text>
		</view>

		<!-- 内容区域 -->
		<view class="lc-content-area">
			<view class="lc-slot-container">
				<slot></slot>
			</view>
			<!-- 错误信息提示 -->
			<view v-if="errorMsg" class="lc-error-msg">{{ errorMsg }}</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { inject, ref, onMounted, computed } from "vue";

interface Props {
	label?: string;
	prop?: string;           // 对应 model 中的 key，用于校验
	required?: boolean;      // 是否必填（显示红星）
	layout?: "vertical" | "horizontal"; // 布局：垂直或水平
	variant?: "underline" | "none";     // 风格：下划线或无
	customClass?: string;               // 外部自定义类名
	customStyle?: Record<string, any> | string; // 外部自定义样式
}

const props = withDefaults(defineProps<Props>(), {
	layout: "vertical",
	variant: "underline", // 默认开启下划线
	customClass: "",
	customStyle: () => ({}),
});

const formContext: any = inject("lcFormContext", null);
const errorMsg = ref("");

// 自动判断是否显示红星（如果 props 传了或 rules 里配置了 required）
const isRequired = computed(() => {
	if (props.required) return true;
	if (formContext?.rules && props.prop) {
		const rules = formContext.rules[props.prop];
		return Array.isArray(rules) && rules.some((r: any) => r.required);
	}
	return false;
});

/**
 * 校验方法：由 LcForm 调用
 */
const validate = () => {
	if (!props.prop || !formContext) return true;
	const value = formContext.model[props.prop];
	const rules = formContext.rules?.[props.prop];

	if (rules && Array.isArray(rules)) {
		for (const rule of rules) {
			// 必填校验
			if (rule.required && (value === "" || value === null || value === undefined)) {
				errorMsg.value = rule.message || `${props.label}不能为空`;
				return errorMsg.value;
			}
			// 正则校验
			if (rule.pattern && !rule.pattern.test(value)) {
				errorMsg.value = rule.message || `${props.label}格式不正确`;
				return errorMsg.value;
			}
			// 自定义校验函数
			if (rule.validator && typeof rule.validator === 'function') {
				const customRes = rule.validator(value, formContext.model);
				if (customRes !== true) {
					errorMsg.value = customRes || "校验未通过";
					return errorMsg.value;
				}
			}
		}
	}
	errorMsg.value = "";
	return true;
};

// 挂载时将校验方法注册到父组件 LcForm
onMounted(() => {
	if (props.prop) {
		formContext?.registerField({ 
			prop: props.prop, 
			validate 
		});
	}
});
</script>

<style lang="scss" scoped>
/* 引入变量定义 */
@import "../../styles/vars.css";

.lc-form-item {
	display: flex;
	box-sizing: border-box;
	position: relative;
	width: 100%;
	padding: 24rpx 0;
	transition: all 0.2s;

	/* --- 风格：下划线 --- */
	&.variant-underline {
		border-bottom: 1rpx solid var(--lc-border-color-divider, #f2f2f2);
	}

	/* --- 布局：水平 (Label左，内容右) --- */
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
			align-items: flex-end; // 内容默认靠右对齐
		}
		
		.lc-slot-container {
			width: 100%;
		}
	}

	/* --- 布局：垂直 (Label上，内容下) --- */
	&.layout-vertical {
		flex-direction: column;
		
		.lc-label-area {
			margin-bottom: 16rpx;
		}
		
		.lc-content-area {
			width: 100%;
		}
	}

	/* --- 元素样式 --- */
	.lc-label {
		font-size: 30rpx;
		color: var(--lc-text-main, #000000d9);
		line-height: 1.4;
	}

	.lc-required {
		color: var(--lc-text-error, #FB2526);
		margin-left: 6rpx;
		font-weight: bold;
	}

	.lc-content-area {
		position: relative;
		min-height: 40rpx;
	}

	.lc-slot-container {
		width: 100%;
	}

	.lc-error-msg {
		font-size: 22rpx;
		color: var(--lc-text-error, #ff4d4f);
		margin-top: 8rpx;
		text-align: left;
		width: 100%;
	}

	/* 错误状态下的样式微调 */
	&.is-error {
		.lc-label {
			color: var(--lc-text-error, #ff4d4f);
		}
	}
}
</style>