<template>
	<view class="lc-date-wrapper" :class="[customClass]">
		<view
			v-if="mode === 'single'"
			class="lc-date-single"
			:class="{ disabled }"
			:style="[mergedWrapperStyle]"
			@tap="openCalendar"
		>
			<view class="lc-trigger-box">
				<text class="lc-date-text" :class="{ 'has-val': !!modelValue }" :style="currentTextStyle(modelValue)">
					{{ modelValue ? formatDisplay(modelValue) : placeholder }}
				</text>
				<uni-icons v-if="suffixIcon" :type="suffixIcon" :size="iconSize" :color="iconColor" />
			</view>
		</view>

		<view v-else class="lc-date-range" :style="[mergedWrapperStyle]">
			<view class="lc-range-item" :class="{ disabled }" @tap="openCalendar">
				<text class="lc-date-text" :class="{ 'has-val': !!modelValue }" :style="currentTextStyle(modelValue)">
					{{ modelValue ? formatDisplay(modelValue) : startPlaceholder }}
				</text>
			</view>
			<text class="lc-range-sep">—</text>
			<view class="lc-range-item" :class="{ disabled }" @tap="openCalendar">
				<text class="lc-date-text" :class="{ 'has-val': !!endValue }" :style="currentTextStyle(endValue)">
					{{ endValue ? formatDisplay(endValue) : endPlaceholder }}
				</text>
			</view>
		</view>

		<CalendarPanel
			:visible="visible"
			:type="type"
			:range-mode="mode === 'range'"
			:init-start="modelValue"
			:init-end="endValue"
			@cancel="visible = false"
			@confirm="handleConfirm"
		/>
	</view>
</template>

<script setup lang="ts">
import { computed, type CSSProperties, ref } from "vue";
import CalendarPanel from "./CalendarPanel.vue";

interface Props {
	modelValue?: string | null;
	endValue?: string | null;
	mode?: "single" | "range";
	type?: "year" | "month" | "date" | "datetime";
	placeholder?: string;
	startPlaceholder?: string;
	endPlaceholder?: string;
	customClass?: string;
	customStyle?: Record<string, any> | string;
	valueColor?: string;
	placeholderColor?: string;
	disabledColor?: string;
	iconColor?: string;
	suffixIcon?: string;
	iconSize?: string | number;
	disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	mode: "single",
	type: "date",
	placeholder: "请选择日期",
	startPlaceholder: "开始日期",
	endPlaceholder: "结束日期",
	customClass: "",
	customStyle: () => ({}),
	valueColor: "var(--lc-text-main, #000000BF)",
	placeholderColor: "var(--lc-text-placeholder, #00000040)",
	disabledColor: "var(--lc-text-disabled, #727A8E)",
	iconColor: "#999999",
	suffixIcon: "right",
	iconSize: 16,
	disabled: false,
});

const emit = defineEmits(["update:modelValue", "update:endValue", "change"]);
const visible = ref(false);

const mergedWrapperStyle = computed(() => props.customStyle);

function currentTextStyle(value?: string | null): CSSProperties {
	return {
		color: props.disabled ? props.disabledColor : value ? props.valueColor : props.placeholderColor,
	};
}

function openCalendar() {
	if (props.disabled) return;
	visible.value = true;
}

function handleConfirm(res: any) {
	visible.value = false;
	emit("update:modelValue", res.start);
	if (props.mode === "range") emit("update:endValue", res.end);
	emit("change", res);
}

function formatDisplay(val: string) {
	return val ? val.replace(/-/g, "/") : "";
}
</script>

<style lang="scss" scoped>
.lc-date-wrapper {
	width: 100%;
}

.lc-trigger-box {
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: transparent;
	border-radius: 0;
	min-height: 50rpx;
	padding: 0;
	box-sizing: border-box;

	text {
		font-size: 28rpx;
		line-height: 1.5;
		color: var(--lc-text-placeholder, #00000040);
	}

	.has-val {
		color: var(--lc-text-main, #000000BF);
	}

	&.disabled {
		color: var(--lc-text-disabled, #727A8E);
	}
}

.lc-date-text {
	flex: 1;
	min-width: 0;
	word-break: break-all;
}

.lc-date-single {
	width: 100%;

	.lc-trigger-box {
		justify-content: space-between;
	}
}

.lc-date-range {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;

	.lc-range-item {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #f5f6f8;
		border-radius: 8rpx;
		height: 80rpx;
		padding: 0 20rpx;
		box-sizing: border-box;

		text {
			font-size: 28rpx;
			line-height: 1.5;
			text-align: center;
		}

		&.disabled {
			opacity: 0.9;
		}
	}

	.lc-range-sep {
		color: #c9cdd4;
		font-size: 24rpx;
		flex-shrink: 0;
	}
}
</style>
