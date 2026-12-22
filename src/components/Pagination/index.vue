<template>
  <el-scrollbar v-if="!compact">
    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        background
        layout="total, sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </el-scrollbar>
  <el-pagination
    v-else
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    background
    layout="prev, pager, next"
    :pager-count="5"
    size="small"
    :total="total"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script setup>
const props = defineProps({
  total: { type: Number, default: 0 },
  compact: { type: Boolean, default: false },
});
const emit = defineEmits(["change"]);
const currentPage = defineModel("currentPage", { type: Number, default: 1 });
const pageSize = defineModel("pageSize", { type: Number, default: 10 });
// 数据总量变化后，若当前页超出最后一页，则回退到最后一页
watch(
  () => props.total,
  (newVal) => {
    const lastPage = Math.ceil(newVal / pageSize.value);
    if (newVal > 0 && currentPage.value > lastPage) {
      currentPage.value = lastPage;
      emit("change");
    }
  },
);
let sizeChanging = false;
/**
 * 切换每页条数时回到第一页，并触发分页请求
 */
function handleSizeChange() {
  sizeChanging = true;
  currentPage.value = 1;
  emit("change");
  void nextTick(() => {
    sizeChanging = false;
  });
}
/**
 * 切换页码时触发分页请求；每页条数变化夹紧当前页产生的事件不重复请求
 */
function handleCurrentChange() {
  if (sizeChanging) return;
  emit("change");
}
</script>

<style lang="scss" scoped>
.pagination {
  display: flex;
  padding-top: 14px;

  // 右对齐用自动外边距：内容宽于容器时溢出到右侧，外层 el-scrollbar 才能横向滚动
  .el-pagination {
    margin-left: auto;
  }
}
</style>
