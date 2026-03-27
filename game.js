// 小青蛙跳一跳 - 微信小游戏版本
// 预设荷叶颜色 - 自然绿色系
const LILY_PAD_COLORS = [
  '#66BB6A', // 柔和嫩绿
  '#81C784', // 清新浅绿
  '#4CAF50', // 标准绿色
  '#A5D6A7', // 极浅绿
  '#388E3C', // 深绿
  '#2E7D32', // 墨绿
  '#C8E6C9', // 薄荷浅绿
  '#558B6E'  // 青绿
];

// 落水水花特效类
class SplashEffect {
  constructor(x, y, scale) {
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.startTime = Date.now();
    this.duration = 500; // 动画持续500ms
    this.finished = false;
    this.maxRadius = 60 * scale;
  }

  getProgress() {
    const elapsed = Date.now() - this.startTime;
    return Math.min(elapsed / this.duration, 1);
  }

  // 使用缓动函数让扩散更柔和
  easeOutQuad(t) {
    return t * (2 - t);
  }

  // 透明度变化更自然：先快速显现然后缓慢消失
  getOpacity(t) {
    // 0-0.2 快速上升，0.2-1 缓慢下降
    if (t < 0.2) {
      return 0.5 * (t / 0.2);
    } else {
      return 0.5 * (1 - (t - 0.2) / 0.8);
    }
  }

