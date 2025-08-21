/**
 * @file 多边形编辑
 * @author hedongran [https://github.com/hedongran]
 * @Description 多边形编辑
 *
 */
<script setup lang="ts">
const { isMatchType, canvasEditor } = useSelect(['polygon']);
import {Message, Tooltip} from 'view-ui-plus';
const onEditPolygon = () => {
  const obj = canvasEditor.fabricCanvas?.getActiveObject();
  if (obj && obj.type === 'polygon') {
    canvasEditor.activeEdit();
  } else {
    Message.warning('请检查选择polygon');
  }
};
</script>

<template>
  <Tooltip :content="$t('quick.editPoly')" v-if="isMatchType">
    <Button long @click="onEditPolygon" icon="md-brush" type="text"></Button>
  </Tooltip>
</template>

<style scoped lang="less"></style>
