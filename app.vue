<template>
  <div>
    <NuxtLayout>
      <NuxtLoadingIndicator/>
      <NuxtPage/>
    </NuxtLayout>
  </div>

</template>
<style>
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.2);
}

::-webkit-scrollbar-track {
  border-radius: 0;
  background: rgba(0, 0, 0, 0.1);
}
</style>
<style lang="less">
ul,
li {
  list-style: none;
}
svg {
  vertical-align: middle;
}
.vue-waterfall-easy-scroll {
  overflow: inherit !important;
}


</style>
<script setup lang="ts">/** 监听父窗口的登录消息 */



import {MessageTypeEnum} from "~/types";

onParentMessage<MessageTypeEnum.AUTH_LOGIN>(async (msg) => {
  if (msg.type === MessageTypeEnum.AUTH_LOGIN) {
    const res = await useAuthUniversalLogin({
      account: msg.data.account,
      password: msg.data.password
    })
    console.log('login result',res)
  }
})


</script>