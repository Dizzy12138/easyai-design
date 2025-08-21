## 第一阶段
#FROM node:20.12.1 AS build-stage
#
## 创建工作目录
#RUN mkdir -p /app
#WORKDIR /app
#
## 复制项目文件和目录到容器中
#COPY . /app
#
## 安装依赖项并构建应用程序
#RUN npm install --force --registry https://registry.npmmirror.com && \
#    npm run build && \
#    npm cache clean --force
#
## 清理node_modules目录
#RUN rm -rf ./node_modules

# 第二阶段
FROM registry.cn-shanghai.aliyuncs.com/comfy-ai/comfy-base:22.13.0-mini AS easyai-design
#2、作者
LABEL maintainer="wangbo@51easyai.com"
# 设置时区
ENV TZ=Asia/Shanghai
# 创建工作目录
RUN mkdir -p /app
WORKDIR /app

# 复制构建阶段生成的输出到运行时阶段
COPY  ./.output /app/.output
COPY ./package.json ./yarn.lock ./.yarnrc /app/
COPY ./.yarnrc /app/.output/server

WORKDIR /app/.output/server
# 重新安装依赖项
RUN yarn install

WORKDIR /app
# 设置环境变量
ENV PORT=3008

# 暴露端口
EXPOSE 3008

# 设置入口点为启动脚本
ENTRYPOINT ["npm", "run", "start"]

