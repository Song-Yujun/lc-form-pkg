<template>
	<view class="lc-textarea-wrapper" :class="[customClass]" :style="[customStyle]">
		<textarea
			class="lc-native-textarea"
			:value="modelValue"
			:placeholder="placeholder"
			:placeholder-style="placeholderStyleText"
			:disabled="disabled"
			:maxlength="maxlength"
			:auto-height="autoHeight"
			:style="textareaStyle"
			@input="onInput"
			@focus="isFocused = true"
			@blur="onBlur"
		/>
		<view
			v-if="clearable && modelValue && isFocused && !disabled"
			class="lc-clear-icon"
			@mousedown.prevent
			@tap.stop="onClear"
		>
			<uni-icons type="clear" size="18" color="#cbd5e1"></uni-icons>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, ref, type CSSProperties } from "vue";

interface Props {
	modelValue?: string;
	placeholder?: string;
	clearable?: boolean;
	disabled?: boolean;
	autoHeight?: boolean;
	maxlength?: number;
	minHeight?: string | number;
	customClass?: string;
	customStyle?: Record<string, any>;
	valueColor?: string;
	placeholderColor?: string;
	disabledColor?: string;
}

const props = withDefaults(defineProps<Props>(), {
	modelValue: "",
	placeholder: "请输入内容...",
	clearable: true,
	disabled: false,
	autoHeight: true,
	maxlength: -1,
	minHeight: "100rpx",
	customClass: "",
	customStyle: () => ({}),
	valueColor: "var(--lc-text-main, #000000BF)",
	placeholderColor: "var(--lc-text-placeholder, #00000040)",
	disabledColor: "var(--lc-text-disabled, #727A8E)",
});

const emit = defineEmits<{
	(e: "update:modelValue", val: string): void;
	(e: "input", val: string): void;
	(e: "blur"): void;
	(e: "clear"): void;
}>();

const isFocused = ref(false);

const textareaStyle = computed<CSSProperties>(() => ({
	minHeight: typeof props.minHeight === "number" ? `${props.minHeight}rpx` : props.minHeight,
	color: props.disabled ? props.disabledColor : props.valueColor,
}));

const placeholderStyleText = computed(() => `color: ${props.placeholderColor}; font-size: 28rpx;`);

const onInput = (e: any) => {
	emit("update:modelValue", e.detail.value);
	emit("input", e.detail.value);
};

const onBlur = () => {
	setTimeout(() => {
		isFocused.value = false;
		emit("blur");
	}, 200);
};

const onClear = () => {
	emit("update:modelValue", "");
	emit("input", "");
	emit("clear");
};
</script>

<style lang="scss" scoped>
.lc-textarea-wrapper {
	width: 100%;
	display: flex;
	align-items: flex-start;
	padding: 10rpx 0;
	position: relative;

	.lc-native-textarea {
		flex: 1;
		width: 100%;
		font-size: 28rpx;
		line-height: 1.6;
		background: transparent;
	}

	.lc-clear-icon {
		padding: 0 10rpx;
		margin-top: 6rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10;

		&:active {
			opacity: 0.7;
		}
	}
}
</style>
