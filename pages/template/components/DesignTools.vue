<template>
  <PagesDrawParamPanel
      v-if="showApp"
      elevation="0"
      :show-switch-workflow="false"
      :app-id="selectedAppId"
      >
    <template #back>
      <v-icon
          @click="showApp=false"
          size="small" class="cursor-pointer">mdi-chevron-left</v-icon>
    </template>
  </PagesDrawParamPanel>
  <VSheet v-else>
    <VRow >
      <template v-for="item in [0,1]">
        <VCol cols="12">
          <VDivider><h4 class="mt-4 font-weight-medium">{{item===0?"创建新内容":"编辑现有内容"}}</h4></VDivider>
        </VCol>
        <VCol cols="6" class="pa-2" v-for="app in getApps(item)">
          <VSheet
              class="cursor-pointer"
              @click="selectedAppId=app._id;handleExcuteWorkFlow(item)">
                <video
                    width="100%"
                    class="rounded-t-lg"
                    loop
                    autoplay
                    muted
                    v-if="isVideo(app?.cover)"
                    :src="app?.cover"
                    :controls="false">
                </video>
                <VImg v-else class="rounded-lg ma-1" :aspect-ratio="16/11" cover :src="app.cover"></VImg>


            <h5 class="text-center font-weight-medium">{{app.title}}</h5>
          </VSheet>
        </VCol>
      </template>
    </VRow>
  </VSheet>

</template>

<script setup  lang="ts">

import type {IEditor} from "@kuaitu/core";
import type {Selector} from "~/composables/useSelectListen";
import type {Reactive} from "vue";

const {getWorkFlowAppsOfAIDesignTool}= useWorkflow()
//获取所有的工作流应用
const {data:workflowApps}=await getWorkFlowAppsOfAIDesignTool()
// const appWithoutInput=computed(()=>{
//   return workflowApps.value.filter(app=>!app.input)
// })

//创建新的内容的应用
const getApps=(key=0)=>{
  return workflowApps.value.filter(app=>app.editor_model===key)
}

const selectedAppId=ref('')
const showApp=ref(false)
const {submitDrawTaskWithEmit}= useWorkFlowDraw()
//执行工作流应用
const handleExcuteWorkFlow=async (edit_mode:number) => {
  console.log('handleSelectApp', selectedAppId.value);
  if(edit_mode===0 || !selectModeActived.value){
    showApp.value=true
    return
  }
  const selectImagePath = await handleGetSelectImgPath()
  console.log('选中的图片地址',selectImagePath)
  submitDrawTaskWithEmit({
    workflow_id: selectedAppId.value,
    selectImagePath: selectImagePath
  })
}


//监听画板的有东西选中事件
const mixinState=inject("mixinState")as Reactive<Selector>
const canvasEditor=inject("canvasEditor") as IEditor

/**
 * 判断当前是否有图片选中
 */
const selectModeActived=computed(()=>{
  if (mixinState && mixinState.mSelectOneType==='image'){
    //获取当前当前画板的激活对象
    if(!canvasEditor||!canvasEditor.canvas)return false;
    const activeObject = canvasEditor.canvas.getActiveObjects()[0];
    if (!activeObject) return false;
    //获取当前激活对象的路径
    console.log('selectMode Change')
    return true
  }
})

//从canvasEditor当前选择对象的图像路径
const handleGetSelectImgPath=async () => {
  if (!canvasEditor || !canvasEditor.canvas) return;
  const activeObject = canvasEditor.canvas.getActiveObjects()[0];
  if (!activeObject) return;
  //获取当前激活对象的路径
  const imageSrc = activeObject.getSrc()
  if (isUrl(imageSrc)) return imageSrc;
  //base64,上传到OSS返回的url
  const fileBlob = await ImageUrlToBlob(imageSrc)
  return await useUtilsUploadFileToOSS(fileBlob,`canvasUpload/${formatDateTimeString()}.png`)
}

//判断src是url格式还是base64格式
const isUrl=(url:string)=>{
  return url.startsWith('http')
}

</script>