import { computed, ref, watch } from "vue";
import { APP_PREFIX } from "@/constants";
import { Storage } from "@/utils/storage";
/**
 * 表格列显隐设置：列清单取自表格实例，隐藏状态持久化到本地存储
 *
 * 隐藏的列由页面用 v-if 卸载，卸载后仍保留在清单里以便重新勾选。
 */
export function useTableColumns(tableRef, storageKey) {
  const storageName = `${APP_PREFIX}:columns:${storageKey}`;
  const known = ref([]);
  const hiddenKeys = ref([]);
  const restored = ref(false);
  watch(
    () => tableRef.value?.columns,
    (columns) => {
      if (!columns) return;
      columns.forEach((column) => {
        if (column.type && column.type !== "default") return;
        const key = column.columnKey || column.property;
        if (!key) return;
        const existing = known.value.find((item) => item.key === key);
        if (existing) existing.label = column.label ?? existing.label;
        else known.value.push({ key, label: column.label ?? key });
      });
      // 首次读到列清单后再恢复隐藏状态，保证被隐藏的列也能出现在清单里
      if (!restored.value) {
        restored.value = true;
        hiddenKeys.value = Storage.get(storageName, [], (value) => Array.isArray(value));
      }
    },
    { immediate: true },
  );
  const columns = computed(() =>
    known.value.map((item) => ({ ...item, visible: !hiddenKeys.value.includes(item.key) })),
  );
  /**
   * 列是否显示
   */
  function isColumnVisible(key) {
    return !hiddenKeys.value.includes(key);
  }
  /**
   * 切换列显隐并写入本地存储
   */
  function setColumnVisible(key, visible) {
    const next = hiddenKeys.value.filter((item) => item !== key);
    if (!visible) next.push(key);
    hiddenKeys.value = next;
    Storage.set(storageName, next);
  }
  /**
   * 清空列设置，全部列恢复显示
   */
  function resetColumns() {
    hiddenKeys.value = [];
    Storage.remove(storageName);
  }
  return { columns, isColumnVisible, setColumnVisible, resetColumns };
}
