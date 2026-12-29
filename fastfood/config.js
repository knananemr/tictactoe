/*
 * Everything a restaurant changes is in this file: names, prices, what is inside, hours.
 *
 * Mazboot is a made-up sample business. Its dishes, prices, allergens, hours, address and Wi-Fi are examples.
 * How to change it is explained in README.md.
 */
window.FOOD = {
  brand: { he: "מזבוט", ar: "مزبوط", en: "Mazboot", ru: "Мазбут" },
  tagline: { he: ["אוכל טוב", "מצב רוח", "מזבוט!"], ar: ["أكل طيّب", "مزاج رايق", "مزبوط!"], en: ["good food", "good mood", "just right!"], ru: ["вкусно", "весело", "то что надо!"] },
  languages: ["he", "ar", "en", "ru"],
  staffLang: "he",          // the language of the screen that is shown at the counter
  currency: "₪",
  meal: { price: 18, items: ["x1", "d1"] },   // "make it a meal": fries and a cola

  /*
   * The main page. `links`: the full address of each (https://...). Without one, a real place (sample: false) does not show the button.
   * `burger`: the photo, and its layers from top to bottom. `top` is where a layer lies when the burger is closed and `width` the burger's
   * full width, both measured in the layers' own pixels; the first `lid` layers go up when the page opens, the others go down.
   */
  front: {
    sample: true,
    links: { google: "", waze: "", instagram: "", tiktok: "", whatsapp: "" },
    burger: {
      photo: "food/front.webp", shape: 1.096, width: 601, cut: .6, lid: 4,
      layers: [{ id: "bun", top: 0 }, { id: "pickle", top: 154 }, { id: "tomato", top: 184 }, { id: "lettuce", top: 202 }, { id: "cheddar", top: 250 }, { id: "beef", top: 268 }, { id: "base", top: 357 }]
    }
  },

  info: {
    address: { he: "רחוב לדוגמה 1", ar: "شارع المثال 1", en: "1 Example Street", ru: "ул. Примерная, 1" },
    wifi: { name: "Mazboot-Guest", password: "mazboot2027" },
    // Sunday first. null means closed
    week: ["12:00-23:00", "12:00-23:00", "12:00-23:00", "12:00-23:00", "12:00-01:00", "12:00-01:00", "12:00-01:00"]
  },

  /* What can be inside a dish. `layer` is the picture used when a burger comes apart */
  inside: {
    bun:      { layer: 1, he: "לחמנייה", ar: "خبز", en: "Bun", ru: "Булочка" },
    bun2:     { layer: 1, he: "לחמנייה", ar: "خبز", en: "Bun", ru: "Булочка" },
    base:     { layer: 1, he: "לחמנייה", ar: "خبز", en: "Bun", ru: "Булочка" },
    beef:     { layer: 1, he: "קציצת בקר", ar: "قرص لحم بقر", en: "Beef patty", ru: "Говяжья котлета" },
    chicken:  { layer: 1, he: "עוף פריך", ar: "دجاج مقرمش", en: "Crispy chicken", ru: "Хрустящая курица" },
    cheddar:  { layer: 1, he: "צ'דר", ar: "جبنة شيدر", en: "Cheddar", ru: "Чеддер" },
    bacon:    { layer: 1, he: "בייקון בקר", ar: "بيكون بقري", en: "Beef bacon", ru: "Говяжий бекон" },
    bbq:      { layer: 1, he: "רוטב ברביקיו", ar: "صوص باربكيو", en: "BBQ sauce", ru: "Соус барбекю" },
    rings:    { layer: 1, he: "טבעות בצל", ar: "حلقات بصل", en: "Onion rings", ru: "Луковые кольца" },
    lettuce:  { layer: 1, he: "חסה", ar: "خس", en: "Lettuce", ru: "Салат" },
    tomato:   { layer: 1, he: "עגבנייה", ar: "بندورة", en: "Tomato", ru: "Помидор" },
    onion:    { layer: 1, he: "בצל סגול", ar: "بصل أحمر", en: "Red onion", ru: "Красный лук" },
    pickle:   { layer: 1, he: "חמוצים", ar: "مخلل", en: "Pickles", ru: "Огурчики" },
    jalapeno: { layer: 1, he: "חלפיניו", ar: "هالبينو", en: "Jalapeño", ru: "Халапеньо" },
    slaw:     { layer: 1, he: "סלט כרוב", ar: "سلطة ملفوف", en: "Coleslaw", ru: "Коул-слоу" },
    mushroom: { layer: 1, he: "פטריות", ar: "فطر", en: "Mushrooms", ru: "Грибы" },
    tahini:   { he: "טחינה", ar: "طحينة", en: "Tahini", ru: "Тахини" },
    cabbage:  { he: "כרוב סגול", ar: "ملفوف أحمر", en: "Purple cabbage", ru: "Красная капуста" },
    cucumber: { he: "מלפפון", ar: "خيار", en: "Cucumber", ru: "Огурец" },
    harissa:  { he: "חריסה", ar: "هريسة", en: "Harissa", ru: "Харисса" },
    chili:    { he: "פלפל חריף", ar: "فلفل حار", en: "Hot pepper", ru: "Острый перец" },
    parsley:  { he: "פטרוזיליה", ar: "بقدونس", en: "Parsley", ru: "Петрушка" },
    grilled:  { he: "בצל צלוי", ar: "بصل مشوي", en: "Grilled onion", ru: "Жареный лук" },
    peppers:  { he: "פלפלים", ar: "فليفلة", en: "Peppers", ru: "Сладкий перец" },
    corn:     { he: "תירס", ar: "ذرة", en: "Corn", ru: "Кукуруза" },
    basil:    { he: "בזיליקום", ar: "ريحان", en: "Basil", ru: "Базилик" },
    mozz:     { he: "מוצרלה", ar: "موزاريلا", en: "Mozzarella", ru: "Моцарелла" },
    pepperoni:{ he: "פפרוני בקר", ar: "بيبروني بقري", en: "Beef pepperoni", ru: "Говяжья пепперони" },
    blue:     { he: "גבינה כחולה", ar: "جبنة زرقاء", en: "Blue cheese", ru: "Голубой сыр" },
    parmesan: { he: "פרמזן", ar: "بارميزان", en: "Parmesan", ru: "Пармезан" },
    honey:    { he: "דבש", ar: "عسل", en: "Honey", ru: "Мёд" },
    olives:   { he: "זיתים", ar: "زيتون", en: "Olives", ru: "Оливки" },
    salt:     { he: "מלח", ar: "ملح", en: "Salt", ru: "Соль" },
    marinara: { he: "רוטב עגבניות", ar: "صلصة بندورة", en: "Tomato dip", ru: "Томатный соус" },
    ice:      { he: "קרח", ar: "ثلج", en: "Ice", ru: "Лёд" },
    lemon:    { he: "לימון", ar: "ليمون", en: "Lemon", ru: "Лимон" },
    mint:     { he: "נענע", ar: "نعنع", en: "Mint", ru: "Мята" },
    cream:    { he: "קצפת", ar: "كريمة", en: "Whipped cream", ru: "Взбитые сливки" }
  },

  /*
   * A dish: `inside` is what can be left out, `fixed` always stays. Burgers list them from top to bottom.
   * `about` replaces the list of what is inside under the name.
   * `extras` can be added, with a price. `has`: meat milk gluten egg sesame (only what the kitchen confirmed).
   */
  menu: [
    { id: "burgers", scene: "drop", meal: true,
      name: { he: "המבורגרים", ar: "برغر", en: "Burgers", ru: "Бургеры" },
      extras: { bacon: 9, cheddar: 5, mushroom: 6, jalapeno: 4, rings: 6 },
      dishes: [
        { id: "b1", price: 48, name: { he: "קלאסי", ar: "كلاسيك", en: "Classic", ru: "Классика" }, note: { he: "פרקו אותי!", ar: "فكّكني!", en: "take me apart!", ru: "разбери меня!" },
          stack: ["bun", "pickle", "tomato", "lettuce", "cheddar", "beef", "base"], fixed: ["beef"], has: ["meat", "milk", "gluten", "egg", "sesame"] },
        { id: "b2", price: 58, name: { he: "מעושן", ar: "مدخّن", en: "Smoky", ru: "Копчёный" }, note: { he: "עשן ודבק", ar: "دخان وصوص", en: "smoky & sticky", ru: "дымок и соус" },
          stack: ["bun2", "rings", "bbq", "bacon", "cheddar", "beef", "base"], fixed: ["beef"], has: ["meat", "milk", "gluten", "egg", "sesame"] },
        { id: "b3", price: 49, name: { he: "קריספי צ'יקן", ar: "كريسبي تشيكن", en: "Crispy chicken", ru: "Криспи чикен" }, note: { he: "שומעים ת'קראנץ'", ar: "اسمع القرمشة", en: "hear the crunch", ru: "слышите хруст?" },
          stack: ["bun", "slaw", "pickle", "chicken", "base"], fixed: ["chicken"], has: ["meat", "gluten", "egg", "sesame"] },
        { id: "b4", price: 54, hot: true, name: { he: "אש", ar: "نار", en: "Fire", ru: "Огонь" }, note: { he: "הזהרנו אתכם", ar: "حذّرناكم", en: "we warned you", ru: "мы предупредили" },
          stack: ["bun2", "jalapeno", "onion", "tomato", "cheddar", "beef", "base"], fixed: ["beef"], has: ["meat", "milk", "gluten", "egg", "sesame"] }
      ] },
    { id: "shawarma", scene: "pop", meal: true,
      name: { he: "שווארמה", ar: "شاورما", en: "Shawarma", ru: "Шаурма" },
      extras: { tahini: 2, pickle: 2, harissa: 2, cheddar: 5 },
      dishes: [
        { id: "s1", price: 44, name: { he: "לאפה עוף", ar: "لفّة دجاج", en: "Chicken laffa", ru: "Лаффа с курицей" }, note: { he: "חם מהשיפוד", ar: "سخن عن السيخ", en: "hot off the spit", ru: "прямо с вертела" },
          inside: ["tomato", "cucumber", "pickle", "cabbage", "tahini"], has: ["meat", "gluten", "sesame"] },
        { id: "s2", price: 42, hot: true, name: { he: "פיתה חריפה", ar: "بيتا حارّة", en: "Spicy pita", ru: "Острая пита" }, note: { he: "עד שיורדת דמעה", ar: "بتدمّع", en: "happy tears", ru: "до слёз" },
          inside: ["harissa", "chili", "tomato", "onion", "parsley", "tahini"], has: ["meat", "gluten", "sesame"] },
        { id: "s3", price: 52, name: { he: "בגט בקר", ar: "باغيت لحمة", en: "Beef baguette", ru: "Багет с говядиной" }, note: { he: "שתי ידיים!", ar: "بدّها إيدين!", en: "use both hands", ru: "двумя руками!" },
          inside: ["grilled", "tomato", "lettuce", "tahini"], has: ["meat", "gluten", "sesame"] },
        { id: "s4", price: 47, name: { he: "טוסט גבינה", ar: "توست بالجبنة", en: "Cheesy toastie", ru: "Тост с сыром" }, note: { he: "תמשכו, תמשכו", ar: "مطّ الجبنة", en: "just pull", ru: "тяните!" },
          inside: ["cheddar", "peppers", "corn"], fixed: ["cheddar"], has: ["meat", "milk", "gluten"] }
      ] },
    { id: "pizza", scene: "roll",
      name: { he: "פיצה", ar: "بيتزا", en: "Pizza", ru: "Пицца" },
      sizes: [{ name: { he: "אישית", ar: "شخصية", en: "Personal", ru: "Личная" }, add: 0, scale: .72 }, { name: { he: "משפחתית", ar: "عائلية", en: "Family", ru: "Семейная" }, add: 26, scale: 1 }],
      extras: { olives: 5, mushroom: 6, jalapeno: 4, mozz: 8 },
      dishes: [
        { id: "p1", veg: true, price: 42, name: { he: "מרגריטה", ar: "مارغريتا", en: "Margherita", ru: "Маргарита" }, note: { he: "המלכה", ar: "الملكة", en: "the queen", ru: "королева" },
          inside: ["basil", "mozz"], fixed: ["mozz"], has: ["milk", "gluten"] },
        { id: "p2", price: 49, name: { he: "פפרוני", ar: "بيبروني", en: "Pepperoni", ru: "Пепперони" }, note: { he: "זמן פיצה!", ar: "وقت البيتزا!", en: "pizza time!", ru: "время пиццы!" },
          inside: ["pepperoni", "mozz", "basil"], fixed: ["pepperoni", "mozz"], has: ["meat", "milk", "gluten"] },
        { id: "p3", veg: true, price: 52, name: { he: "ארבע גבינות", ar: "أربع أجبان", en: "Four cheese", ru: "Четыре сыра" }, note: { he: "וקצת דבש", ar: "وشوية عسل", en: "plus honey", ru: "и капля мёда" },
          inside: ["blue", "parmesan", "honey"], has: ["milk", "gluten"] },
        { id: "p4", veg: true, price: 47, name: { he: "ירקות", ar: "خضار", en: "Garden", ru: "Овощная" }, note: { he: "כל הגינה", ar: "كل البستان", en: "whole garden", ru: "весь огород" },
          inside: ["olives", "mushroom", "peppers", "onion", "corn"], has: ["milk", "gluten"] }
      ] },
    { id: "sides", scene: "bounce",
      name: { he: "נשנושים", ar: "مقبلات", en: "Sides", ru: "Закуски" },
      extras: { marinara: 3, harissa: 2 },
      dishes: [
        { id: "x1", veg: true, price: 18, name: { he: "צ'יפס", ar: "بطاطا مقلية", en: "Fries", ru: "Картошка фри" }, note: { he: "לא מתחלקים", ar: "ما في مشاركة", en: "no sharing", ru: "не делимся" },
          about: { he: "זהובים, פריכים, מלח גס", ar: "ذهبية ومقرمشة مع ملح خشن", en: "Golden, crisp, sea salt", ru: "Золотистая, хрустящая, с морской солью" },
          inside: ["salt"], has: [] },
        { id: "x2", veg: true, price: 22, name: { he: "טבעות בצל", ar: "حلقات بصل", en: "Onion rings", ru: "Луковые кольца" }, note: { he: "מגדל!", ar: "برج!", en: "what a tower!", ru: "вот это башня!" },
          about: { he: "שש טבעות בציפוי פריך", ar: "ست حلقات مقرمشة", en: "Six rings in a crunchy coat", ru: "Шесть колец в хрустящей корочке" },
          inside: ["salt"], has: ["gluten", "egg"] },
        { id: "x3", price: 36, name: { he: "צ'יקן פינגרס", ar: "أصابع دجاج", en: "Chicken fingers", ru: "Куриные стрипсы" }, note: { he: "דלי של אושר", ar: "سطل سعادة", en: "bucket of joy", ru: "ведро счастья" },
          about: { he: "חזה עוף בציפוי פריך במיוחד", ar: "صدر دجاج بقرمشة قوية", en: "Chicken breast, extra crunchy", ru: "Куриное филе, очень хрустящее" },
          inside: ["salt"], has: ["meat", "gluten", "egg"] },
        { id: "x4", veg: true, price: 29, name: { he: "מקלות מוצרלה", ar: "أصابع موزاريلا", en: "Mozzarella sticks", ru: "Сырные палочки" }, note: { he: "נמתח נמתח", ar: "بتمطّ!", en: "stretchy", ru: "тянется!" },
          about: { he: "עם רוטב עגבניות לטבילה", ar: "مع صلصة بندورة للتغميس", en: "With a tomato dip", ru: "С томатным соусом" },
          inside: ["marinara"], has: ["milk", "gluten", "egg"] }
      ] },
    { id: "drinks", scene: "slide",
      name: { he: "שתייה", ar: "مشروبات", en: "Drinks", ru: "Напитки" },
      dishes: [
        { id: "d1", veg: true, price: 12, name: { he: "קולה", ar: "كولا", en: "Cola", ru: "Кола" }, note: { he: "קר קר קר", ar: "بارد بارد", en: "ice cold", ru: "ледяная" },
          about: { he: "עם קרח ולימון", ar: "مع ثلج وليمون", en: "With ice and lemon", ru: "Со льдом и лимоном" },
          inside: ["ice", "lemon"], has: [] },
        { id: "d2", veg: true, price: 16, name: { he: "לימונענע", ar: "ليمون ونعنع", en: "Mint lemonade", ru: "Лимонад с мятой" }, note: { he: "קיץ בכוס", ar: "صيف بكاسة", en: "summer in a glass", ru: "лето в стакане" },
          about: { he: "לימון סחוט, נענע וקרח", ar: "ليمون معصور ونعنع وثلج", en: "Fresh lemon, mint and ice", ru: "Свежий лимон, мята и лёд" },
          inside: ["ice", "mint"], has: [] },
        { id: "d3", veg: true, price: 24, name: { he: "מילקשייק תות", ar: "ميلك شيك فراولة", en: "Strawberry shake", ru: "Клубничный шейк" }, note: { he: "גם זה קינוח", ar: "هاي حلو كمان", en: "yes, it's dessert", ru: "это уже десерт" },
          about: { he: "תותים, גלידה וקצפת", ar: "فراولة وبوظة وكريمة", en: "Strawberries, ice cream, whipped cream", ru: "Клубника, мороженое и сливки" },
          inside: ["cream"], has: ["milk"] },
        { id: "d4", veg: true, price: 18, name: { he: "אייס קפה", ar: "آيس كوفي", en: "Iced coffee", ru: "Айс-кофе" }, note: { he: "יאללה בוקר", ar: "صحصح!", en: "wake up!", ru: "проснись!" },
          about: { he: "קפה קר עם חלב וקרח", ar: "قهوة باردة مع حليب وثلج", en: "Cold coffee, milk and ice", ru: "Холодный кофе с молоком и льдом" },
          inside: ["ice"], has: ["milk"] }
      ] }
  ]
};
