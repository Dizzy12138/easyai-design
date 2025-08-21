
import { VueMasonryPlugin } from 'vue-masonry';
import VueLazyLoad from 'vue3-lazyload';
import '@/assets/fonts/font.css';
// import '@/assets/index.less';

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.vueApp.use(VueMasonryPlugin)
    nuxtApp.vueApp.use(VueLazyLoad, {})
})