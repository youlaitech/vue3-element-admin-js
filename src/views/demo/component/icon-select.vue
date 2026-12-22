<!-- 图标选择器示例 -->
<template>
  <div class="page-container">
    <el-button
      class="demo-source"
      tag="a"
      href="https://gitee.com/youlaiorg/vue3-element-admin/blob/master/src/views/demo/component/icon-select.vue"
      target="_blank"
      rel="noopener noreferrer"
      link
      type="info"
      size="small"
    >
      <el-icon class="demo-source__icon"><Link /></el-icon>
      示例源码
    </el-button>
    <IconSelect v-model="iconName" />
  </div>
</template>

<script setup>
defineOptions({
  name: "DemoIconSelect",
});
// element-plus 图标格式以 el-icon-开头
const iconName = ref("el-icon-edit");

// 本地 SVG 图标格式为 src/assets/icons 下的文件名，不需要 svg 后缀
</script>

<style lang="scss" scoped>
.demo-source {
  margin-bottom: 40px;
}

.demo-source__icon {
  margin-right: 4px;
}
</style>
