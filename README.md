# 钉钉 AI 表格 AI 字段模板 - AI 生图

基于 [dingtalk-docs-cool-app](https://www.npmjs.com/package/dingtalk-docs-cool-app) 开发的钉钉 AI 表格 FaaS 字段模板，对接生图 API 实现自然语言生图功能。

## ✨ 功能特性

- 🎨 **自然语言生图**：输入文字描述，自动生成图片
- 🖼️ **多比例支持**：1:1 / 16:9 / 9:16
- ⚙️ **质量可选**：自动 / 低 / 中 / 高
- 🖼️ **参考图引用**：支持上传参考图片 URL 或 base64
- 🌐 **国际化**：支持中文 / 英文 / 日文
- 🔐 **API Key 自管理**：用户在字段配置中填写自己的 API Key

## 🚀 快速开始

### 环境要求

- Node.js 16+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 本地调试

1. 复制配置文件并填入你的 API Key：

```bash
cp config.example.json config.json
```

编辑 `config.json`：

```json
{ "authorizations": "sk-your-real-api-key" }
```

2. 启动本地调试服务：

```bash
npm run start
```

服务默认运行在 `http://localhost:8088`。

3. 在钉钉 AI 表格中：
   - 打开任意 AI 表格文档
   - 点击 **插件 → 字段模板开发助手**
   - 选择 **FaaS 调试** 模式
   - 点击 **添加字段**，配置参数后即可测试

> ⚠️ 通过开发助手创建的字段仅在当前视图的第一行触发，开发助手和本地服务必须保持运行状态。

### 打包发布

```bash
npm run pack
```

生成的 `output/output.zip` 可提交审核上架。上架申请入口请以官方文档为准：

- [AI 表格 AI 字段开发指南（FaaS 版）](https://alidocs.dingtalk.com/i/nodes/1R7q3QmWeljPoM5BSGPbvaNO8xkXOEP2) — 官方开发指南，含上架流程说明
- [钉钉 AI 表格帮助中心](https://wolai.dingtalk.com/iAA41DDCVKitBP6gFaBRnE) — 产品帮助与反馈入口
- [钉钉开放平台](https://open.dingtalk.com/) — 可提交工单咨询上架流程

## 📁 项目结构

```
.
├── src/
│   └── index.ts              # 字段模板入口
├── demos/                    # 官方 demo 示例
├── knowledges/               # 开发文档参考
├── scripts/
│   └── repack-zip.js         # 修复 pack:field 打包损坏问题的脚本
├── output/
│   ├── output/               # pack 产物
│   └── private/              # 本地调试编译产物（已 gitignore）
├── config.example.json       # 配置模板
├── config.json               # 真实配置（已 gitignore，含 API Key）
├── tsconfig.json
└── package.json
```

## 🔧 字段配置项

| 配置项 | 类型 | 必填 | 说明 |
|--------|------|:---:|------|
| 图片描述 (prompt) | Textarea | ✅ | 描述要生成的画面 |
| 服务地址 (apiBase) | Textarea | ✅ | API 地址，如 `https://grsai.dakka.com.cn` |
| 模型 (model) | SingleSelect | ✅ | `gpt-image-2` / `gpt-image-2-vip` |
| 图片比例 (aspectRatio) | SingleSelect | ✅ | `1024x1024` / `1792x1024` / `1024x1792` |
| 图片质量 (quality) | SingleSelect | ✅ | `auto` / `low` / `medium` / `high` |
| API Key (apiKey) | Textarea | ✅ | 生图 API 的 Bearer Token |
| 参考图片 (refField) | FieldSelect | ❌ | 引用表格中的附件字段作为参考图 |
| 参考图片 URL (refUrls) | Textarea | ❌ | 手动输入参考图片 URL |

## 🛠️ 技术栈

- **运行时**：Node.js 16.x（钉钉 FaaS 沙箱）
- **语言**：TypeScript 4.9
- **SDK**：dingtalk-docs-cool-app 0.3.4
- **打包**：内置 pack:field + 自定义 repack-zip 修复脚本

## 📝 开发笔记

### 已知问题与修复

本项目在开发过程中修复了以下问题：

1. **`context.fetch` 三参数问题**：官方仅支持两参数 `(url, options)`，第三参数 `authId` 在表格实际环境不生效
2. **`output.zip` 打包损坏**：`pack:field` 工具生成的 zip 中 `build/index.js` 内容为空，使用 `scripts/repack-zip.js` 修复
3. **`ConfigError` 与 `errorMessage` 不兼容**：`errorMessage` 仅在 `FieldExecuteCode.Error` 时生效，`ConfigError` 不应使用
4. **Textarea 返回值换行符**：`apiBase` 需先 `.trim()` 再处理，防止带回车符导致 URL 拼接畸形

详见 `.workbuddy/memory/` 目录下的开发日志（本地保存，不上传 GitHub）。

## 📜 License

MIT

## 🔗 相关链接

- [钉钉开放平台](https://open.dingtalk.com/)
- [dingtalk-docs-cool-app npm](https://www.npmjs.com/package/dingtalk-docs-cool-app)
- [AI 字段上架申请表单](https://alidocs.dingtalk.com/notable/share/form/v014j6OJ5jxepK0Eq3p_hERWDMS_Wqw4Upz)
