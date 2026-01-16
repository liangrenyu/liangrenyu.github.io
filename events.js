// 事件处理模块
export function setupEvents(fireworks) {
    // 窗口大小改变时重新设置
    window.addEventListener('resize', () => {
        fireworks.resize();
    });

    // 点击创建烟花
    fireworks.canvas.addEventListener('click', (e) => {
        fireworks.handleClick(e);
    });
}
