const Game = {
    state: null,
    shopTimerInterval: null,

    // Инициализация новой игры
    initNewGame() {
        const plots = [];
        for (let i = 0; i < MAX_PLOTS; i++) {
            plots.push({
                cropId: null,
                progress: 0,
                plantedAt: null,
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
                watered: 0
            },
            tasks: {
                plant5: 0,
                water3: 0,
                harvest10: 0
            },
            lastTaskReset: Date.now(),
            shop: {
                items: [],
                lastRefresh: 0
            }
        };
    },

    // Загрузка или создание новой игры
    loadGame() {
        let saved = Storage.load();
        if (saved) {
            this.state = saved;
            // Восстановление прогресса растений (офлайн рост)
            this.applyOfflineGrowth();
        } else {
            this.state = this.initNewGame();
        }

        // Проверка сброса заданий
        Tasks.checkReset(this.state);

        // Инициализация магазина
        this.refreshShop(true);

        // Первичная отрисовка
        this.syncUI();
        this.startGameLoop();
    },

    // Офлайн рост растений
    applyOfflineGrowth() {
        const now = Date.now();
        let changed = false;

        this.state.plots.forEach(plot => {
            if (plot.cropId && plot.plantedAt && plot.progress < 100) {
                const elapsed = (now - plot.plantedAt) / 1000; // секунды
                const plantData = PLANTS.find(p => p.id === plot.cropId);
                if (plantData) {
                    const growTime = plantData.growTime;
                    const progressPerSecond = 100 / growTime;
                    
                    // Бонус к скорости, если растение было полито
                    const speedMult = plot.watered ? 1.5 : 1.0;
                    const offlineProgress = elapsed * progressPerSecond * speedMult;
                    
                    plot.progress = Math.min(100, plot.progress + offlineProgress);
                    if (plot.progress >= 100) {
                        plot.progress = 100;
                        // Не сбрасываем watered, чтобы при сборе не потерять
                    }
                    changed = true;
                }
            }
        });

        if (changed) {
            Storage.save(this.state);
        }
    },

    // Синхронизация UI
    syncUI() {
        UI.updateStats(this.state);
        UI.renderPlots(this.state);
        UI.renderShop(this.state.shop.items);
        UI.renderTasks(this.state);
    },

    // Сохранение
    save() {
        Storage.save(this.state);
    },

    // Покупка семян в магазине
    buySeed(plantId, slotIndex) {
        const shopItem = this.state.shop.items[slotIndex];
        if (!shopItem || !shopItem.available) return;

        const plantData = PLANTS.find(p => p.id === plantId);
        if (!plantData) return;

        if (this.state.money < plantData.price) {
            UI.showToast('Недостаточно монет!');
            return;
        }

        // Ищем свободную грядку
        const freePlot = this.state.plots.find(p => p.cropId === null);
        if (!freePlot) {
            UI.showToast('Все грядки заняты!');
            return;
        }

        // Списываем деньги и сажаем
        this.state.money -= plantData.price;
        freePlot.cropId = plantId;
        freePlot.progress = 0;
        freePlot.plantedAt = Date.now();
        freePlot.watered = false;
        
        // Обновляем статистику
        this.state.stats.planted += 1;
        Tasks.updateProgress(this.state, 'planted', 1);

        // Помечаем слот в магазине как использованный
        shopItem.available = false;

        // Сохраняем и обновляем UI
        this.save();
        this.syncUI();
        UI.showToast(`Посажен ${plantData.name}! 🌱`);
    },

    // Полив грядки
    waterPlot(index) {
        const plot = this.state.plots[index];
        if (!plot || !plot.cropId) {
            UI.showToast('На этой грядке ничего не растет!');
            return;
        }

        if (plot.watered) {
            UI.showToast('Растение уже полито!');
            return;
        }

        if (this.state.water <= 0) {
            UI.showToast('Вода закончилась! Подождите восстановления.');
            return;
        }

        // Списываем воду
        this.state.water -= 1;
        plot.watered = true;

        // Обновляем статистику
        this.state.stats.watered += 1;
        Tasks.updateProgress(this.state, 'watered', 1);

        // Анимация
        const plotEl = document.querySelector(`.plot[data-index="${index}"]`);
        if (plotEl) {
            const rect = plotEl.getBoundingClientRect();
            const sceneRect = UI.elements.scene.getBoundingClientRect();
            UI.animateWaterSplash(
                rect.left - sceneRect.left + rect.width / 2,
                rect.top - sceneRect.top + rect.height / 2
            );
        }

        // Полив ускоряет рост (визуально и логически)
        // В gameLoop мы учитываем watered для скорости
        
        this.save();
        this.syncUI();
        UI.showToast('Растение полито! 💧');
    },

    // Сбор урожая
    harvest(index) {
        const plot = this.state.plots[index];
        if (!plot || !plot.cropId) return;
        if (plot.progress < 100) {
            UI.showToast('Растение еще не созрело!');
            return;
        }

        const plantData = PLANTS.find(p => p.id === plot.cropId);
        if (!plantData) return;

        // Начисляем монеты
        this.state.money += plantData.sell;
        
        // Опыт
        this.state.xp += plantData.xp;
        const xpForNext = this.state.level * 50;
        if (this.state.xp >= xpForNext) {
            this.state.xp -= xpForNext;
            this.state.level += 1;
            UI.showToast(`🎉 Уровень повышен до ${this.state.level}!`);
        }

        // Обновляем статистику
        this.state.stats.harvested += 1;
        Tasks.updateProgress(this.state, 'harvested', 1);

        // Очищаем грядку
        plot.cropId = null;
        plot.progress = 0;
        plot.plantedAt = null;
        plot.watered = false;

        this.save();
        this.syncUI();
        UI.showToast(`Собрано ${plantData.name}! +${plantData.sell} 🪙`);
    },

    // Обновление магазина
    refreshShop(force = false) {
        const now = Date.now();
        const refreshInterval = SHOP_CONFIG.refreshTime * 1000;
        
        if (force || now - this.state.shop.lastRefresh > refreshInterval) {
            // Генерируем новые случайные семена (3 штуки)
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

    // Запуск основного игрового цикла
    startGameLoop() {
        // Обновление магазина каждую секунду (таймер)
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

        // Игровой цикл для роста растений
        let lastTimestamp = performance.now();
        
        const gameLoop = (timestamp) => {
            const deltaTime = Math.min(0.2, (timestamp - lastTimestamp) / 1000);
            lastTimestamp = timestamp;
            
            let needRender = false;
            
            this.state.plots.forEach((plot, index) => {
                if (plot.cropId && plot.progress < 100) {
                    const plantData = PLANTS.find(p => p.id === plot.cropId);
                    if (plantData) {
                        const growTime = plantData.growTime;
                        const progressPerSecond = 100 / growTime;
                        
                        // Полив ускоряет рост
                        const speedMult = plot.watered ? 1.5 : 1.0;
                        
                        plot.progress = Math.min(100, plot.progress + progressPerSecond * speedMult * deltaTime);
                        
                        if (plot.progress >= 100) {
                            plot.progress = 100;
                            // При созревании можно показать уведомление (опционально)
                        }
                        needRender = true;
                    }
                }
            });
            
            if (needRender) {
                UI.renderPlots(this.state);
            }
            
            requestAnimationFrame(gameLoop);
        };
        
        requestAnimationFrame(gameLoop);
        
        // Восстановление воды каждые 30 секунд (максимум 5)
        setInterval(() => {
            if (this.state.water < 5) {
                this.state.water += 1;
                UI.updateStats(this.state);
                this.save();
            }
        }, 30000);

        // Автосохранение каждые 10 секунд
        setInterval(() => {
            this.save();
        }, 10000);
    },

    // Drag & Drop для лейки
    initDragAndDrop() {
        const can = UI.elements.wateringCan;
        
        can.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', 'water');
            e.dataTransfer.effectAllowed = 'move';
        });
        
        // Также можно просто кликнуть по лейке, чтобы активировать режим полива
        // Но у нас уже есть drop на грядках
    }
};