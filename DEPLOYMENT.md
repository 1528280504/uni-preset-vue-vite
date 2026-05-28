# 部署和构建指南

## 📦 构建命令

### H5 版本（Web）

```bash
# 开发模式
npm run dev:h5

# 生产构建
npm run build:h5

# SSR 构建（服务端渲染）
npm run build:h5:ssr
```

### 微信小程序

```bash
# 开发模式
npm run dev:mp-weixin

# 生产构建
npm run build:mp-weixin
```

### 支付宝小程序

```bash
npm run dev:mp-alipay
npm run build:mp-alipay
```

### 其他平台

```bash
# 百度小程序
npm run dev:mp-baidu
npm run build:mp-baidu

# QQ 小程序
npm run dev:mp-qq
npm run build:mp-qq

# 字节跳动小程序
npm run dev:mp-toutiao
npm run build:mp-toutiao

# 快应用
npm run dev:quickapp-webview
npm run build:quickapp-webview
```

## 🌐 H5 版本部署

### 1. 本地构建

```bash
npm run build:h5
```

构建输出在 `dist/` 目录。

### 2. 部署到 Vercel

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

### 3. 部署到 Netlify

```bash
# 安装 Netlify CLI
npm i -g netlify-cli

# 部署
netlify deploy --prod --dir=dist
```

### 4. 部署到 GitHub Pages

```bash
# 在 package.json 中添加
"deploy": "npm run build:h5 && gh-pages -d dist"

# 执行部署
npm run deploy
```

### 5. 部署到自己的服务器

```bash
# 1. 构建
npm run build:h5

# 2. 上传 dist 文件夹到服务器
scp -r dist/* user@server:/var/www/badminton-analyzer/

# 3. 配置 Nginx
# /etc/nginx/sites-available/badminton-analyzer
server {
    listen 80;
    server_name yourdomain.com;
    
    root /var/www/badminton-analyzer;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 缓存静态资源
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# 4. 启用站点
sudo ln -s /etc/nginx/sites-available/badminton-analyzer /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 📱 微信小程序部署

### 1. 构建

```bash
npm run build:mp-weixin
```

### 2. 在微信开发者工具中打开

1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择 `dist/build/mp-weixin` 目录
4. 输入 AppID 和项目名称

### 3. 上传和发布

1. 在开发者工具中点击"上传"
2. 输入版本号和备注
3. 在微信公众平台后台提交审核
4. 审核通过后发布

## 🔐 环境变量管理

### 开发环境

```bash
# .env.local
VITE_OPENAI_API_KEY=sk-dev-key-here
VITE_GOOGLE_API_KEY=dev-key-here
```

### 生产环境

```bash
# .env.production
VITE_OPENAI_API_KEY=sk-prod-key-here
VITE_GOOGLE_API_KEY=prod-key-here
```

### 在代码中使用

```javascript
const apiKey = import.meta.env.VITE_OPENAI_API_KEY
```

## 🚀 CI/CD 配置

### GitHub Actions

创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Build
        run: npm run build:h5
        env:
          VITE_OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          VITE_GOOGLE_API_KEY: ${{ secrets.GOOGLE_API_KEY }}
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### GitLab CI

创建 `.gitlab-ci.yml`：

```yaml
stages:
  - build
  - deploy

build:
  stage: build
  image: node:18
  script:
    - npm install
    - npm run build:h5
  artifacts:
    paths:
      - dist/
  only:
    - main

deploy:
  stage: deploy
  image: alpine:latest
  script:
    - apk add --no-cache openssh-client
    - mkdir -p ~/.ssh
    - echo "$SSH_PRIVATE_KEY" | tr -d '\r' > ~/.ssh/id_rsa
    - chmod 600 ~/.ssh/id_rsa
    - ssh-keyscan -H $SERVER_HOST >> ~/.ssh/known_hosts
    - scp -r dist/* $SERVER_USER@$SERVER_HOST:/var/www/badminton-analyzer/
  only:
    - main
```

## 📊 性能优化

### 1. 代码分割

```javascript
// 使用动态导入
const AdvancedPage = () => import('@/pages/advanced/advanced.vue')
```

### 2. 图片优化

```bash
# 使用 imagemin 压缩图片
npm install -D imagemin imagemin-mozjpeg imagemin-pngquant
```

### 3. 缓存策略

```javascript
// vite.config.js
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue'],
          'api': ['@/utils/videoAnalysis']
        }
      }
    }
  }
}
```

## 🔍 监控和日志

### 错误追踪

```javascript
// 集成 Sentry
import * as Sentry from "@sentry/vue"

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE
})
```

### 性能监控

```javascript
// 使用 Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

getCLS(console.log)
getFID(console.log)
getFCP(console.log)
getLCP(console.log)
getTTFB(console.log)
```

## 📋 部署检查清单

- [ ] 所有环境变量已配置
- [ ] API 密钥已设置
- [ ] 代码已测试
- [ ] 构建成功无错误
- [ ] 性能指标达标
- [ ] 安全审计通过
- [ ] 文档已更新
- [ ] 备份已创建

## 🆘 故障排除

### 构建失败

```bash
# 清除缓存
rm -rf node_modules package-lock.json
npm install

# 重新构建
npm run build:h5
```

### 部署后白屏

1. 检查浏览器控制台错误
2. 检查网络请求
3. 检查 API 密钥是否正确
4. 检查 CORS 配置

### 性能问题

1. 使用 Chrome DevTools 分析
2. 检查网络请求大小
3. 优化图片和资源
4. 启用 gzip 压缩

## 📞 支持

如有部署问题，请查看相关文档或提交 Issue。

---

**最后更新：** 2026-03-17
