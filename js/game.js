const Game = {
    state: null,
    shopTimerInterval: null,
    eventTimer: null,
    eventEndAt: 0,
    currentEvent: null,

    initNewGame() {
        const plots = [];
        for (let i = 0; i < MAX_PLOTS; i++) {
            plots.push({ plants: [], watered: false });
        }
        return {
            money: 100,
            water: WATER_MAX,
            level: 1,
            xp: 0,
            plots: plots,
            stats: {
                planted: 0,
                harvested: 0,
                watered: 0,
                maxMulti: 0,
                maxPack: 0,
                eventHarvest: 0
            },
            tasks: { plant5: 0, water3: 0, harvest10: 0 },
            achievements: [],
            lastTaskReset: Date.now(),
            shop: { items: [], lastRefresh: 0 },
            currentEvent: null,
            eventEndAt: 0
        };
    },

    loadGame() {
        let saved = Storage.load();
        if (saved) {
            this.state = saved;
            if (this.state.plots[0] && this.state.plots[0].cropId !== undefined) this.migrateOldFormat();
            if (!this.state.stats.maxPack) this.state.stats.maxPack = 0;
            if (!this.state.stats.eventHarvest) this.state.stats.eventHarvest = 0;
            if (this.state.eventEndAt && this.state.eventEndAt > Date.now() && this.state.currentEvent) {
                this.currentEvent = this.state.currentEvent;
                this.eventEndAt = this.state.eventEndAt;
            } else {
                this.state.currentEvent = null;
                this.state.eventEndAt = 0;
            }
            this.applyOfflineGrowth();
        } else {
            this.state = this.initNewGame();
        }

        Tasks.checkReset(this.state);
        this.refreshShop(true);
        this.syncUI();
        this.startGameLoop();
        this.startEventLoop();
    },

    migrateOldFormat() {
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
                            const speedMult = plant.watered ? 1.5 : 1.0;
                            plant.progress = Math.min(100, plant.progress + (100 / plantData.growTime) * speedMult * elapsed);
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
        UI.renderEvent(this.currentEvent);
    },

    save() { Storage.save(this.state); },

    getCurrentIncomeMod() {
        if (!this.currentEvent) return 1;
        const evDef = EVENTS.find(e => e.id === this.currentEvent.id);
        return evDef ? evDef.incomeMod : 1;
    },

    startEventLoop() {
        if (this.eventTimer) clearInterval(this.eventTimer);
        this.eventTimer = setInterval(() => {
            if (this.currentEvent && Date.now() >= this.eventEndAt) {
                UI.showToast(`Ивент «${this.currentEvent.name}» закончился`);
                this.currentEvent = null;
                this.eventEndAt = 0;
                this.state.currentEvent = null;
                this.state.eventEndAt = 0;
                UI.renderEvent(null);
                this.save();
            }
            if (!this.currentEvent && Math.random() < 0.35) {
                const evDef = EVENTS[Math.floor(Math.random() * EVENTS.length)];
                const [minD, maxD] = evDef.duration;
                const duration = (minD + Math.random() * (maxD - minD)) * 1000;
                this.currentEvent = { id: evDef.id, name: evDef.name, icon: evDef.icon };
                this.eventEndAt = Date.now() + duration;
                this.state.currentEvent = this.currentEvent;
                this.state.eventEndAt = this.eventEndAt;
                UI.renderEvent(this.currentEvent);
                const sign = evDef.incomeMod >= 1 ? '+' : '';
                const percent = Math.round((evDef.incomeMod - 1) * 100);
                UI.showToast(`${evDef.icon} Ивент: ${evDef.name}! ${sign}${percent}% к доходу`);
                this.save();
                UI.renderPlots(this.state);
            }
        }, EVENT_CHECK_MS);
    },

    buySeed(plantId, slotIndex) {
        const shopItem = this.state.shop.items[slotIndex];
        if (!shopItem || shopItem.available <= 0) return;
        const plantData = PLANTS.find(p => p.id === plantId);
        if (!plantData) return;
        const totalPrice = plantData.price * shopItem.available;
        if (this.state.money < totalPrice) {
            UI.showToast(`Нужно ${totalPrice} 🪙`);
            return;
        }

        const freeSlots = [];
        this.state.plots.forEach((plot, pi) => {
            for (let k = plot.plants.length; k < MAX_PLANTS_PER_PLOT; k++) {
                freeSlots.push(pi);
            }
        });
        if (freeSlots.length === 0) {
            UI.showToast('Нет свободных мест на грядках!');
            return;
        }

        const toPlant = Math.min(shopItem.available, freeSlots.length);
        this.state.money -= plantData.price * toPlant;
        for (let i = 0; i < toPlant; i++) {
            const pi = freeSlots[i];
            this.state.plots[pi].plants.push({
                cropId: plantId,
                progress: 0,
                plantedAt: Date.now(),
                watered: false
            });
        }

        this.state.stats.planted += toPlant;
        if (shopItem.available > this.state.stats.maxPack) this.state.stats.maxPack = shopItem.available;
        const maxOnPlot = Math.max(...this.state.plots.map(p => p.plants.length));
        if (maxOnPlot > this.state.stats.maxMulti) this.state.stats.maxMulti = maxOnPlot;
        Tasks.updateProgress(this.state, 'planted', toPlant);

        shopItem.available = 0;
        Achievements.check(this.state);
        this.save();
        this.syncUI();
        UI.showToast(`Посажено ${toPlant} × ${plantData.name}`);
    },

    waterPlot(index) {
        const plot = this.state.plots[index];
        if (!plot || plot.plants.length === 0) {
            UI.showToast('На этой грядке ничего не растёт!');
            return;
        }
        if (plot.watered) { UI.showToast('Грядка уже полита!'); return; }
        if (this.state.water <= 0) { UI.showToast('Вода закончилась!'); return; }

        this.state.water -= 1;
        plot.watered = true;
        plot.plants.forEach(p => p.watered = true);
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

    harvestPlant(plotIndex, plantIndex) {
        const plot = this.state.plots[plotIndex];
        if (!plot || !plot.plants[plantIndex]) return;
        const plant = plot.plants[plantIndex];
        if (plant.progress < 100) { UI.showToast('Ещё не созрело!'); return; }
        const plantData = PLANTS.find(p => p.id === plant.cropId);
        if (!plantData) return;

        const incomeMod = this.getCurrentIncomeMod();
        const earned = Math.round(plantData.sell * incomeMod);

        this.state.money += earned;
        this.state.xp += plantData.xp;
        const xpForNext = this.state.level * 50;
        if (this.state.xp >= xpForNext) {
            this.state.xp -= xpForNext;
            this.state.level += 1;
            UI.showToast(`🎉 Уровень ${this.state.level}!`);
        }
        this.state.stats.harvested += 1;
        if (this.currentEvent) this.state.stats.eventHarvest += 1;
        Tasks.updateProgress(this.state, 'harvested', 1);

        plot.plants.splice(plantIndex, 1);
        Achievements.check(this.state);
        this.save();
        this.syncUI();
        const modStr = incomeMod !== 1 ? ` (×${incomeMod.toFixed(2)})` : '';
        UI.showToast(`${plantData.icon} +${earned} 🪙${modStr}`);
    },

    harvestPlot(index) {
        const plot = this.state.plots[index];
        if (!plot || plot.plants.length === 0) return;
        const incomeMod = this.getCurrentIncomeMod();
        let totalEarned = 0;
        let count = 0;
        let xpGain = 0;
        for (let i = plot.plants.length - 1; i >= 0; i--) {
            const plant = plot.plants[i];
            if (plant.progress >= 100) {
                const plantData = PLANTS.find(p => p.id === plant.cropId);
                if (plantData) {
                    totalEarned += Math.round(plantData.sell * incomeMod);
                    xpGain += plantData.xp;
                    count++;
                    plot.plants.splice(i, 1);
                }
            }
        }
        if (count === 0) { UI.showToast('Нет созревших растений!'); return; }
        this.state.money += totalEarned;
        this.state.xp += xpGain;
        const xpForNext = this.state.level * 50;
        if (this.state.xp >= xpForNext) {
            this.state.xp -= xpForNext;
            this.state.level += 1;
            UI.showToast(`🎉 Уровень ${this.state.level}!`);
        }
        this.state.stats.harvested += count;
        if (this.currentEvent) this.state.stats.eventHarvest += count;
        Tasks.updateProgress(this.state, 'harvested', count);

        Achievements.check(this.state);
        this.save();
        this.syncUI();
        const modStr = incomeMod !== 1 ? ` (×${incomeMod.toFixed(2)})` : '';
        UI.showToast(`Собрано ${count} × 🪙+${totalEarned}${modStr}`);
    },

    refreshShop(force = false) {
        const now = Date.now();
        if (force || now - this.state.shop.lastRefresh > SHOP_CONFIG.refreshTime * 1000) {
            const items = [];
            const pool = [...PLANTS].sort(() => Math.random() - 0.5).slice(0, SHOP_CONFIG.slots);
            const [minP, maxP] = SHOP_CONFIG.packSize;
            pool.forEach(p => {
                const qty = Math.floor(Math.random() * (maxP - minP + 1)) + minP;
                items.push({ id: p.id, available: qty });
            });
            this.state.shop.items = items;
            this.state.shop.lastRefresh = now;
            this.save();
            if (!force) UI.renderShop(this.state.shop.items);
        }
    },

    startGameLoop() {
        if (this.shopTimerInterval) clearInterval(this.shopTimerInterval);
        this.shopTimerInterval = setInterval(() => {
            const now = Date.now();
            const timeLeft = Math.max(0, SHOP_CONFIG.refreshTime * 1000 - (now - this.state.shop.lastRefresh));
            UI.updateShopTimer(Math.ceil(timeLeft / 1000));
            if (timeLeft <= 0) this.refreshShop();
        }, 1000);

        let lastTimestamp = performance.now();
        const gameLoop = (timestamp) => {
            const deltaTime = Math.min(0.2, (timestamp - lastTimestamp) / 1000);
            lastTimestamp = timestamp;
            let needRender = false;
            this.state.plots.forEach(plot => {
                if (plot.plants) {
                    plot.plants.forEach(plant => {
                        if (plant.progress < 100) {
                            const plantData = PLANTS.find(p => p.id === plant.cropId);
                            if (plantData) {
                                const speedMult = plant.watered ? 1.5 : 1.0;
                                plant.progress = Math.min(100, plant.progress + (100 / plantData.growTime) * speedMult * deltaTime);
                                if (plant.progress >= 100) plant.progress = 100;
                                needRender = true;
                            }
                        }
                    });
                }
            });
            if (needRender) UI.renderPlots(this.state);
            requestAnimationFrame(gameLoop);
        };
        requestAnimationFrame(gameLoop);

        setInterval(() => {
            if (this.state.water < WATER_MAX) {
                this.state.water += 1;
                UI.updateStats(this.state);
                this.save();
            }
        }, WATER_REGEN_MS);

        setInterval(() => this.save(), 10000);
    },

    initDragAndDrop() {
        const can = UI.elements.wateringCan;
        can.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', 'water');
            e.dataTransfer.effectAllowed = 'move';
        });
    }
};