
<template>
  <div class="logo">
    <a>
      <img :src="logoSrc" />
    </a>
  </div>
</template>

<script setup lang="ts">

const pageContent=useAppPageContent() as ref<AppPageContent>

const logoSrc=computed(()=>{
  const darkTheme=useAppDarkTheme()
  return darkTheme.value ? pageContent.value.home_logo_dark: pageContent.value.home_logo_light
})
</script>
<style scoped lang="less">
.logo {
  width: 140px;
  height: 50px;
  display: inline-block;
  margin-right: 2px;
  margin-left: 2px;
  a {
    display: flex;
    height: 100%;
    align-items: center;
    img {
      display: inline-block;
      height: 100%;
    }
    span {
      font-size: 18px;
      font-weight: bold;
      margin-left: 6px;
    }
  }
  // text-align: center;
  // vertical-align: middle;
  // .ivu-icon {
  //   vertical-align: super;
  // }
}
</style>
