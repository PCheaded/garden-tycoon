const Storage = {
    save(state) {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('Ошибка сохранения:', e);
        }
    },

    load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            console.warn('Ошибка загрузки:', e);
            return null;
        }
    },

    clear() {
        localStorage.removeItem(SAVE_KEY);
    }
};