  draw(ctx, cameraX) {
    if (this.finished) return;

    const progress = this.getProgress();
    const easedProgress = this.easeOutQuad(progress);
    const drawX = this.x - cameraX;
    const drawY = this.y;

    // 水花使用缓动扩散，更柔和
    const radius = this.maxRadius * easedProgress;
    const opacity = this.getOpacity(progress);

    ctx.beginPath();
    ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(135, 206, 235, ${opacity})`;
    ctx.fill();

    // 添加外圈高光
    ctx.beginPath();
    ctx.arc(drawX, drawY, radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.8})`;
    ctx.lineWidth = 2 * (1 - progress * 0.5);
    ctx.stroke();

    // 内圈高光
    ctx.beginPath();
    ctx.arc(drawX, drawY, radius * 0.3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.6})`;
    ctx.lineWidth = 1 * (1 - progress * 0.5);
    ctx.stroke();

    // 检查动画是否完成
    if (progress >= 1) {
      this.finished = true;
    }
  }

  isFinished() {
    return this.finished;
  }
}

// 荷叶类
class Block {
  constructor(x, y, width, baseHeight) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.baseHeight = baseHeight;
    this.height = baseHeight;
    this.originalY = y;
    this.color = this.getRandomColor();
    this.darkColor = this.darkenColor(this.color, 20);
    this.scaleY = 1; // 用于压缩动画
  }

  getRandomColor() {
    return LILY_PAD_COLORS[Math.floor(Math.random() * LILY_PAD_COLORS.length)];
  }

  darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, (num >> 8 & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  setCompression(compression) {
    // compression 0-1，最大压缩到 0.8
    this.scaleY = 1 - compression * 0.2;
    this.height = this.baseHeight * this.scaleY;
    this.y = this.originalY + this.baseHeight * (1 - this.scaleY);
  }

  draw(ctx, cameraX) {
    const centerX = this.x + this.width / 2 - cameraX;
    const centerY = this.y + this.height / 2;
    const radiusX = this.width / 2;
    const radiusY = this.height / 2;

    // 绘制阴影
    ctx.beginPath();
    ctx.ellipse(centerX + 2, centerY + 2, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fill();

    // 绘制荷叶主体
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();

    // 荷叶边缘轮廓
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.darkColor;
    ctx.stroke();

    // 绘制自然的叶脉 - 从中心辐射出去
    ctx.beginPath();
    ctx.strokeStyle = this.darkColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.6;
    // 主叶脉
    for (let i = 0; i < 8; i++) {
      const angle = (i * 45 - 135) * Math.PI / 180;
      const endX = centerX + Math.cos(angle) * radiusX * 0.85;
      const endY = centerY + Math.sin(angle) * radiusY * 0.85;
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(endX, endY);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 添加一点高光让荷叶更立体
    const gradient = ctx.createRadialGradient(
      centerX - radiusX * 0.3, centerY - radiusY * 0.3, 0,
      centerX, centerY, Math.max(radiusX, radiusY)
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  getCenterX() {
    return this.x + this.width / 2;
  }
}

// 小青蛙类
class Player {
  constructor(x, y, blockWidth) {
    this.x = x;
    this.y = y;
    this.rotation = 0;
    this.baseWidth = blockWidth * 0.5;
    this.width = this.baseWidth;
    this.height = this.width * 1.6;
    this.baseHeight = this.height;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isJumping = false;
    this.isFalling = false;
    this.charge = 0; // 蓄力值 0-1，用于压缩
    this.landSquash = 0; // 落地挤压 0-1
  }

  resizeByBlock(blockWidth) {
    this.baseWidth = blockWidth * 0.5;
    this.width = this.baseWidth;
    this.baseHeight = this.width * 1.6;
    this.height = this.baseHeight;
  }

  setCharge(charge) {
    this.charge = charge; // 0-1
  }

  setLandSquash(squash) {
    this.landSquash = squash;
  }

  draw(ctx, cameraX) {
    const centerX = (this.x + this.width / 2) - cameraX;
    const baseY = this.y + this.height; // 脚底位置

    // 根据蓄力计算压缩 + 落地挤压
    // 蓄力越大，压缩越多；落地时额外挤压
    const chargeCompress = this.charge * 0.3;
    const landCompress = this.landSquash * 0.15;
    const scaleY = 1 - chargeCompress - landCompress; // 最大压缩合计45%
    const scaleX = 1 + (chargeCompress + landCompress) * 0.3; // 横向稍微伸展，更自然
    const leanBackAngle = -this.charge * 20; // 后仰角度，蓄力越大越后仰

    ctx.save();

    // 变换原点到底部中心，这样压缩和旋转都以脚底为基准
    ctx.translate(centerX, baseY);

    // 应用旋转
    if (this.isJumping || this.isFalling) {
      ctx.rotate((this.rotation) * Math.PI / 180);
    } else {
      // 站立时后仰蓄力
      ctx.rotate(leanBackAngle * Math.PI / 180);
    }

    // Y方向压缩 + X方向稍微伸展，模拟挤压效果
    ctx.scale(scaleX, scaleY);

    // 绘制小青蛙
    this.drawFrog(ctx);

    ctx.restore();
  }

  drawFrog(ctx) {
    // 整体造型：圆圆的胖胖的简约风格小青蛙

    // 身体 - 圆滚滚的
    const bodySize = this.width * 0.8;
    ctx.beginPath();
    ctx.arc(0, -bodySize * 0.3, bodySize / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#66BB6A';
    ctx.fill();

    // 肚皮 - 浅色圆形
    const bellySize = bodySize * 0.55;
    ctx.beginPath();
    ctx.arc(0, -bodySize * 0.1, bellySize / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#A5D6A7';
    ctx.fill();

    // 眼睛突出 - 圆圆的
    const eyeRadius = bodySize * 0.18;
    const eyeOffsetX = bodySize * 0.25;
    const eyeOffsetY = -bodySize * 0.45;

    // 左眼
    ctx.beginPath();
    ctx.arc(-eyeOffsetX, eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 右眼
    ctx.beginPath();
    ctx.arc(eyeOffsetX, eyeOffsetY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 眼珠
    const pupilRadius = eyeRadius * 0.5;
    ctx.beginPath();
    ctx.arc(-eyeOffsetX, eyeOffsetY - 1, pupilRadius, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX, eyeOffsetY - 1, pupilRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#2E7D32';
    ctx.fill();

    // 眼珠高光
    const highlightRadius = pupilRadius * 0.4;
    ctx.beginPath();
    ctx.arc(-eyeOffsetX - 1, eyeOffsetY - 2, highlightRadius, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX - 1, eyeOffsetY - 2, highlightRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 微笑嘴巴 - 简单弧线
    ctx.beginPath();
    ctx.strokeStyle = '#2E7D32';
    ctx.lineWidth = 2;
    ctx.arc(0, -bodySize * 0.2, bodySize * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // 后腿 - 蹲坐姿势，圆圆的
    const legSize = bodySize * 0.3;
    ctx.beginPath();
    ctx.fillStyle = '#4CAF50';
    // 左后腿
    ctx.ellipse(-bodySize * 0.35, bodySize * 0.1, legSize, legSize * 0.7, -0.3, 0, Math.PI * 2);
    // 右后腿
    ctx.ellipse(bodySize * 0.35, bodySize * 0.1, legSize, legSize * 0.7, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // 前腿 - 短短的
    const frontLegSize = bodySize * 0.22;
    ctx.beginPath();
    ctx.fillStyle = '#66BB6A';
    // 左前腿
    ctx.ellipse(-bodySize * 0.22, bodySize * 0.3, frontLegSize, frontLegSize * 0.6, 0, 0, Math.PI * 2);
    // 右前腿
    ctx.ellipse(bodySize * 0.22, bodySize * 0.3, frontLegSize, frontLegSize * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  getCenterX() {
    return this.x + this.width / 2;
  }

  getBottomY() {
    return this.y + this.height;
  }

  updateRotation() {
    // 根据竖直速度计算旋转角度，更符合抛物线运动
    // 上升时velocityY为负，向前倾斜；下落时velocityY为正，向前倾倒
    if (this.velocityX > 0) {
      // 基础旋转跟随速度，最大限制在90度以内
      const targetRotation = Math.min(this.velocityY * 8 + 5, 85);
      // 平滑插值旋转，更自然的跟随速度
      this.rotation += (targetRotation - this.rotation) * 0.15;
    }
  }
}

// 浮动得分文字绘制类（微信小游戏没有DOM，所以改用canvas绘制）
class FloatingScore {
  constructor(x, y, score, isCenter, combo, scale) {
    this.x = x;
    this.y = y;
    this.score = score;
    this.isCenter = isCenter;
    this.combo = combo;
    this.scale = scale;
    this.startTime = Date.now();
    this.duration = 600;
    this.finished = false;
  }

  getProgress() {
    const elapsed = Date.now() - this.startTime;
    return Math.min(elapsed / this.duration, 1);
  }

  easeOutQuad(t) {
    return t * (2 - t);
  }

  draw(ctx, cameraX) {
    if (this.finished) return;

    const progress = this.getProgress();
    const easedProgress = this.easeOutQuad(progress);

    const drawX = this.x - cameraX;
    const drawY = this.y - easedProgress * 50 * this.scale;

    let fontSize = this.isCenter ? (18 * this.scale) : (16 * this.scale);
    if (this.combo > 1 && this.isCenter) {
      fontSize = (16 + this.combo * 2) * this.scale;
    }

    let text = `+${this.score}`;
    if (this.combo > 1 && this.isCenter) {
      text += ` (${this.combo}连击)`;
    }

    const color = this.isCenter ? '#52c41a' : '#2c5c3e';
    const opacity = 1 - easedProgress;
    const scale = 1 + easedProgress * 0.2;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = `${fontSize}px sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.translate(drawX, drawY);
    ctx.scale(scale, scale);
    ctx.fillText(text, 0, 0);
    ctx.restore();

