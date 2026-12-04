<template>
  <div class="left-charts">
    <!-- 车辆实时状态 -->
    <RealTimeStatus />

    <!-- 车辆分布 -->
    <VehicleDistribution />

    <!-- 区域运营 -->
    <RegionalOperation />
  </div>
</template>
<script setup>
defineOptions({ name: "LeftCharts" });
</script>
