<!--
 * @Author: 秦少卫
 * @Date: 2024-04-24 12:51:24
 * @LastEditors: 秦少卫
 * @LastEditTime: 2024-04-24 15:10:46
 * @Description: 登录
-->

<template>
  <div class="box">
    <!-- 登录后 -->
    <Dropdown v-if="isLogin" @on-click="logoutHandle">
      <a href="javascript:void(0)">
        <VIcon  class="text-primary" size="20">mdi-account</VIcon>
        <span class="text-primary">{{ username }}</span>
        <VIcon>mdi-chevron-down</VIcon>
      </a>
      <template #list>
        <DropdownMenu>
          <DropdownItem>退出登录</DropdownItem>
        </DropdownMenu>
      </template>
    </Dropdown>
    <!-- 登录前 -->
    <Button v-else @click="showLogin = true" class="login-button">
      登录</Button>
  </div>
</template>

<script setup lang="ts">
import {Button} from "view-ui-plus";

const showLogin=useAuthShowLoginDialog()

// 获取用户详情
const isLogin = useAuthIsLogin();
const username=computed(()=>useAuthUserinfo().value.username)

const logoutHandle = () => {
  // 退出登录
  useAuthlogout(()=>{
    showLogin.value=true
  })
};




</script>
<style scoped lang="scss">
.box {
  display: inline-block;
}
.form-box {
  padding-top: 10px;
}
h3 {
  padding-bottom: 10px;
}

.login-button {
  margin-left: 10px;
  margin-right: 10px;
  color:var(--primary);
    &:hover {
    background-color: var(--primary);
    color: blue;
  }
}
</style>
