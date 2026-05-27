import type { App,Plugin } from "vue";
// 注意：路径和文件名必须和你侧边栏看到的完全一致
import LcForm from "./components/lc-form/lc-form.vue";
import LcFormItem from "./components/lc-form-item/lc-form-item.vue";
import LcInput from "./components/lc-input/lc-input.vue";
import LcSelect from "./components/lc-select/lc-select.vue";
import LcTextarea from "./components/lc-textarea/lc-textarea.vue";
import LcCheckbox from "./components/lc-checkbox/lc-checkbox.vue";
import LcRadio from "./components/lc-radio/lc-radio.vue";
import LcDatepicker from "./components/lc-datepicker/lc-datepicker.vue";

// 导出单个组件（供按需引入）
export { 
    LcForm, 
    LcFormItem, 
    LcInput, 
    LcSelect, 
    LcTextarea, 
    LcCheckbox, 
    LcRadio, 
    LcDatepicker 
};

const CommonForm: Plugin = {
    install(app: App) {
        app.component("lc-form", LcForm);
        app.component("lc-form-item", LcFormItem);
        app.component("lc-input", LcInput);
        app.component("lc-select", LcSelect);
        app.component("lc-textarea", LcTextarea);
        app.component("lc-checkbox", LcCheckbox);
        app.component("lc-radio", LcRadio);
        app.component("lc-datepicker", LcDatepicker);
    }
}

// 插件安装逻辑
export default CommonForm