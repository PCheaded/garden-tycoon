const UI = {
    elements: {},
    tooltipEl: null,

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
            scene: document.getElementById('scene'),
            eventBanner: document.getElementById('eventBanner'),
            sky: document.querySelector('.sky')
        };
        this.tooltipEl = document.getElementById('tooltip');
    },

    showTooltip(html, x, y) {
        this.tooltipEl.innerHTML = html;
        this.tooltipEl.style.left = (x + 15) + 'px';
        this.tooltipEl.style.top = (y + 15) + 'px';
        this.tooltipEl.classList.add('show');
    },

    hideTooltip() {
        this.tooltipEl.classList.remove('show');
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

    renderEvent(event) {
        const banner = this.elements.eventBanner;
        const sky = this.elements.sky;
        if (!banner) return;
        if (!event) {
            banner.classList.remove('show');
            if (sky) sky.style.filter = 'none';
            return;
        }
        const evDef = EVENTS.find(e => e.id === event.id);
        if (!evDef) return;
        const sign = evDef.incomeMod >= 1 ? '+' : '';
        const percent = Math.round((evDef.incomeMod - 1) * 100);
        banner.textContent = `${evDef.icon} ${evDef.name} · ${sign}${percent}% к доходу`;
        banner.style.background = evDef.color;
        banner.classList.add('show');
        if (sky) {
            if (evDef.id === 'drought') sky.style.filter = 'sepia(0.5) brightness(1.1)';
            else if (evDef.id === 'storm') sky.style.filter = 'brightness(0.6) hue-rotate(200deg)';
            else if (evDef.id === 'rain') sky.style.filter = 'brightness(0.85) hue-rotate(190deg)';
            else if (evDef.id === 'cold') sky.style.filter = 'brightness(1.1) hue-rotate(160deg) saturate(0.7)';
        }
    },

    renderPlots(state) {
        const grid = this.elements.gardenGrid;
        grid.innerHTML = '';

        state.plots.forEach((plot, index) => {
            const plotEl = document.createElement('div');
            plotEl.className = 'plot';
            plotEl.dataset.index = index;

            const plantsContainer = document.createElement('div');
            plantsContainer.className = 'plants-container';

            if (plot.plants && plot.plants.length > 0) {
                plot.plants.forEach((plantData, pIndex) => {
                    const plantDef = PLANTS.find(p => p.id === plantData.cropId);
                    if (!plantDef) return;

                    const plantEl = document.createElement('div');
                    plantEl.className = 'plant';
                    plantEl.textContent = plantDef.icon;

                    let scale = 0.5 + (plantData.progress / 100) * 0.7;
                    if (plantData.progress >= 100) {
                        scale = 1.2;
                        plantEl.classList.add('ready');
                    }
                    plantEl.style.transform = `scale(${scale})`;
                    plantEl.style.fontSize = '1.8rem';

                    plantEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        Game.harvestPlant(index, pIndex);
                    });

                    plantEl.addEventListener('mousemove', (e) => {
                        const incomeMod = Game.getCurrentIncomeMod();
                        const finalSell = Math.round(plantDef.sell * incomeMod);
                        const isReady = plantData.progress >= 100;
                        const status = isReady
                            ? `<b style="color:#4ade80">✅ Готово к сбору</b>`
                            : `🌱 Растёт: ${Math.floor(plantData.progress)}%`;
                        UI.showTooltip(
                            `<b>${plantDef.icon} ${plantDef.name}</b><br>${status}<br>💰 Цена: <b>${finalSell}</b> 🪙` +
                            (incomeMod !== 1 ? `<br><small>(база ${plantDef.sell} × ${incomeMod.toFixed(2)})</small>` : ''),
                            e.clientX, e.clientY
                        );
                    });
                    plantEl.addEventListener('mouseleave', () => UI.hideTooltip());

                    plantsContainer.appendChild(plantEl);
                });
            }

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

            plotEl.addEventListener('click', () => Game.harvestPlot(index));
            plotEl.addEventListener('dragover', (e) => { e.preventDefault(); plotEl.classList.add('hover-water'); });
            plotEl.addEventListener('dragleave', () => plotEl.classList.remove('hover-water'));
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
            if (item.available === 0) itemEl.classList.add('sold-out');

            const plantData = PLANTS.find(p => p.id === item.id);
            if (plantData) {
                const totalPrice = plantData.price * item.available;
                itemEl.innerHTML = `
                    <span class="seed-icon">${plantData.icon}</span>
                    <div class="seed-name">${plantData.name}</div>
                    <div class="seed-pack">×${item.available}</div>
                    <div class="seed-price">${totalPrice} 🪙</div>
                `;
                itemEl.title = `${plantData.name}: ${item.available} шт. по ${plantData.price} 🪙 = ${totalPrice} 🪙`;
                if (item.available > 0) {
                    itemEl.addEventListener('click', () => Game.buySeed(item.id, index));
                }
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
        this.elements.achCounter.textContent = `${unlockedCount}/${ACHIEVEMENTS.length}`;
    },

    showToast(message) {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => toast.classList.remove('show'), 2200);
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