<template>
	<!-- 1. 最外层容器：绑定自定义类名和动态焦点状态 -->
	<view class="lc-input-wrapper" :class="[`mode-${mode}`, customClass, { 'is-focused': isFocused || isMinFocused || isMaxFocused }]" :style="[containerStyle]">
		<!-- 2. 前缀区域 (默认图标 -> 自定义图片 -> 插槽) -->
		<view v-if="hasPrefix" class="lc-adornment lc-prefix">
			<slot name="prefix">
				<uni-icons v-if="(mode === 'search' || prefixIcon) && !prefixImage" :type="prefixIcon || 'search'" :size="iconSize" :color="iconColor" />
				<image v-if="prefixImage" :src="prefixImage" class="side-image" mode="aspectFit" />
			</slot>
		</view>

		<!-- 3. 内容区域 -->
		<view class="lc-input-content">
			<!-- A. 非区间模式 (text, number, search) -->
			<template v-if="mode !== 'range'">
				<input class="lc-native-input" :type="inputType" :value="modelValue" :password="type === 'password'" :placeholder="isFocused ? '' : placeholder" placeholder-class="lc-placeholder" :style="{ textAlign: align }" @input="onInput" @focus="isFocused = true" @blur="onBlur" @confirm="$emit('confirm')" />
				<!-- 一键清除图标 -->
				<view v-if="clearable && modelValue && isFocused" class="lc-clear-icon" @mousedown.prevent @tap.stop="onClear">
					<uni-icons type="clear" :size="iconSize" color="#cbd5e1"></uni-icons>
				</view>
			</template>

			<!-- B. 区间模式 (range) -->
			<view v-else class="lc-range-group">
				<input class="lc-native-input lc-range-item" type="digit" :value="minValue ?? ''" :placeholder="isMinFocused ? '' : minPlaceholder" placeholder-class="lc-placeholder" @input="onInputMin" @focus="isMinFocused = true" @blur="onBlurMin" />
				<text class="lc-range-sep">—</text>
				<input class="lc-native-input lc-range-item" type="digit" :value="maxValue ?? ''" :placeholder="isMaxFocused ? '' : maxPlaceholder" placeholder-class="lc-placeholder" @input="onInputMax" @focus="isMaxFocused = true" @blur="onBlurMax" />
			</view>
		</view>

		<!-- 4. 后缀区域 -->
		<view v-if="hasSuffix" class="lc-adornment lc-suffix">
			<slot name="suffix">
				<uni-icons v-if="suffixIcon" :type="suffixIcon" :size="iconSize" :color="iconColor" />
				<image v-if="suffixImage" :src="suffixImage" class="side-image" mode="aspectFit" />
			</slot>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref, computed, useSlots } from "vue";

interface Props {
	modelValue?: string | number | null;
	minValue?: string | number | null;
	maxValue?: string | number | null;
	mode?: "text" | "number" | "range" | "search";
	type?: string;
	placeholder?: string;
	minPlaceholder?: string;
	maxPlaceholder?: string;
	align?: "left" | "center" | "right";
	clearable?: boolean;
	prefixIcon?: string;
	prefixImage?: string;
	suffixIcon?: string;
	suffixImage?: string;
	iconSize?: number;
	iconColor?: string;
	bgColor?: string;
	radius?: string;
	height?: string;
	disableDecimal?: boolean;
	customStyle?: Record<string, any>;
	customClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
	mode: "text",
	placeholder: "请输入",
	minPlaceholder: "最小值",
	maxPlaceholder: "最大值",
	align: "left",
	clearable: true,
	iconSize: 18,
	iconColor: "#94a3b8",
	disableDecimal: false,
	customStyle: () => ({}),
	customClass: "",
});

const emit = defineEmits<{
	(e: "update:modelValue", val: string | number | null): void;
	(e: "update:minValue", val: string | number | null): void;
	(e: "update:maxValue", val: string | number | null): void;
	(e: "input", val: any): void;
	(e: "blur", val: any): void;
	(e: "confirm"): void;
	(e: "change", val: { min: string | number | null; max: string | number | null }): void;
	(e: "clear"): void;
}>();

