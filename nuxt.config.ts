import {resolve} from "path";
import svgLoader from 'vite-svg-loader';

export default defineNuxtConfig({
    compatibilityDate: '2024-11-01',
    ssr: false,
    extends:['../easyai-main',],
    sourcemap: {
        server: true,
        client: true
    },
    devtools: {enabled: false},
    runtimeConfig: {
        // 需要写在public里面，否则客户端无法访问
        public: {
            baseApihost: process.env.BASE_APIHOST,
            baseAdminapihost: process.env.ADMINAPIHOST,
            baseApiurl: process.env.NUXT_PUBLIC_BASE_APIURL,
            baseSsrurl: process.env.NUXT_PUBLIC_BASE_SSRURL,
            baseSocketurl: process.env.NUXT_PUBLIC_BASE_SOCKETURL,
        }
    },
    vite: {
        plugins: [svgLoader()],
        css: {
            preprocessorOptions: {
                less: {
                    javascriptEnabled: true, // 启用 inline JavaScript
                    additionalData: `@import '${resolve(__dirname, 'assets/index.less')}';`,
                },
            },
        },
    },
})
