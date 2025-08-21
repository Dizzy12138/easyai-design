/*
 * @Author: wangbo
 * @Description: 删除快捷键
 */

import { fabric } from 'fabric';
import type { IEditor, IPluginTempl } from '@kuaitu/core';

type IPlugin = Pick<DelHotKeyPlugin, 'del'>;

declare module '@kuaitu/core' {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface IEditor extends IPlugin {}
}

class DelHotKeyPlugin implements IPluginTempl {
    static pluginName = 'DelHotKeyPlugin';    //删除键删除
    static apis = ['Del'];
    hotkeys: string[] = ['Delete'];
    constructor(public canvas: fabric.Canvas, public editor: IEditor) {}

    // 快捷键扩展回调
    hotkeyEvent(eventName: string, e: KeyboardEvent) {
        if (e.type === 'keydown' && eventName === 'Delete') {
            this.del();
        }
    }

    del() {
        const { canvas } = this;
        const activeObject = canvas.getActiveObjects();
        if (activeObject) {
            activeObject.map((item) => canvas.remove(item));
            canvas.requestRenderAll();
            canvas.discardActiveObject();
        }
    }

    contextMenu() {
        // const activeObject = this.canvas.getActiveObject();
        // if (activeObject) {
        //     return [
        //         null,
        //         { text: '删除', hotkey: 'Backspace', disabled: false, onclick: () => this.del() },
        //     ];
        // }
    }

    destroy() {
        console.log('pluginDestroy');
    }
}

export default DelHotKeyPlugin;
