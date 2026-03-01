# Shut Up 应用规格文档

## Why
开发一款"以噪制噪"的趣味音频应用，通过 Web Audio API 实现实时音频处理和反击噪音功能，让发出噪声的人/物闭嘴。

## What Changes
- 创建完整的单页面 HTML 应用
- 实现麦克风音频输入和实时波形可视化
- 实现四种音频反击模式
- 实现反击强度调节功能
- 实现输入/输出波形显示切换

## Impact
- 新增文件: index.html, styles.css, app.js
- 使用技术: Web Audio API, Canvas, MediaDevices API
- 浏览器要求: 支持 Web Audio API 的现代浏览器

## ADDED Requirements

### Requirement: 应用基础架构
The system SHALL 提供一个完整的单页面 Web 应用

#### Scenario: 页面加载
- **WHEN** 用户打开应用
- **THEN** 页面显示标题、控制面板和波形显示区域

### Requirement: 麦克风音频输入
The system SHALL 获取用户麦克风权限并实时捕获音频

#### Scenario: 成功获取麦克风
- **WHEN** 用户点击开始按钮
- **THEN** 应用请求麦克风权限
- **AND** 成功获取后显示输入波形

#### Scenario: 麦克风权限被拒绝
- **WHEN** 用户拒绝麦克风权限
- **THEN** 显示友好的错误提示信息

### Requirement: 输入波形可视化
The system SHALL 使用 Canvas 实时显示输入音频波形

#### Scenario: 实时波形显示
- **WHEN** 麦克风正在捕获音频
- **THEN** 左侧波形区域实时显示音频波形动画

### Requirement: 反击强度调节
The system SHALL 提供四种反击强度级别

#### Scenario: 强度选择
- **WHEN** 用户点击强度按钮
- **THEN** 选中的强度高亮显示
- **AND** 反击效果根据强度变化

强度级别:
- 轻柔 (Low)
- 平衡 (Medium)
- 激烈 (High)
- 超能量 (Extreme)

### Requirement: 模式切换功能
The system SHALL 提供四种反击模式

#### Scenario: 模式一 - 延迟回放
- **WHEN** 用户选择模式一
- **THEN** 应用延迟 0.5 秒后播放录到的音频
- **AND** 制造认知失衡效果

#### Scenario: 模式二 - 声波抵消
- **WHEN** 用户选择模式二
- **THEN** 应用发出与输入波相反的声波
- **AND** 实现主动降噪效果

#### Scenario: 模式三 - 干扰音频
- **WHEN** 用户选择模式三
- **THEN** 循环播放干扰音频（重金属/喇叭声等）
- **AND** 干扰对方注意力

#### Scenario: 模式四 - 高频刺耳
- **WHEN** 用户选择模式四
- **THEN** 循环播放超大、高频、刺耳的声音
- **AND** 使对方眩晕

### Requirement: 输出波形可视化
The system SHALL 使用 Canvas 实时显示输出音频波形

#### Scenario: 实时输出显示
- **WHEN** 反击模式正在运行
- **THEN** 右侧波形区域实时显示输出音频波形

### Requirement: 波形显示切换
The system SHALL 允许用户显示/隐藏波形图

#### Scenario: 切换显示
- **WHEN** 用户点击模式切换按钮
- **THEN** 波形图区域显示或隐藏

### Requirement: 响应式设计
The system SHALL 适配不同屏幕尺寸

#### Scenario: 移动端适配
- **WHEN** 用户在移动设备打开应用
- **THEN** 界面元素自适应屏幕大小
- **AND** 保持功能可用

## UI 设计规范

### 布局
- 顶部中央："嘘" emoji (🤫) + 标题 "Shut Up!"
- 中部：反击强度选择按钮组
- 中下部：左右并排的两个波形显示区域
  - 左侧：输入波形图
  - 右侧：输出波形图
- 右上角：模式切换按钮

### 视觉风格
- 深色主题背景
- 波形使用霓虹色系（青色/紫色）
- 按钮使用圆角设计
- 选中状态有明显视觉反馈

### 交互反馈
- 按钮悬停效果
- 选中状态高亮
- 波形动画流畅
