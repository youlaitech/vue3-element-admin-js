<template>
  <div ref="tableSelectRef" class="table-select" :style="{ width }">
    <el-popover
      :visible="popoverVisible"
      :width="popoverWidth"
      placement="bottom-end"
      v-bind="selectConfig.popover"
      @show="handleShow"
    >
      <template #reference>
        <div @click="popoverVisible = !popoverVisible">
          <slot>
            <el-input
              class="table-select__reference"
              :model-value="text"
              :readonly="true"
              :placeholder="placeholder"
            >
              <template #suffix>
                <el-icon
                  :style="{
                    transform: popoverVisible ? 'rotate(180deg)' : 'rotate(0)',
                    transition: 'transform .5s',
                  }"
                >
                  <ArrowDown />
                </el-icon>
              </template>
            </el-input>
          </slot>
        </div>
      </template>

      <div class="table-select">
        <el-form ref="formRef" :model="queryParams" :inline="true">
          <template v-for="item in selectConfig.formItems" :key="item.prop">
            <el-form-item :label="item.label" :prop="item.prop">
              <template v-if="item.type === 'select'">
                <el-select v-model="queryParams[item.prop]" v-bind="item.attrs">
                  <template v-for="option in item.options" :key="option.value">
                    <el-option :label="option.label" :value="option.value" />
                  </template>
                </el-select>
              </template>

              <template v-else-if="item.type === 'tree-select'">
                <el-tree-select v-model="queryParams[item.prop]" v-bind="item.attrs" />
              </template>

              <template v-else-if="item.type === 'date-picker'">
                <el-date-picker v-model="queryParams[item.prop]" v-bind="item.attrs" />
              </template>

              <template v-else>
                <template v-if="item.attrs?.type === 'number'">
                  <el-input
                    v-model.number="queryParams[item.prop]"
                    v-bind="item.attrs"
                    @keyup.enter="handleQuery"
                  />
                </template>
                <template v-else>
                  <el-input
                    v-model="queryParams[item.prop]"
                    v-bind="item.attrs"
                    @keyup.enter="handleQuery"
                  />
                </template>
              </template>
            </el-form-item>
          </template>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleQuery">搜索</el-button>
            <el-button :icon="Refresh" @click="handleResetQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="pageData"
          :border="true"
          :max-height="250"
          :row-key="pk"
          :highlight-current-row="true"
          :class="{ 'table-select--single': !isMultiple }"
          @select="handleSelect"
          @select-all="handleSelectAll"
        >
          <template v-for="col in tableColumns" :key="col.prop">
            <template v-if="col.cellType === 'custom'">
              <el-table-column v-bind="col">
                <template #default="scope">
                  <slot :name="col.slotName ?? col.prop" :prop="col.prop" v-bind="scope" />
                </template>
              </el-table-column>
            </template>

            <template v-else>
              <el-table-column v-bind="col" />
            </template>
          </template>
        </el-table>

        <Pagination
          v-if="total > 0"
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :total="total"
          @change="fetchData"
        />
        <div class="table-select__actions">
          <el-button type="primary" size="small" @click="handleConfirm">
            {{ confirmText }}
          </el-button>
          <el-button size="small" @click="handleClear">清空</el-button>
          <el-button size="small" @click="handleClose">关闭</el-button>
        </div>
      </div>
    </el-popover>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed } from "vue";
import { useResizeObserver } from "@vueuse/core";
import { usePageTable } from "@/composables/usePageTable";
const props = defineProps({
  selectConfig: { type: Object, required: true },
  text: { type: String, default: "" },
});
const emit = defineEmits(["confirmClick"]);
const pk = props.selectConfig.pk ?? "id";
const isMultiple = props.selectConfig.multiple === true;
const width = props.selectConfig.width ?? "100%";
const placeholder = props.selectConfig.placeholder ?? "请选择";
const popoverVisible = ref(false);
const tableSelectRef = ref();
const popoverWidth = ref(width);
useResizeObserver(tableSelectRef, (entries) => {
  popoverWidth.value = `${entries[0].contentRect.width}px`;
});
const formRef = ref();
const initialParams = { pageNum: 1, pageSize: 10 };
for (const item of props.selectConfig.formItems) {
  initialParams[item.prop] = item.initialValue ?? "";
}
// 请求使用独立快照，避免查询适配器修改正在编辑的表单。
const {
  params: queryParams,
  list: pageData,
  total,
  loading,
  fetchData,
  handleQuery,
  handleResetQuery,
} = usePageTable({
  initialParams,
  request: (query) => props.selectConfig.indexAction(query),
  onBeforeReset: () => formRef.value?.resetFields(),
});
const tableRef = ref();
const tableColumns = computed(() =>
  props.selectConfig.tableColumns.map((column) =>
    column.type === "selection" ? { ...column, reserveSelection: true } : column,
  ),
);
const selectedItems = shallowRef([]);
const confirmText = computed(() => {
  return selectedItems.value.length > 0 ? `已选${selectedItems.value.length}条` : "请选择";
});
// 单选复用选择列，勾选新行时清除跨页保留的旧选项。
function handleSelect(selection) {
  if (isMultiple || selection.length === 0) {
    selectedItems.value = selection;
  } else {
    selectedItems.value = [selection[selection.length - 1]];
    tableRef.value?.clearSelection();
    tableRef.value?.toggleRowSelection(selectedItems.value[0], true);
    tableRef.value?.setCurrentRow(selectedItems.value[0]);
  }
}
function handleSelectAll(selection) {
  if (isMultiple) {
    selectedItems.value = selection;
  }
}
const initialized = ref(false);
async function handleShow() {
  if (initialized.value || loading.value) return;
  await fetchData();
  initialized.value = true;
}
function handleConfirm() {
  if (selectedItems.value.length === 0) {
    ElMessage.error("请选择数据");
    return;
  }
  popoverVisible.value = false;
  emit("confirmClick", selectedItems.value);
}
function handleClear() {
  tableRef.value?.clearSelection();
  selectedItems.value = [];
}
function handleClose() {
  popoverVisible.value = false;
}
</script>

<style lang="scss" scoped>
.table-select__reference :deep(.el-input__wrapper),
.table-select__reference :deep(.el-input__inner) {
  cursor: pointer;
}

.table-select__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}
// 隐藏全选按钮
.table-select--single :deep(.el-table__header th.el-table__cell:nth-child(1) .el-checkbox) {
  visibility: hidden;
}
</style>