    if (progress >= 1) {
      this.finished = true;
    }
  }

  isFinished() {
    return this.finished;
  }
}

// 游戏主类
class Game {
  constructor() {
    // 获取微信小游戏画布
    this.canvas = wx.createCanvas();
    this.ctx = this.canvas.getContext('2d');

    // 获取屏幕尺寸
    const { windowWidth, windowHeight } = wx.getSystemInfoSync();
    this.screenWidth = windowWidth;
    this.screenHeight = windowHeight;

    // 记录初始窗口尺寸用于检测旋转
    this.lastWindowWidth = windowWidth;
    this.lastWindowHeight = windowHeight;

    // 缩放系数 - 响应式计算
    this.calculateScale();

    // 游戏参数配置
    this.config = {
      minChargeTime: 100,
      chargeCycleTime: 1500, // 完整蓄力周期时间（从0到最大再到0）约1.5秒一个循环
      // 计算最大力度让它最大跳跃距离约等于画布可见宽度的80%
      gravity: 0.5,
      powerCoefficient: 0.013, // 力度系数调整后最大跳跃距离约为画布宽度的40%（减小50%）
      baseBlockHeight: 0.6, // 荷叶高度 = 宽度 * 0.6
      centerThreshold: 10 * this.scale,
      yVariation: 20 * this.scale, // Y轴波动范围
      // 荷叶动态大小参数 - 初始更大，降低游戏初期难度
      initialMinBlockWidth: 80 * this.scale,
      initialMaxBlockWidth: 120 * this.scale,
      finalMinBlockWidth: 40 * this.scale,
      finalMaxBlockWidth: 70 * this.scale,
      difficultyScoreThreshold: 50, // 达到这个分数后荷叶缩小到最小
      initialSpacing: 30 * this.scale,
      maxSpacing: 180 * this.scale,
      // 虚影青蛙透明度渐变参数
      ghostFrogInitialOpacity: 0.3, // 初始透明度
      ghostFrogDisappearScore: 20    // 达到此分数后虚影完全消失
    };

    this.resizeCanvas();
    this.bindEvents();

    // 监听屏幕旋转
    wx.onWindowResize(() => {
      const { windowWidth, windowHeight } = wx.getSystemInfoSync();
      this.handleResize(windowWidth, windowHeight);
    });

    this.bestScore = this.loadBestScore();

    this.floatingScores = [];
    this.splashEffects = [];
    this.targetCameraX = 0;
    // 落点预览虚影青蛙
    this.ghostFrog = null;
    this.init();
  }

