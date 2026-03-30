# CEO Dashboard (参谋台·九坤) 启动指南

## 项目概述
静态 Web 项目，基于原生 HTML/CSS/JS 构建的九坤投资 CEO 参谋台仪表板，无需构建工具，通过本地 HTTP 服务器运行即可预览。

## quant-ceo-assistant/website - 参谋台·九坤 CEO Dashboard

### 快速启动

```bash
cd quant-ceo-assistant/website
python3 -m http.server 8080
```

**启动后访问**：http://localhost:8080

```yaml
subProjectPath: quant-ceo-assistant/website
command: python3 -m http.server 8080
cwd: quant-ceo-assistant/website
port: 8080
previewUrl: http://localhost:8080
description: 九坤投资 CEO 参谋台静态仪表板，原生 HTML/CSS/JS，需本地 HTTP 服务启动以支持 ES module 加载
```
