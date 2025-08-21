/*
 * @Author: wangbo
 * @Description: 保存素材插件
 */

import { fabric } from 'fabric';
import type { IEditor, IPluginTempl } from '@kuaitu/core';
import { v4 as uuid } from 'uuid';
import {CONSTANT} from "~/types/common";

type IPlugin = Pick<SaveMaterialPlugin, 'contextMenu'|'save'>;

declare module '@kuaitu/core' {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface IEditor extends IPlugin {}
}

class SaveMaterialPlugin implements IPluginTempl {
    static pluginName = 'SaveMaterial';
    constructor(public canvas: fabric.Canvas, public editor: IEditor) {}

    save(){
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            //获取素材的json
            const json = activeObject.toJSON();
            //将json转换为blob对象
            console.log(json)

        }
    }
    contextMenu() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            return [
                null,
                { text: '保存为素材', hotkey: 'Alt+S', disabled: false, onclick: () => this.save() },
            ];
        }
    }

    destroy() {
        console.log('pluginDestroy');
    }
}

export default SaveMaterialPlugin;
