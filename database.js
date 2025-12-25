// IndexedDB база данни за складови продукти и история
// Използва Dexie.js за по-лесна работа с IndexedDB

// Зареждане на Dexie.js от CDN (ако не е зареден)
if (typeof Dexie === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/dexie@3.2.4/dist/dexie.min.js';
    script.onload = () => {
        console.log('✅ Dexie.js зареден успешно');
        initializeDatabase();
    };
    document.head.appendChild(script);
} else {
    initializeDatabase();
}

// Инициализация на базата данни
function initializeDatabase() {
    // Създаване на база данни
    const db = new Dexie('WarehouseDB');
    
    // Дефиниране на схемата
    db.version(1).stores({
        products: 'id, name, code, category, price, stock, unit, createdAt, updatedAt',
        history: 'id, timestamp, action, productId, productName, details'
    });
    
    // Глобална променлива за достъп до базата
    window.warehouseDB = db;
    
    // Миграция от localStorage към IndexedDB
    migrateFromLocalStorage(db).then(() => {
        console.log('✅ Базата данни е готова');
    }).catch(err => {
        console.error('❌ Грешка при инициализация на базата данни:', err);
    });
}

// Миграция на данни от localStorage към IndexedDB
async function migrateFromLocalStorage(db) {
    try {
        // Проверяваме дали вече е направена миграция
        const migrationDone = localStorage.getItem('db_migration_done');
        if (migrationDone === 'true') {
            console.log('✅ Миграцията вече е направена');
            return;
        }
        
        // Мигрираме продукти
        const productsData = localStorage.getItem('warehouse_products');
        if (productsData) {
            try {
                const products = JSON.parse(productsData);
                if (Array.isArray(products) && products.length > 0) {
                    // Проверяваме дали вече има продукти в базата
                    const existingProducts = await db.products.count();
                    if (existingProducts === 0) {
                        // Добавяме timestamp ако липсва
                        const productsWithTimestamp = products.map(p => ({
                            ...p,
                            createdAt: p.createdAt || new Date().toISOString(),
                            updatedAt: p.updatedAt || new Date().toISOString()
                        }));
                        await db.products.bulkPut(productsWithTimestamp);
                        console.log(`✅ Мигрирани ${products.length} продукта от localStorage`);
                    }
                }
            } catch (err) {
                console.error('❌ Грешка при миграция на продукти:', err);
            }
        }
        
        // Мигрираме история
        const historyData = localStorage.getItem('warehouse_history');
        if (historyData) {
            try {
                const history = JSON.parse(historyData);
                if (Array.isArray(history) && history.length > 0) {
                    // Проверяваме дали вече има история в базата
                    const existingHistory = await db.history.count();
                    if (existingHistory === 0) {
                        await db.history.bulkPut(history);
                        console.log(`✅ Мигрирана история с ${history.length} записа от localStorage`);
                    }
                }
            } catch (err) {
                console.error('❌ Грешка при миграция на история:', err);
            }
        }
        
        // Маркираме миграцията като направена
        localStorage.setItem('db_migration_done', 'true');
        console.log('✅ Миграцията е завършена успешно');
    } catch (err) {
        console.error('❌ Грешка при миграция:', err);
    }
}

// API функции за работа с продукти
window.warehouseDBAPI = {
    // Получаване на всички продукти
    async getAllProducts() {
        if (!window.warehouseDB) {
            await new Promise(resolve => {
                const checkDB = setInterval(() => {
                    if (window.warehouseDB) {
                        clearInterval(checkDB);
                        resolve();
                    }
                }, 100);
            });
        }
        return await window.warehouseDB.products.toArray();
    },
    
    // Получаване на продукт по ID
    async getProductById(id) {
        if (!window.warehouseDB) await this.waitForDB();
        return await window.warehouseDB.products.get(id);
    },
    
    // Получаване на продукт по код
    async getProductByCode(code) {
        if (!window.warehouseDB) await this.waitForDB();
        return await window.warehouseDB.products.where('code').equals(code).first();
    },
    
    // Добавяне на нов продукт
    async addProduct(product) {
        if (!window.warehouseDB) await this.waitForDB();
        const now = new Date().toISOString();
        const productWithId = {
            ...product,
            id: product.id || Date.now() + Math.random(),
            createdAt: product.createdAt || now,
            updatedAt: now
        };
        await window.warehouseDB.products.add(productWithId);
        return productWithId;
    },
    
    // Обновяване на продукт
    async updateProduct(id, updates) {
        if (!window.warehouseDB) await this.waitForDB();
        const product = await window.warehouseDB.products.get(id);
        if (!product) throw new Error('Продуктът не е намерен');
        
        const updatedProduct = {
            ...product,
            ...updates,
            updatedAt: new Date().toISOString()
        };
        await window.warehouseDB.products.put(updatedProduct);
        return updatedProduct;
    },
    
    // Изтриване на продукт
    async deleteProduct(id) {
        if (!window.warehouseDB) await this.waitForDB();
        await window.warehouseDB.products.delete(id);
    },
    
    // Bulk операции (за едновременно обновяване на много продукти)
    async bulkUpdateProducts(products) {
        if (!window.warehouseDB) await this.waitForDB();
        const now = new Date().toISOString();
        const updatedProducts = products.map(p => ({
            ...p,
            updatedAt: now
        }));
        await window.warehouseDB.products.bulkPut(updatedProducts);
    },
    
    // Получаване на всички записи от историята
    async getAllHistory(limit = 1000) {
        if (!window.warehouseDB) await this.waitForDB();
        return await window.warehouseDB.history
            .orderBy('timestamp')
            .reverse()
            .limit(limit)
            .toArray();
    },
    
    // Добавяне на запис в историята
    async addHistoryEntry(entry) {
        if (!window.warehouseDB) await this.waitForDB();
        const historyEntry = {
            id: entry.id || Date.now() + Math.random(),
            timestamp: entry.timestamp || new Date().toISOString(),
            action: entry.action,
            productId: entry.productId,
            productName: entry.productName,
            details: entry.details
        };
        await window.warehouseDB.history.add(historyEntry);
        
        // Ограничаваме историята до 1000 записа
        const count = await window.warehouseDB.history.count();
        if (count > 1000) {
            const oldest = await window.warehouseDB.history
                .orderBy('timestamp')
                .limit(count - 1000)
                .toArray();
            const idsToDelete = oldest.map(e => e.id);
            await window.warehouseDB.history.bulkDelete(idsToDelete);
        }
        
        return historyEntry;
    },
    
    // Изтриване на всички записи от историята
    async clearHistory() {
        if (!window.warehouseDB) await this.waitForDB();
        await window.warehouseDB.history.clear();
    },
    
    // Помощна функция за изчакване на базата
    async waitForDB() {
        return new Promise(resolve => {
            const checkDB = setInterval(() => {
                if (window.warehouseDB) {
                    clearInterval(checkDB);
                    resolve();
                }
            }, 100);
        });
    }
};