  calculateScale() {
    const baseWidth = 375;
    const screenWidth = this.screenWidth;
    this.scale = Math.min(screenWidth / baseWidth, 2);
  }

  handleResize(newWidth, newHeight) {
    // 检测是否发生屏幕旋转（宽高比例显著变化）
    const widthChanged = Math.abs(newWidth - this.lastWindowWidth) > 50;
    const heightChanged = Math.abs(newHeight - this.lastWindowHeight) > 50;
    const orientationChanged = widthChanged && heightChanged;

    this.lastWindowWidth = newWidth;
    this.lastWindowHeight = newHeight;
    this.screenWidth = newWidth;
    this.screenHeight = newHeight;

    this.calculateScale();
    this.config.initialMinBlockWidth = 80 * this.scale;
    this.config.initialMaxBlockWidth = 120 * this.scale;
    this.config.finalMinBlockWidth = 40 * this.scale;
    this.config.finalMaxBlockWidth = 70 * this.scale;
    this.config.centerThreshold = 10 * this.scale;
    this.config.yVariation = 20 * this.scale;
    this.config.initialSpacing = 30 * this.scale;
    this.config.maxSpacing = 180 * this.scale;
    this.resizeCanvas();

    // 屏幕旋转后重置游戏以保持正确比例
    if (orientationChanged && !this.isGameOver) {
      this.floatingScores = [];
      setTimeout(() => {
        this.init();
      }, 100);
    }

    this.draw();
  }

  resizeCanvas() {
    this.canvas.width = this.screenWidth;
    this.canvas.height = this.screenHeight;
    this.width = this.canvas.width;
    this.height = this.canvas.height;

    // 重置基底Y坐标
    this.baseY = this.height - 80 * this.scale;
  }

  bindEvents() {
    // 微信小游戏触摸事件
    wx.onTouchStart((res) => {
      if (res.touches.length > 0) {
        this.startCharge(res.touches[0]);
      }
    });

    wx.onTouchEnd(() => {
      this.endJump();
    });

    // 显示再次开始按钮（游戏结束后点击任意地方重启）
  }

  init() {
    this.blocks = [];
    this.score = 0;
    this.isGameOver = false;
    this.isCharging = false;
    this.chargeStartTime = 0;
    this.cameraX = 0;
    this.targetCameraX = 0;
    this.combo = 0;
    this.currentBlockCompression = 0;
    this.splashEffects = [];
    this.floatingScores = [];
    this.ghostFrog = null;

    // 生成第一个荷叶 - 游戏开始时更大，更容易跳
    const firstBlockX = 50 * this.scale;
    const firstBlockWidth = 110 * this.scale;
    const firstBlockHeight = firstBlockWidth * 0.6;
    const firstBlockY = this.baseY;
    const firstBlock = new Block(firstBlockX, firstBlockY, firstBlockWidth, firstBlockHeight);
    this.blocks.push(firstBlock);

    this.generateNextBlock();

    // 放置小青蛙在第一个荷叶边缘
    const playerX = firstBlockX + firstBlockWidth - firstBlock.width * 0.25;
    this.player = new Player(playerX, 0, firstBlockWidth);
    const playerY = firstBlockY - this.playerHeight;
    this.player.y = playerY;

    this.gameLoop();
  }

  get playerHeight() {
    return this.player ? this.player.height : 30 * this.scale;
  }

  restart() {
    // 清除所有浮动得分
    this.floatingScores = [];
    setTimeout(() => {
      this.init();
    }, 200);
  }

  generateNextBlock() {
    const lastBlock = this.blocks[this.blocks.length - 1];
    // 根据得分计算难度系数，0 到 1 之间，得分越高越难
    const difficultyFactor = Math.min(this.score / this.config.difficultyScoreThreshold, 1);

    // 间距随着难度增加而增大
    const minSpacing = this.config.initialSpacing;
    const maxSpacing = this.config.maxSpacing;
    const currentMinSpacing = minSpacing + (maxSpacing - minSpacing) * difficultyFactor * 0.3;
    const currentMaxSpacing = maxSpacing;
    const spacing = currentMinSpacing + Math.random() * (currentMaxSpacing - currentMinSpacing);

    // 荷叶宽度随着得分增加逐渐变小
    const minWidth = this.config.initialMinBlockWidth * (1 - difficultyFactor) + this.config.finalMinBlockWidth * difficultyFactor;
    const maxWidth = this.config.initialMaxBlockWidth * (1 - difficultyFactor) + this.config.finalMaxBlockWidth * difficultyFactor;
    const width = minWidth + Math.random() * (maxWidth - minWidth);

    let x = lastBlock.x + lastBlock.width + spacing;
    // 限制最大X坐标，确保新荷叶完全可见在屏幕范围内
    // 最大X = 当前相机X + canvas宽度 - 荷叶宽度
    const maxX = this.cameraX + this.width - width;
    if (x > maxX) {
      x = maxX;
    }
    const yVariation = (Math.random() - 0.5) * this.config.yVariation;
    const y = this.baseY + yVariation;
    const height = width * this.config.baseBlockHeight;

    const newBlock = new Block(x, y, width, height);
    this.blocks.push(newBlock);
  }

