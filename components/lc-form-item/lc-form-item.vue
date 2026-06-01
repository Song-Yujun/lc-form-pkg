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
import { computed, inject, onBeforeUnmount, onMounted, provide, ref, watch } from "vue";

interface FormRule {
	required?: boolean;
	pattern?: RegExp;
	message?: string;
	validator?: (...args: any[]) => any;
}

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

const formContext: any = inject("lcFormContext", null);
const errorMsg = ref("");
const initialValue = ref<any>(undefined);

const cloneValue = (value: any) => {
	if (value === undefined) return undefined;
	try {
		return JSON.parse(JSON.stringify(value));
	} catch {
		return value;
	}
};

const getFieldValue = () => {
	if (!props.prop || !formContext?.model) return undefined;
	return formContext.model[props.prop];
};

const normalizeRules = (): FormRule[] => {
	if (!props.prop || !formContext?.rules) return [];
	const rules = formContext.rules[props.prop];
	if (!rules) return [];
	return Array.isArray(rules) ? rules : [rules];
};

const clearValidate = () => {
	errorMsg.value = "";
};

const isRequired = computed(() => {
	if (props.required) return true;
	return normalizeRules().some((rule) => rule.required);
});

const runValidator = async (rule: FormRule, value: any) => {
	if (!rule.validator) return "";

	let result: any;
	if (rule.validator.length >= 3) {
		result = await rule.validator(rule, value, formContext.model);
	} else if (rule.validator.length === 2) {
		result = await rule.validator(value, formContext.model);
	} else {
		result = await rule.validator(value);
	}

	if (result === true || result === undefined) return "";
	if (result === false) return rule.message || `${props.label || props.prop}校验未通过`;
	if (typeof result === "string") return result;
	if (result instanceof Error) return result.message;
	return rule.message || `${props.label || props.prop}校验未通过`;
};

const validate = async () => {
	if (!props.prop || !formContext) return true;

	const value = getFieldValue();
	const rules = normalizeRules();

	for (const rule of rules) {
		if (rule.required && (value === "" || value === null || value === undefined)) {
			errorMsg.value = rule.message || `${props.label || props.prop}不能为空`;
			return errorMsg.value;
		}

		if (rule.pattern && value !== "" && value !== null && value !== undefined && !rule.pattern.test(String(value))) {
			errorMsg.value = rule.message || `${props.label || props.prop}格式不正确`;
			return errorMsg.value;
		}

		const validatorMessage = await runValidator(rule, value);
		if (validatorMessage) {
			errorMsg.value = validatorMessage;
			return errorMsg.value;
		}
	}

	clearValidate();
	return true;
};

const resetField = () => {
	if (!props.prop || !formContext?.model) return;
	formContext.model[props.prop] = cloneValue(initialValue.value);
	clearValidate();
};

provide("lcFormItemContext", {
	insideFormItem: true,
	layout: props.layout,
	clearValidate,
	validate,
});

watch(
	() => getFieldValue(),
	() => {
		if (errorMsg.value) clearValidate();
	},
);

onMounted(() => {
	initialValue.value = cloneValue(getFieldValue());
	if (!props.prop) return;
	formContext?.registerField({
		prop: props.prop,
		validate,
		clearValidate,
		resetField,
	});
});

onBeforeUnmount(() => {
	formContext?.unregisterField?.(props.prop);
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
