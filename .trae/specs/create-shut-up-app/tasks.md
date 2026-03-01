# Tasks

- [x] Task 1: 创建项目基础结构
  - [x] 创建 index.html 基础页面结构
  - [x] 创建 styles.css 样式文件
  - [x] 创建 app.js JavaScript 逻辑文件

- [x] Task 2: 实现页面 UI 布局
  - [x] 实现深色主题背景
  - [x] 添加 "嘘" emoji 和标题 "Shut Up!"
  - [x] 创建反击强度选择按钮组（轻柔、平衡、激烈、超能量）
  - [x] 创建输入/输出波形显示 Canvas 区域
  - [x] 添加模式切换按钮
  - [x] 实现响应式布局适配移动端

- [x] Task 3: 实现麦克风音频输入
  - [x] 使用 MediaDevices API 获取麦克风权限
  - [x] 创建 AudioContext 和音频处理节点
  - [x] 处理麦克风权限错误情况
  - [x] 添加开始/停止控制按钮

- [x] Task 4: 实现输入波形可视化
  - [x] 使用 AnalyserNode 获取音频数据
  - [x] 使用 Canvas 绘制实时波形
  - [x] 实现波形动画效果（霓虹色系）
  - [x] 优化波形渲染性能

- [x] Task 5: 实现反击强度调节
  - [x] 实现四种强度级别的状态管理
  - [x] 添加按钮选中状态样式
  - [x] 将强度参数传递到音频处理逻辑

- [x] Task 6: 实现模式一 - 延迟回放
  - [x] 使用 DelayNode 实现 0.5 秒延迟
  - [x] 将延迟后的音频输出到扬声器
  - [x] 显示输出波形

- [x] Task 7: 实现模式二 - 声波抵消
  - [x] 实现音频反相处理逻辑
  - [x] 使用 GainNode 控制抵消强度
  - [x] 混合原始音频和反相声波
  - [x] 显示输出波形

- [x] Task 8: 实现模式三 - 干扰音频
  - [x] 生成或加载干扰音频（使用 OscillatorNode 模拟）
  - [x] 实现循环播放功能
  - [x] 添加音量控制
  - [x] 显示输出波形

- [x] Task 9: 实现模式四 - 高频刺耳
  - [x] 使用 OscillatorNode 生成高频声音（8000Hz+）
  - [x] 添加锯齿波或方波以增加刺耳感
  - [x] 实现循环播放
  - [x] 显示输出波形

- [x] Task 10: 实现波形显示切换
  - [x] 添加波形显示/隐藏切换功能
  - [x] 保存用户偏好设置到 localStorage

- [x] Task 11: 添加交互反馈和优化
  - [x] 添加按钮悬停和点击效果
  - [x] 添加状态指示器（运行中/停止）
  - [x] 优化音频处理性能
  - [x] 添加错误处理和用户提示

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 3
- Task 5 依赖 Task 2
- Task 6 依赖 Task 3 和 Task 4
- Task 7 依赖 Task 3 和 Task 4
- Task 8 依赖 Task 3 和 Task 4
- Task 9 依赖 Task 3 和 Task 4
- Task 10 依赖 Task 2
- Task 11 依赖所有前置任务
