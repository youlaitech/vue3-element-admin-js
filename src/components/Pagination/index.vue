<template>
  <el-scrollbar>
    <div :class="{ 'is-hidden': hidden }" class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :background="background"
        :layout="layout"
        :page-sizes="pageSizes"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </el-scrollbar>
</template>

<script setup>
/**
 * 分页组件：数据总条数、每页条数与布局
 */
const props = defineProps({
  /** 数据总条数 */
  total: {
    type: Number,
    default: 0,
  },
  /** 每页条数选项，默认 [10, 20, 50, 100] */
  pageSizes: {
    type: Array,
    default() {
      return [10, 20, 50, 100];
    },
  },
  /** 分页布局，控制显示哪些子组件及其顺序 */
  layout: {
    type: String,
    default: "total, sizes, prev, pager, next, jumper",
  },
  /** 是否为分页按钮添加背景色 */
  background: {
    type: Boolean,
    default: true,
  },
  /** 是否隐藏整个分页条 */
  hidden: {
    type: Boolean,
    default: false,
  },
});

/**
 * 页码或每页条数变化时回传
 */
const emit = defineEmits(["pagination"]);
/**
 * 当前页码，双向绑定到父组件的 page
 */
const currentPage = defineModel("page", {
  type: Number,
  default: 1,
});

/**
 * 每页条数，双向绑定到父组件的 limit
 */
const pageSize = defineModel("limit", {
  type: Number,
  default: 10,
});
// 数据总量变化后，若当前页超出最后一页，则回退到最后一页
watch(
  () => props.total,
  (newVal) => {
    const lastPage = Math.ceil(newVal / pageSize.value);
    if (newVal > 0 && currentPage.value > lastPage) {
      currentPage.value = lastPage;
      emit("pagination");
    }
  },
);
/**
 * 切换每页条数时回到第一页，并触发分页请求
 */
function handleSizeChange() {
  currentPage.value = 1;
  emit("pagination");
}

/**
 * 切换页码时触发分页请求
 */
function handleCurrentChange() {
  emit("pagination");
}
</script>

<style lang="scss" scoped>
.pagination-container {
  display: flex;
  padding-top: 14px;

  // 右对齐用自动外边距：内容宽于容器时溢出到右侧，外层 el-scrollbar 才能横向滚动
  .el-pagination {
    margin-left: auto;
  }
}

.pagination-container.is-hidden {
  display: none;
}
</style>