  startCharge(touch) {
    if (this.isGameOver) {
      // 游戏结束后点击重新开始
      this.restart();
      return;
    }
    if (this.player.isJumping) return;

    this.isCharging = true;
    this.chargeStartTime = Date.now();
    this.currentBlockCompression = 0;
    this.updateGhostFrogPosition();
    this.updateChargeBar();
  }

  updateChargeBar() {
    if (!this.isCharging) return;

    const elapsedTime = Date.now() - this.chargeStartTime;
    // 使用正弦函数实现循环蓄力：0 → 1 → 0 → 1 ...
    // sin(0) = 0, sin(π/2) = 1, sin(π) = 0, sin(3π/2) = -1 → 取绝对值后就是 0→1→0→1
    const cycleProgress = (elapsedTime / this.config.chargeCycleTime) * Math.PI;
    const cyclicCharge = Math.abs(Math.sin(cycleProgress));
    this.currentBlockCompression = cyclicCharge;

    const currentBlock = this.blocks[this.blocks.length - 1];
    currentBlock.setCompression(this.currentBlockCompression);
    // 更新小青蛙蓄力压缩动画
    this.player.setCharge(this.currentBlockCompression);
    // 更新预测落点位置
    this.updateGhostFrogPosition();

    if (this.isCharging) {
      // 在微信小游戏中使用requestAnimationFrame
      this.canvas.requestAnimationFrame(() => this.updateChargeBar());
    }
  }

  // 计算预测落点位置
  calculateLandingPosition(power) {
    const startX = this.player.x + this.player.width / 2;
    const startY = this.player.y + this.player.height;
    const vx = power;
    const vy = -power * 0.8;
    const gravity = this.config.gravity;

    // 求解一元二次方程: 0.5*gravity*t^2 + vy*t + (startY - targetY) = 0
    // targetY 就是落点的y坐标，等于baseY附近（水面高度）
    // 我们求落地时间t
    const targetY = this.baseY + this.config.yVariation / 2;
    const a = 0.5 * gravity;
    const b = vy;
    const c = startY - targetY;
    const discriminant = b * b - 4 * a * c;

    if (discriminant < 0) {
      return null;
    }

    // 取正根（时间为正）
    const t = (-b + Math.sqrt(discriminant)) / (2 * a);
    const endX = startX + vx * t - this.player.width / 2;
    const endY = targetY - this.player.height;

    return { x: endX, y: endY };
  }

  // 更新虚影青蛙位置
  updateGhostFrogPosition() {
    if (!this.isCharging) {
      this.ghostFrog = null;
      return;
    }

    const maxPower = this.screenWidth * 0.8 * this.config.powerCoefficient;
    const power = this.currentBlockCompression * maxPower;
    const landingPos = this.calculateLandingPosition(power);

    if (landingPos) {
      this.ghostFrog = {
        x: landingPos.x,
        y: landingPos.y,
        width: this.player.baseWidth,
        height: this.player.baseHeight
      };
    } else {
      this.ghostFrog = null;
    }
  }

  endJump() {
    if (!this.isCharging) return;

    this.isCharging = false;
    // 跳跃后清除虚影
    this.ghostFrog = null;

    const elapsedTime = Date.now() - this.chargeStartTime;
    // 如果蓄力时间太短，用最小值，保证至少能跳出去
    if (elapsedTime < this.config.minChargeTime) {
      this.currentBlockCompression = 0.3;
    }
    // this.currentBlockCompression 已经是 0-1 之间的循环蓄力值
    // 最大力度刚好能跳大约一个屏幕宽度
    const maxPower = this.screenWidth * 0.8 * this.config.powerCoefficient;
    const power = this.currentBlockCompression * maxPower;

    // 荷叶恢复形状动画已经在update中处理
    this.player.isJumping = true;
    this.player.velocityX = power;
    this.player.velocityY = -power * 0.8;
  }

