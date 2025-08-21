// plugins/i18n.ts


import i18n from '@/language/index'
// 导出插件
export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(i18n)
})