// --- 状态控制 ---
const isFocused = ref(false);
const isMinFocused = ref(false);
const isMaxFocused = ref(false);

const slots = useSlots();
const hasPrefix = computed(() => !!(props.prefixIcon || props.prefixImage || props.mode === "search" || slots.prefix));
const hasSuffix = computed(() => !!(props.suffixIcon || props.suffixImage || slots.suffix));

const inputType = computed(() => {
	if (props.mode === "number" || props.mode === "range") return "digit";
	return props.type || "text";
});

/**
 * 容器样式计算
 * 只有在没有 customClass 且 mode="search" 时才应用默认的药丸形状背景
 */
const containerStyle = computed(() => {
	const style: any = { ...props.customStyle };
	if (props.mode === "search" && !props.customClass) {
		style.backgroundColor = props.bgColor || "#f5f7fa";
		style.borderRadius = props.radius || "100rpx";
		style.height = props.height || "72rpx";
		style.padding = "0 30rpx";
	}
	return style;
});

// --- 逻辑处理 ---
function parseNum(val: string): string | null {
	const trimmed = val.trim();
	if (!trimmed) return null;
	return props.disableDecimal ? trimmed.replace(/[^0-9]/g, "") : trimmed;
}

const onInput = (e: any) => {
	const val = e.detail.value;
	emit("update:modelValue", val);
	emit("input", val);
};

const onBlur = (e: any) => {
	setTimeout(() => {
		isFocused.value = false;
		emit("blur", e.detail.value);
	}, 150);
};

const onClear = () => {
	emit("update:modelValue", "");
	emit("clear");
};

const onInputMin = (e: any) => emit("update:minValue", parseNum(e.detail.value));
const onBlurMin = (e: any) => {
	isMinFocused.value = false;
	const val = parseNum(e.detail.value);
	emit("update:minValue", val); // 顺便把单个更新也发了
	emit("change", { min: val, max: props.maxValue ?? null });
};
const onInputMax = (e: any) => emit("update:maxValue", parseNum(e.detail.value));
const onBlurMax = (e: any) => {
	isMaxFocused.value = false;
	const val = parseNum(e.detail.value);
	emit("update:maxValue", val); // 顺便把单个更新也发了
	emit("change", { min: props.minValue ?? null, max: val });
};
</script>

<style lang="scss" scoped>
.lc-input-wrapper {
	width: 100%;
	display: flex;
	align-items: center;
	box-sizing: border-box;
	transition: all 0.2s;
	position: relative;

	.lc-input-content {
		flex: 1;
		display: flex;
		align-items: center;
		height: 100%;
	}

	.lc-native-input {
		flex: 1;
		height: 100%;
		font-size: 28rpx;
		color: #1a1a1a;
		background: transparent;
	}

	.lc-range-group {
		display: flex;
		align-items: center;
		width: 100%;
		gap: 12rpx;

		.lc-range-item {
			flex: 1;
			background-color: #f5f6f8;
			height: 72rpx;
			border-radius: 8rpx;
			text-align: center;
			font-size: 26rpx;
		}

		.lc-range-sep {
			color: #c9cdd4;
			font-size: 24rpx;
			flex-shrink: 0;
		}
	}

	.lc-adornment {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.side-image {
		width: 32rpx;
		height: 32rpx;
	}

	.lc-clear-icon {
		padding: 0 10rpx;
		display: flex;
		align-items: center;
	}
}

/* 微信小程序/App端 placeholder 样式 */
:deep(.lc-placeholder) {
	color: #727a8e;
	font-size: 28rpx;
	text-align: inherit; // 继承父级(input)的对齐方式
}

/* 搜索模式下的间距微调 */
.mode-search {
	.lc-native-input {
		margin: 0 16rpx;
	}
}
</style>
