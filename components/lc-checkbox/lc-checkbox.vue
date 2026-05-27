<template>
	<view class="lc-checkbox-wrapper" @tap="toggle">
		<text v-if="label" class="lc-checkbox-label">{{ label }}</text>
		<view class="lc-checkbox-box" :class="{ checked: isChecked }">
			<!-- 优化：使用更纤细的图标或调整大小 -->
			<uni-icons v-if="isChecked" type="checkmarkempty" size="14" color="#fff"></uni-icons>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Props {
	modelValue?: boolean | number;
	label?: string;
	activeValue?: any;
	inactiveValue?: any;
}
const props = withDefaults(defineProps<Props>(), {
	activeValue: 1,
	inactiveValue: 0,
});

const emit = defineEmits<{
	(e: "update:modelValue", val: any): void;
	(e: "change", val: any): void;
}>();

const isChecked = computed(() => props.modelValue === props.activeValue);
const toggle = () => {
	const nextVal = isChecked.value ? props.inactiveValue : props.activeValue;
	emit("update:modelValue", nextVal);
	emit("change", nextVal);
};
</script>

<style lang="scss" scoped>
.lc-checkbox-wrapper {
	display: flex; align-items: center; flex-shrink: 0; white-space: nowrap;
	
	.lc-checkbox-label { 
		font-size: 28rpx; color: #64748b; margin-right: 16rpx; 
	}

	.lc-checkbox-box {
		width: 32rpx; height: 32rpx; 
		border: 3rpx solid #dcdfe6;
		border-radius: 8rpx;
		display: flex; align-items: center; justify-content: center; 
		transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
		background-color: #fff;
		
		&.checked { 
			background-color: var(--lc-primary-color); 
			border-color: var(--lc-primary-color);
		}
		
		&:active {
			transform: scale(0.9); // 点击瞬间缩小反馈
		}
	}
}
</style>