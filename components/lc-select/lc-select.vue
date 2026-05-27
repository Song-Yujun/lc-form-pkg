<!-- D:\LCKD\yjj\uniapp-cli项目\src\components\CommonForm\Select\TreePicker.vue -->
<template>
	<view class="lc-select-container" :class="[customClass]">
		<!-- 1. 触发区域 -->
		<view class="lc-select-trigger" :style="[mergedTriggerStyle]" @tap="handleTriggerTap">
			<view class="lc-select-content" :style="{ justifyContent: contentJustify }">
				<!-- 可编辑模式 -->
				<input v-if="editable" class="lc-native-input" v-model="inputValue" :placeholder="placeholder" placeholder-class="lc-placeholder" :style="{ textAlign: align }" @input="onTyping" @focus="onInputFocus" @blur="onInputBlur" />
				<!-- 普通展示模式 -->
				<view v-else class="lc-display-text ellipsis" :style="{ justifyContent: contentJustify }">
					<text v-if="displayText" class="val" :style="{ textAlign: align }">{{ displayText }}</text>
					<text v-else class="placeholder" :style="{ textAlign: align }">{{ placeholder }}</text>
				</view>
			</view>

			<!-- 右侧图标组：固定布局防止闪烁 -->
			<view class="lc-icon-group" v-if="showArrow || (showClose && modelValue)">
				<uni-icons v-if="showClose && modelValue" type="clear" size="18" color="#cbd5e1" class="icon-item" @tap.stop="onClear"></uni-icons>
				<uni-icons v-if="showArrow" :type="isOpen ? 'down' : 'right'" size="14" color="#bbbbbb" class="arrow-icon icon-item"></uni-icons>
			</view>
		</view>

		<view v-if="isOpen" class="lc-select-mask" @tap="closeDropdown" @touchmove.stop.prevent></view>

		<view v-if="isOpen" class="lc-select-dropdown" :class="[isAbove ? 'place-above' : 'place-below']" :style="[dropdownStyle]" @touchmove.stop.prevent>
			<view v-if="filterable && !editable" class="lc-inner-search" @tap.stop>
				<uni-icons type="search" size="18" color="#94a3b8"></uni-icons>
				<input class="lc-search-field" v-model="searchKeyword" :placeholder="'搜索' + placeholder" />
			</view>
			<scroll-view scroll-y class="lc-scroll-area" :style="{ maxHeight: (filterable && !editable ? dynamicMaxHeight - 55 : dynamicMaxHeight) + 'px' }" @tap.stop>
				<view class="lc-list-wrap">
					<view v-for="item in finalDisplayList" v-show="item._visible" :key="item[valueField]" class="lc-item-row" :class="{ 'is-active': isSelected(item) }" :style="{ paddingLeft: (mode === 'tree' ? item._level * 32 + 30 : 30) + 'rpx' }" @tap.stop="onNodeClick(item)">
						<view v-if="mode === 'tree'" class="lc-tree-icon" @tap.stop="toggleExpand(item)">
							<uni-icons v-if="item.children?.length" :type="item._expanded ? 'bottom' : 'right'" size="12" :color="isSelected(item) ? '#3366FF' : '#abb1be'"></uni-icons>
						</view>
						<view class="lc-item-content">
							<text class="lc-label-text">{{ item[labelField] }}</text>
							<uni-icons v-if="isSelected(item)" type="checkmarkempty" size="18" color="#3366FF"></uni-icons>
						</view>
					</view>
					<view v-if="noResult" class="lc-no-data">无匹配数据</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref, computed, getCurrentInstance, watch, onBeforeUnmount } from "vue";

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
	align?: "left" | "right" | "center";
	customStyle?: Record<string, any>;
	customClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
	list: () => [],
	options: undefined,
	mode: "list",
	editable: false,
	filterable: false,
	showClose: false,
	showArrow: true,
	emitMode: "value",
	labelField: "text",
	valueField: "id",
	placeholder: "请选择",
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

const mergedTriggerStyle = computed(() => ({ minHeight: "50rpx", ...props.customStyle }));
const dropdownStyle = computed(() => ({
	left: dropdownPos.value.left + "px",
	width: dropdownPos.value.width + "px",
	...(isAbove.value ? { bottom: dropdownPos.value.bottom + "px" } : { top: dropdownPos.value.top + "px" }),
}));

watch(
	() => props.modelValue,
	(v) => {
		if (!v && v !== 0) {
			inputValue.value = "";
			return;
		}
		const val = props.emitMode === "object" ? (v as any)?.[props.valueField] : v;
		const target = flattenedList.value.find((n) => String(n[props.valueField]) === String(val));
		inputValue.value = target ? target[props.labelField] : String(v);
	},
	{ immediate: true },
);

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
	const nodeVal = node[props.valueField];
	if (val !== undefined && nodeVal !== undefined && val !== null && nodeVal !== null) {
		return String(val) === String(nodeVal);
	}
	return false;
};

const dynamicMaxHeight = ref(400); // 默认最大高度（单位px）

const openDropdown = () => {
	const query = uni.createSelectorQuery().in(instance);
	query.select(".lc-select-container").boundingClientRect();
	query.select(".lc-select-trigger").boundingClientRect();

	query.exec((res) => {
		if (!res || !res[0]) return;

		const [containerRect, triggerRect] = res;
		const sys = uni.getSystemInfoSync();
		const offset = uni.upx2px(24);
		const safeMargin = 30; // 距离屏幕边缘的安全距离

		// 1. 计算下方和上方剩余的空间
		const spaceBelow = sys.windowHeight - triggerRect.bottom - offset - safeMargin;
		const spaceAbove = triggerRect.top - safeMargin;

		// 2. 智能判断方向：如果下面空间不够 (小于250px) 且上面空间更宽敞，就往上弹
		if (spaceBelow < 250 && spaceAbove > spaceBelow) {
			isAbove.value = true;
			// 往上弹时，最大高度不能超过上方的空间，且最高不超过 400px
			dynamicMaxHeight.value = Math.min(spaceAbove, 400);

			dropdownPos.value = {
				top: 0, // 往上弹时 top 就不重要了，由 bottom 定位
				left: containerRect.left,
				width: containerRect.width,
				bottom: sys.windowHeight - triggerRect.top + 4, // 距离底部的距离
			};
		} else {
			isAbove.value = false;
			// 往下弹时，最大高度不能超过下方的空间，且最高不超过 400px
			dynamicMaxHeight.value = Math.min(spaceBelow, 400);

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
	setTimeout(() => {
		closeDropdown();
		emit("blur");
	}, 200);
};
const onNodeClick = (node: any) => {
	let res: any;
	if (props.emitMode === "object") res = node;
	else if (props.emitMode === "both") res = { value: node[props.valueField], label: node[props.labelField] };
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
		color: #333;
		background: transparent;
	}
	.lc-display-text {
		width: 100%;
		display: flex;
		align-items: center;
		.val {
			font-size: 28rpx;
			color: #333;
		}
		.placeholder {
			color: #727a8e;
			font-size: 28rpx;
		}
	}
	/* 图标组容器：固定对齐 */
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
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 1999;
	background: transparent;
}
.lc-select-dropdown {
	position: fixed;
	z-index: 3001;
	background: #fff;
	border-radius: 12rpx;
	/* 增加更有层次感的阴影 */
	box-shadow: 0 12rpx 48rpx rgba(0, 0, 0, 0.15);
	border: 1rpx solid #eeeeee;
	overflow: hidden;

	/* 进场动画 */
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
			color: #3366ff;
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
