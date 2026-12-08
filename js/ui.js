const UI = {
    elements: {},

    init() {
        this.elements = {
            money: document.getElementById('moneyDisplay'),
            water: document.getElementById('waterDisplay'),
            level: document.getElementById('levelDisplay'),
            gardenGrid: document.getElementById('gardenGrid'),
            shopSlots: document.getElementById('shopSlots'),
            shopTimer: document.getElementById('shopTimer'),
            taskList: document.getElementById('taskList'),
            statPlanted: document.getElementById('statPlanted'),
            statHarvested: document.getElementById('statHarvested'),
            statWatered: document.getElementById('statWatered'),
            toast: document.getElementById('toast'),
            wateringCan: document.getElementById('wateringCan'),
            waterSplash: document.getElementById('waterSplash'),
            scene: document.getElementById('scene')
        };
    },

    updateStats(state) {
        this.elements.money.textContent = Math.floor(state.money);
        this.elements.water.textContent = state.water;
        this.elements.level.textContent = state.level;
        
        // Статистика
        this.elements.statPlanted.textContent = state.stats.planted;
        this.elements.statHarvested.textContent = state.stats.harvested;
        this.elements.statWatered.textContent = state.stats.watered;
    },

    renderPlots(state) {
        const grid = this.elements.gardenGrid;
        grid.innerHTML = '';

        state.plots.forEach((plot, index) => {
            const plotEl = document.createElement('div');
            plotEl.className = 'plot';
            plotEl.dataset.index = index;

            // Контейнер для растения
            const plantEl = document.createElement('div');
            plantEl.className = 'plant';

            if (plot.cropId) {
                const plantData = PLANTS.find(p => p.id === plot.cropId);
                if (plantData) {
                    plantEl.textContent = plantData.icon;
                    
                    // Растение растет визуально (масштаб от 0.3 до 1.2)
                    let scale = 0.3 + (plot.progress / 100) * 0.9;
                    
                    // Если растение готово, добавляем покачивание
                    if (plot.progress >= 100) {
                        plantEl.style.transform = `scale(1.2)`;
                        plantEl.style.filter = 'drop-shadow(0 0 8px #f1c40f)';
                    } else {
                        plantEl.style.transform = `scale(${scale})`;
                    }
                }
            }

            // Полоска прогресса
            const progressBar = document.createElement('div');
            progressBar.className = 'progress-bar';
            const progressFill = document.createElement('div');
            progressFill.className = 'progress-fill';
            progressFill.style.width = `${plot.progress}%`;
            progressBar.appendChild(progressFill);

            plotEl.appendChild(plantEl);
            plotEl.appendChild(progressBar);
            
            // Обработчик клика (сбор урожая)
            plotEl.addEventListener('click', () => Game.harvest(index));
            
            // Для drag&drop воды
            plotEl.addEventListener('dragover', (e) => {
                e.preventDefault();
                plotEl.classList.add('hover-water');
            });
            plotEl.addEventListener('dragleave', () => {
                plotEl.classList.remove('hover-water');
            });
            plotEl.addEventListener('drop', (e) => {
                e.preventDefault();
                plotEl.classList.remove('hover-water');
                Game.waterPlot(index);
            });

            grid.appendChild(plotEl);
        });
    },

    renderShop(shopItems) {
        const container = this.elements.shopSlots;
        container.innerHTML = '';

        shopItems.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.className = 'shop-item';
            if (!item.available) itemEl.classList.add('sold-out');

            const plantData = PLANTS.find(p => p.id === item.id);
            if (plantData) {
                itemEl.innerHTML = `
                    <span class="seed-icon">${plantData.icon}</span>
                    <div class="seed-name">${plantData.name}</div>
                    <div class="seed-price">${plantData.price} 🪙</div>
                `;
                itemEl.addEventListener('click', () => Game.buySeed(item.id, index));
            }
            container.appendChild(itemEl);
        });
    },

    updateShopTimer(seconds) {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        this.elements.shopTimer.textContent = `${mins}:${secs}`;
    },

    renderTasks(state) {
        const container = this.elements.taskList;
        container.innerHTML = '';

        DAILY_TASKS.forEach(task => {
            const current = state.tasks[task.id] || 0;
            const isDone = current >= task.target;
            
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${isDone ? '✅' : '⬜'} ${task.text}</span>
                <span class="task-progress">${current}/${task.target}</span>
            `;
            if (isDone) li.style.opacity = '0.6';
            container.appendChild(li);
        });
    },

    showToast(message) {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    },

    animateWaterSplash(x, y) {
        const splash = this.elements.waterSplash;
        splash.textContent = '💧';
        splash.style.left = (x - 20) + 'px';
        splash.style.top = (y - 20) + 'px';
        splash.classList.remove('animate');
        void splash.offsetWidth; // reflow
        splash.classList.add('animate');
    }
};