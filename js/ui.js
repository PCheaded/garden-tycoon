const UI = {
    elements: {},

    init() {
        this.elements = {
            money: document.getElementById('moneyDisplay'),
            water: document.getElementById('waterDisplay'),
            level: document.getElementById('levelDisplay'),
            achievementsCount: document.getElementById('achievementsCount'),
            gardenGrid: document.getElementById('gardenGrid'),
            shopSlots: document.getElementById('shopSlots'),
            shopTimer: document.getElementById('shopTimer'),
            taskList: document.getElementById('taskList'),
            achievementsGrid: document.getElementById('achievementsGrid'),
            achCounter: document.getElementById('achCounter'),
            statPlanted: document.getElementById('statPlanted'),
            statHarvested: document.getElementById('statHarvested'),
            statWatered: document.getElementById('statWatered'),
            statMulti: document.getElementById('statMulti'),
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
        this.elements.achievementsCount.textContent = state.achievements.length;
        
        this.elements.statPlanted.textContent = state.stats.planted;
        this.elements.statHarvested.textContent = state.stats.harvested;
        this.elements.statWatered.textContent = state.stats.watered;
        this.elements.statMulti.textContent = state.stats.maxMulti || 0;
    },

    renderPlots(state) {
        const grid = this.elements.gardenGrid;
        grid.innerHTML = '';

        state.plots.forEach((plot, index) => {
            const plotEl = document.createElement('div');
            plotEl.className = 'plot';
            plotEl.dataset.index = index;

            // Контейнер для нескольких растений
            const plantsContainer = document.createElement('div');
            plantsContainer.style.display = 'flex';
            plantsContainer.style.flexWrap = 'wrap';
            plantsContainer.style.alignItems = 'flex-end';
            plantsContainer.style.justifyContent = 'center';
            plantsContainer.style.gap = '2px';
            plantsContainer.style.width = '100%';
            plantsContainer.style.height = '100%';
            plantsContainer.style.position = 'relative';

            // Рендерим каждое растение на грядке
            if (plot.plants && plot.plants.length > 0) {
                plot.plants.forEach((plantData, pIndex) => {
                    const plantDef = PLANTS.find(p => p.id === plantData.cropId);
                    if (!plantDef) return;

                    const plantEl = document.createElement('div');
                    plantEl.className = 'plant';
                    plantEl.textContent = plantDef.icon;
                    
                    // Визуальный рост
                    let scale = 0.5 + (plantData.progress / 100) * 0.7;
                    if (plantData.progress >= 100) {
                        scale = 1.2;
                        plantEl.classList.add('ready');
                    }
                    plantEl.style.transform = `scale(${scale})`;
                    plantEl.style.fontSize = '1.8rem';
                    
                    // Клик по конкретному растению
                    plantEl.style.pointerEvents = 'auto';
                    plantEl.style.cursor = 'pointer';
                    plantEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        Game.harvestPlant(index, pIndex);
                    });

                    plantsContainer.appendChild(plantEl);
                });
            }

            // Полоска прогресса (общая для грядки - показывает средний прогресс)
            const progressBar = document.createElement('div');
            progressBar.className = 'progress-bar';
            const progressFill = document.createElement('div');
            progressFill.className = 'progress-fill';
            
            let avgProgress = 0;
            if (plot.plants && plot.plants.length > 0) {
                const total = plot.plants.reduce((sum, p) => sum + p.progress, 0);
                avgProgress = total / plot.plants.length;
            }
            progressFill.style.width = `${avgProgress}%`;
            progressBar.appendChild(progressFill);

            plotEl.appendChild(plantsContainer);
            plotEl.appendChild(progressBar);
            
            // Клик по грядке (если пусто - ничего, если есть растения - собираем все готовые)
            plotEl.addEventListener('click', () => Game.harvestPlot(index));
            
            // Drag & drop для полива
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

    renderAchievements(state) {
        const container = this.elements.achievementsGrid;
        const counter = this.elements.achCounter;
        container.innerHTML = '';

        let unlockedCount = 0;
        ACHIEVEMENTS.forEach(ach => {
            const isUnlocked = state.achievements.includes(ach.id);
            if (isUnlocked) unlockedCount++;
            
            const el = document.createElement('div');
            el.className = `ach-item ${isUnlocked ? 'unlocked' : 'locked'}`;
            el.textContent = ach.icon;
            el.title = `${ach.name}: ${ach.desc}`;
            container.appendChild(el);
        });

        counter.textContent = `${unlockedCount}/${ACHIEVEMENTS.length}`;
    },

    showToast(message) {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    },

    animateWaterSplash(x, y) {
        const splash = this.elements.waterSplash;
        splash.textContent = '💧';
        splash.style.left = (x - 20) + 'px';
        splash.style.top = (y - 20) + 'px';
        splash.classList.remove('animate');
        void splash.offsetWidth;
        splash.classList.add('animate');
    }
};