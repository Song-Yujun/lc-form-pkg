<!-- D:\LCKD\yjj\lc-form-pkg\components\lc-select\lc-select.vue -->
<template>
	<view class="lc-select-container" :class="[customClass]">
		<view class="lc-select-trigger" :style="[mergedTriggerStyle]" @tap="handleTriggerTap">
			<view class="lc-select-content" :style="{ justifyContent: contentJustify }">
				<input v-if="editable" class="lc-native-input" v-model="inputValue" :placeholder="placeholder" placeholder-class="lc-placeholder" :style="{ textAlign: align }" @input="onTyping" @focus="onInputFocus" @blur="onInputBlur" />
				<view v-else class="lc-display-text ellipsis" :style="{ justifyContent: contentJustify }">
					<text v-if="displayText" class="val" :style="{ textAlign: align }">{{ displayText }}</text>
					<text v-else class="placeholder" :style="{ textAlign: align }">{{ placeholder }}</text>
				</view>
			</view>
			<view class="lc-icon-group" v-if="showArrow || (showClose && modelValue)">
				<uni-icons v-if="showClose && modelValue" type="clear" size="18" color="#cbd5e1" class="icon-item" @tap.stop="onClear"></uni-icons>
				<uni-icons v-if="showArrow" :type="isOpen ? 'bottom' : 'right'" size="14" color="#999999" class="arrow-icon icon-item"></uni-icons>
			</view>
		</view>

		<view v-if="isOpen" class="lc-select-mask" @tap="closeDropdown" @touchmove.stop.prevent></view>

		<view v-if="isOpen" class="lc-select-dropdown" :class="[isAbove ? 'place-above' : 'place-below']" :style="[dropdownStyle, { maxHeight: dynamicMaxHeight + 'px' }]" @touchmove.stop.prevent>
			<view v-if="filterable && !editable" class="lc-inner-search" @tap.stop>
				<uni-icons type="search" size="18" color="#94a3b8"></uni-icons>
				<input class="lc-search-field" v-model="searchKeyword" :placeholder="'搜索' + placeholder" focus />
			</view>
			<scroll-view scroll-y class="lc-scroll-area" :style="{ maxHeight: (filterable && !editable ? dynamicMaxHeight - 55 : dynamicMaxHeight) + 'px' }" @tap.stop>
				<view class="lc-list-wrap">
					<view v-for="item in finalDisplayList" v-show="item._visible" :key="item[valueField]" class="lc-item-row" :class="{ 'is-active': isSelected(item) }" :style="{ paddingLeft: (mode === 'tree' ? item._level * 32 + 30 : 30) + 'rpx' }" @tap.stop="onNodeClick(item)">
						<view v-if="mode === 'tree'" class="lc-tree-icon" @tap.stop="toggleExpand(item)">
							<uni-icons v-if="item.children?.length" :type="item._expanded ? 'bottom' : 'right'" size="12" :color="isSelected(item) ? 'var(--lc-primary-color, #3366FF)' : '#abb1be'"></uni-icons>
						</view>
						<view class="lc-item-content">
							<text class="lc-label-text">{{ item[labelField] }}</text>
							<uni-icons v-if="isSelected(item)" type="checkmarkempty" size="18" color="var(--lc-primary-color, #3366FF)"></uni-icons>
						</view>
					</view>
					<view v-if="noResult" class="lc-no-data">无匹配数据</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref, computed, getCurrentInstance, watch, onBeforeUnmount, inject } from "vue";

interface Props {
	modelValue?: any;
	list?: any[];
	options?: any[];
	mode?: "list" | "tree";
	editable?: boolean;
	filterable?: boolean;
	showClose?: boolean;
	showArrow?: boolean;
	emitMode?: "value" | "object" | "both";
	labelField?: string;
	valueField?: string;
	placeholder?: string;
	displayLabel?: string;
	align?: "left" | "right" | "center";
	customStyle?: Record<string, any>;
	customClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
	list: () => [],
	mode: "list",
	editable: false,
	filterable: false,
	showClose: false,
	showArrow: true,
	emitMode: "value",
	labelField: "text",
	valueField: "id",
	placeholder: "请选择",
	displayLabel: "",
	align: "left",
	customStyle: () => ({}),
	customClass: "",
});

