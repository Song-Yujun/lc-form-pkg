<template>
	<view v-if="visible" class="lc-cal-mask" @tap.self="$emit('cancel')">
		<view class="lc-cal-panel" @tap.stop>
			<!-- 头部 -->
			<view class="lc-cal-header">
				<view class="nav-btns">
					<view class="nav-btn" @tap="changeYear(-1)"><uni-icons type="left" size="18" color="#999" /></view>
					<view class="nav-btn" @tap="changeMonth(-1)"><uni-icons type="arrow-left" size="16" color="#ccc" /></view>
				</view>
				<view class="current-date">{{ viewYear }}年{{ viewMonth + 1 }}月</view>
				<view class="nav-btns">
					<view class="nav-btn" @tap="changeMonth(1)"><uni-icons type="arrow-right" size="16" color="#ccc" /></view>
					<view class="nav-btn" @tap="changeYear(1)"><uni-icons type="right" size="18" color="#999" /></view>
				</view>
			</view>

			<view class="lc-cal-weeks">
				<text v-for="w in ['日', '一', '二', '三', '四', '五', '六']" :key="w">{{ w }}</text>
			</view>

			<!-- 固定高度的网格 -->
			<view class="date-grid-wrapper">
				<view class="date-grid">
					<view v-for="(cell, i) in dateCells" :key="i" class="cell" :class="getCellClass(cell)" @tap="handleDateClick(cell)">
						<view class="range-bg" v-if="rangeMode"></view>
						<text class="text">{{ cell.day }}</text>
					</view>
				</view>
			</view>

			<!-- 底部按钮：使用系统蓝色 -->
			<view class="lc-cal-footer">
				<view class="btn cancel" @tap="$emit('cancel')">取消</view>
				<view class="btn confirm" :class="{ disabled: !isSelectionValid }" @tap="handleConfirm">确定</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

const props = defineProps<{
	visible: boolean;
	type: string;
	rangeMode: boolean;
	initStart: any;
	initEnd: any;
}>();
const emit = defineEmits(["confirm", "cancel"]);

const viewYear = ref(2026);
const viewMonth = ref(4);
const tempStart = ref<string | null>(null);
const tempEnd = ref<string | null>(null);

watch(
	() => props.visible,
	(v) => {
		if (v) {
			tempStart.value = props.initStart || null;
			tempEnd.value = props.initEnd || null;
			const d = new Date(tempStart.value || new Date());
			viewYear.value = d.getFullYear();
			viewMonth.value = d.getMonth();
		}
	},
);

// 核心：生成固定的 42 个格子 (6行 * 7列)
const dateCells = computed(() => {
	const cells = [];
	const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
	const lastDate = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();

	// 上个月填充
	const prevLastDate = new Date(viewYear.value, viewMonth.value, 0).getDate();
	for (let i = firstDay - 1; i >= 0; i--) {
		cells.push({ day: prevLastDate - i, date: "", type: "prev" });
	}
	// 本月
	for (let d = 1; d <= lastDate; d++) {
		const dateStr = `${viewYear.value}-${String(viewMonth.value + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
		cells.push({ day: d, date: dateStr, type: "current" });
	}
	// 下个月填充，补齐到 42 个
	const nextNeed = 42 - cells.length;
	for (let n = 1; n <= nextNeed; n++) {
		cells.push({ day: n, date: "", type: "next" });
	}
	return cells;
});

const isSelectionValid = computed(() => (props.rangeMode ? tempStart.value && tempEnd.value : tempStart.value));

const getCellClass = (cell: any) => {
	if (cell.type !== "current") return "not-current";
	const s = tempStart.value;
	const e = tempEnd.value;
	return {
		active: s === cell.date || e === cell.date,
		"in-range": s && e && cell.date > s && cell.date < e,
	};
};

const handleDateClick = (cell: any) => {
	if (cell.type !== "current") return;
	if (!props.rangeMode) {
		tempStart.value = cell.date;
	} else {
		if (!tempStart.value || (tempStart.value && tempEnd.value)) {
			tempStart.value = cell.date;
			tempEnd.value = null;
		} else {
			if (cell.date < tempStart.value) {
				tempStart.value = cell.date;
			} else {
				tempEnd.value = cell.date;
			}
		}
	}
};

const changeMonth = (s: number) => {
	viewMonth.value += s;
	if (viewMonth.value > 11) {
		viewMonth.value = 0;
		viewYear.value++;
	}
	if (viewMonth.value < 0) {
		viewMonth.value = 11;
		viewYear.value--;
	}
};
const changeYear = (s: number) => (viewYear.value += s);
const handleConfirm = () => isSelectionValid.value && emit("confirm", { start: tempStart.value, end: tempEnd.value });
</script>

<style lang="scss" scoped>
.lc-cal-mask {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 3000;
	display: flex;
	align-items: flex-end;
}
.lc-cal-panel {
	width: 100%;
	background: #fff;
	border-radius: 32rpx 32rpx 0 0;
	padding: 40rpx 32rpx 60rpx;
}
.lc-cal-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 30rpx;
	.current-date {
		font-size: 34rpx;
		font-weight: bold;
	}
	.nav-btns {
		display: flex;
		gap: 20rpx;
	}
}
.lc-cal-weeks {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	text {
		text-align: center;
		font-size: 24rpx;
		color: #999;
		padding: 20rpx 0;
	}
}
.date-grid-wrapper {
	height: 540rpx;
} // 固定高度：6行 * 90rpx
.date-grid {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	.cell {
		height: 90rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		font-size: 30rpx;
		&.not-current {
			color: #ccc;
		}
		&.active {
			color: #fff;
			z-index: 2;
			&::after {
				content: "";
				position: absolute;
				width: 70rpx;
				height: 70rpx;
				background: var(--lc-primary-color, #3b77ff);
				border-radius: 50%;
				z-index: -1;
			}
		}
		&.in-range {
			background: rgba(59, 119, 255, 0.08);
		}
	}
}
.lc-cal-footer {
	display: flex;
	gap: 24rpx;
	margin-top: 40rpx;
	.btn {
		flex: 1;
		height: 90rpx;
		border-radius: 45rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 30rpx;
		&.cancel {
			background: #f5f5f5;
			color: #666;
		}
		&.confirm {
			background: var(--lc-primary-color, #3b77ff);
			color: #fff;
			&.disabled {
				opacity: 0.3;
			}
		}
	}
}
</style>
