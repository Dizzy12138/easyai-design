import { fabric } from 'fabric';
import type { IEditor, IPluginTempl } from '@kuaitu/core';

type IPlugin = Pick<CursorPlugin, 'useCircle'>;

declare module '@kuaitu/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface IEditor extends IPlugin {
  }
}

type DrawOptions = {
  size: number;
};

export default class CursorPlugin implements IPluginTempl {
  static pluginName = 'CursorPluginPlugin';
  static apis = ['useCircle'];

  constructor(public canvas: fabric.Canvas, public editor: IEditor) {
  }

  useCircle(options: DrawOptions) {
    const size = options.size > 128 ? 128 : options.size;
    const color = 'black';
    const svgContent = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml' });
    const svgUrl = URL.createObjectURL(svgBlob);
    this.canvas.freeDrawingCursor = `url(${svgUrl}) ${size / 2} ${size / 2}, auto`; // 动态设置大小
  }
}