const emit = defineEmits(["update:modelValue", "change", "blur"]);
const instance = getCurrentInstance();
const isOpen = ref(false);
const isAbove = ref(false);
const dropdownPos = ref({ top: 0, left: 0, width: 0, bottom: 0 });
const expandedKeys = ref(new Set<string | number>());
const searchKeyword = ref("");
const inputValue = ref("");
const dynamicMaxHeight = ref(300);

// --- 核心改动：注入环境上下文 ---
const formItemContext = inject("lcFormItemContext", { insideFormItem: false });

const contentJustify = computed(() => {
	if (props.align === "right") return "flex-end";
	if (props.align === "center") return "center";
	return "flex-start";
});

const flattenedList = computed(() => {
	const source = props.options ?? props.list;
	const res: any[] = [];
	const traverse = (data: any[], level = 0) => {
		data.forEach((n) => {
			res.push({ ...n, _level: level, _expanded: expandedKeys.value.has(n[props.valueField]) });
			if (props.mode === "tree" && n.children?.length) traverse(n.children, level + 1);
		});
	};
	traverse(source);
	return res;
});

const finalDisplayList = computed(() => {
	const source = props.options ?? props.list;
	const kw = searchKeyword.value.trim().toLowerCase();
	if (!kw) {
		const visibleKeys = new Set();
		const check = (data: any[], parentVisible = true) => {
			data.forEach((n) => {
				if (parentVisible) visibleKeys.add(n[props.valueField]);
				if (n.children) check(n.children, parentVisible && expandedKeys.value.has(n[props.valueField]));
			});
		};
		check(source);
		return flattenedList.value.map((n) => ({ ...n, _visible: visibleKeys.has(n[props.valueField]) }));
	}
	return flattenedList.value.map((n) => ({ ...n, _visible: String(n[props.labelField]).toLowerCase().includes(kw), _expanded: true }));
});

const noResult = computed(() => finalDisplayList.value.filter((i) => i._visible).length === 0);
const displayText = computed(() => inputValue.value);

const getSelectedValue = (value: any) => {
	if (!value && value !== 0) return "";
	if (props.emitMode === "object") return value?.[props.valueField];
	return value;
};

const syncDisplayText = () => {
	const val = getSelectedValue(props.modelValue);
	if (!val && val !== 0) {
		inputValue.value = "";
		return;
	}

	const target = flattenedList.value.find((n) => String(n[props.valueField]) === String(val));
	inputValue.value = target ? String(target[props.labelField] ?? "") : props.displayLabel || "";
};

const mergedTriggerStyle = computed(() => ({ minHeight: "50rpx", ...props.customStyle }));
const dropdownStyle = computed(() => ({
	left: dropdownPos.value.left + "px",
	width: dropdownPos.value.width + "px",
	...(isAbove.value ? { bottom: dropdownPos.value.bottom + "px" } : { top: dropdownPos.value.top + "px" }),
}));

watch([() => props.modelValue, () => props.displayLabel, flattenedList], syncDisplayText, {
	immediate: true,
	deep: true,
});

const lockScroll = (lock: boolean) => {
	// #ifdef H5
	if (lock) document.body.style.setProperty("overflow", "hidden", "important");
	else document.body.style.setProperty("overflow", "");
	// #endif
};
watch(isOpen, (newVal) => lockScroll(newVal));
onBeforeUnmount(() => lockScroll(false));

const isSelected = (node: any) => {
	if (!props.modelValue || !node) return false;
	const val = props.emitMode === "object" ? props.modelValue[props.valueField] : props.modelValue;
	return String(val) === String(node[props.valueField]);
};

const openDropdown = () => {
	const query = uni.createSelectorQuery().in(instance);
	query.select(".lc-select-container").boundingClientRect();
	query.select(".lc-select-trigger").boundingClientRect();

	query.exec((res) => {
		if (!res || !res[0]) return;
		const [containerRect, triggerRect] = res;
		const sys = uni.getSystemInfoSync();
		const safeMargin = 30;

		// --- 智能偏移逻辑 ---
		// 如果在 FormItem 内部，偏移 24rpx；如果是独立使用（如通知筛选），偏移 0
		const offset = formItemContext.insideFormItem ? uni.upx2px(24) : 0;

		const spaceBelow = sys.windowHeight - triggerRect.bottom - offset - safeMargin;
		const spaceAbove = triggerRect.top - safeMargin;

		if (spaceBelow < 250 && spaceAbove > spaceBelow) {
			isAbove.value = true;
			dynamicMaxHeight.value = Math.min(spaceAbove, 300);
			dropdownPos.value = {
				top: 0,
				left: containerRect.left,
				width: containerRect.width,
				bottom: sys.windowHeight - triggerRect.top + 4,
			};
		} else {
			isAbove.value = false;
			dynamicMaxHeight.value = Math.min(spaceBelow, 300);
			dropdownPos.value = {
				top: triggerRect.bottom + offset + 4,
				left: containerRect.left,
				width: containerRect.width,
				bottom: 0,
			};
		}
		isOpen.value = true;
	});
};

