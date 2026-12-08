// Данные о растениях (22 штуки)
const PLANTS = [
    { id: 'tomato', name: 'Томат', icon: '🍅', price: 10, sell: 18, growTime: 10, xp: 5 },
    { id: 'cucumber', name: 'Огурец', icon: '🥒', price: 15, sell: 25, growTime: 14, xp: 8 },
    { id: 'carrot', name: 'Морковь', icon: '🥕', price: 8, sell: 15, growTime: 8, xp: 4 },
    { id: 'pepper', name: 'Перец', icon: '🌶️', price: 20, sell: 35, growTime: 18, xp: 10 },
    { id: 'strawberry', name: 'Клубника', icon: '🍓', price: 25, sell: 42, growTime: 20, xp: 12 },
    { id: 'corn', name: 'Кукуруза', icon: '🌽', price: 30, sell: 55, growTime: 25, xp: 15 },
    { id: 'sunflower', name: 'Подсолнух', icon: '🌻', price: 35, sell: 60, growTime: 30, xp: 18 },
    { id: 'rose', name: 'Роза', icon: '🌹', price: 40, sell: 70, growTime: 35, xp: 20 },
    { id: 'tulip', name: 'Тюльпан', icon: '🌷', price: 45, sell: 80, growTime: 40, xp: 22 },
    { id: 'cherry', name: 'Вишня', icon: '🍒', price: 50, sell: 90, growTime: 45, xp: 25 },
    { id: 'apple', name: 'Яблоко', icon: '🍎', price: 60, sell: 110, growTime: 50, xp: 30 },
    { id: 'grape', name: 'Виноград', icon: '🍇', price: 70, sell: 130, growTime: 60, xp: 35 },
    { id: 'watermelon', name: 'Арбуз', icon: '🍉', price: 80, sell: 150, growTime: 70, xp: 40 },
    { id: 'lemon', name: 'Лимон', icon: '🍋', price: 90, sell: 170, growTime: 80, xp: 45 },
    { id: 'banana', name: 'Банан', icon: '🍌', price: 100, sell: 190, growTime: 90, xp: 50 },
    { id: 'pineapple', name: 'Ананас', icon: '🍍', price: 120, sell: 230, growTime: 100, xp: 60 },
    { id: 'mushroom', name: 'Гриб', icon: '🍄', price: 15, sell: 28, growTime: 15, xp: 8 },
    { id: 'blueberry', name: 'Черника', icon: '🫐', price: 55, sell: 100, growTime: 55, xp: 28 },
    { id: 'peach', name: 'Персик', icon: '🍑', price: 65, sell: 120, growTime: 65, xp: 32 },
    { id: 'pear', name: 'Груша', icon: '🍐', price: 75, sell: 140, growTime: 75, xp: 38 },
    { id: 'kiwi', name: 'Киви', icon: '🥝', price: 85, sell: 160, growTime: 85, xp: 42 },
    { id: 'avocado', name: 'Авокадо', icon: '🥑', price: 110, sell: 210, growTime: 95, xp: 55 }
];

// Ежедневные задания
const DAILY_TASKS = [
    { id: 'plant5', text: 'Посадить 5 растений', target: 5, type: 'planted', reward: 30 },
    { id: 'water3', text: 'Полить 3 растения', target: 3, type: 'watered', reward: 20 },
    { id: 'harvest10', text: 'Собрать 10 урожаев', target: 10, type: 'harvested', reward: 50 }
];

// Достижения
const ACHIEVEMENTS = [
    { id: 'first_plant', icon: '🌱', name: 'Первый росток', desc: 'Посадите первое растение', condition: s => s.stats.planted >= 1 },
    { id: 'first_harvest', icon: '🧺', name: 'Первый урожай', desc: 'Соберите первый урожай', condition: s => s.stats.harvested >= 1 },
    { id: 'plant_10', icon: '🌿', name: 'Садовод', desc: 'Посадите 10 растений', condition: s => s.stats.planted >= 10 },
    { id: 'harvest_20', icon: '🌾', name: 'Урожайный', desc: 'Соберите 20 урожаев', condition: s => s.stats.harvested >= 20 },
    { id: 'water_10', icon: '💧', name: 'Водолей', desc: 'Полейте 10 растений', condition: s => s.stats.watered >= 10 },
    { id: 'money_500', icon: '💰', name: 'Богач', desc: 'Накопите 500 монет', condition: s => s.money >= 500 },
    { id: 'multi_3', icon: '🌳', name: 'Мультисад', desc: 'Посадите 3 растения на одной грядке', condition: s => s.stats.maxMulti >= 3 },
    { id: 'level_5', icon: '⭐', name: 'Пятый уровень', desc: 'Достигните 5 уровня', condition: s => s.level >= 5 }
];

const SHOP_CONFIG = {
    refreshTime: 180,
    slots: 3
};

const SAVE_KEY = 'garden_tycoon_zen_v3';
const MAX_PLOTS = 8;
const MAX_PLANTS_PER_PLOT = 3;