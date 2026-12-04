/*
 * PUBLIC DEMO (nfc.mk) — copy of qr-menu/clients/demo-cafe/config.js for the GitHub Pages demo.
 * Sample prices are labelled, placeholder social links are removed, and Home is index.html in this folder.
 *
 * CLIENT CONFIG — La Layl Café, a made-up sample business that shows the menu look.
 * Not a real client: names, prices, address and hours are examples.
 * Same café as the sample main page. Every item has a photo. Food, snacks and desserts show as photo cards; categories with  "layout": "rows"
 * (coffee and drinks) show as compact rows with a small round photo. Items without a photo always show as plain rows.
 */
window.MENU_CONFIG = {
  "brand": {
    "name": {
      "en": "La Layl Café",
      "he": "לה לייל קפה"
    },
    "logo": ""
  },
  "theme": {
    "menu": {
      "bg": "#ECDFCE",
      "card": "#F7F0E6",
      "soft": "#CEBCAB",
      "ink": "#3F2B12",
      "primary": "#4D3417",
      "accent": "#C0803A"
    }
  },
  "languages": [
    "he",
    "en"
  ],
  "defaultLang": "he",
  "currency": "₪",
  "tap": {
    "menuUrl": "index.html",
    "socials": [],
    "contact": {
      "lat": null,
      "lon": null,
      "place": ""
    }
  },
  "home": {
    "headline": {
      "en": "Good coffee, made slowly.",
      "he": "קפה טוב, בלי למהר."
    },
    "subtitle": {
      "en": "Coffee, breakfast and desserts.",
      "he": "קפה, ארוחות בוקר וקינוחים."
    }
  },
  "info": {
    "notice": {
      "en": "Demo menu · sample prices",
      "he": "תפריט לדוגמה · המחירים לדוגמה בלבד"
    },
    "about": {
      "en": "A made-up café that shows how the menu looks.",
      "he": "בית קפה לדוגמה שמראה איך התפריט נראה."
    },
    "phone": "",
    "week": {
      "sun": "07:30-22:00",
      "mon": "07:30-22:00",
      "tue": "07:30-22:00",
      "wed": "07:30-22:00",
      "thu": "07:30-23:00",
      "fri": "07:30-15:00",
      "sat": "closed"
    }
  },
  "categories": [
    {
      "id": "coffee",
      "emoji": "☕",
      "name": {
        "en": "Coffee",
        "he": "קפה"
      },
      "items": [
        {
          "id": "c01",
          "emoji": "☕",
          "price": 9,
          "name": {
            "en": "Espresso",
            "he": "אספרסו"
          },
          "desc": {
            "en": "A short, rich shot of our house blend.",
            "he": "שוט קצר ועשיר מתערובת הבית."
          },
          "tags": [
            {
              "en": "Dairy free",
              "he": "ללא חלב"
            }
          ],
          "image": "images/c01.jpg"
        },
        {
          "id": "c02",
          "time": 4,
          "calories": 120,
          "emoji": "☕",
          "price": 15,
          "name": {
            "en": "Cappuccino",
            "he": "קפוצ׳ינו"
          },
          "desc": {
            "en": "Espresso with steamed milk and a smooth layer of foam.",
            "he": "אספרסו עם חלב מוקצף ושכבת קצף חלקה."
          },
          "sizes": [
            {
              "name": {
                "en": "Small",
                "he": "קטן"
              },
              "price": 15
            },
            {
              "name": {
                "en": "Large",
                "he": "גדול"
              },
              "price": 18
            }
          ],
          "extras": [
            {
              "name": {
                "en": "Oat milk",
                "he": "חלב שיבולת שועל"
              },
              "price": 2
            },
            {
              "name": {
                "en": "Extra shot",
                "he": "שוט נוסף"
              },
              "price": 3
            }
          ],
          "featured": true,
          "image": "images/c02.jpg"
        },
        {
          "id": "c03",
          "time": 4,
          "calories": 150,
          "emoji": "☕",
          "price": 16,
          "name": {
            "en": "Caffè Latte",
            "he": "קפה לאטה"
          },
          "desc": {
            "en": "Espresso with plenty of silky steamed milk.",
            "he": "אספרסו עם הרבה חלב מוקצף וקטיפתי."
          },
          "sizes": [
            {
              "name": {
                "en": "Small",
                "he": "קטן"
              },
              "price": 16
            },
            {
              "name": {
                "en": "Large",
                "he": "גדול"
              },
              "price": 19
            }
          ],
          "extras": [
            {
              "name": {
                "en": "Oat milk",
                "he": "חלב שיבולת שועל"
              },
              "price": 2
            },
            {
              "name": {
                "en": "Extra shot",
                "he": "שוט נוסף"
              },
              "price": 3
            }
          ],
          "image": "images/c03.jpg"
        },
        {
          "id": "c04",
          "emoji": "☕",
          "price": 12,
          "name": {
            "en": "Americano",
            "he": "אמריקנו"
          },
          "desc": {
            "en": "Espresso topped with hot water.",
            "he": "אספרסו בתוספת מים חמים."
          },
          "tags": [
            {
              "en": "Dairy free",
              "he": "ללא חלב"
            }
          ],
          "image": "images/c04.jpg"
        },
        {
          "id": "c05",
          "emoji": "☕",
          "price": 17,
          "name": {
            "en": "Flat White",
            "he": "פלאט וייט"
          },
          "desc": {
            "en": "A double shot with a thin layer of velvety milk.",
            "he": "שוט כפול עם שכבה דקה של חלב קטיפתי."
          },
          "image": "images/c05.jpg"
        },
        {
          "id": "c06",
          "emoji": "🧋",
          "price": 18,
          "name": {
            "en": "Iced Latte",
            "he": "אייס לאטה"
          },
          "desc": {
            "en": "Espresso and cold milk over ice.",
            "he": "אספרסו וחלב קר על קרח."
          },
          "tags": [
            "new"
          ],
          "extras": [
            {
              "name": {
                "en": "Oat milk",
                "he": "חלב שיבולת שועל"
              },
              "price": 2
            },
            {
              "name": {
                "en": "Extra shot",
                "he": "שוט נוסף"
              },
              "price": 3
            }
          ],
          "image": "images/c06.jpg"
        }
      ],
      "layout": "rows"
    },
    {
      "id": "noncoffee",
      "emoji": "🥛",
      "name": {
        "en": "Non Coffee",
        "he": "בלי קפה"
      },
      "items": [
        {
          "id": "n01",
          "emoji": "🍫",
          "price": 16,
          "name": {
            "en": "Hot Chocolate",
            "he": "שוקו חם"
          },
          "desc": {
            "en": "Real melted chocolate with steamed milk.",
            "he": "שוקולד אמיתי מומס עם חלב חם."
          },
          "image": "images/n01.jpg"
        },
        {
          "id": "n02",
          "emoji": "🍵",
          "price": 19,
          "name": {
            "en": "Matcha Latte",
            "he": "מאצ׳ה לאטה"
          },
          "desc": {
            "en": "Japanese matcha whisked with steamed milk.",
            "he": "מאצ׳ה יפנית מוקצפת עם חלב חם."
          },
          "extras": [
            {
              "name": {
                "en": "Oat milk",
                "he": "חלב שיבולת שועל"
              },
              "price": 2
            }
          ],
          "image": "images/n02.jpg"
        },
        {
          "id": "n03",
          "time": 5,
          "calories": 340,
          "emoji": "🍋",
          "price": 14,
          "name": {
            "en": "Fresh Orange Juice",
            "he": "מיץ תפוזים סחוט"
          },
          "desc": {
            "en": "Squeezed to order.",
            "he": "נסחט במקום."
          },
          "sizes": [
            {
              "name": {
                "en": "Small",
                "he": "קטן"
              },
              "price": 14
            },
            {
              "name": {
                "en": "Large",
                "he": "גדול"
              },
              "price": 18
            }
          ],
          "tags": [
            {
              "en": "Vegan",
              "he": "טבעוני"
            }
          ],
          "image": "images/n03.jpg"
        },
        {
          "id": "n04",
          "emoji": "🍋",
          "price": 14,
          "name": {
            "en": "Mint Lemonade",
            "he": "לימונענע"
          },
          "desc": {
            "en": "Fresh lemon, mint and ice, blended.",
            "he": "לימון טרי, נענע וקרח, גרוס."
          },
          "tags": [
            {
              "en": "Vegan",
              "he": "טבעוני"
            }
          ],
          "image": "images/n04.jpg"
        }
      ],
      "layout": "rows"
    },
    {
      "id": "food",
      "emoji": "🥪",
      "name": {
        "en": "Food",
        "he": "אוכל"
      },
      "items": [
        {
          "id": "f01",
          "time": 15,
          "calories": 520,
          "emoji": "🍳",
          "price": 46,
          "name": {
            "en": "Shakshuka",
            "he": "שקשוקה"
          },
          "desc": {
            "en": "Eggs in a spiced tomato sauce, served with fresh bread.",
            "he": "ביצים ברוטב עגבניות מתובל, מוגשת עם לחם טרי."
          },
          "ingredients": {
            "en": [
              "Eggs",
              "Tomatoes",
              "Peppers",
              "Bread"
            ],
            "he": [
              "ביצים",
              "עגבניות",
              "פלפלים",
              "לחם"
            ]
          },
          "tags": [
            "popular"
          ],
          "image": "images/f01.jpg"
        },
        {
          "id": "f02",
          "time": 10,
          "calories": 410,
          "emoji": "🥑",
          "price": 38,
          "name": {
            "en": "Avocado Toast",
            "he": "טוסט אבוקדו"
          },
          "desc": {
            "en": "Sourdough with smashed avocado, lemon and chilli flakes.",
            "he": "לחם מחמצת עם אבוקדו מעוך, לימון ופתיתי צ׳ילי."
          },
          "ingredients": {
            "en": [
              "Sourdough",
              "Avocado",
              "Lemon",
              "Chilli"
            ],
            "he": [
              "מחמצת",
              "אבוקדו",
              "לימון",
              "צ׳ילי"
            ]
          },
          "tags": [
            {
              "en": "Vegan",
              "he": "טבעוני"
            }
          ],
          "image": "images/f02.jpg"
        },
        {
          "id": "f03",
          "time": 12,
          "calories": 480,
          "emoji": "🥐",
          "price": 32,
          "name": {
            "en": "Croissant Sandwich",
            "he": "כריך קרואסון"
          },
          "desc": {
            "en": "Butter croissant with cheese, tomato and greens.",
            "he": "קרואסון חמאה עם גבינה, עגבנייה וירוקים."
          },
          "ingredients": {
            "en": [
              "Croissant",
              "Cheese",
              "Tomato",
              "Greens"
            ],
            "he": [
              "קרואסון",
              "גבינה",
              "עגבנייה",
              "ירוקים"
            ]
          },
          "image": "images/f03.jpg"
        }
      ]
    },
    {
      "id": "snack",
      "emoji": "🥐",
      "name": {
        "en": "Snacks",
        "he": "נשנושים"
      },
      "items": [
        {
          "id": "s01",
          "time": 5,
          "calories": 260,
          "emoji": "🥐",
          "price": 12,
          "name": {
            "en": "Butter Croissant",
            "he": "קרואסון חמאה"
          },
          "desc": {
            "en": "Flaky and baked fresh every morning.",
            "he": "פריך ונאפה טרי כל בוקר."
          },
          "image": "images/s01.jpg"
        },
        {
          "id": "s02",
          "time": 5,
          "calories": 310,
          "emoji": "🍰",
          "price": 16,
          "name": {
            "en": "Banana Bread",
            "he": "עוגת בננה"
          },
          "desc": {
            "en": "A thick slice, lightly toasted.",
            "he": "פרוסה עבה, קלויה קלות."
          },
          "image": "images/s02.jpg"
        }
      ]
    },
    {
      "id": "dessert",
      "emoji": "🍰",
      "name": {
        "en": "Desserts",
        "he": "קינוחים"
      },
      "items": [
        {
          "id": "d01",
          "time": 5,
          "calories": 380,
          "emoji": "🍰",
          "price": 26,
          "name": {
            "en": "Cheesecake",
            "he": "עוגת גבינה"
          },
          "desc": {
            "en": "Creamy baked cheesecake on a biscuit base.",
            "he": "עוגת גבינה אפויה וקרמית על בסיס ביסקוויט."
          },
          "image": "images/d01.jpg"
        },
        {
          "id": "d02",
          "time": 10,
          "calories": 540,
          "emoji": "🍫",
          "price": 22,
          "name": {
            "en": "Chocolate Brownie",
            "he": "בראוניז שוקולד"
          },
          "desc": {
            "en": "Warm, fudgy and served with a scoop of ice cream if you like.",
            "he": "חם ועשיר, אפשר עם כדור גלידה."
          },
          "extras": [
            {
              "name": {
                "en": "Vanilla ice cream",
                "he": "גלידת וניל"
              },
              "price": 6
            }
          ],
          "image": "images/d02.jpg"
        },
        {
          "id": "d03",
          "time": 5,
          "calories": 420,
          "emoji": "🧇",
          "price": 34,
          "name": {
            "en": "Belgian Waffle",
            "he": "וופל בלגי"
          },
          "desc": {
            "en": "With your choice of Nutella, Lotus or pistachio.",
            "he": "עם נוטלה, לוטוס או פיסטוק לבחירה."
          },
          "image": "images/d03.jpg"
        }
      ]
    }
  ]
};
window.MENU_CONFIG.homeUrl = "index.html";
