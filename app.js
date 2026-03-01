// Shut Up 应用主逻辑
class ShutUpApp {
    constructor() {
        this.audioContext = null;
        this.mediaStream = null;
        this.sourceNode = null;
        this.inputAnalyser = null;
        this.outputAnalyser = null;
        this.isRunning = false;
        this.currentMode = 1;
        this.currentIntensity = 'medium';
        this.wavesVisible = true;
        this.animationId = null;
        this.modeNodes = [];

        // 强度配置
        this.intensityConfig = {
            low: { gain: 0.3, delay: 0.5 },
            medium: { gain: 0.6, delay: 0.5 },
            high: { gain: 0.8, delay: 0.5 },
            extreme: { gain: 1.0, delay: 0.5 }
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.loadPreferences();
        this.resizeCanvases();
        window.addEventListener('resize', () => this.resizeCanvases());
    }

    bindEvents() {
        // 开始/停止按钮
        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('stopBtn').addEventListener('click', () => this.stop());

        // 强度按钮
        document.querySelectorAll('.intensity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setIntensity(e.target.dataset.intensity));
        });

        // 模式按钮
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setMode(parseInt(e.currentTarget.dataset.mode)));
        });

        // 波形切换按钮
        document.getElementById('toggleWavesBtn').addEventListener('click', () => this.toggleWaves());
    }

    loadPreferences() {
        const saved = localStorage.getItem('shutUpPreferences');
        if (saved) {
            const prefs = JSON.parse(saved);
            this.wavesVisible = prefs.wavesVisible !== false;
            if (!this.wavesVisible) {
                document.getElementById('waveformContainer').classList.add('hidden');
                document.getElementById('toggleWavesBtn').classList.add('hidden-waves');
            }
        }
    }

    savePreferences() {
        localStorage.setItem('shutUpPreferences', JSON.stringify({
            wavesVisible: this.wavesVisible
        }));
    }

    resizeCanvases() {
        const inputCanvas = document.getElementById('inputCanvas');
        const outputCanvas = document.getElementById('outputCanvas');
        
        [inputCanvas, outputCanvas].forEach(canvas => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width;
            canvas.height = rect.height;
        });
    }

    async start() {
        try {
            // 检查是否支持 getUserMedia
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('您的浏览器不支持音频输入功能，请使用 Chrome、Safari 或 Firefox 浏览器');
            }

            // 检查是否在安全上下文（HTTPS 或 localhost）
            if (!window.isSecureContext) {
                throw new Error('请在 HTTPS 环境或 localhost 下访问此应用，以启用麦克风功能');
            }
            
            // 创建 AudioContext（必须在用户交互后）
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 移动端可能需要恢复 AudioContext
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            // 获取麦克风权限
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                } 
            });
            
            // 创建音频源
            this.sourceNode = this.audioContext.createMediaStreamSource(this.mediaStream);
            
            // 创建分析器
            this.inputAnalyser = this.audioContext.createAnalyser();
            this.inputAnalyser.fftSize = 2048;
            this.outputAnalyser = this.audioContext.createAnalyser();
            this.outputAnalyser.fftSize = 2048;
            
            // 连接输入分析器
            this.sourceNode.connect(this.inputAnalyser);
            
            // 应用当前模式
            this.applyMode();
            
            // 开始可视化
            this.isRunning = true;
            this.visualize();
            
            // 更新UI
            this.updateUIState(true);
            this.showStatus('反击进行中...', true);
            
        } catch (error) {
            this.handleError(error);
        }
    }

    stop() {
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // 断开所有节点
        this.modeNodes.forEach(node => {
            try {
                node.disconnect();
            } catch (e) {}
        });
        this.modeNodes = [];
        
        if (this.sourceNode) {
            try {
                this.sourceNode.disconnect();
            } catch (e) {}
            this.sourceNode = null;
        }
        
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        // 更新UI
        this.updateUIState(false);
        this.showStatus('已停止', false);
        
        // 清空画布
        this.clearCanvases();
    }

    applyMode() {
        // 清除之前的模式节点
        this.modeNodes.forEach(node => {
            try {
                node.disconnect();
            } catch (e) {}
        });
        this.modeNodes = [];
        
        const config = this.intensityConfig[this.currentIntensity];
        
        switch (this.currentMode) {
            case 1:
                this.applyMode1(config);
                break;
            case 2:
                this.applyMode2(config);
                break;
            case 3:
                this.applyMode3(config);
                break;
            case 4:
                this.applyMode4(config);
                break;
        }
    }

    // 模式一：延迟回放
    applyMode1(config) {
        const delayNode = this.audioContext.createDelay();
        delayNode.delayTime.value = config.delay;
        
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = config.gain;
        
        this.sourceNode.connect(delayNode);
        delayNode.connect(gainNode);
        gainNode.connect(this.outputAnalyser);
        this.outputAnalyser.connect(this.audioContext.destination);
        
        this.modeNodes = [delayNode, gainNode];
    }

    // 模式二：声波抵消
    applyMode2(config) {
        // 创建反相增益节点
        const invertGain = this.audioContext.createGain();
        invertGain.gain.value = -config.gain;
        
        // 创建混合增益节点
        const mixGain = this.audioContext.createGain();
        mixGain.gain.value = 0.5;
        
        // 原始音频路径
        const originalGain = this.audioContext.createGain();
        originalGain.gain.value = 0.5;
        
        this.sourceNode.connect(originalGain);
        this.sourceNode.connect(invertGain);
        
        originalGain.connect(mixGain);
        invertGain.connect(mixGain);
        
        mixGain.connect(this.outputAnalyser);
        this.outputAnalyser.connect(this.audioContext.destination);
        
        this.modeNodes = [invertGain, mixGain, originalGain];
    }

    // 模式三：干扰音频
    applyMode3(config) {
        // 创建振荡器模拟干扰音
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 150;
        
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = config.gain * 0.5;
        
        // 创建 LFO 调制频率
        const lfo = this.audioContext.createOscillator();
        lfo.frequency.value = 10;
        const lfoGain = this.audioContext.createGain();
        lfoGain.gain.value = 50;
        
        lfo.connect(lfoGain);
        lfoGain.connect(oscillator.frequency);
        
        oscillator.connect(gainNode);
        
        // 混合麦克风输入
        const inputGain = this.audioContext.createGain();
        inputGain.gain.value = 0.3;
        this.sourceNode.connect(inputGain);
        
        const mixGain = this.audioContext.createGain();
        mixGain.gain.value = 1;
        
        gainNode.connect(mixGain);
        inputGain.connect(mixGain);
        
        mixGain.connect(this.outputAnalyser);
        this.outputAnalyser.connect(this.audioContext.destination);
        
        oscillator.start();
        lfo.start();
        
        this.modeNodes = [oscillator, gainNode, lfo, lfoGain, inputGain, mixGain];
    }

    // 模式四：高频刺耳
    applyMode4(config) {
        // 创建高频振荡器
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = 'square';
        oscillator.frequency.value = 8000;
        
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = config.gain * 0.3;
        
        // 创建扫频效果
        const sweepOsc = this.audioContext.createOscillator();
        sweepOsc.frequency.value = 0.5;
        const sweepGain = this.audioContext.createGain();
        sweepGain.gain.value = 2000;
        
        sweepOsc.connect(sweepGain);
        sweepGain.connect(oscillator.frequency);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.outputAnalyser);
        this.outputAnalyser.connect(this.audioContext.destination);
        
        oscillator.start();
        sweepOsc.start();
        
        this.modeNodes = [oscillator, gainNode, sweepOsc, sweepGain];
    }

    visualize() {
        if (!this.isRunning) return;
        
        const inputCanvas = document.getElementById('inputCanvas');
        const outputCanvas = document.getElementById('outputCanvas');
        const inputCtx = inputCanvas.getContext('2d');
        const outputCtx = outputCanvas.getContext('2d');
        
        const bufferLength = this.inputAnalyser.frequencyBinCount;
        const inputData = new Uint8Array(bufferLength);
        const outputData = new Uint8Array(bufferLength);
        
        const draw = () => {
            if (!this.isRunning) return;
            
            this.animationId = requestAnimationFrame(draw);
            
            // 获取输入数据
            this.inputAnalyser.getByteTimeDomainData(inputData);
            
            // 获取输出数据
            if (this.outputAnalyser) {
                this.outputAnalyser.getByteTimeDomainData(outputData);
            }
            
            // 绘制输入波形
            this.drawWaveform(inputCtx, inputCanvas, inputData, '#00d4ff');
            
            // 绘制输出波形
            this.drawWaveform(outputCtx, outputCanvas, outputData, '#9b59b6');
        };
        
        draw();
    }

    drawWaveform(ctx, canvas, data, color) {
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;
        
        ctx.beginPath();
        
        const sliceWidth = width / data.length;
        let x = 0;
        
        for (let i = 0; i < data.length; i++) {
            const v = data[i] / 128.0;
            const y = (v * height) / 2;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            
            x += sliceWidth;
        }
        
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    clearCanvases() {
        const inputCanvas = document.getElementById('inputCanvas');
        const outputCanvas = document.getElementById('outputCanvas');
        const inputCtx = inputCanvas.getContext('2d');
        const outputCtx = outputCanvas.getContext('2d');
        
        inputCtx.clearRect(0, 0, inputCanvas.width, inputCanvas.height);
        outputCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
    }

    setIntensity(intensity) {
        this.currentIntensity = intensity;
        
        // 更新按钮状态
        document.querySelectorAll('.intensity-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-intensity="${intensity}"]`).classList.add('active');
        
        // 如果正在运行，重新应用模式
        if (this.isRunning) {
            this.applyMode();
        }
    }

    setMode(mode) {
        this.currentMode = mode;
        
        // 更新按钮状态
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
        
        // 如果正在运行，重新应用模式
        if (this.isRunning) {
            this.applyMode();
        }
    }

    toggleWaves() {
        this.wavesVisible = !this.wavesVisible;
        const container = document.getElementById('waveformContainer');
        const btn = document.getElementById('toggleWavesBtn');
        
        if (this.wavesVisible) {
            container.classList.remove('hidden');
            btn.classList.remove('hidden-waves');
        } else {
            container.classList.add('hidden');
            btn.classList.add('hidden-waves');
        }
        
        this.savePreferences();
    }

    updateUIState(running) {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const statusIndicator = document.getElementById('statusIndicator');
        
        if (running) {
            startBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');
            statusIndicator.classList.add('active');
        } else {
            startBtn.classList.remove('hidden');
            stopBtn.classList.add('hidden');
            statusIndicator.classList.remove('active');
        }
    }

    showStatus(message, active) {
        const statusText = document.querySelector('.status-text');
        const statusDot = document.querySelector('.status-dot');
        
        statusText.textContent = message;
        
        if (active) {
            statusDot.style.background = '#e74c3c';
        } else {
            statusDot.style.background = '#2ecc71';
        }
    }

    handleError(error) {
        console.error('Audio error:', error);
        
        let message = '发生错误，请重试';
        
        if (error.name === 'NotAllowedError') {
            message = '请允许麦克风权限以使用此应用。iOS用户请确保在"设置 > Safari > 麦克风"中允许访问';
        } else if (error.name === 'NotFoundError') {
            message = '未找到麦克风设备';
        } else if (error.name === 'NotReadableError') {
            message = '无法访问麦克风，可能已被其他应用占用';
        } else if (error.name === 'SecurityError') {
            message = '安全错误：请在 HTTPS 环境或 localhost 下访问';
        } else if (error.message) {
            message = error.message;
        }
        
        this.showError(message);
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        
        setTimeout(() => {
            errorDiv.classList.add('hidden');
        }, 5000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ShutUpApp();
});
