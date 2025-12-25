# 🗄️ Информация за базата данни

## Къде се съхранява базата данни?

Базата данни се съхранява **локално на вашето устройство** в браузъра, използвайки **IndexedDB**.

### Местоположение по операционна система:

#### macOS (Safari/Chrome):
- **Chrome/Edge**: `~/Library/Application Support/Google/Chrome/Default/IndexedDB/`
- **Safari**: `~/Library/Safari/LocalStorage/`
- **Firefox**: `~/Library/Application Support/Firefox/Profiles/[profile]/storage/default/`

#### Windows:
- **Chrome/Edge**: `C:\Users\[username]\AppData\Local\Google\Chrome\User Data\Default\IndexedDB\`
- **Firefox**: `C:\Users\[username]\AppData\Roaming\Mozilla\Firefox\Profiles\[profile]\storage\default\`

#### Android:
- Базата данни се съхранява в папката на приложението в браузъра

## Как да проверите базата данни в браузъра?

### Chrome/Edge:
1. Отворете приложението в браузъра
2. Натиснете **F12** (или **Cmd+Option+I** на Mac) за Developer Tools
3. Отидете на таб **"Application"** (или **"Storage"** в някои версии)
4. В лявото меню намерете **"IndexedDB"**
5. Разгънете **"WarehouseDB"**
6. Ще видите две таблици:
   - **products** - всички продукти
   - **history** - история на операциите
7. Кликнете върху всяка таблица за преглед на данните

### Firefox:
1. Отворете приложението в браузъра
2. Натиснете **F12** за Developer Tools
3. Отидете на таб **"Storage"**
4. Разгънете **"IndexedDB"** → **"WarehouseDB"**
5. Изберете таблицата, която искате да прегледате

### Safari:
1. Първо активирайте Developer Tools: Safari → Preferences → Advanced → Enable Develop menu
2. Отворете приложението
3. Develop → Show Web Inspector
4. Отидете на таб **"Storage"**
5. Разгънете **"IndexedDB"** → **"WarehouseDB"**

## Преглед в приложението

В складовия модул има бутон **"🗄️ База данни"**, който показва:
- ✅ Обща информация за базата данни
- ✅ Брой продукти и записи в историята
- ✅ Статистики по категории
- ✅ Инструкции за преглед в браузъра

## Важни бележки:

⚠️ **Базата данни е локална** - данните се съхраняват само на текущото устройство
⚠️ **Не се синхронизира** - данните не се прехвърлят между устройства
⚠️ **Изчистване на кеша** - при изчистване на кеша на браузъра, данните могат да се загубят
✅ **Препоръка** - правете редовни експорти на данните чрез функцията "💾 Експорт"

## Технически детайли:

- **Тип база данни**: IndexedDB
- **Име на базата**: WarehouseDB
- **Версия**: 1
- **Таблици**:
  - `products`: id, name, code, category, price, stock, unit, createdAt, updatedAt
  - `history`: id, timestamp, action, productId, productName, details

## Миграция от localStorage:

При първото зареждане на приложението след обновяването, данните от localStorage автоматично се мигрират към IndexedDB. Това се случва само веднъж и се маркира с флаг `db_migration_done` в localStorage.