const handleTriggerTap = () => {
	if (!props.editable) isOpen.value ? closeDropdown() : openDropdown();
};
const onInputFocus = () => {
	searchKeyword.value = "";
	openDropdown();
};
const onTyping = (e: any) => {
	const val = e.detail.value;
	searchKeyword.value = val;
	inputValue.value = val;
	emit("update:modelValue", val);
	if (!isOpen.value) openDropdown();
};
const onInputBlur = () => {
	setTimeout(() => closeDropdown(), 200);
};
const onNodeClick = (node: any) => {
	let res: any;
	if (props.emitMode === "object") res = node;
	else if (props.emitMode === "both") res = { [props.valueField]: node[props.valueField], [props.labelField]: node[props.labelField] };
	else res = node[props.valueField];
	emit("update:modelValue", res);
	emit("change", node);
	closeDropdown();
};
const onClear = () => {
	emit("update:modelValue", "");
	emit("change", null);
};
const toggleExpand = (n: any) => {
	const k = n[props.valueField];
	expandedKeys.value.has(k) ? expandedKeys.value.delete(k) : expandedKeys.value.add(k);
};
const closeDropdown = () => {
	isOpen.value = false;
	searchKeyword.value = "";
};
</script>

<style lang="scss" scoped>
@import "../../styles/vars.css";
.lc-select-container {
	width: 100%;
	position: relative;
}
.lc-select-trigger {
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-sizing: border-box;
	.lc-select-content {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
	}
	.lc-native-input {
		width: 100%;
		height: 100%;
		font-size: 28rpx;
		color: var(--lc-text-main, #333);
		background: transparent;
	}
	.lc-display-text {
		width: 100%;
		display: flex;
		align-items: center;
		.val {
			font-size: 28rpx;
			color: var(--lc-text-main, #333);
		}
		.placeholder {
			color: var(--lc-text-placeholder, #727a8e);
			font-size: 28rpx;
		}
	}
	.lc-icon-group {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		margin-left: 8rpx;
		flex-shrink: 0;
		.icon-item {
			margin-left: 6rpx;
		}
	}
}
.lc-select-mask {
	position: fixed;
	inset: 0;
	z-index: 2999;
	background: transparent;
}
.lc-select-dropdown {
	position: fixed;
	z-index: 3001;
	background: #fff;
	border-radius: 12rpx;
	box-shadow: 0 12rpx 48rpx rgba(0, 0, 0, 0.15);
	border: 1rpx solid #eeeeee;
	overflow: hidden;
	animation: fadeIn 0.2s ease-out;
	&.place-above {
		transform-origin: bottom;
		margin-top: -10rpx;
	}
	&.place-below {
		transform-origin: top;
	}
}
.lc-inner-search {
	display: flex;
	align-items: center;
	padding: 16rpx 24rpx;
	background: #f8f9fa;
	border-bottom: 1rpx solid #eeeeee;
	.lc-search-field {
		flex: 1;
		margin-left: 12rpx;
		font-size: 26rpx;
		height: 60rpx;
	}
}
.lc-item-row {
	display: flex;
	align-items: center;
	min-height: 80rpx;
	padding-right: 30rpx;
	border-bottom: 1rpx solid #fcfdfe;
	&:active {
		background: #f5f8ff;
	}
	&.is-active {
		background: #eff6ff;
		.lc-label-text {
			color: var(--lc-primary-color, #3366ff);
			font-weight: bold;
		}
	}
	.lc-tree-icon {
		width: 44rpx;
		height: 90rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.lc-item-content {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 28rpx;
		color: #334155;
	}
}
.lc-no-data {
	padding: 40rpx;
	text-align: center;
	color: #94a3b8;
	font-size: 24rpx;
}
.ellipsis {
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(10rpx);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
