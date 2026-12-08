# ljh-web — 教学评价系统前端 (Vue 3 + TypeScript + Element Plus + ECharts)

## 技术特点
- **100% 纯组件库构建**：全部页面布局、网格、卡片、表格、表单、弹窗均基于 **Element Plus** 组件与 props 实现，**零手写 CSS 文件与零 `<style>` 标签**。
- **ECharts 数据可视化**：柱状图（各课程均分与参评人次、随堂/期中/期末对比）与饼图/环形图（得分分布、线上 vs 硬件渠道占比），并支持一键导出后端 Excelize `.xlsx` 报表。
- **RBAC 权限隔离**：基于后端下发的动态菜单与角色等级进行路由守卫与菜单渲染。
- **MQTT 硬件联调模拟器**：内置 USB IC 读卡器串口帧模拟刷卡与教室壁挂触控终端提交模拟，直观演示双重防重与 LED 状态屏指令下发。

## 启动与构建
```bash
npm install
npm run dev    # 开发模式（自动代理 /api 至 http://127.0.0.1:8080）
npm run build  # vue-tsc 类型检查 + Vite 生产构建
```
