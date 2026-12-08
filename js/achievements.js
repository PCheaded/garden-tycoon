const Achievements = {
    check(state) {
        const unlocked = new Set(state.achievements);
        ACHIEVEMENTS.forEach(ach => {
            if (!unlocked.has(ach.id) && ach.condition(state)) {
                unlocked.add(ach.id);
                state.achievements = Array.from(unlocked);
                state.money += 50;
                UI.showToast(`🏆 Достижение: ${ach.name}! +50 🪙`);
            }
        });
        return state.achievements.length;
    }
};