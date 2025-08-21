export enum StateKeyEnum {
  SELECT_LISTEN_FLAG = 'select.listen.flag',
  //画布对象
 }

 export enum CONSTANT  {
  // 默认画布宽高
  DEFAULT_OSS_PREFIX= 'aiDesign/',
  DEFAULT_OSS_PREFIX_TEMPLATE= 'aiDesign/template',
 }

 /** fabric对象位置 */
 export type IObjectPosition =Pick<fabric.Object, 'scaleX'|'width'|'scaleY'|'height'|'left'|'top'|'originY'|'originX'>

/** 预览 */
interface IDesignPreview {
    url: string;
    width: number;
    height: number;
}

/** 模板接口 */
export interface ITemplate {
    _id: string;
    name: string;
    desc: string;
    json: object;
    createdAt: number;
    updatedAt: number;
    publishedAt: number;
    sort: number;
    preview: IDesignPreview;
}
/** 创建模板接口 */
export type ITemplateCreate = Omit<ITemplate, '_id' | 'createdAt' | 'updatedAt' | 'publishedAt'>;
/** 更新模板接口 */
export type ITemplateUpdate = Partial<ITemplateCreate>;
