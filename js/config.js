// 50 растений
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
    { id: 'avocado', name: 'Авокадо', icon: '🥑', price: 110, sell: 210, growTime: 95, xp: 55 },
    { id: 'radish', name: 'Редис', icon: '🥗', price: 7, sell: 12, growTime: 6, xp: 3 },
    { id: 'onion', name: 'Лук', icon: '🧅', price: 9, sell: 16, growTime: 9, xp: 4 },
    { id: 'garlic', name: 'Чеснок', icon: '🧄', price: 12, sell: 20, growTime: 11, xp: 5 },
    { id: 'potato', name: 'Картофель', icon: '🥔', price: 14, sell: 24, growTime: 13, xp: 6 },
    { id: 'eggplant', name: 'Баклажан', icon: '🍆', price: 22, sell: 38, growTime: 19, xp: 11 },
    { id: 'broccoli', name: 'Брокколи', icon: '🥦', price: 18, sell: 30, growTime: 16, xp: 9 },
    { id: 'cabbage', name: 'Капуста', icon: '🥬', price: 16, sell: 27, growTime: 14, xp: 8 },
    { id: 'pumpkin', name: 'Тыква', icon: '🎃', price: 45, sell: 80, growTime: 40, xp: 24 },
    { id: 'melon', name: 'Дыня', icon: '🍈', price: 55, sell: 95, growTime: 50, xp: 28 },
    { id: 'coconut', name: 'Кокос', icon: '🥥', price: 65, sell: 115, growTime: 60, xp: 33 },
    { id: 'orange', name: 'Апельсин', icon: '🍊', price: 58, sell: 105, growTime: 52, xp: 30 },
    { id: 'lime', name: 'Лайм', icon: '🍋‍🟩', price: 52, sell: 92, growTime: 48, xp: 27 },
    { id: 'mango', name: 'Манго', icon: '🥭', price: 72, sell: 130, growTime: 68, xp: 36 },
    { id: 'pomegranate', name: 'Гранат', icon: '🍎', price: 78, sell: 140, growTime: 72, xp: 39 },
    { id: 'dragonfruit', name: 'Драконий фрукт', icon: '🐉', price: 95, sell: 180, growTime: 85, xp: 48 },
    { id: 'starfruit', name: 'Карамбола', icon: '⭐', price: 88, sell: 165, growTime: 80, xp: 44 },
    { id: 'lychee', name: 'Личи', icon: '🍒', price: 68, sell: 125, growTime: 64, xp: 34 },
    { id: 'fig', name: 'Инжир', icon: '🫒', price: 62, sell: 115, growTime: 58, xp: 31 },
    { id: 'olive', name: 'Олива', icon: '🫒', price: 48, sell: 88, growTime: 44, xp: 24 },
    { id: 'almond', name: 'Миндаль', icon: '🌰', price: 85, sell: 155, growTime: 76, xp: 41 },
    { id: 'walnut', name: 'Грецкий орех', icon: '🌰', price: 90, sell: 165, growTime: 82, xp: 43 },
    { id: 'chestnut', name: 'Каштан', icon: '🌰', price: 70, sell: 128, growTime: 66, xp: 35 },
    { id: 'hazelnut', name: 'Фундук', icon: '🌰', price: 58, sell: 108, growTime: 54, xp: 29 },
    { id: 'vanilla', name: 'Ваниль', icon: '🌸', price: 130, sell: 240, growTime: 110, xp: 65 },
    { id: 'saffron', name: 'Шафран', icon: '🌺', price: 150, sell: 280, growTime: 120, xp: 75 },
    { id: 'cocoa', name: 'Какао', icon: '🍫', price: 105, sell: 195, growTime: 92, xp: 52 },
    { id: 'coffee', name: 'Кофе', icon: '☕', price: 115, sell: 215, growTime: 98, xp: 56 },
    { id: 'tea', name: 'Чай', icon: '🍵', price: 98, sell: 185, growTime: 88, xp: 50 }
];

// Погодные ивенты
const EVENTS = [
    { id: 'rain', name: 'Дождь', icon: '🌧️', incomeMod: 1.25, color: '#7fa8c9', duration: [30, 60] },
    { id: 'storm', name: 'Гроза', icon: '⛈️', incomeMod: 1.50, color: '#5a6b8c', duration: [30, 60] },
    { id: 'cold', name: 'Зноб', icon: '❄️', incomeMod: 1.35, color: '#a8c9d9', duration: [30, 60] },
    { id: 'drought', name: 'Засуха', icon: '☀️', incomeMod: 0.50, color: '#d9b87a', duration: [30, 60] }
];

const DAILY_TASKS = [
    { id: 'plant5', text: 'Посадить 5 растений', target: 5, type: 'planted', reward: 30 },
    { id: 'water3', text: 'Полить 3 растения', target: 3, type: 'watered', reward: 20 },
    { id: 'harvest10', text: 'Собрать 10 урожаев', target: 10, type: 'harvested', reward: 50 }
];

const ACHIEVEMENTS = [
    { id: 'first_plant', icon: '🌱', name: 'Первый росток', desc: 'Посадите первое растение', condition: s => s.stats.planted >= 1 },
    { id: 'first_harvest', icon: '🧺', name: 'Первый урожай', desc: 'Соберите первый урожай', condition: s => s.stats.harvested >= 1 },
    { id: 'plant_10', icon: '🌿', name: 'Садовод', desc: 'Посадите 10 растений', condition: s => s.stats.planted >= 10 },
    { id: 'harvest_20', icon: '🌾', name: 'Урожайный', desc: 'Соберите 20 урожаев', condition: s => s.stats.harvested >= 20 },
    { id: 'water_10', icon: '💧', name: 'Водолей', desc: 'Полейте 10 растений', condition: s => s.stats.watered >= 10 },
    { id: 'money_500', icon: '💰', name: 'Богач', desc: 'Накопите 500 монет', condition: s => s.money >= 500 },
    { id: 'multi_3', icon: '🌳', name: 'Мультисад', desc: 'Посадите 3 растения на одной грядке', condition: s => s.stats.maxMulti >= 3 },
    { id: 'level_5', icon: '⭐', name: 'Пятый уровень', desc: 'Достигните 5 уровня', condition: s => s.level >= 5 },
    { id: 'pack_buy', icon: '📦', name: 'Оптом', desc: 'Купите пачку с 7 семенами', condition: s => s.stats.maxPack >= 7 },
    { id: 'event_harvest', icon: '⛈️', name: 'Непогода не помеха', desc: 'Соберите урожай во время ивента', condition: s => s.stats.eventHarvest >= 1 }
];

const SHOP_CONFIG = {
    refreshTime: 180,
    slots: 10,
    packSize: [1, 7]
};

const SAVE_KEY = 'garden_tycoon_zen_v5';
const MAX_PLOTS = 8;
const MAX_PLANTS_PER_PLOT = 3;
const WATER_MAX = 5;
const WATER_REGEN_MS = 30000;
const EVENT_CHECK_MS = 45000;