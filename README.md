# 幸福工厂生产线计算器

一个用于计算 Satisfactory（幸福工厂）游戏中生产线所需机器数量的工具。

## 功能特点

- 📊 树状生产链可视化
- 🧮 自动计算机器需求
- 💾 配方保存/加载功能
- 📤 导出/导入 JSON 配方
- 📱 响应式设计，支持移动端

## 部署到 GitHub Pages

### 1. 创建 GitHub 仓库

在 GitHub 上创建一个新仓库，名称为 `satisfactory-calculator`

### 2. 修改 package.json

将 `package.json` 中的 `homepage` 字段修改为你的 GitHub Pages 地址：

```json
"homepage": "https://你的用户名.github.io/satisfactory-calculator"
```

### 3. 推送代码到 GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/satisfactory-calculator.git
git push -u origin main
```

### 4. 安装依赖并部署

```bash
npm install
npm run deploy
```

这会自动构建项目并推送到 `gh-pages` 分支。

### 5. 启用 GitHub Pages

1. 进入你的仓库设置（Settings）
2. 找到 "Pages" 部分
3. Source 选择 `gh-pages` 分支
4. 点击 Save

几分钟后，你的网站就会在 `https://你的用户名.github.io/satisfactory-calculator` 上线！

## 本地开发

```bash
npm install
npm start
```

在浏览器中打开 http://localhost:3000 即可查看。

## 使用说明

### 最终产物
填写你想要生产的目标产量

### 子材料
填写配方用量（单个上级产品需要多少个子材料）

例如：
- 最终产物：强化铁板，单机产量 5/分钟，目标 30/分钟
- 子材料：铁板，单机产量 20/分钟，配方用量 4（1个强化铁板需要4个铁板）

系统会自动计算：30强化铁板 × 4 = 需要120个铁板/分钟

## 技术栈

- React 18
- CSS3 (无外部UI库)
- LocalStorage (配方存储)

## License

MIT
