<!--
 * @Author: 秦少卫
 * @Date: 2022-09-03 19:16:55
 * @LastEditors: 秦少卫
 * @LastEditTime: 2024-08-16 17:47:21
 * @Description: AIGC工具
-->



<template>
  <div class="design-tools-container">
    <DesignTools/>
  </div>

</template>

<script setup lang="ts">

import type {Reactive} from "vue";

const mixinState=inject("mixinState")as Reactive<Selector>
const canvasEditor=inject("canvasEditor") as IEditor

import useDesignDraw, {useTaskStatusMap} from "~/composables/useDraw";
import type {IEditor} from "@kuaitu/core";
import DesignTools from "~/pages/template/components/DesignTools.vue";
import type {Selector} from "~/composables/useSelectListen";
import type {IObjectPosition} from "~/types/common";


const { insertTaskProgressToCanvas,handleTaskComplete}= useDesignDraw(canvasEditor)

/** 任务创建 */
emitter.on(EventType.DRAW_START,({task_id,width,height})=>{
  console.log('DRAW_START',task_id,width,height)
  //如果参数中有宽高，则设置默认宽高
  let selectPosition:Partial<IObjectPosition>={
    width,
    height,
  }

  let activeObject:fabric.Object;
  if (mixinState.mSelectOneType==='image'){
    // 获取当前当前画板的激活对象
    activeObject = canvasEditor.canvas.getActiveObjects()[0];
    if (activeObject){
      selectPosition={
        width:activeObject.width,
        height:activeObject.height,
        scaleX:activeObject.scaleX,
        scaleY:activeObject.scaleY,
        left:activeObject.left,
        top:activeObject.top,
        originX:activeObject.originX,
        originY:activeObject.originY
      }
      //保存参照对象
      const saveReferObject=()=>{
        console.log('saveReferObject',task_id)
          //保存编辑现有的激活对象
          const statusMap=useTaskStatusMap()
          const task=statusMap.value.get(task_id)
          if (task){
            task.referObject=activeObject
            //保存回去
            statusMap.value.set(task_id,task)
          }else {
            //新建
            statusMap.value.set(task_id,{
              isInit:false,
              object:null,
              referObject:activeObject,
              position:selectPosition
            })
          }
      }
      saveReferObject()
    }
  }
//添加进度到画板中
  insertTaskProgressToCanvas(task_id,selectPosition)
})

/** 任务完成 */
emitter.on(EventType.DRAW_FINISH,({task_id,result})=>{
  console.log('DRAW_FINISH',task_id,result)
  handleTaskComplete(task_id,result)
})
/**
 * 处理绘制完成事件
 * @param payload
 */
const handleDrawFinished=(payload)=>{
  console.log('handleDrawFinished',payload);
  const outputs=payload.result.output as string[]
  outputs.forEach(filePath=>{
    insertImgFilePath(filePath);
  })
}


/**
 * 插入图片到页面
 * @param filePath 图片路径
 */
const insertImgFilePath=(filePath:string)=> {
  if (!filePath) throw new Error('file is undefined');
  const imgEl = document.createElement('img');
  imgEl.src = filePath;
  // 插入页面
  document.body.appendChild(imgEl);
  imgEl.onload = async () => {
    const imgItem = await canvasEditor.createImgByElement(imgEl);
    canvasEditor.addBaseType(imgItem, {
      scale: true,
    });
    imgEl.remove();
  };
}

</script>

<style lang="scss">

.design-tools-container{
  height: calc(100vh - 60px);
}

</style>
