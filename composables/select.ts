import { inject, computed, reactive, onMounted, onBeforeUnmount } from 'vue';
import Editor, { EventType } from '@kuaitu/core';
const { SelectMode, SelectEvent } = EventType;
import type { IEditor } from '@kuaitu/core';

import { useI18n } from 'vue-i18n';

export function useSelect(matchType?: Array<string>) {
  const { t } = useI18n();
  const fabric = inject('fabric');
  const canvasEditor = inject('canvasEditor') as IEditor;

  const state = reactive({
    mSelectMode: SelectMode.EMPTY,
    mSelectOneType: '',
    mSelectId: '' as any, // Selected ID
    mSelectIds: [] as any, // Selected IDs
    mSelectActive: [] as fabric.Object[],
  });

  const selectOne = (arr: fabric.Object[]) => {
    state.mSelectMode = SelectMode.ONE;
    const [item] = arr;
    if (item) {
      state.mSelectActive = [item];
      state.mSelectId = item.id;
      state.mSelectOneType = item.type;
      state.mSelectIds = [item.id];
    }
    callBack();
  };

  const selectMulti = (arr: fabric.Object[]) => {
    state.mSelectMode = SelectMode.MULTI;
    state.mSelectId = '';
    state.mSelectIds = arr.map((item) => item.id);
    callBack();
  };

  const selectCancel = () => {
    state.mSelectId = '';
    state.mSelectIds = [];
    state.mSelectMode = SelectMode.EMPTY;
    state.mSelectOneType = '';
    callBack();
  };

  let callBack = () => {
    // Placeholder for callback
  };

  const getObjectAttr = (cb: any) => {
    callBack = cb;
  };

  const addEventListeners = () => {
    canvasEditor.on(SelectEvent.ONE, selectOne);
    canvasEditor.on(SelectEvent.MULTI, selectMulti);
    canvasEditor.on(SelectEvent.CANCEL, selectCancel);
  };

  const removeEventListeners = () => {
    canvasEditor.off(SelectEvent.ONE, selectOne);
    canvasEditor.off(SelectEvent.MULTI, selectMulti);
    canvasEditor.off(SelectEvent.CANCEL, selectCancel);
  };

  onMounted(() => {
    addEventListeners();
  });

  onBeforeUnmount(() => {
    removeEventListeners();
  });

  let isMatchType;
  if (matchType) {
    isMatchType = computed(() => matchType.includes(state.mSelectOneType));
  }
  const isOne = computed(() => state.mSelectMode === SelectMode.ONE);
  const isMultiple = computed(() => state.mSelectMode === SelectMode.MULTI);
  const isGroup = computed(() => state.mSelectMode === SelectMode.ONE && state.mSelectOneType === 'group');
  const isSelect = computed(() => state.mSelectMode);

  const selectType = computed(() => state.mSelectOneType);

  const matchTypeHandler = (types: string[]) => {
    return computed(() => types.includes(state.mSelectOneType));
  };

  return {
    fabric,
    canvasEditor,
    mixinState: state,
    selectType,
    isSelect,
    isGroup,
    isOne,
    isMultiple,
    isMatchType,
    matchTypeHandler,
    getObjectAttr,
    t,
  };
}
