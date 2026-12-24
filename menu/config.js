/*
 * Everything a café changes is in this file: names, prices, colours, hours, links.
 *
 * La Layl Café is a made-up sample business. Its dishes, prices, allergens, hours, address and Wi-Fi are examples.
 *
 * The older config files (demo/config.js and what tools/menu-import writes) work here too.
 * What this menu understands on top of them, all of it optional, is explained in README.md.
 */
(function () {
  var oat = { name: { he: "חלב שיבולת שועל", ar: "حليب الشوفان", en: "Oat milk", ru: "Овсяное молоко" }, price: 2, without: ["milk"], contains: ["gluten"] };
  var shot = { name: { he: "שוט נוסף", ar: "شوت إضافي", en: "Extra shot", ru: "Дополнительный шот" }, price: 3 };
  var small = { he: "קטן", ar: "صغير", en: "Small", ru: "Маленький" };
  var large = { he: "גדול", ar: "كبير", en: "Large", ru: "Большой" };

  window.MENU_CONFIG = {
    brand: { name: { he: "לה לייל קפה", ar: "لاليل كافيه", en: "La Layl Café", ru: "La Layl Café" } },
    languages: ["he", "ar", "en", "ru"],
    defaultLang: "he",
    staffLang: "he",
    currency: "₪",
    table: "7",

    // What stands on the round table when the menu opens, by time of day. Seven dishes look best; the first one is in front
    ring: {
      morning: ["f01", "n03", "s01", "f02", "c03", "s02", "c02"],
      day: ["f01", "n04", "d01", "f03", "n02", "s02", "f02"],
      evening: ["d01", "n04", "d02", "c01", "d03", "c06", "f01"]
    },

    info: {
      sample: true,      // a made-up café: no "Directions" button
      notice: {
        he: "בית קפה לדוגמה של nfc.mk. המנות, המחירים והאלרגנים הם דוגמה.",
        ar: "مقهى تجريبي من nfc.mk. الأطباق والأسعار ومسببات الحساسية أمثلة فقط.",
        en: "A sample café by nfc.mk. The dishes, prices and allergens are examples.",
        ru: "Кафе-пример от nfc.mk. Блюда, цены и аллергены показаны для примера."
      },
      about: {
        he: "קפה, ארוחות בוקר וקינוחים.",
        ar: "قهوة وفطور وحلويات.",
        en: "Coffee, breakfast and desserts.",
        ru: "Кофе, завтраки и десерты."
      },
      address: { he: "רחוב לדוגמה 1", ar: "شارع المثال 1", en: "1 Example Street", ru: "ул. Примерная, 1" },
      wifi: { name: "LaLayl-Guest", password: "layla2026" },
      week: {
        sun: "07:30-22:00", mon: "07:30-22:00", tue: "07:30-22:00", wed: "07:30-22:00",
        thu: "07:30-23:00", fri: "07:30-15:00", sat: "closed"
      }
    },

    // The buttons on the main page (home.html), in this order; Wi-Fi and Google get the two large ones.
    // A real café gives each one its address: { type: "instagram", url: "https://instagram.com/..." }. Here they only say what they would open
    tap: {
      tiles: [{ type: "wifi" }, { type: "google" }, { type: "instagram" }, { type: "tiktok" }, { type: "whatsapp" }]
    },

    categories: [
      {
        id: "coffee", layout: "rows", ground: { day: "#EFC592", night: "#3B2312" },
        name: { he: "קפה", ar: "قهوة", en: "Coffee", ru: "Кофе" },
        items: [
          {
            id: "c01", price: 9, dish: "dishes/c01", steam: [0.5, 0.36, 0.3], scale: 0.78, tone: "#5A3420", contains: [], vegan: true, goesWith: ["s01", "d01"],
            name: { he: "אספרסו", ar: "إسبريسو", en: "Espresso", ru: "Эспрессо" },
            desc: { he: "שוט קצר ועשיר מתערובת הבית.", ar: "شوت قصير وغني من خلطة البيت.", en: "A short, rich shot of our house blend.", ru: "Короткий насыщенный шот из нашей смеси." }
          },
          {
            id: "c02", price: 15, dish: "dishes/c02", steam: [0.5, 0.32, 0.42], scale: 0.95, tone: "#96521F", contains: ["milk"], goesWith: ["s01", "s02"],
            name: { he: "קפוצ׳ינו", ar: "كابتشينو", en: "Cappuccino", ru: "Капучино" },
            desc: { he: "אספרסו עם חלב מוקצף ושכבת קצף חלקה.", ar: "إسبريسو مع حليب مبخّر وطبقة رغوة ناعمة.", en: "Espresso with steamed milk and a smooth layer of foam.", ru: "Эспрессо с горячим молоком и гладкой пенкой." },
            sizes: [{ name: small, price: 15 }, { name: large, price: 18 }], extras: [oat, shot], featured: true
          },
          {
            id: "c03", price: 16, dish: "dishes/c03", tall: true, steam: [0.5, 0.08, 0.3], scale: 1.12, tone: "#DDA36A", contains: ["milk"], goesWith: ["s02", "f03"],
            name: { he: "קפה לאטה", ar: "كافيه لاتيه", en: "Caffè Latte", ru: "Латте" },
            desc: { he: "אספרסו עם הרבה חלב מוקצף וקטיפתי.", ar: "إسبريسو مع الكثير من الحليب المبخّر المخملي.", en: "Espresso with plenty of silky steamed milk.", ru: "Эспрессо с большим количеством нежного молока." },
            sizes: [{ name: small, price: 16 }, { name: large, price: 19 }], extras: [oat, shot]
          },
          {
            id: "c04", price: 12, dish: "dishes/c04", steam: [0.42, 0.29, 0.38], scale: 0.82, tone: "#2C5A4D", contains: [], vegan: true, goesWith: ["f03", "s02"],
            name: { he: "אמריקנו", ar: "أمريكانو", en: "Americano", ru: "Американо" },
            desc: { he: "אספרסו בתוספת מים חמים.", ar: "إسبريسو مع ماء ساخن.", en: "Espresso topped with hot water.", ru: "Эспрессо с горячей водой." }
          },
          {
            id: "c05", price: 17, dish: "dishes/c05", steam: [0.5, 0.32, 0.4], scale: 0.9, tone: "#4C6E5F", contains: ["milk"], goesWith: ["s01", "d02"],
            name: { he: "פלאט וייט", ar: "فلات وايت", en: "Flat White", ru: "Флэт уайт" },
            desc: { he: "שוט כפול עם שכבה דקה של חלב קטיפתי.", ar: "شوت مزدوج مع طبقة رقيقة من الحليب المخملي.", en: "A double shot with a thin layer of velvety milk.", ru: "Двойной шот с тонким слоем бархатистого молока." }
          },
          {
            id: "c06", price: 18, dish: "dishes/c06", tall: true, scale: 1, tone: "#2A6878", contains: ["milk"], goesWith: ["d03", "s02"],
            name: { he: "אייס לאטה", ar: "آيس لاتيه", en: "Iced Latte", ru: "Айс-латте" },
            desc: { he: "אספרסו וחלב קר על קרח.", ar: "إسبريسو وحليب بارد على الثلج.", en: "Espresso and cold milk over ice.", ru: "Эспрессо и холодное молоко со льдом." },
            tags: ["new"], extras: [oat, shot]
          }
        ]
      },
      {
        id: "drinks", layout: "rows", ground: { day: "#CBDD9A", night: "#20341A" },
        name: { he: "שתייה", ar: "مشروبات", en: "Drinks", ru: "Напитки" },
        items: [
          {
            id: "n01", price: 16, dish: "dishes/n01", steam: [0.41, 0.3, 0.42], scale: 0.88, tone: "#7B3F2C", contains: ["milk"], goesWith: ["s01", "d02"],
            name: { he: "שוקו חם", ar: "شوكولاتة ساخنة", en: "Hot Chocolate", ru: "Горячий шоколад" },
            desc: { he: "שוקולד אמיתי מומס עם חלב חם.", ar: "شوكولاتة حقيقية ذائبة مع حليب ساخن.", en: "Real melted chocolate with steamed milk.", ru: "Настоящий растопленный шоколад с горячим молоком." }
          },
          {
            id: "n02", price: 19, dish: "dishes/n02", tall: true, scale: 1, tone: "#EBB2BF", contains: ["milk"], goesWith: ["d01", "s02"],
            name: { he: "מאצ׳ה לאטה", ar: "ماتشا لاتيه", en: "Matcha Latte", ru: "Матча-латте" },
            desc: { he: "מאצ׳ה יפנית מוקצפת עם חלב.", ar: "ماتشا يابانية مخفوقة مع الحليب.", en: "Japanese matcha whisked with milk.", ru: "Японская матча, взбитая с молоком." },
            extras: [oat]
          },
          {
            id: "n03", price: 14, dish: "dishes/n03", scale: 0.86, tone: "#F29A2E", contains: [], vegan: true, goesWith: ["f01", "f02"],
            name: { he: "מיץ תפוזים סחוט", ar: "عصير برتقال طازج", en: "Fresh Orange Juice", ru: "Свежий апельсиновый сок" },
            desc: { he: "נסחט במקום.", ar: "يُعصر عند الطلب.", en: "Squeezed to order.", ru: "Выжимаем при заказе." },
            sizes: [{ name: small, price: 14 }, { name: large, price: 18 }]
          },
          {
            id: "n04", price: 14, dish: "dishes/n04", tall: true, scale: 1.1, tone: "#C6D84E", contains: [], vegan: true, goesWith: ["f01", "f03"],
            name: { he: "לימונענע", ar: "ليموناضة بالنعناع", en: "Mint Lemonade", ru: "Лимонад с мятой" },
            desc: { he: "לימון טרי, נענע וקרח, גרוס.", ar: "ليمون طازج ونعناع وثلج مجروش.", en: "Fresh lemon, mint and ice, blended.", ru: "Свежий лимон, мята и лёд, всё взбито." }
          }
        ]
      },
      {
        id: "food", ground: { day: "#F4AE90", night: "#47180F" },
        name: { he: "אוכל", ar: "طعام", en: "Food", ru: "Еда" },
        items: [
          {
            id: "f01", price: 46, dish: "dishes/f01", steam: [0.42, 0.46, 0.42], tone: "#BE3820", contains: ["eggs", "gluten"], vegetarian: true, goesWith: ["n03", "n04"],
            name: { he: "שקשוקה", ar: "شكشوكة", en: "Shakshuka", ru: "Шакшука" },
            desc: { he: "ביצים ברוטב עגבניות מתובל, מוגשת עם לחם טרי.", ar: "بيض في صلصة طماطم متبّلة، مع خبز طازج.", en: "Eggs in a spiced tomato sauce, served with fresh bread.", ru: "Яйца в пряном томатном соусе, со свежим хлебом." },
            ingredients: { he: ["ביצים", "עגבניות", "פלפלים", "לחם"], ar: ["بيض", "طماطم", "فلفل", "خبز"], en: ["Eggs", "Tomatoes", "Peppers", "Bread"], ru: ["Яйца", "Помидоры", "Перец", "Хлеб"] },
            tags: ["popular"]
          },
          {
            id: "f02", price: 38, dish: "dishes/f02", tone: "#A9C24B", contains: ["gluten"], vegan: true, goesWith: ["c04", "n03"],
            name: { he: "טוסט אבוקדו", ar: "توست أفوكادو", en: "Avocado Toast", ru: "Тост с авокадо" },
            desc: { he: "לחם מחמצת עם אבוקדו מעוך, לימון ופתיתי צ׳ילי.", ar: "خبز العجين المخمّر مع أفوكادو مهروس وليمون ورقائق الفلفل الحار.", en: "Sourdough with smashed avocado, lemon and chilli flakes.", ru: "Хлеб на закваске с авокадо, лимоном и хлопьями чили." },
            ingredients: { he: ["מחמצת", "אבוקדו", "לימון", "צ׳ילי"], ar: ["خبز مخمّر", "أفوكادو", "ليمون", "فلفل حار"], en: ["Sourdough", "Avocado", "Lemon", "Chilli"], ru: ["Хлеб на закваске", "Авокадо", "Лимон", "Чили"] }
          },
          {
            id: "f03", price: 32, dish: "dishes/f03", tone: "#38754F", contains: ["milk", "eggs", "gluten"], vegetarian: true, goesWith: ["c02", "n04"],
            name: { he: "כריך קרואסון", ar: "ساندويش كرواسون", en: "Croissant Sandwich", ru: "Сэндвич на круассане" },
            desc: { he: "קרואסון חמאה עם גבינה, עגבנייה וירוקים.", ar: "كرواسون بالزبدة مع جبن وطماطم وأوراق خضراء.", en: "Butter croissant with cheese, tomato and greens.", ru: "Масляный круассан с сыром, помидором и зеленью." },
            ingredients: { he: ["קרואסון", "גבינה", "עגבנייה", "ירוקים"], ar: ["كرواسون", "جبن", "طماطم", "أوراق خضراء"], en: ["Croissant", "Cheese", "Tomato", "Greens"], ru: ["Круассан", "Сыр", "Помидор", "Зелень"] }
          }
        ]
      },
      {
        id: "bakery", ground: { day: "#F6D273", night: "#42300C" },
        name: { he: "מאפים", ar: "مخبوزات", en: "Bakery", ru: "Выпечка" },
        items: [
          {
            id: "s01", price: 12, dish: "dishes/s01", tone: "#7FA6CC", contains: ["milk", "eggs", "gluten"], vegetarian: true, goesWith: ["c02", "n01"],
            name: { he: "קרואסון חמאה", ar: "كرواسون بالزبدة", en: "Butter Croissant", ru: "Масляный круассан" },
            desc: { he: "פריך ונאפה טרי כל בוקר.", ar: "هشّ ويُخبز طازجًا كل صباح.", en: "Flaky and baked fresh every morning.", ru: "Слоёный, печём каждое утро." }
          },
          {
            id: "s02", price: 16, dish: "dishes/s02", tone: "#F3D25A", contains: ["milk", "eggs", "gluten"], vegetarian: true, goesWith: ["c03", "c04"],
            name: { he: "עוגת בננה", ar: "كعكة الموز", en: "Banana Bread", ru: "Банановый хлеб" },
            desc: { he: "פרוסה עבה, קלויה קלות.", ar: "شريحة سميكة محمّصة قليلًا.", en: "A thick slice, lightly toasted.", ru: "Толстый ломоть, слегка поджаренный." }
          }
        ]
      },
      {
        id: "dessert", ground: { day: "#F2B9C4", night: "#431727" },
        name: { he: "קינוחים", ar: "حلويات", en: "Desserts", ru: "Десерты" },
        items: [
          {
            id: "d01", price: 26, dish: "dishes/d01", tone: "#35509A", contains: ["milk", "eggs", "gluten"], vegetarian: true, goesWith: ["c01", "n02"],
            name: { he: "עוגת גבינה", ar: "تشيز كيك", en: "Cheesecake", ru: "Чизкейк" },
            desc: { he: "עוגת גבינה אפויה וקרמית על בסיס ביסקוויט.", ar: "تشيز كيك مخبوزة وكريمية على قاعدة بسكويت.", en: "Creamy baked cheesecake on a biscuit base.", ru: "Нежный запечённый чизкейк на песочной основе." }
          },
          {
            id: "d02", price: 22, dish: "dishes/d02", tone: "#EE9FB2", contains: ["milk", "eggs", "gluten"], vegetarian: true, goesWith: ["c05", "c01"],
            name: { he: "בראוניז שוקולד", ar: "براوني بالشوكولاتة", en: "Chocolate Brownie", ru: "Шоколадный брауни" },
            desc: { he: "חם ועשיר, אפשר עם כדור גלידה.", ar: "دافئ وغني، ويمكن إضافة كرة آيس كريم.", en: "Warm and fudgy, with a scoop of ice cream if you like.", ru: "Тёплый и насыщенный, можно с шариком мороженого." },
            extras: [{ name: { he: "גלידת וניל", ar: "آيس كريم فانيليا", en: "Vanilla ice cream", ru: "Ванильное мороженое" }, price: 6 }]
          },
          {
            id: "d03", price: 34, dish: "dishes/d03", tone: "#DDA83F", contains: ["milk", "eggs", "gluten", "nuts"], vegetarian: true, goesWith: ["c06", "n01"],
            name: { he: "וופל בלגי", ar: "وافل بلجيكي", en: "Belgian Waffle", ru: "Бельгийская вафля" },
            desc: { he: "עם נוטלה, לוטוס או פיסטוק לבחירה.", ar: "مع نوتيلا أو لوتس أو فستق حسب اختياركم.", en: "With your choice of Nutella, Lotus or pistachio.", ru: "С «Нутеллой», «Лотусом» или фисташкой на выбор." }
          }
        ]
      }
    ]
  };
})();