  update() {
    if (this.player.isJumping) {
      // 释放后荷叶和青蛙平滑恢复，使用缓动恢复更自然
      const currentBlock = this.blocks[this.blocks.length - 1];
      if (this.currentBlockCompression > 0.01) {
        // 使用更平缓的恢复速度，让动画过渡更流畅
        this.currentBlockCompression -= 0.02 + this.currentBlockCompression * 0.12;
        currentBlock.setCompression(this.currentBlockCompression);
        this.player.setCharge(this.currentBlockCompression);
      } else if (this.currentBlockCompression > 0) {
        this.currentBlockCompression = 0;
        currentBlock.setCompression(0);
        this.player.setCharge(0);
      }

      this.player.x += this.player.velocityX;
      this.player.velocityY += this.config.gravity;
      this.player.y += this.player.velocityY;
      this.player.updateRotation();

      const playerBottom = this.player.getBottomY();
      const lastBlock = this.blocks[this.blocks.length - 1];

      // 检测是否落到荷叶上
      if (playerBottom >= lastBlock.y && this.player.velocityY >= 0) {
        this.player.isJumping = false;
        this.player.y = lastBlock.y - this.player.height;
        // 落地碰撞压扁效果
        this.player.setLandSquash(1);
        this.checkLanding(lastBlock);

        // 震动反馈
        wx.vibrateShort({
          type: this.combo > 1 ? 'heavy' : 'light'
        });

        // 平滑相机移动
        this.targetCameraX = this.player.x - this.width / 3;
      }

      if (this.player.y > this.height) {
        this.gameOver();
      }
    } else {
      // 落地后挤压平滑恢复
      if (this.player.landSquash > 0.01) {
        this.player.setLandSquash(this.player.landSquash - (0.03 + this.player.landSquash * 0.15));
      } else if (this.player.landSquash > 0) {
        this.player.setLandSquash(0);
      }
      // 站立时旋转平滑重置
      if (Math.abs(this.player.rotation) > 0.1) {
        this.player.rotation += (0 - this.player.rotation) * 0.15;
      } else {
        this.player.rotation = 0;
      }
    }

    // 平滑相机跟随，使用更小的插值系数让移动更柔和流畅
    if (Math.abs(this.cameraX - this.targetCameraX) > 0.5) {
      this.cameraX += (this.targetCameraX - this.cameraX) * 0.06;
    } else {
      this.cameraX = this.targetCameraX;
    }

    // 清理已完成的动画
    this.splashEffects = this.splashEffects.filter(splash => !splash.isFinished());
    this.floatingScores = this.floatingScores.filter(fs => !fs.isFinished());
  }

  checkLanding(block) {
    const playerLeft = this.player.x;
    const playerRight = this.player.x + this.player.width;
    const blockLeft = block.x;
    const blockRight = block.x + block.width;

    // 只要小青蛙的任何一部分碰到荷叶就算成功（水平方向有重叠）
    if (playerLeft <= blockRight && playerRight >= blockLeft) {
      const playerCenter = this.player.getCenterX();
      const { addScore, isCenter } = this.calculateScore(block, playerCenter);
      this.createFloatingScore(block, addScore, isCenter, this.combo);
      this.generateNextBlock();
    } else {
      this.gameOver();
    }
  }

  calculateScore(block, playerCenter) {
    const blockCenter = block.getCenterX();
    const distance = Math.abs(playerCenter - blockCenter);

    let addScore;
    let isCenter = false;

    if (distance < this.config.centerThreshold) {
      this.combo++;
      addScore = 2 + (this.combo - 1);
      isCenter = true;

      // 中心命中荷叶弹动效果
      this.animateCenterHit(block);
    } else {
      this.combo = 0;
      addScore = 1;
    }

    this.score += addScore;

    return { addScore, isCenter };
  }

  animateCenterHit(block) {
    let scale = 1;
    let step = 0;
    const animate = () => {
      step++;
      if (step < 10) {
        scale = 1 + 0.1 * Math.sin(step / 10 * Math.PI);
        const originalHeight = block.baseHeight;
        block.height = originalHeight * scale;
        block.y = block.originalY + originalHeight * (1 - scale);
        this.canvas.requestAnimationFrame(animate);
      }
    };
    animate();
  }

  createFloatingScore(block, score, isCenter, combo) {
    // 使用canvas绘制浮动得分
    const drawX = block.getCenterX();
    const drawY = block.y - 30 * this.scale;
    this.floatingScores.push(new FloatingScore(drawX, drawY, score, isCenter, combo, this.scale));
  }

