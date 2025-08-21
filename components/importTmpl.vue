

<template>
  <div>
    <!-- 搜索组件 -->
    <div class="search-box">
      <Select
        class="select"
        v-model="typeValue"
        @on-change="changeSelectType"
        :disabled="pageLoading"
      >
        <Option v-for="item in typeList" :value="item.value" :key="item.value">
          {{ item.label }}
        </Option>
      </Select>
      <Input
        class="input"
        :placeholder="`在${typeText}中搜索`"
        v-model="searchKeyWord"
        search
        :disabled="pageLoading"
        @on-search="startGetList"
      />
    </div>
    <!-- 列表 -->
    <div style="height: calc(100vh - 108px)" id="myTemplBox">
      <Scroll
        key="mysscroll"
        v-if="showScroll"
        :on-reach-bottom="nextPage"
        :height="scrollHeight"
        :distance-to-edge="[-1, -1]"
      >
        <!-- 列表 -->
        <div class="list-box">
          <Tooltip :content="info.name" v-for="info in showTempl" :key="info.key" placement="top">
            <div class="tmpl-img-box" style="position: relative;">
              <Image
                lazy
                :src="info.previewSrc"
                fit="contain"
                height="100%"
                :alt="info.name"
                @click="beforeClearTip(info)"
              />
              <AuthAuthorization
                  class="templ-del-btn"
                  :roles="[RoleEnum.ADMIN]">
                <VBtn
                    size="x-small"
                    variant="text"
                    icon
                    @click="handleDelTempl(info.id)"
                >
                  <template #default>
                    <VIcon
                        color="warning"
                        size="15">mdi-delete</VIcon>
                  </template>
                </VBtn>
              </AuthAuthorization>
            </div>

          </Tooltip>

        </div>
        <Spin size="large" fix :show="pageLoading"></Spin>

        <Divider plain v-if="isDownBottm">已经到底了</Divider>
      </Scroll>
    </div>
  </div>
</template>

<script setup lang="ts">
import {Spin, Modal, Divider, Tooltip, Image, Scroll, Button} from 'view-ui-plus';
import { debounce } from 'lodash-es';

import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import {usePageList_old} from "~/composables/pageList.js";
import {useTemplateGetById} from "~/composables/useTemplate";
const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const { canvasEditor } = useSelect();


const {data:templateData,refresh:refreshTemplate}= await useTemplateGetAll();
const showTempl = computed(() => {
  return templateData.value.map((item) => {
    return {
      id: item._id,
      name: item.name,
      previewSrc: item.preview.url,
      key: item._id,
    };
  });
});

const {
  startPage,
  typeValue,
  typeText,
  typeList,
  pageLoading,
  pageData,
  searchKeyWord,
  isDownBottm,
  startGetList,
  nextPage,
  showScroll,
  scrollHeight,
  getInfo,
} = usePageList_old({
  typeUrl: 'templ-types',
  listUrl: 'templs',
  searchTypeKey: 'templ_type',
  searchWordKey: 'name',
  pageSize: 10,
  scrollElement: '#myTemplBox',
  fields: ['name'],
});


typeValue.value = 4;

// 替换提示
const beforeClearTip = (info) => {
  Modal.confirm({
    title: t('tip'),
    content: `<p>${t('replaceTip')}</p>`,
    okText: t('ok'),
    cancelText: t('cancel'),
    onOk: () => getTempData(info),
  });
};

onMounted(() => {
  startPage();
  getTemplInfo();
});

// 加载模板数据
const getTempData = async (info) => {
  Spin.show({
    render: (h) => h('div', t('alert.loading_data')),
  });
  const infoRes = await useTemplateGetById(info.id);
  if (route.query.admin) {
    router.replace('?tempId=' + info.id + '&admin=true');
  } else {
    router.replace('?tempId=' + info.id);
  }
  canvasEditor.loadJSON(JSON.stringify(infoRes.json), Spin.hide);
};

/** 初始化获取模板数据 */
const getTemplInfo = async () => {
  if (route.query.tempId) {
    try {
      const infoRes = await useTemplateGetById(route.query.tempId);
      canvasEditor.loadJSON(JSON.stringify(infoRes.json), Spin.hide);
    } catch (error) {
      console.log(error);
    }
  }
};
const handleDelTempl = (id) => {
  Modal.confirm({
    title: t('tip'),
    content: `<p>${t('deleteTip')}</p>`,
    okText: t('ok'),
    cancelText: t('cancel'),
    onOk: () => {
      useTemplateDelete(id).then(() => {
        refreshTemplate()
      });
    },
  });
};

const changeSelectType = debounce(() => {
  startGetList();
}, 100);
</script>

<style scoped lang="less">
.search-box {
  padding-top: 10px;
  padding-bottom: 10px;
  display: flex;
  .input {
    margin-left: 10px;
  }
  .select {
    width: 100px;
  }
}

.list-box {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
}

.tmpl-img-box {
  position: relative;
  width: 140px;
  min-height: 100px;
  cursor: pointer;
  border-radius: 5px;
  overflow: hidden;
  &:hover {
    :deep(.ivu-image-img) {
      opacity: 0.8;
    }
  }
}

.tmpl-img-box:hover {
  .templ-del-btn {
    display: inline-block;
    visibility: visible;  /* 悬浮时显示 */
    opacity: 1;           /* 悬浮时完全不透明 */
    transition: opacity 0.3s, visibility 0s;  /* 切换为立即可见 */
  }
}

.templ-del-btn {
  position: absolute;
  bottom: 5px;
  right: 5px;
  cursor: pointer;
  visibility: hidden;  /* 初始隐藏 */
  opacity: 0;          /* 初始透明 */
  transition: opacity 0.3s, visibility 0s 0.3s;  /* 添加过渡动画 */
}
</style>
