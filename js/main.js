document.addEventListener('DOMContentLoaded', () => {
    UI.init();
    Game.loadGame();
    Game.initDragAndDrop();
    document.addEventListener('dragover', (e) => e.preventDefault());
});