  gameOver() {
    this.isGameOver = true;
    this.player.isFalling = true;

    // 长震动反馈
    wx.vibrateLong();

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveBestScore();
    }

    // 创建落水水花特效 - 在小青蛙落水点位置
    const splashX = this.player.getCenterX();
    const splashY = this.player.getBottomY();
    this.splashEffects.push(new SplashEffect(splashX, splashY, this.scale));
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 绘制水波纹背景效果
    this.drawWaterBackground(ctx);

    // 绘制顶部得分信息
    this.drawScoreInfo(ctx);

    // 总是正常绘制当前站立的荷叶（倒数第二个），以及之前所有荷叶
    // 最后一个荷叶是下一个目标，总是显示虚影预览（30%透明度）
    const drawCount = this.player.isJumping ? this.blocks.length : this.blocks.length - 1;
    for (let i = 0; i < drawCount; i++) {
      this.blocks[i].draw(ctx, this.cameraX);
    }

    // 如果还没跳到最后一个，绘制下一个荷叶的半透明虚影帮助瞄准
    if (!this.isGameOver && this.blocks.length > 0) {
      const nextBlock = this.blocks[this.blocks.length - 1];
      if (this.player.isJumping || this.blocks.length > 1) {
        ctx.save();
        ctx.globalAlpha = 0.18; // 18% 透明度 - 不抢视线但又能看清
        nextBlock.draw(ctx, this.cameraX);
        ctx.restore();
      }
    }

    this.player.draw(ctx, this.cameraX);

    // 绘制落点预测虚影青蛙
    if (this.isCharging && this.ghostFrog) {
      ctx.save();
      // 根据得分计算透明度：得分越高透明度越低，达到指定分数后完全透明消失
      const difficultyFactor = Math.min(this.score / this.config.ghostFrogDisappearScore, 1);
      const ghostOpacity = this.config.ghostFrogInitialOpacity * (1 - difficultyFactor);
      ctx.globalAlpha = ghostOpacity; // 根据得分动态调整透明度
      // 使用相同的绘制逻辑绘制虚影
      const ghostPlayer = {
        x: this.ghostFrog.x,
        y: this.ghostFrog.y,
        width: this.ghostFrog.width,
        height: this.ghostFrog.height,
        baseWidth: this.ghostFrog.width,
        baseHeight: this.ghostFrog.height,
        rotation: 0,
        charge: 0,
        landSquash: 0,
        isJumping: false,
        isFalling: false,
        drawFrog: this.player.drawFrog.bind(this.player)
      };

      const centerX = (ghostPlayer.x + ghostPlayer.width / 2) - this.cameraX;
      const baseY = ghostPlayer.y + ghostPlayer.height;

      const chargeCompress = ghostPlayer.charge * 0.3;
      const landCompress = ghostPlayer.landSquash * 0.15;
      const scaleY = 1 - chargeCompress - landCompress;
      const scaleX = 1 + (chargeCompress + landCompress) * 0.3;
      const leanBackAngle = -ghostPlayer.charge * 20;

      ctx.save();
      ctx.translate(centerX, baseY);
      if (ghostPlayer.isJumping || ghostPlayer.isFalling) {
        ctx.rotate((ghostPlayer.rotation) * Math.PI / 180);
      } else {
        ctx.rotate(leanBackAngle * Math.PI / 180);
      }
      ctx.scale(scaleX, scaleY);
      ghostPlayer.drawFrog(ctx);
      ctx.restore();

      ctx.restore();
    }

    // 绘制水花特效
    this.splashEffects.forEach(splash => splash.draw(ctx, this.cameraX));

    // 绘制浮动得分
    this.floatingScores.forEach(fs => fs.draw(ctx, this.cameraX));

    // 绘制蓄力条
    if (this.isCharging) {
      this.drawChargeBar(ctx);
    }

