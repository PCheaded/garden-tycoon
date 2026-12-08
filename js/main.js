// Точка входа
document.addEventListener('DOMContentLoaded', () => {
    // Инициализация UI
    UI.init();
    
    // Загрузка игры
    Game.loadGame();
    
    // Инициализация drag & drop
    Game.initDragAndDrop();

    // Дополнительная обработка: если пользователь отпускает лейку не на грядке
    // (ничего не делаем, просто возвращаем на место)
    document.addEventListener('dragover', (e) => e.preventDefault());
});