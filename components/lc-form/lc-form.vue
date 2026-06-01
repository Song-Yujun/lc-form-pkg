<template>
	<view class="lc-form" :class="[customClass]" :style="[customStyle]">
		<slot></slot>
	</view>
</template>

<script setup lang="ts">
import { provide } from "vue";

interface Props {
	model: Record<string, any>;
	rules?: Record<string, any>;
	customClass?: string;
	customStyle?: Record<string, any> | string;
}

interface FormField {
	prop: string;
	validate: () => Promise<true | string> | true | string;
	clearValidate?: () => void;
	resetField?: () => void;
}

const props = withDefaults(defineProps<Props>(), {
	model: () => ({}),
	rules: () => ({}),
	customClass: "",
	customStyle: () => ({}),
});

const emit = defineEmits<{
	(e: "finish", values: Record<string, any>): void;
	(e: "finishFailed", errors: any[]): void;
}>();

const fieldMap = new Map<string, FormField>();

const registerField = (field: FormField) => {
	if (!field?.prop) return;
	fieldMap.set(field.prop, field);
};

const unregisterField = (prop?: string) => {
	if (!prop) return;
	fieldMap.delete(prop);
};

provide("lcFormContext", {
	model: props.model,
	rules: props.rules,
	registerField,
	unregisterField,
});

const getFields = (propsList?: string | string[]) => {
	if (!propsList) return Array.from(fieldMap.values());

	const propArray = Array.isArray(propsList) ? propsList : [propsList];
	return propArray.map((prop) => fieldMap.get(prop)).filter(Boolean) as FormField[];
};

const runValidate = async (fields: FormField[]) => {
	const errors: any[] = [];

	for (const field of fields) {
		const result = await field.validate();
		if (result !== true) {
			errors.push({
				prop: field.prop,
				message: result,
				errorMessage: result,
			});
		}
	}

	if (errors.length) {
		return Promise.reject(errors);
	}

	return true;
};

const validate = async () => runValidate(getFields());

const validateField = async (propsList: string | string[]) => runValidate(getFields(propsList));

const clearValidate = (propsList?: string | string[]) => {
	getFields(propsList).forEach((field) => field.clearValidate?.());
};

const resetFields = (propsList?: string | string[]) => {
	getFields(propsList).forEach((field) => field.resetField?.());
};

const submit = async () => {
	try {
		await validate();
		const values = JSON.parse(JSON.stringify(props.model));
		emit("finish", values);
		return values;
	} catch (errors: any) {
		emit("finishFailed", errors || []);
		return Promise.reject(errors);
	}
};

defineExpose({
	validate,
	validateField,
	clearValidate,
	resetFields,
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
