const Game = {
    state: null,
    shopTimerInterval: null,

    initNewGame() {
        const plots = [];
        for (let i = 0; i < MAX_PLOTS; i++) {
            plots.push({
                plants: [], // массив растений на грядке
                watered: false
            });
        }

        return {
            money: 100,
            water: 5,
            level: 1,
            xp: 0,
            plots: plots,
            stats: {
                planted: 0,
                harvested: 0,
                watered: 0,
                maxMulti: 0 // максимальное количество растений на одной грядке
            },
            tasks: {
                plant5: 0,
                water3: 0,
                harvest10: 0
            },
            achievements: [],
            lastTaskReset: Date.now(),
            shop: {
                items: [],
                lastRefresh: 0
            }
        };
    },

    loadGame() {
        let saved = Storage.load();
        if (saved) {
            this.state = saved;
            // Миграция: если старый формат (cropId вместо plants)
            if (this.state.plots[0] && this.state.plots[0].cropId !== undefined) {
                this.migrateOldFormat();
            }
            this.applyOfflineGrowth();
        } else {
            this.state = this.initNewGame();
        }

        Tasks.checkReset(this.state);
        this.refreshShop(true);
        this.syncUI();
        this.startGameLoop();
    },

    migrateOldFormat() {
        // Преобразуем старый формат (cropId) в новый (plants)
        this.state.plots = this.state.plots.map(oldPlot => {
            const newPlot = { plants: [], watered: oldPlot.watered || false };
            if (oldPlot.cropId) {
                newPlot.plants.push({
                    cropId: oldPlot.cropId,
                    progress: oldPlot.progress || 0,
                    plantedAt: oldPlot.plantedAt || Date.now(),
                    watered: oldPlot.watered || false
                });
            }
            return newPlot;
        });
        // Добавляем недостающие поля
        if (!this.state.stats.maxMulti) this.state.stats.maxMulti = 0;
        if (!this.state.achievements) this.state.achievements = [];
        Storage.save(this.state);
    },

    applyOfflineGrowth() {
        const now = Date.now();
        let changed = false;

        this.state.plots.forEach(plot => {
            if (plot.plants) {
                plot.plants.forEach(plant => {
                    if (plant.progress < 100 && plant.plantedAt) {
                        const elapsed = (now - plant.plantedAt) / 1000;
                        const plantData = PLANTS.find(p => p.id === plant.cropId);
                        if (plantData) {
                            const progressPerSecond = 100 / plantData.growTime;
                            const speedMult = plant.watered ? 1.5 : 1.0;
                            const offlineProgress = elapsed * progressPerSecond * speedMult;
                            plant.progress = Math.min(100, plant.progress + offlineProgress);
                            if (plant.progress >= 100) plant.progress = 100;
                            changed = true;
                        }
                    }
                });
            }
        });

        if (changed) Storage.save(this.state);
    },

    syncUI() {
        UI.updateStats(this.state);
        UI.renderPlots(this.state);
        UI.renderShop(this.state.shop.items);
        UI.renderTasks(this.state);
        UI.renderAchievements(this.state);
    },

    save() {
        Storage.save(this.state);
    },

    buySeed(plantId, slotIndex) {
        const shopItem = this.state.shop.items[slotIndex];
        if (!shopItem || !shopItem.available) return;

        const plantData = PLANTS.find(p => p.id === plantId);
        if (!plantData) return;

        if (this.state.money < plantData.price) {
            UI.showToast('Недостаточно монет!');
            return;
        }

        // Ищем грядку, где меньше MAX_PLANTS_PER_PLOT растений
        const targetPlot = this.state.plots.find(p => p.plants.length < MAX_PLANTS_PER_PLOT);
        if (!targetPlot) {
            UI.showToast('Все грядки заполнены! Соберите урожай.');
            return;
        }

        this.state.money -= plantData.price;
        
        // Добавляем растение на грядку
        targetPlot.plants.push({
            cropId: plantId,
            progress: 0,
            plantedAt: Date.now(),
            watered: false
        });

        // Обновляем статистику
        this.state.stats.planted += 1;
        
        // Обновляем максимальное количество растений на грядке
        const maxOnPlot = Math.max(...this.state.plots.map(p => p.plants.length));
        if (maxOnPlot > this.state.stats.maxMulti) {
            this.state.stats.maxMulti = maxOnPlot;
        }

        Tasks.updateProgress(this.state, 'planted', 1);
        shopItem.available = false;

        // Проверка достижений
        Achievements.check(this.state);

        this.save();
        this.syncUI();
        UI.showToast(`Посажен ${plantData.name}! 🌱`);
    },

    waterPlot(index) {
        const plot = this.state.plots[index];
        if (!plot || plot.plants.length === 0) {
            UI.showToast('На этой грядке ничего не растет!');
            return;
        }

        if (plot.watered) {
            UI.showToast('Эта грядка уже полита!');
            return;
        }

        if (this.state.water <= 0) {
            UI.showToast('Вода закончилась! Подождите восстановления.');
            return;
        }

        this.state.water -= 1;
        plot.watered = true;

        // Поливаем все растения на грядке
        plot.plants.forEach(plant => {
            plant.watered = true;
        });

        this.state.stats.watered += 1;
        Tasks.updateProgress(this.state, 'watered', 1);

        const plotEl = document.querySelector(`.plot[data-index="${index}"]`);
        if (plotEl) {
            const rect = plotEl.getBoundingClientRect();
            const sceneRect = UI.elements.scene.getBoundingClientRect();
            UI.animateWaterSplash(
                rect.left - sceneRect.left + rect.width / 2,
                rect.top - sceneRect.top + rect.height / 2
            );
        }

        Achievements.check(this.state);
        this.save();
        this.syncUI();
        UI.showToast('Грядка полита! 💧');
    },

    // Сбор одного конкретного растения
    harvestPlant(plotIndex, plantIndex) {
        const plot = this.state.plots[plotIndex];
        if (!plot || !plot.plants[plantIndex]) return;
        
        const plant = plot.plants[plantIndex];
        if (plant.progress < 100) {
            UI.showToast('Это растение еще не созрело!');
            return;
        }

        const plantData = PLANTS.find(p => p.id === plant.cropId);
        if (!plantData) return;

        this.state.money += plantData.sell;
        this.state.xp += plantData.xp;
        const xpForNext = this.state.level * 50;
        if (this.state.xp >= xpForNext) {
            this.state.xp -= xpForNext;
            this.state.level += 1;
            UI.showToast(`🎉 Уровень повышен до ${this.state.level}!`);
        }

        this.state.stats.harvested += 1;
        Tasks.updateProgress(this.state, 'harvested', 1);

        // Удаляем растение с грядки
        plot.plants.splice(plantIndex, 1);

        Achievements.check(this.state);
        this.save();
        this.syncUI();
        UI.showToast(`Собрано ${plantData.name}! +${plantData.sell} 🪙`);
    },

    // Сбор всех готовых растений на грядке (клик по грядке)
    harvestPlot(index) {
        const plot = this.state.plots[index];
        if (!plot || plot.plants.length === 0) return;

        // Собираем только готовые
        const readyPlants = plot.plants.filter(p => p.progress >= 100);
        
        if (readyPlants.length === 0) {
            UI.showToast('На этой грядке нет созревших растений!');
            return;
        }

        let totalEarned = 0;
        let harvestedCount = 0;

        // Собираем готовые растения (идём с конца, чтобы не сбить индексы)
        for (let i = plot.plants.length - 1; i >= 0; i--) {
            const plant = plot.plants[i];
            if (plant.progress >= 100) {
                const plantData = PLANTS.find(p => p.id === plant.cropId);
                if (plantData) {
                    totalEarned += plantData.sell;
                    this.state.xp += plantData.xp;
                    harvestedCount++;
                    plot.plants.splice(i, 1);
                }
            }
        }

        if (harvestedCount === 0) return;

        // Проверка уровня
        const xpForNext = this.state.level * 50;
        if (this.state.xp >= xpForNext) {
            this.state.xp -= xpForNext;
            this.state.level += 1;
            UI.showToast(`🎉 Уровень повышен до ${this.state.level}!`);
        }

        this.state.money += totalEarned;
        this.state.stats.harvested += harvestedCount;
        Tasks.updateProgress(this.state, 'harvested', harvestedCount);

        Achievements.check(this.state);
        this.save();
        this.syncUI();
        UI.showToast(`Собрано ${harvestedCount} растений! +${totalEarned} 🪙`);
    },

    refreshShop(force = false) {
        const now = Date.now();
        const refreshInterval = SHOP_CONFIG.refreshTime * 1000;
        
        if (force || now - this.state.shop.lastRefresh > refreshInterval) {
            const items = [];
            const usedIds = new Set();
            
            while (items.length < SHOP_CONFIG.slots) {
                const randomPlant = PLANTS[Math.floor(Math.random() * PLANTS.length)];
                if (!usedIds.has(randomPlant.id)) {
                    usedIds.add(randomPlant.id);
                    items.push({
                        id: randomPlant.id,
                        available: true
                    });
                }
            }
            
            this.state.shop.items = items;
            this.state.shop.lastRefresh = now;
            this.save();
            
            if (!force) {
                UI.renderShop(this.state.shop.items);
            }
        }
    },

    startGameLoop() {
        if (this.shopTimerInterval) clearInterval(this.shopTimerInterval);
        
        this.shopTimerInterval = setInterval(() => {
            const now = Date.now();
            const refreshInterval = SHOP_CONFIG.refreshTime * 1000;
            const timeLeft = Math.max(0, refreshInterval - (now - this.state.shop.lastRefresh));
            
            UI.updateShopTimer(Math.ceil(timeLeft / 1000));
            
            if (timeLeft <= 0) {
                this.refreshShop();
            }
        }, 1000);

        let lastTimestamp = performance.now();
        
        const gameLoop = (timestamp) => {
            const deltaTime = Math.min(0.2, (timestamp - lastTimestamp) / 1000);
            lastTimestamp = timestamp;
            
            let needRender = false;
            
            this.state.plots.forEach((plot) => {
                if (plot.plants) {
                    plot.plants.forEach(plant => {
                        if (plant.progress < 100) {
                            const plantData = PLANTS.find(p => p.id === plant.cropId);
                            if (plantData) {
                                const progressPerSecond = 100 / plantData.growTime;
                                const speedMult = plant.watered ? 1.5 : 1.0;
                                plant.progress = Math.min(100, plant.progress + progressPerSecond * speedMult * deltaTime);
                                if (plant.progress >= 100) plant.progress = 100;
                                needRender = true;
                            }
                        }
                    });
                }
            });
            
            if (needRender) {
                UI.renderPlots(this.state);
            }
            
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
        
        // Восстановление воды
        setInterval(() => {
            if (this.state.water < 5) {
                this.state.water += 1;
                UI.updateStats(this.state);
                this.save();
            }
        }, 30000);

        // Автосохранение
        setInterval(() => {
            this.save();
        }, 10000);
    },

    initDragAndDrop() {
        const can = UI.elements.wateringCan;
        
        can.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', 'water');
            e.dataTransfer.effectAllowed = 'move';
        });
    }
};