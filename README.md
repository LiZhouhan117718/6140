# 在机器翻译之后 · 李周函个人作品集

INT6140 个人作品集（ePortfolio）——聚焦一项前沿科技：**大语言模型驱动的生成式翻译（LLM-based Generative Translation）**，剖析它对跨国品牌本地化的工作流程、技能图谱与员工福祉的重塑。

## 结构

```
index.html          单页作品集（六部分：职业画像 / 技术剖析 / 福祉设计 / 反思与路线 / AI 声明 / 参考文献）
assets/styles.css   设计系统与打印样式（A4）
assets/charts.js    手写 SVG 图表：工作流、技能雷达、福祉花瓣、OCAI 象限、四代演进、三层影响
```

## 技术说明

- 纯静态：HTML + CSS + 原生 JS，无框架、无外链依赖，断网可读、可打印。
- 图表全部为手写 SVG（`charts.js` 运行时生成），不依赖图表库与 CDN。
- 右下角「打印 / 导出 PDF」按钮调用浏览器打印，配套 `@media print` 输出 A4 版式。

## 本地预览

```bash
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 授权

内容与设计归作者所有，仅供课程评阅与求职展示使用。
