/**
 * 单选组件
 */
<template>
	<view class="lc-radio">
		<view v-for="(option, index) in options" :key="index" class="radio-item" @tap="handleSelect(option)">
			<view class="radio-icon" :class="{ checked: isChecked(option) }">
				<view v-if="isChecked(option)" class="radio-dot"></view>
			</view>
			<text class="radio-label">{{ getLabel(option) }}</text>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Props {
	modelValue?: any;
	options?: any[];
	disabled?: boolean;
	labelField?: string;
	valueField?: string;
}

const props = withDefaults(defineProps<Props>(), {
	options: () => [],
	disabled: false,
	labelField: "label",
	valueField: "value",
});

const emit = defineEmits<{
	"update:modelValue": [value: any];
	change: [value: any];
}>();

const getLabel = (option: any) => {
	return typeof option === "object" ? option[props.labelField] : option;
};

const getValue = (option: any) => {
	return typeof option === "object" ? option[props.valueField] : option;
};

const isChecked = (option: any) => {
	return getValue(option) === props.modelValue;
};

const handleSelect = (option: any) => {
	if (props.disabled) return;

	const value = getValue(option);
	emit("update:modelValue", value);
	emit("change", value);
};
</script>

<style lang="scss" scoped>
.lc-radio {
	display: flex;
	flex-wrap: wrap;
	gap: 32rpx;

	.radio-item {
		display: flex;
		align-items: center;
		cursor: pointer;

		.radio-icon {
			width: 32rpx;
			height: 32rpx;
			border: 2rpx solid #dcdfe6;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			transition: all 0.2s;

			&.checked {
				border-color: #3366ff;

				.radio-dot {
					width: 16rpx;
					height: 16rpx;
					background: #3366ff;
					border-radius: 50%;
				}
			}
		}

		.radio-label {
			margin-left: 12rpx;
			font-size: 28rpx;
			color: #333;
		}
	}
}
</style>
