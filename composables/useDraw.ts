import {fabric} from "fabric";
import type {IEditor} from "@kuaitu/core";
import type {IObjectPosition} from "~/types/common";



interface ITaskStatus {
    isInit: boolean;  // 是否初始化
    object: fabric.Object;  // 进度对象
    referObject?: fabric.Object; // 参照的对象
    taskStatus: Partial<Pick<IDrawTaskStatus,'task_id'|'progress'|'status'|'data'|'message'|'time_remained'>>;
    //输入的宽度高度
    position?: Partial<IObjectPosition>;
}

/** 共享状态，存储任务状态和对应的画板 */
export const useTaskStatusMap = () => useState<Map<string, ITaskStatus>>('taskStatus', () => {
    return new Map() as Map<string, ITaskStatus>
})
export default function useDesignDraw(canvas: IEditor) {


    const canvasWidth = canvas.getWorkspase().width || 0
    const canvasHeight = canvas.getWorkspase().height

    // 创建炫酷进度条的函数
    const createProgressCanvas = (options = {} as {
        color?: string,
        width?: number,
        height?: number,
    }) => {
        const {color = '#F1F2F3', width = 480, height = 300} = options;
        console.log('createProgressCanvas options', options)
        // 创建渐变背景
        const gradient = new fabric.Gradient({
            type: 'linear', // 渐变类型：线性
            coords: {x1: 0, y1: 0, x2: width, y2: height}, // 渐变的坐标（左上到右下）
            colorStops: [
                {offset: 0, color: '#F1F2F3'}, // 起始颜色
                {offset: 0.5, color: '#F6F6F6'}, // 中间颜色
                {offset: 1, color: '#F1F2F3'} // 结束颜色
            ]
        });
        // 创建 Fabric.js 的静态 Canvas
        const canvas = new fabric.StaticCanvas('visibleCanvas', {
            width: width,
            height: height,
            backgroundColor: color // 背景颜色
        });

        // 设置背景为渐变
        canvas.setBackgroundColor(gradient, canvas.renderAll.bind(canvas));
        // 7. 导出为 Base64 图像
        return canvas.toDataURL({
            format: 'png',
        });
    };

    const taskStatusMap = useTaskStatusMap()

    /**
     * 插入画板任务进度对象
     * @property task_id 任务id
     * @property position 位置参数，保存原始参数中的位置信息或者参照的画板的对象的位置信息
     *
     **/
    const insertTaskProgressToCanvas = async (task_id: string, position = {} as Partial<IObjectPosition>, callback?: () => void): Promise<void> => {
        const taskObject = taskStatusMap.value.get(task_id)
        console.log('taskObject,key ' + task_id, taskObject)
        if (taskObject && taskObject.isInit) {
            return
        }
        console.log('创建画板任务进度对象', task_id, position)
        //删除position的undefined
        position = Object.keys(position).reduce((acc, key) => {
            if (position[key] !== undefined) {
                acc[key] = position[key]
            }
            return acc
        }, {} as Partial<IObjectPosition>)
        const {width: inputWidth = 320, height: inputHeight = 480} = position
        //计算缩放值,将画板大小和输入的图片大小进行比较，取最小值作为缩放值

        const scale = Math.min(canvasWidth / inputWidth, canvasHeight / inputHeight) * 0.5
        //将进度对象插入画板中
        const progressItem = await insertImgFilePath(createProgressCanvas({
            width: inputWidth,
            height: inputHeight,
        }));
        // 设置进度对象位置和缩放,优先使用position中的位置信息
        progressItem.set({
            left: position.left || canvasWidth / 2,
            top: position.top || canvasHeight / 2,
            originX: position.originX ||'center',
            originY: position.originY ||'center',
            scaleX: position.scaleX || scale,
            scaleY: position.scaleY || scale,
            width: position.width || inputWidth,
            height: position.height || inputHeight,
        })

        const getLeftByOriginX = (originX: fabric.Object['originX'], width: fabric.Object['width'], scaleX: fabric.Object['scaleX']=1) => {
            if (originX==='center'){
                return 0
            }else if(originX==='left'){
                return width * scaleX/2
            }else if(originX==='right'){
                return -width * scaleX/2
            }
            return 0
        }
        const getTopByOriginY = (originY: fabric.Object['originY'], height: fabric.Object['height'], scaleY: fabric.Object['scaleY']=1) => {
            if (originY==='center'){
                return 0
            }else if(originY==='top'){
                return height * scaleY/2
            }else if(originY==='bottom'){
                return -height * scaleY/2
            }
            return 0
        }

        // // 创建文字对象
        const textObject = new fabric.Text('0%', {
            left: position.left || canvasWidth / 2 + getLeftByOriginX(progressItem.originX, progressItem.width, progressItem.scaleX),
            top: position.top || canvasHeight / 2+getTopByOriginY(progressItem.originY, progressItem.height, progressItem.scaleY),
            fontSize: 20,
            fill: '#7F7F7F',
            originX: 'center',
            originY: 'center',
            hasControls: false,
            lockScalingFlip: false,
            lockRotation: true,
            lockScalingX: true,
            lockScalingY: true,
            lockMovementX: true,
            lockMovementY: true,
            lockUniScaling: true,
            lockSkewingX: true,
            selectable: false,
        });
        //文字对象
        const textObject2 = new fabric.Text('任务提交中', {
            left: position.left || canvasWidth / 2 +getLeftByOriginX(progressItem.originX, progressItem.width, progressItem.scaleX),
            top: position.top || canvasHeight / 2 + 30 + getTopByOriginY(progressItem.originY, progressItem.height, progressItem.scaleY),
            fontSize: 20,
            fill: '#959595',
            originX: 'center',
            originY: 'center',
            hasControls: false,
            lockScalingFlip: false,
            lockRotation: true,
            lockScalingX: true,
            lockScalingY: true,
            lockMovementX: true,
            lockMovementY: true,
            lockUniScaling: true,
            lockSkewingX: true,
            selectable: false,
        });
        canvas.canvas.add(textObject);
        canvas.canvas.add(textObject2);

        if(taskObject){
            taskStatusMap.value.set(task_id, {
                ...taskObject,
                isInit: true,
                object: progressItem,
                taskStatus: {
                    progress: 0,
                    task_id,
                },
                //记录原始输入的宽高
                position: {
                    ...position
                }
            })
        }else {
            taskStatusMap.value.set(task_id, {
                isInit: true,
                object: progressItem,
                taskStatus: {
                    progress: 0,
                    task_id,
                },
                //记录原始输入的宽高
                position: {
                    ...position
                }
            })
        }

        // 初始化画板任务进度对象的回调
        callback && callback()
        // 获取所有的任务进度数据
        const tasks: Ref<DrawTaskStatus[]> = useDrawTasks()
        fabric.util.requestAnimFrame(function render() {
            // 如果对象不在 canvas 中，则停止渲染
            if (!progressItem || !canvas.canvas.contains(progressItem)) {
                console.log('任务进度对象已从画布中移除，停止渲染。');
                taskStatusMap.value.delete(task_id)
                canvas.canvas.remove(textObject);
                canvas.canvas.remove(textObject2);
                return;
            }

            const taskMapValue=taskStatusMap.value.get(task_id)
            //任务已经完成
            if (taskMapValue && taskMapValue.taskStatus.status === 'success') {
                console.log('任务已完成，停止渲染。');
                taskStatusMap.value.delete(task_id)
                canvas.canvas.remove(textObject);
                canvas.canvas.remove(textObject2);
                // canvas.canvas.remove(video1)
                canvas.canvas.remove(progressItem)
                return;
            }
            const task = tasks.value.find(item => item._id === task_id)
            const progress = task?.progress || 0
            const queue = task?.queue || 0
            const time = task?.remainingTime
            const text = `${progress}%`
            let text2 = ''
            if (queue === 0 && time) {
                text2 = `预计 ${time}s`
            } else if (queue > 0) {
                text2 = `队列 ${queue}|预计 ${time}s`
            }
            // 如果任务状态为失败，则显示错误信息
            if(task?.status!==1 && task?.message){
                text2 = task.message
                textObject2.set({
                    fill: '#f64e4e',
                });
            }
            const fontSize = Math.min(progressItem.width  / 20 * progressItem.scaleX, progressItem.height / 20 * progressItem.scaleY);
            // 更新视频和文字的位置，确保文字始终跟随视频
            textObject.set({
                text,
                fontSize,
                left: progressItem.left + getLeftByOriginX(progressItem.originX, progressItem.width, progressItem.scaleX),
                top: progressItem.top + getTopByOriginY(progressItem.originY, progressItem.height, progressItem.scaleY),
            });
            textObject2.set({
                text: text2,
                fontSize: fontSize * 0.7,
                left: progressItem.left + getLeftByOriginX(progressItem.originX, progressItem.width, progressItem.scaleX),
                top: progressItem.top + fontSize + getTopByOriginY(progressItem.originY, progressItem.height, progressItem.scaleY),
            });
            // // 只渲染视频
            // video1.dirty = true;
            // progressItem.dirty = true;
            //只渲染该视频
            canvas.canvas.renderAll()
            fabric.util.requestAnimFrame(render);
        });
    }

    /**
     * 插入图片到页面
     * @param filePath 图片路径
     * @param options
     */
    const insertImgFilePath = (filePath: string, options={} as Partial<IObjectPosition>): Promise<fabric.Object> => {
        return new Promise((resolve) => {
            if (!filePath) throw new Error('file is undefined');
            const imgEl = document.createElement('img');
            imgEl.src = filePath;
            // 插入页面
            // document.body.appendChild(imgEl);
            imgEl.onload = async () => {
                console.log('创建画板任务进度对象options', options)
                const imgItem = await canvas.createImgByElement(imgEl) as fabric.Object;
                imgItem.set({
                    ...options
                })
                canvas.canvas.add(imgItem);
                console.log('创建画板任务进度对象imgItem', imgItem)
                canvas.canvas.renderAll();
                console.log('创建画板任务进度对象imgItem', canvas.canvas?.getObjects())
                resolve(imgItem);
                imgEl.remove();
            };
        });

    }
    /** 任务完成时，溢出出原来的进度对象，添加新的对象 */
    const handleTaskComplete = async (task_id: string, output: DrawResponse) => {
        const taskStatus = taskStatusMap.value.get(task_id)
        const obj = taskStatus?.object
        console.log('任务完成时，移除原来的进度对象，添加新的对象', taskStatus)
        let position = {}
        if (obj) {
            //默认情况下，使用进度对象的宽高和宽高
            position = {
                width: obj.width,
                height: obj.height,
                left: obj.left,
                top: obj.top,
                scaleX: obj.scaleX,
                scaleY: obj.scaleY,
                originX: obj.originX,
                originY: obj.originY
            }
        }
        console.log('添加到画板的对象位置', position)
        for (const item of output.output || []) {
            if (!taskStatus?.referObject && (!taskStatus?.position?.width || !taskStatus?.position?.height)) {
                //获取图像的宽高
                const {width, height} = await getImageDimensions(item)
                //计算缩放
                const scale = Math.max(position.width / width * position.scaleX, position.height/height *  position.scaleY)
                // 如果参照对象也不存在并且，原始输入的宽高b不存在，则不调整图像的宽度，缩放使用进度对象
                delete position.width
                delete position.height
                position.scaleX = scale
                position.scaleY = scale
            }
            insertImgFilePath(item, position).then(() => {
                //将map中的对应的进度状态设置为完成，画板会自动删除
                if (obj) {
                    taskStatusMap.value.set(task_id, {
                        ...taskStatus,
                        taskStatus: {
                            progress: 100,
                            task_id,
                            status: 'success',
                            data: output
                        }
                    })
                }
            })

        }

    }

    return {
        insertTaskProgressToCanvas,
        handleTaskComplete
    }

}