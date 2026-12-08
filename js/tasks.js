const Tasks = {
    updateProgress(state, type, amount = 1) {
        let changed = false;
        
        DAILY_TASKS.forEach(task => {
            if (task.type === type) {
                const current = state.tasks[task.id] || 0;
                if (current < task.target) {
                    state.tasks[task.id] = Math.min(task.target, current + amount);
                    changed = true;
                    
                    if (state.tasks[task.id] >= task.target && current < task.target) {
                        state.money += task.reward;
                        UI.showToast(`🎉 Задание выполнено! +${task.reward} 🪙`);
                    }
                }
            }
        });

        return changed;
    },

    reset(state) {
        state.tasks = {};
        DAILY_TASKS.forEach(task => {
            state.tasks[task.id] = 0;
        });
        state.lastTaskReset = Date.now();
    },

    checkReset(state) {
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        if (!state.lastTaskReset || (now - state.lastTaskReset > oneDay)) {
            this.reset(state);
            return true;
        }
        return false;
    }
};