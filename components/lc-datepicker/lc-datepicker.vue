<template>
	<view class="lc-date-wrapper" :class="[customClass]">
		<!-- 单日期模式 -->
		<view v-if="mode === 'single'" class="lc-date-single" @tap="openCalendar('start')">
			<view class="lc-trigger-box">
				<text :class="{ 'has-val': modelValue }">{{ modelValue ? formatDisplay(modelValue) : placeholder }}</text>
				<uni-icons type="calendar" size="16" color="#abb1be" />
			</view>
		</view>

		<!-- 范围模式：回归双盒子布局 -->
		<view v-else class="lc-date-range">
			<view class="lc-range-item" @tap="openCalendar('start')">
				<text :class="{ 'has-val': modelValue }">{{ modelValue ? formatDisplay(modelValue) : startPlaceholder }}</text>
			</view>
			<text class="lc-range-sep">—</text>
			<view class="lc-range-item" @tap="openCalendar('end')">
				<text :class="{ 'has-val': endValue }">{{ endValue ? formatDisplay(endValue) : endPlaceholder }}</text>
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
import { ref } from 'vue';
import CalendarPanel from './CalendarPanel.vue';

interface Props {
	modelValue?: string | null;
	endValue?: string | null;
	mode?: 'single' | 'range';
	type?: 'year' | 'month' | 'date' | 'datetime';
	placeholder?: string;
	startPlaceholder?: string;
	endPlaceholder?: string;
	customClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
	mode: 'single',
	type: 'date',
	placeholder: '请选择日期',
	startPlaceholder: '开始日期',
	endPlaceholder: '结束日期'
});

const emit = defineEmits(['update:modelValue', 'update:endValue', 'change']);
const visible = ref(false);

function openCalendar(type?: 'start' | 'end') { 
	visible.value = true; 
}
function handleConfirm(res: any) {
	visible.value = false;
	emit('update:modelValue', res.start);
	if (props.mode === 'range') emit('update:endValue', res.end);
	emit('change', res);
}
function formatDisplay(val: string) { return val ? val.replace(/-/g, '/') : ''; }
</script>

<style lang="scss" scoped>
.lc-date-wrapper { width: 100%; }
.lc-trigger-box, .lc-range-item {
	display: flex; align-items: center; justify-content: center;
	background: #f5f6f8; border-radius: 8rpx; height: 80rpx; padding: 0 20rpx;
	text { font-size: 28rpx; color: #abb1be; }
	.has-val { color: #333; }
}
.lc-date-single .lc-trigger-box { justify-content: space-between; }
.lc-date-range {
	display: flex; align-items: center; justify-content: space-between; gap: 12rpx;
	.lc-range-item { flex: 1; }
	.lc-range-sep { color: #c9cdd4; font-size: 24rpx; }
}
</style>