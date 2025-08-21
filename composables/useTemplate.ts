import {CONSTANT, type ITemplate, type ITemplateCreate, type ITemplateUpdate} from "~/types/common";
import type {IEditor} from "@kuaitu/core";
import {v4 as uuid} from "uuid";
import dayjs from "dayjs";


/** 创建模板 */
export const useTemplateCreat = (template: ITemplateCreate) => myFetch('template',{
    method: 'POST',
    body:template
})
/** 获取模板列表 */
export const useTemplateGetAll = () => useMyFetch<ITemplate[]>('template')

/** 获取单个模板 */
export const useTemplateGetById = (id: string) => myFetch<ITemplate>(`template/${id}`)
/** 更新模版 */
export const useTemplateUpdate = (template: ITemplateUpdate) => myFetch('template',{
    method: 'PATCH',
    body:template
})
/** 删除模版 */
export const useTemplateDelete = (id: string) => myFetch(`template/${id}`,{
    method: 'DELETE',
})

/** 将base64上传到OSS */
export const saveBase64ImageToOSS=(base64:string)=>{
    //从base64中获取文件名包含后缀
    const {mimeType,extension}=getMimeTypeAndExtension(base64)
    const fileName = `${CONSTANT.DEFAULT_OSS_PREFIX_TEMPLATE}/${uuid()}.${extension}`
    const {blob} = base64ToBlob(base64);
    return uploadFileByPreSignedUrl(fileName, mimeType, blob)
}
/** 构建template 文件名 */
export const getTemplateFileName=()=>{
    return  dayjs().format('YYYY[年]MM[月]DD[日]HH[小时]mm[分钟]ss[秒]') + '创建的作品';
}
export const useTemplate = (canvasEditor:IEditor) => {
    /** 导出为可以保存的JSON,将JSON的base64转换为URL */
    const  getJsonAsTemplate=async () => {
        const json = canvasEditor.getJson()
        for (const item of json.objects) {
            if (item.type === 'image' && item.src && isBase64(item.src)) {
                item.src = await saveBase64ImageToOSS(item.src)
                //设置跨越属性
                item.crossOrigin = 'anonymous'
            }
        }
        return json;
    }
    /** 保存封面，将图片上传到服务器 */
    const  saveCover=async () => {
        console.log('saveCover',canvasEditor)
        const imageData = canvasEditor.canvas.toDataURL()
        return saveBase64ImageToOSS(imageData)
    }
    return {
        getJsonAsTemplate,
        saveCover
    }
}