    // 游戏结束提示：只有当所有水花动画完成后才显示
    if (this.isGameOver && this.splashEffects.every(splash => splash.isFinished())) {
      this.drawGameOverModal(ctx);
    }
  }

  drawWaterBackground(ctx) {
    // 绘制简单的水波纹渐变效果
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#73c9f0');
    gradient.addColorStop(1, '#87CEEB');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawScoreInfo(ctx) {
    // 绘制顶部得分栏
    const padding = 16 * this.scale;
    const topMargin = 12 * this.scale;

    ctx.font = `${16 * this.scale}px sans-serif`;
    ctx.fillStyle = 'rgba(44, 92, 62, 0.9)';
    ctx.textAlign = 'left';
    ctx.fillText(`得分: ${this.score}`, padding, topMargin + 16 * this.scale);

    ctx.font = `${14 * this.scale}px sans-serif`;
    ctx.fillStyle = 'rgba(90, 138, 106, 0.9)';
    ctx.textAlign = 'right';
    ctx.fillText(`最高分: ${this.bestScore}`, this.width - padding, topMargin + 16 * this.scale);
  }

  drawChargeBar(ctx) {
    // 绘制蓄力条（微信小游戏没有DOM，用canvas绘制）
    const barWidth = this.width * 0.8;
    const barHeight = 6 * this.scale;
    const barX = (this.width - barWidth) / 2;
    const barY = this.height - 16 * this.scale - barHeight;

    // 背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barWidth, barHeight, 3 * this.scale);
    ctx.fill();

    // 进度条
    const chargePercent = this.currentBlockCompression;
    const progressWidth = barWidth * chargePercent;

    // 创建渐变
    const gradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
    gradient.addColorStop(0, '#95de64');
    gradient.addColorStop(0.5, '#52c41a');
    gradient.addColorStop(1, '#fa8c16');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(barX, barY, progressWidth, barHeight, 3 * this.scale);
    ctx.fill();
  }

  drawGameOverModal(ctx) {
    // 绘制游戏结束弹窗（微信小游戏没有DOM，用canvas绘制）
    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, this.width, this.height);

    // 弹窗背景
    const modalWidth = 280 * this.scale;
    const modalHeight = 300 * this.scale;
    const modalX = (this.width - modalWidth) / 2;
    const modalY = (this.height - modalHeight) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(modalX, modalY, modalWidth, modalHeight, 16 * this.scale);
    ctx.fill();

    // 标题
    const centerX = this.width / 2;
    let yOffset = modalY + 40 * this.scale;

    ctx.font = `${28 * this.scale}px sans-serif`;
    ctx.fillStyle = '#2c5c3e';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', centerX, yOffset);

    // 最终得分
    yOffset += 40 * this.scale;
    ctx.font = `${20 * this.scale}px sans-serif`;
    ctx.fillStyle = '#2c5c3e';
    ctx.fillText(`最终得分: ${this.score}`, centerX, yOffset);

    // 新纪录
    if (this.score === this.bestScore && this.score > 0 && this.score > (this.loadBestScore() || 0)) {
      yOffset += 32 * this.scale;
      ctx.font = `${16 * this.scale}px sans-serif`;
      ctx.fillStyle = '#52c41a';
      ctx.fillText('🎉 新纪录！', centerX, yOffset);
    }

    // 最高分
    yOffset += 40 * this.scale;
    ctx.font = `${16 * this.scale}px sans-serif`;
    ctx.fillStyle = '#5a8a6a';
    ctx.fillText(`最高分: ${this.bestScore}`, centerX, yOffset);

    // 重新开始按钮区域提示
    yOffset += 40 * this.scale;
    const btnWidth = 120 * this.scale;
    const btnHeight = 44 * this.scale;
    const btnX = (this.width - btnWidth) / 2;
    const btnY = yOffset;

    ctx.fillStyle = '#52c41a';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnWidth, btnHeight, 8 * this.scale);
    ctx.fill();

    ctx.font = `${16 * this.scale}px sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('重新开始', centerX, btnY + 28 * this.scale);

    // 提示点击
    ctx.fillStyle = '#888888';
    ctx.font = `${14 * this.scale}px sans-serif`;
    yOffset = modalY + modalHeight - 20 * this.scale;
    ctx.fillText('点击屏幕重新开始', centerX, yOffset);
  }

  gameLoop() {
    // 如果游戏还没结束，或者还有水花动画在播放，继续循环
    const shouldContinue = !this.isGameOver ||
      this.splashEffects.some(splash => !splash.isFinished()) ||
      this.floatingScores.some(fs => !fs.isFinished());

    this.update();
    this.draw();
    if (shouldContinue) {
      this.canvas.requestAnimationFrame(() => this.gameLoop());
    } else if (this.isGameOver) {
      // 保持游戏结束画面渲染
      this.canvas.requestAnimationFrame(() => this.gameLoop());
    }
  }

  loadBestScore() {
    try {
      const res = wx.getStorageSync('frog_jump_best_score');
      return res ? parseInt(res, 10) : 0;
    } catch (e) {
      return 0;
    }
  }

  saveBestScore() {
    try {
      wx.setStorageSync('frog_jump_best_score', this.bestScore.toString());
    } catch (e) {
      // 忽略存储错误
    }
  }
}

// 微信小游戏入口
wx.onReady(() => {
  new Game();
});
