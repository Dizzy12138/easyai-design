export const convertSvgToBase64=async (url: string) => {
    try {
        const response = await fetch(url); // 获取 SVG 数据
        const svgText = await response.text(); // 转为文本
         // 转换为 Base64
        return `data:image/svg+xml;base64,${btoa(svgText)}`;
    } catch (error) {
        console.error('Failed to convert SVG to Base64:', error);
    }
}