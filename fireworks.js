import { CONFIG } from './config.js';

// 粒子类
class Particle {
    constructor(x, y, vx, vy, color, type = 'normal') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.type = type;
        this.life = 1.0;
        this.decay = Math.random() * 0.015 + 0.008; // 稍微减慢衰减速度
        this.size = Math.random() * 4 + 2; // 增大粒子尺寸
        this.gravity = type === 'meteor' ? 0.15 : 0.05;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.life -= this.decay;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.life;
        
        if (this.type === 'meteor') {
            // 流星效果 - 绘制拖尾
            const gradient = ctx.createLinearGradient(
                this.x, this.y,
                this.x - this.vx * 5, this.y - this.vy * 5
            );
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, 'transparent');
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = this.size * 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.vx * 5, this.y - this.vy * 5);
            ctx.stroke();
        } else {
            // 普通粒子
            // 添加发光效果
            const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(0.5, this.color + 'CC');
            gradient.addColorStop(1, this.color + '00');
            
            ctx.fillStyle = gradient;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            
            // 添加亮点
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

// 爱心形状粒子类
class HeartParticle extends Particle {
    constructor(x, y, vx, vy, color) {
        super(x, y, vx, vy, color, 'heart');
        this.angle = Math.atan2(vy, vx);
        this.rotation = 0;
        this.rotationSpeed = Math.random() * 0.1 - 0.05;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        const scale = this.size * 0.4;
        ctx.scale(scale, scale);
        
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        
        // 绘制爱心形状（使用参数方程）
        const t = 0;
        const step = 0.1;
        ctx.moveTo(0, 0);
        
        for (let i = 0; i <= Math.PI * 2; i += step) {
            const x = 16 * Math.pow(Math.sin(i), 3);
            const y = -(13 * Math.cos(i) - 5 * Math.cos(2*i) - 2 * Math.cos(3*i) - Math.cos(4*i));
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        
        this.rotation += this.rotationSpeed;
    }
}

// 烟花类
class Firework {
    constructor(x, y, targetX, targetY, color, type = 'normal') {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.color = color;
        this.type = type;
        
        const dx = targetX - x;
        const dy = targetY - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        this.vx = (dx / distance) * 8;
        this.vy = (dy / distance) * 8;
        
        this.particles = [];
        this.exploded = false;
        this.trail = [];
    }

    update() {
        if (!this.exploded) {
            this.x += this.vx;
            this.y += this.vy;
            
            // 添加轨迹
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 5) {
                this.trail.shift();
            }
            
            // 检查是否到达目标位置
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 5) {
                this.explode();
            }
        } else {
            // 更新粒子
            this.particles = this.particles.filter(p => {
                p.update();
                return !p.isDead();
            });
        }
    }

    explode() {
        this.exploded = true;
        // 增加粒子数量，让效果更明显
        const particleCount = this.type === 'heart' ? 50 : this.type === 'meteor' ? 30 : 80;
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = Math.random() * 6 + 3; // 增加速度范围
            
            let particle;
            if (this.type === 'heart') {
                // 爱心形状爆炸
                const vx = Math.cos(angle) * speed;
                const vy = Math.sin(angle) * speed;
                particle = new HeartParticle(this.x, this.y, vx, vy, this.color);
            } else if (this.type === 'meteor') {
                // 流星效果
                const vx = Math.cos(angle) * speed * 0.5;
                const vy = Math.sin(angle) * speed * 0.5 - 3;
                particle = new Particle(this.x, this.y, vx, vy, this.color, 'meteor');
            } else {
                // 普通爆炸 - 增加随机性
                const randomAngle = angle + (Math.random() - 0.5) * 0.5;
                const vx = Math.cos(randomAngle) * speed;
                const vy = Math.sin(randomAngle) * speed;
                particle = new Particle(this.x, this.y, vx, vy, this.color);
            }
            
            this.particles.push(particle);
        }
        
        // 创建二次爆炸效果（仅对普通烟花）
        if (this.type === 'normal' && Math.random() > 0.7) {
            setTimeout(() => {
                this.createSecondaryExplosion();
            }, 300);
        }
    }
    
    createSecondaryExplosion() {
        const secondaryCount = 20;
        for (let i = 0; i < secondaryCount; i++) {
            const angle = (Math.PI * 2 * i) / secondaryCount;
            const speed = Math.random() * 3 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const secondaryColor = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
            this.particles.push(new Particle(this.x, this.y, vx, vy, secondaryColor));
        }
    }

    draw(ctx) {
        if (!this.exploded) {
            // 绘制上升轨迹 - 增强可见性
            ctx.save();
            for (let i = 0; i < this.trail.length; i++) {
                const alpha = (i / this.trail.length) * 0.8;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.trail[i].x, this.trail[i].y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
        } else {
            // 绘制粒子
            this.particles.forEach(particle => particle.draw(ctx));
        }
    }

    isDead() {
        return this.exploded && this.particles.length === 0;
    }
}

