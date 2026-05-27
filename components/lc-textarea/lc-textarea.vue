<template>
	<view class="lc-textarea-wrapper">
		<textarea
			class="lc-native-textarea"
			:value="modelValue"
			:placeholder="placeholder"
			placeholder-class="lc-placeholder"
			auto-height
			@input="onInput"
			@focus="isFocused = true"
			@blur="onBlur"
		/>
		<!-- TextArea 清除按钮通常放在右下角或侧边 -->
		<view 
			v-if="clearable && modelValue && isFocused" 
			class="lc-clear-icon" 
			@mousedown.prevent 
			@tap.stop="onClear"
		>
			<uni-icons type="clear" size="18" color="#cbd5e1"></uni-icons>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref } from "vue";

interface Props {
	modelValue?: string;
	placeholder?: string;
	clearable?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
	placeholder: "请输入内容...",
	clearable: true,
});

const emit = defineEmits<{
	(e: "update:modelValue", val: string): void;
	(e: "input", val: string): void;
	(e: "blur"): void;
}>();

const isFocused = ref(false);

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
};
</script>

<style lang="scss" scoped>
.lc-textarea-wrapper {
	width: 100%;
	display: flex;
	align-items: flex-start; // 对齐顶部
	padding: 10rpx 0;
	position: relative;

	.lc-native-textarea {
		flex: 1;
		min-height: 100rpx;
		font-size: 28rpx;
		color: #000000d9;
		line-height: 1.6;
	}

	.lc-clear-icon {
		padding: 0 10rpx;
		margin-top: 6rpx; // 与第一行文字对齐
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10;
		&:active { opacity: 0.7; }
	}
}

:deep(.lc-placeholder) {
	color: #727a8e;
	font-size: 28rpx;
}
</style>