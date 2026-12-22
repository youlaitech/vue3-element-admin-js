<template>
  <div>
    <SearchForm ref="searchFormRef" :model="params" @search="handleQuery" @reset="handleResetQuery">
      <el-form-item label="关键字" prop="keywords">
        <el-input v-model="params.keywords" placeholder="任务名称" clearable />
      </el-form-item>
    </SearchForm>

    <el-card ref="tableWrapperRef" class="page-content page-content--flush" shadow="never">
      <TableToolbar :loading="loading" @refresh="fetchData" @toggle-fullscreen="toggleFullscreen" />

      <div class="page-table-wrapper">
        <el-table
          v-loading="loading"
          highlight-current-row
          :data="list"
          class="page-table"
          border
          height="100%"
        >
          <!-- 流程名称为主列：各流程首节点名相近（部门主管审批），流程名称才是区分项 -->
          <el-table-column
            label="流程名称"
            prop="processName"
            min-width="140"
            show-overflow-tooltip
          />
          <el-table-column label="任务名称" prop="name" min-width="140" show-overflow-tooltip />
          <el-table-column
            label="流程实例ID"
            prop="processInstanceId"
            min-width="200"
            show-overflow-tooltip
          />
          <el-table-column label="办理时间" prop="endTime" width="170" align="center" />
          <el-table-column label="处理意见" prop="comment" min-width="160" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.comment || "-" }}
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" align="center" width="90">
            <template #default="scope">
              <el-button
                type="primary"
                link
                size="small"
                @click.stop="handleDetail(scope.row.processInstanceId)"
              >
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <Pagination
        v-if="total > 0"
        v-model:current-page="params.pageNum"
        v-model:page-size="params.pageSize"
        :total="total"
        @change="fetchData"
      />
    </el-card>

    <!-- 实例详情抽屉：表单数据 / 审批流程（走向+记录融合）/ 流程图 -->
    <InstanceDetailDrawer ref="detailDrawerRef" />
  </div>
</template>

<script setup>
import { useFullscreen } from "@vueuse/core";
import WorkflowAPI from "@/api/workflow";
import { usePageTable } from "@/composables";
defineOptions({
  name: "CompletedTasksTab",
});
const tableWrapperRef = ref(null);
const { toggle: toggleFullscreen } = useFullscreen(tableWrapperRef);
const searchFormRef = ref();
const { loading, list, total, params, fetchData, handleQuery, handleResetQuery } = usePageTable({
  initialParams: {
    pageNum: 1,
    pageSize: 10,
    keywords: "",
  },
  request: WorkflowAPI.task.getDonePage,
  onBeforeReset: () => searchFormRef.value?.resetFields(),
});
/**
 * 暴露刷新能力：审批中心页签切换时父组件调用
 */
defineExpose({ fetchData });
// 实例详情抽屉
const detailDrawerRef = ref();
/**
 * 打开实例详情抽屉
 *
 * @param instanceId 流程实例 ID
 */
function handleDetail(instanceId) {
  detailDrawerRef.value?.open(instanceId);
}
onMounted(() => {
  void handleQuery();
});
</script>
