import { FireworksSystem } from './fireworks.js';
import { setupEvents } from './events.js';

// 初始化
const canvas = document.getElementById('fireworks');
const fireworks = new FireworksSystem(canvas);

// 设置事件监听
setupEvents(fireworks);

// 启动动画
fireworks.animate();