// 流星类
class Meteor {
    constructor(x, y, vx, vy, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = 1.0;
        this.length = 50;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2; // 重力
        this.life -= 0.01;
    }

    draw(ctx) {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.life;
        
        // 绘制流星拖尾
        const gradient = ctx.createLinearGradient(
            this.x, this.y,
            this.x - this.vx * this.length, this.y - this.vy * this.length
        );
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.color + '80');
        gradient.addColorStop(1, 'transparent');
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.vx * this.length, this.y - this.vy * this.length);
        ctx.stroke();
        
        // 绘制流星头部
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    isDead() {
        return this.life <= 0 || this.y > window.innerHeight + 100;
    }
}

// 烟花系统类
export class FireworksSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.fireworks = [];
        this.meteors = [];
        this.colors = CONFIG.colors;
        this.types = ['normal', 'heart', 'meteor'];
        
        this.resize();
        
        // 立即创建初始烟花
        this.createInitialFireworks();
    }
    
    createInitialFireworks() {
        for (let i = 0; i < CONFIG.initialFireworks; i++) {
            setTimeout(() => {
                this.createFirework();
            }, i * 500); // 间隔500ms创建
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createFirework() {
        const x = Math.random() * this.canvas.width;
        const y = this.canvas.height;
        const targetX = Math.random() * this.canvas.width;
        const targetY = Math.random() * (this.canvas.height * 0.6) + this.canvas.height * 0.1;
        
        // 随机选择类型，增加爱心和流星的频率
        const rand = Math.random();
        let type;
        if (rand < 0.4) {
            type = 'heart';
        } else if (rand < 0.7) {
            type = 'meteor';
        } else {
            type = 'normal';
        }
        
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        this.fireworks.push(new Firework(x, y, targetX, targetY, color, type));
    }

    createMeteor() {
        const x = Math.random() * this.canvas.width;
        const y = -50;
        const vx = (Math.random() - 0.5) * 4;
        const vy = Math.random() * 3 + 2;
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        this.meteors.push(new Meteor(x, y, vx, vy, color));
    }

    draw() {
        // 半透明背景，创建拖尾效果 - 降低透明度让拖尾更明显
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 更新和绘制所有流星
        this.meteors = this.meteors.filter(meteor => {
            meteor.update();
            meteor.draw(this.ctx);
            return !meteor.isDead();
        });

        // 更新和绘制所有烟花
        this.fireworks = this.fireworks.filter(firework => {
            firework.update();
            firework.draw(this.ctx);
            return !firework.isDead();
        });
    }

    animate() {
        this.draw();
        
        // 随机创建新烟花 - 增加频率
        if (Math.random() < CONFIG.fireworkProbability) {
            this.createFirework();
        }
        
        // 随机创建流星
        if (Math.random() < CONFIG.meteorProbability) {
            this.createMeteor();
        }
        
        // 确保至少有一些烟花在屏幕上
        if (this.fireworks.length < 2 && Math.random() < 0.1) {
            this.createFirework();
        }
        
        requestAnimationFrame(() => this.animate());
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 在点击位置创建烟花
        const type = this.types[Math.floor(Math.random() * this.types.length)];
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        
        this.fireworks.push(new Firework(
            x, 
            this.canvas.height,
            x + (Math.random() - 0.5) * 200,
            y,
            color,
            type
        ));
    }
}
