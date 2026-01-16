已将 script.js 拆分为多个模块：
config.js - 配置和常量（字符集、字体大小、颜色、速度等）
matrix.js - 矩阵效果核心逻辑（MatrixEffect 类，包含绘制、动画等方法）
events.js - 事件处理（窗口大小改变、键盘、点击等）
main.js - 主入口文件（初始化和启动）
同时：
更新了 inde.html，将 script.js 改为 main.js，并添加 type="module" 以支持 ES6 模块
删除了原来的 script.js 文件
代码结构更清晰，各模块职责明确，便于维护和扩展。功能保持不变。