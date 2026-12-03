import re, sys
# Builds index.html (Hebrew, the default page, right to left) from en.html (English).
# Run from anywhere: python3 showcase/tools/make-hebrew.py
# After any change to en.html, run this again so the Hebrew page matches.
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, '..', 'en.html')
out = os.path.join(here, '..', 'index.html')
s = open(src, encoding='utf-8').read()
PRE = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
if s.startswith(PRE):  # unwrap the full English document back to head + body parts
    s = s[len(PRE):]
    s = s.replace('\n</head>\n<body>', '', 1)
    s = s[:s.rindex('\n</body>\n</html>')]
# the English page links to the Hebrew one as index.html; translations below expect he.html
s = s.replace('href="index.html" lang="he"', 'href="he.html" lang="he"')

R = [
('<p class="pk-ex-h">For example</p>', '<p class="pk-ex-h">לדוגמה</p>'),
('<p class="pk-ex-note">Mix them any way you like.</p>', '<p class="pk-ex-note">אפשר לשלב איך שרוצים.</p>'),
('<span><b>3 Instagram</b> for the tables</span>', '<span><b>3 אינסטגרם</b> לשולחנות</span>'),
('<span><b>4 Instagram</b> for the tables</span>', '<span><b>4 אינסטגרם</b> לשולחנות</span>'),
('<span><b>4 Wi-Fi</b> for the tables</span>', '<span><b>4 לוחיות Wi‑Fi</b> לשולחנות</span>'),
('<span><b>1 Bit</b> at the counter</span>', '<span><b>1 ביט</b> לדלפק</span>'),
('<span><b>1 Google review</b> by the exit</span>', '<span><b>1 ביקורת בגוגל</b> ליד היציאה</span>'),
('<p>“Far fewer customers forget to pay.”</p>', '<p>״הרבה פחות לקוחות שוכחים לשלם.״</p>'),
('<figcaption><strong>Majd Barbershop</strong> · <span class="pk-quote-tag">Bit plate customer</span></figcaption>', '<figcaption><strong>מספרת מגד</strong> · <span class="pk-quote-tag">רכשו לוחית Bit</span></figcaption>'),
("Hi, I'm interested in the Bit payment plate for ₪200. Can you tell me more?", 'היי, אני מעוניין בלוחית תשלום בביט ב־200 ₪. אפשר לשמוע פרטים?'),
("Hi, I'm interested in the Instagram follow plate for ₪200. Can you tell me more?", 'היי, אני מעוניין בלוחית מעקב באינסטגרם ב־200 ₪. אפשר לשמוע פרטים?'),
("Hi, I'm interested in the Google review plate for ₪200. Can you tell me more?", 'היי, אני מעוניין בלוחית ביקורות בגוגל ב־200 ₪. אפשר לשמוע פרטים?'),
("Hi, I'm interested in the Wi-Fi plate for ₪200. Can you tell me more?", 'היי, אני מעוניין בלוחית Wi-Fi ב־200 ₪. אפשר לשמוע פרטים?'),
("Hi, I'm interested in the Menu plate with my own page and menu. Can you send me the details and the price?", 'היי, אני מעוניין בלוחית תפריט עם דף משלי ותפריט. אפשר לקבל פרטים ומחיר?'),
("Hi, I'm interested in 1 plate for ₪200. Can you tell me more?", 'היי, אני מעוניין בלוחית אחת ב־200 ₪. אפשר לשמוע פרטים?'),
("Hi, I'm interested in the 2-plate pack for ₪300. Can I mix Instagram, Bit and Google reviews?", 'היי, אני מעוניין בחבילת 2 לוחיות ב־300 ₪. אפשר לשלב אינסטגרם, ביט וביקורות בגוגל?'),
("Hi, I'm interested in the 5-plate pack for ₪500. Can I mix Instagram, Bit and Google reviews?", 'היי, אני מעוניין בחבילת 5 לוחיות ב־500 ₪. אפשר לשלב אינסטגרם, ביט וביקורות בגוגל?'),
("Hi, I'm interested in the 10-plate pack for ₪800. Can I mix Instagram, Bit and Google reviews?", 'היי, אני מעוניין בחבילת 10 לוחיות ב־800 ₪. אפשר לשלב אינסטגרם, ביט וביקורות בגוגל?'),
("Hi, I'd like a custom pack. This is what I need: ", 'היי, אני רוצה חבילה בהתאמה אישית. זה מה שאני צריך: '),
("Hi, I'd like to order plates. Can you help me choose?", 'היי, אני רוצה להזמין לוחיות. תוכלו לעזור לי לבחור?'),
('</svg>Order on WhatsApp</a>', '</svg>הזמנה בוואטסאפ</a>'),
('</svg>Ask on WhatsApp</a>', '</svg>לפרטים בוואטסאפ</a>'),
('</svg>Build your pack on WhatsApp</a>', '</svg>בנו חבילה בוואטסאפ</a>'),
('>Or fill in a short form</a>', '>או מלאו טופס קצר</a>'),
('<span id="pack-btn-label">Order 5 plates on WhatsApp</span>', '<span id="pack-btn-label">הזמנת 5 לוחיות בוואטסאפ</span>'),
("textContent = 'Order ' + (v === '1' ? '1 plate' : v + ' plates') + ' on WhatsApp';", "textContent = v === '1' ? 'הזמנת לוחית אחת בוואטסאפ' : 'הזמנת ' + v + ' לוחיות בוואטסאפ';"),
('data-pack="Café pack (5 plates, ₪500)" data-plates="" id="pack-alt"', 'data-pack="חבילת בית קפה (5 לוחיות, ₪500)" data-plates="" id="pack-alt"'),
('<span class="faq-q">How long does setup take?</span>', '<span class="faq-q">כמה זמן לוקח להגדיר הכול?</span>'),
('<p>A couple of hours. We connect your plates to your links for you, so there’s nothing for you to set up.</p>', '<p>כמה שעות. אנחנו מחברים את הלוחיות לקישורים שלכם, כך שאין לכם מה להגדיר.</p>'),
('<span class="faq-q">Is there a monthly fee?</span>', '<span class="faq-q">יש תשלום חודשי?</span>'),
('<p>No. You pay once for your plates, with no monthly fee.</p>', '<p>לא. משלמים פעם אחת על הלוחיות, בלי תשלום חודשי.</p>'),
('<span class="faq-q">Can I change the prices on my menu?</span>', '<span class="faq-q">אפשר לשנות מחירים בתפריט?</span>'),
('<p>Yes. Just message us with the changes and we update your menu for you.</p>', '<p>כן. שולחים לנו הודעה עם השינויים ואנחנו מעדכנים לכם את התפריט.</p>'),
('data-more="Read more" data-less="Show less" tabindex="0" role="region" aria-label="Customer reviews"', 'data-more="קראו עוד" data-less="הצג פחות" tabindex="0" role="region" aria-label="ביקורות לקוחות"'),
('<button type="button" class="rv-more" hidden>Read more</button>', '<button type="button" class="rv-more" hidden>קראו עוד</button>'),
('aria-label="Previous reviews"', 'aria-label="הביקורות הקודמות"'),
('aria-label="Next reviews"', 'aria-label="הביקורות הבאות"'),
('<span class="rv-tag">Bit plate customer</span>', '<span class="rv-tag">רכשו לוחית Bit</span>'),
('<strong>Majd Barbershop</strong>', '<strong>מספרת מגד</strong>'),
('>Far fewer customers forget to pay.</p>', '>הרבה פחות לקוחות שוכחים לשלם.</p>'),
('>Customers are always impressed.</p>', '>הלקוחות תמיד מתלהבים.</p>'),
('>Our customers love using them.</p>', '>הלקוחות ממש אוהבים להשתמש בהן.</p>'),
('<span class="rv-mark" aria-hidden="true">“</span>', '<span class="rv-mark" aria-hidden="true">״</span>'),
('id="proof-title">What our customers say</h2>', 'id="proof-title">מה הלקוחות שלנו אומרים</h2>'),
('<h3 class="proof-sub">What you can count on</h3>', '<h3 class="proof-sub">על מה אפשר לסמוך</h3>'),
('“I bought the Bit card about a month ago because some of my customers would forget to pay or accidentally send money to the wrong number. Since I started using it, I’ve noticed a big improvement. Payments are much easier, and far fewer customers forget to pay. Such a simple solution that makes a real difference!”', '״לפני כחודש רכשתי את לוחית ה-Bit, כי היו לקוחות שלפעמים שכחו לשלם או העבירו כסף בטעות למספר הלא נכון. מאז שהתחלתי להשתמש בה, אני רואה שיפור משמעותי. התשלום הרבה יותר פשוט, והרבה פחות לקוחות שוכחים לשלם. פתרון כל כך פשוט שעושה הבדל גדול!״'),
('“We often have customers who come in without cash or a credit card, so we decided to get the Bit card to give them another convenient payment option. It’s been a great addition to our business, and customers are always impressed when they see how easy it is to use. 😉”', '״לא מעט לקוחות מגיעים אלינו בלי מזומן או כרטיס אשראי, אז החלטנו לרכוש את לוחית ה-Bit כדי לתת להם אפשרות נוספת ונוחה לתשלום. זו תוספת מעולה לעסק שלנו, והלקוחות תמיד מתלהבים כשהם רואים כמה קל להשתמש בה. 😉״'),
('“We wanted to give our customers a faster way to pay through Bit without worrying about entering the wrong phone number. We purchased two Bit cards, and so far, our customers love using them. It’s simple, convenient, and we’re already interested in ordering more!”', '״רצינו לאפשר ללקוחות שלנו לשלם בביט בצורה מהירה ונוחה, בלי לחשוש מטעויות בהקלדת מספר הטלפון. רכשנו שתי לוחיות Bit, ועד עכשיו הלקוחות ממש אוהבים להשתמש בהן. זה פשוט, נוח, ואנחנו כבר שוקלים להזמין לוחיות נוספות!״'),
# header
('<a class="skip-link" href="#main">Skip to content</a>', '<a class="skip-link" href="#main">דלגו לתוכן</a>'),
('<span class="sr-only">Menu</span>', '<span class="sr-only">תפריט</span>'),
('aria-label="Main"', 'aria-label="ניווט ראשי"'),
('id="nav-about">About</a>', 'id="nav-about">עלינו</a>'),
('id="nav-services">Services</a>', 'id="nav-services">הלוחיות</a>'),
('id="nav-contact">Contact</a>', 'id="nav-contact">צרו קשר</a>'),
('<li class="nav-lang"><a href="he.html" lang="he" hreflang="he">עברית</a></li>', '<li class="nav-lang"><a href="index.html" lang="en" hreflang="en">English</a></li>'),
('<a class="lang-switch" href="he.html" lang="he" hreflang="he">עברית</a>', '<a class="lang-switch" href="index.html" lang="en" hreflang="en">English</a>'),
('<span class="hc-long">Get your plates</span><span class="hc-short">Get plates</span>', '<span class="hc-long">להזמנת לוחיות</span><span class="hc-short">להזמנה</span>'),
# hero
('<span class="h-lead">One tap.</span> <span class="h-line"><span class="h-rev">More</span> reviews.</span> <span class="h-line"><span class="h-fol">More</span> followers.</span> <span class="h-line"><span class="h-pay">Faster</span> payments.</span>',
 '<span class="h-lead">נגיעה אחת.</span> <span class="h-line"><span class="h-rev">יותר</span> ביקורות.</span> <span class="h-line"><span class="h-fol">יותר</span> עוקבים.</span> <span class="h-line"><span class="h-pay">תשלום</span> מהיר יותר.</span>'),
('NFC plates for cafés, restaurants and shops. We design them, set them up and help you install them.', 'לוחיות NFC לבתי קפה, מסעדות וחנויות. אנחנו מעצבים, מגדירים ועוזרים לכם להתקין.'),
('id="hero-cta">Get your plates</a>', 'id="hero-cta">להזמנת לוחיות</a>'),
('id="hero-example-link">See prices</a>', 'id="hero-example-link">למחירים</a>'),
('<span class="hp-long">Full 3-month warranty</span><span class="hp-short">3-month warranty</span>', '<span class="hp-long">אחריות מלאה ל־3 חודשים</span><span class="hp-short">אחריות ל־3 חודשים</span>'),
('<span class="hp-long">Everything set up for you</span><span class="hp-short">Set up for you</span>', '<span class="hp-long">אנחנו מגדירים הכול בשבילכם</span><span class="hp-short">מוגדר בשבילכם</span>'),
('</svg>We come to you</li>', '</svg>מגיעים אליכם</li>'),
('</svg>No app needed</li>', '</svg>בלי אפליקציה</li>'),
('alt="A customer taps their phone on an nfc.mk Instagram plate on a cafe table and the Instagram page opens"', 'alt="לקוח מצמיד טלפון ללוחית אינסטגרם של nfc.mk על שולחן בבית קפה, ודף האינסטגרם נפתח"'),
# problem
('Small things that cost you every day', 'דברים קטנים שעולים לכם כל יום'),
('“What’s the Wi‑Fi password?”', '״מה הסיסמה של ה־Wi‑Fi?״'),
('<b>Wi‑Fi plate:</b> guests connect in one tap.', '<b>לוחית Wi‑Fi:</b> האורחים מתחברים בנגיעה אחת.'),
('“What’s your Bit number again?”', '״מה המספר שלך בביט?״'),
('<b>Bit plate:</b> opens Bit with your details ready.', '<b>לוחית ביט:</b> פותח את ביט עם הפרטים שלכם מוכנים.'),
('Only unhappy customers write reviews', 'רק לקוחות לא מרוצים כותבים ביקורות'),
('<b>Review plate:</b> happy ones leave stars in one tap.', '<b>לוחית ביקורות:</b> הלקוחות המרוצים משאירים כוכבים בנגיעה.'),
('They loved it, but never followed you', 'הם נהנו, אבל לא עקבו אחריכם'),
('<b>Instagram plate:</b> a good visit becomes a follower.', '<b>לוחית אינסטגרם:</b> ביקור טוב הופך לעוקב.'),
# services
('id="services-title">What we offer</h2>', 'id="services-title">מה אנחנו מציעים</h2>'),
('aria-label="Our plates"', 'aria-label="הלוחיות שלנו"'),
('<span>Bit</span></button>', '<span>ביט</span></button>'),
('<span>Instagram</span></button>', '<span>אינסטגרם</span></button>'),
('<span>Review</span></button>', '<span>ביקורות</span></button>'),
('<span>Wi-Fi</span></button>', '<span>Wi‑Fi</span></button>'),
('<span>Menu</span></button>', '<span>תפריט</span></button>'),
('alt="Bit payment plate with a phone tapping it"', 'alt="לוחית תשלום בביט"'),
('<h3>Bit payment plate</h3>', '<h3>לוחית תשלום בביט</h3>'),
('Customers tap and pay you with Bit. No typing a number, no waiting.', 'הלקוחות מצמידים את הטלפון ומשלמים לכם בביט. בלי להקליד מספר ובלי לחכות.'),
('<span>Opens Bit with your payment details</span>', '<span>פותח את ביט עם פרטי התשלום שלכם</span>'),
('<span>Your Bit number printed on the plate</span>', '<span>מספר הביט שלכם מודפס על הלוחית</span>'),
('<span>Sits on the counter or the table</span>', '<span>מתאים לדלפק או לשולחן</span>'),
('alt="Instagram follow plate"', 'alt="לוחית מעקב באינסטגרם"'),
('<h3>Instagram follow plate</h3>', '<h3>לוחית מעקב באינסטגרם</h3>'),
('One tap opens your Instagram, so happy customers follow you before they leave.', 'נגיעה אחת פותחת את האינסטגרם שלכם, כך שלקוחות מרוצים עוקבים אחריכם עוד לפני שהם יוצאים.'),
('<span>Opens your profile straight away</span>', '<span>פותח את הפרופיל שלכם מיד</span>'),
('<span>Bright design that gets noticed</span>', '<span>עיצוב בולט שרואים מרחוק</span>'),
('<span>Made for the tables</span>', '<span>מתאים במיוחד לשולחנות</span>'),
('alt="Google review plate"', 'alt="לוחית ביקורות בגוגל"'),
('<h3>Google review plate</h3>', '<h3>לוחית ביקורות בגוגל</h3>'),
('One tap opens your Google review page, so happy customers leave stars.', 'נגיעה אחת פותחת את דף הביקורות שלכם בגוגל, כך שלקוחות מרוצים משאירים כוכבים.'),
('<span>Opens your review page directly</span>', '<span>פותח ישר את דף הביקורות</span>'),
('<span>Great by the door or with the bill</span>', '<span>מושלם ליד הדלת או עם החשבון</span>'),
('alt="Wi-Fi plate"', 'alt="לוחית Wi‑Fi"'),
('<h3>Wi-Fi plate</h3>', '<h3>לוחית Wi‑Fi</h3>'),
('Guests tap to join your Wi-Fi. No more spelling out the password.', 'האורחים מצמידים את הטלפון ומתחברים ל־Wi‑Fi. בלי להכתיב סיסמה שוב ושוב.'),
('<span>Connects in one tap</span>', '<span>מתחבר בנגיעה אחת</span>'),
('<span>Made for every table</span>', '<span>מתאים לכל שולחן</span>'),
('alt="Black menu plate"', 'alt="לוחית תפריט שחורה"'),
('<h3>Menu plate</h3>', '<h3>לוחית תפריט</h3>'),
('One tap opens your own page: your main page, your full menu and all your links. Every plate in one, plus your menu.', 'נגיעה אחת פותחת דף משלכם: דף הבית, התפריט המלא וכל הקישורים שלכם. כל הלוחיות בלוחית אחת, ועוד התפריט.'),
('<span>We build your page and menu for you</span>', '<span>אנחנו בונים לכם את הדף והתפריט</span>'),
('<span>Instagram, reviews, Wi‑Fi, Bit and WhatsApp in one place</span>', '<span>אינסטגרם, ביקורות, Wi‑Fi, ביט ווואטסאפ במקום אחד</span>'),
('<span>Your colours, logo and details</span>', '<span>הצבעים, הלוגו והפרטים שלכם</span>'),
('<p class="pv-price pv-price--text">Message us for the price</p><p class="pv-price-sub">Includes your own page and digital menu</p>', '<p class="pv-price pv-price--text">שלחו לנו הודעה למחיר</p><p class="pv-price-sub">כולל דף משלכם ותפריט דיגיטלי</p>'),
('or from ₪80 a plate in a pack', 'או החל מ־₪80 ללוחית בחבילה'),
('Tap a plate above, or swipe to see the next one.', 'בחרו לוחית למעלה, או החליקו כדי לראות את הבאה.'),
# packs
('One plate does one job. A set covers the whole visit.', 'לוחית אחת עושה עבודה אחת. סט מכסה את כל הביקור.'),
('Put the right plate at each spot your customers pass, from the moment they sit down to the moment they leave.', 'שימו את הלוחית הנכונה בכל מקום שהלקוחות עוברים בו, מהרגע שהם מתיישבים ועד שהם יוצאים.'),
('aria-label="Plates you can mix in a pack"', 'aria-label="לוחיות שאפשר לשלב בחבילה"'),
('<span>Connect to Wi‑Fi</span>', '<span>מתחברים ל־Wi‑Fi</span>'),
('<span>Pay with Bit</span>', '<span>משלמים בביט</span>'),
('<span>Leave a review</span>', '<span>משאירים ביקורת</span>'),
('<span>Follow on Instagram</span>', '<span>עוקבים באינסטגרם</span>'),
('<legend>How many plates do you need?</legend>', '<legend>כמה לוחיות אתם צריכים?</legend>'),
('<span class="opt-qty">1 plate</span>', '<span class="opt-qty">לוחית אחת</span>'),
('<span class="opt-qty">2 plates</span>', '<span class="opt-qty">2 לוחיות</span>'),
('<span class="opt-qty">5 plates</span>', '<span class="opt-qty">5 לוחיות</span>'),
('<span class="opt-qty">10 plates</span>', '<span class="opt-qty">10 לוחיות</span>'),
('<span class="opt-each">₪200 each</span>', '<span class="opt-each">₪200 ללוחית</span>'),
('<span class="opt-each">₪150 each</span>', '<span class="opt-each">₪150 ללוחית</span>'),
('<span class="opt-each">₪100 each</span>', '<span class="opt-each">₪100 ללוחית</span>'),
('<span class="opt-each">₪80 each</span>', '<span class="opt-each">₪80 ללוחית</span>'),
('<span class=opt-tag>Recommended</span>', '<span class=opt-tag>מומלץ</span>'),
('id="pk-each">₪100 a plate</span>', 'id="pk-each">₪100 ללוחית</span>'),
('id="pk-save">You save ₪500</span>', 'id="pk-save">חוסכים ₪500</span>'),
('id="pk-who">Café pack: enough for your tables and the counter.</p>', 'id="pk-who">חבילת בית קפה: מספיק לשולחנות ולדלפק.</p>'),
('<span><b>Any mix</b> of Bit, Instagram, Google review and Wi-Fi plates</span>', '<span><b>כל שילוב</b> של לוחיות ביט, אינסטגרם, ביקורות בגוגל ו־Wi‑Fi</span>'),
('<span><b>We set them up</b> for you</span>', '<span><b>אנחנו מגדירים</b> אותם בשבילכם</span>'),
('<span><b>Full 3-month warranty</b>: replaced, repaired or rebuilt free</span>', '<span><b>אחריות מלאה ל־3 חודשים</b>: החלפה, תיקון או בנייה מחדש בחינם</span>'),
('Savings are compared with buying each plate on its own at ₪200.', 'החיסכון מחושב לעומת קנייה של כל לוחית בנפרד ב־₪200.'),
('alt="Black Menu plate"', 'alt="לוחית תפריט שחורה"'),
('<p class="mcard-kicker">All in one tap</p>', '<p class="mcard-kicker">הכול בנגיעה אחת</p>'),
('id="mcard-title">Menu plate: your own page</h3>', 'id="mcard-title">לוחית תפריט: דף משלכם</h3>'),
("We build your business its own page. One tap opens your main page and your full menu, with all your links underneath. It's every plate in one, plus your menu.", 'אנחנו בונים לעסק שלכם דף משלו. נגיעה אחת פותחת את דף הבית והתפריט המלא, וכל הקישורים שלכם מתחת. כל הלוחיות בלוחית אחת, ועוד התפריט.'),
('aria-label="What your page includes"', 'aria-label="מה כולל הדף שלכם"'),
('</svg>Your main page</li>', '</svg>דף הבית שלכם</li>'),
('</svg>Full menu</li>', '</svg>תפריט מלא</li>'),
('</svg>Instagram</li>', '</svg>אינסטגרם</li>'),
('</svg>Google reviews</li>', '</svg>ביקורות בגוגל</li>'),
('</svg>Bit</li>', '</svg>ביט</li>'),
('</svg>WhatsApp</li>', '</svg>וואטסאפ</li>'),
('<span class="mcard-price">Message us for the price</span>', '<span class="mcard-price">שלחו לנו הודעה למחיר</span>'),
('id="ccard-title">Need a different mix?</h3>', 'id="ccard-title">צריכים שילוב אחר?</h3>'),
("<p>More plates, or plates for more than one branch? Tell us what you need and we'll send you a quote.</p>", '<p>יותר לוחיות, או לוחיות ליותר מסניף אחד? ספרו לנו מה אתם צריכים ונשלח לכם הצעת מחיר.</p>'),
# warranty
('</svg>Full 3-month warranty</p>', '</svg>אחריות מלאה ל־3 חודשים</p>'),
("id=\"warranty-title\">If anything goes wrong, it's on us.</h2>", 'id="warranty-title">אם משהו לא עובד, זה עלינו.</h2>'),
("Every customer gets a full 3-month warranty on every plate, from the day you buy. You get peace of mind, because that's how confident we are in our plates.", 'כל לקוח מקבל אחריות מלאה ל־3 חודשים על כל לוחית, מיום הקנייה. אתם מקבלים שקט נפשי, כי עד כדי כך אנחנו בטוחים בלוחיות שלנו.'),
('<h3>We replace it</h3>', '<h3>מחליפים</h3>'),
('<p>A plate gets damaged or stops working? We give you a new one, free.</p>', '<p>לוחית נפגעה או הפסיקה לעבוד? נותנים לכם חדשה, בחינם.</p>'),
('<h3>We repair it</h3>', '<h3>מתקנים</h3>'),
('<p>The tap or the link stops working? We come to you and fix it, free.</p>', '<p>הנגיעה או הקישור הפסיקו לעבוד? מגיעים אליכם ומתקנים, בחינם.</p>'),
('<h3>We rebuild it</h3>', '<h3>בונים מחדש</h3>'),
('<p>The setup or page behind your plate needs redoing? We rebuild it, free.</p>', '<p>ההגדרה או הדף שמאחורי הלוחית צריכים עבודה מחדש? בונים מחדש, בחינם.</p>'),
# how / where
('id="how-title">How it works</h2>', 'id="how-title">איך זה עובד</h2>'),
('<h3>Pick your plates</h3><p>Bit, Instagram, Google review, menu, Wi-Fi. Choose the ones your place needs.</p>', '<h3>בוחרים לוחיות</h3><p>ביט, אינסטגרם, ביקורות בגוגל, תפריט, Wi‑Fi. בוחרים את מה שהעסק שלכם צריך.</p>'),
('<h3>We set them up for you</h3><p>We connect each plate to your own links and build your menu if you need one.</p>', '<h3>אנחנו מגדירים בשבילכם</h3><p>מחברים כל לוחית לקישורים שלכם, ובונים תפריט אם צריך.</p>'),
('<h3>Stick them where customers sit</h3><p>On tables or the counter. Customers tap their phone and it opens.</p>', '<h3>מדביקים איפה שהלקוחות יושבים</h3><p>על השולחנות או על הדלפק. הלקוחות מצמידים את הטלפון וזה נפתח.</p>'),
('id="where-title">Where each plate goes</h2>', 'id="where-title">איפה שמים כל לוחית</h2>'),
('Each plate does its job best in its own spot.', 'כל לוחית עובדת הכי טוב במקום שלה.'),
('<span class="spot-where">On the tables</span><span class="spot-plate"><span class="j-wifi">Wi-Fi</span> <span class="spot-plus">+</span> <span class="j-insta">Instagram</span></span>', '<span class="spot-where">על השולחנות</span><span class="spot-plate"><span class="j-wifi">Wi‑Fi</span> <span class="spot-plus">+</span> <span class="j-insta">אינסטגרם</span></span>'),
('<span class="spot-where">At the till</span><span class="spot-plate">Bit</span>', '<span class="spot-where">ליד הקופה</span><span class="spot-plate">ביט</span>'),
('<span class="spot-where">By the door</span><span class="spot-plate">Google review</span>', '<span class="spot-where">ליד הדלת</span><span class="spot-plate">ביקורות בגוגל</span>'),
('<a class="text-link where-link" href="#packs">Pick your plates</a>', '<a class="text-link where-link" href="#packs">בחרו לוחיות</a>'),
# proof
('<strong>Set up for you</strong><span>We connect your links and build your menu</span>', '<strong>מוגדר בשבילכם</strong><span>מחברים את הקישורים ובונים את התפריט</span>'),
('<strong>Made for your place</strong><span>Your own links and details on every plate</span>', '<strong>מותאם לעסק שלכם</strong><span>הקישורים והפרטים שלכם על כל לוחית</span>'),
('<strong>Works on most phones</strong><span>Most phones from the last few years</span>', '<strong>עובד ברוב הטלפונים</strong><span>רוב הטלפונים מהשנים האחרונות</span>'),
# about
('id="about-title" style="margin-block-end: 0">About us</h2>', 'id="about-title" style="margin-block-end: 0">עלינו</h2>'),
("<p>We're a small team of two based in Julis. We make NFC plates that let customers open menus, Instagram, Google reviews, Wi-Fi and Bit payments with a simple tap. We handle everything, from designing and printing to connecting your links, building digital menus and helping with installation. Our main goal is to help you get more customers and grow your business. When you work with us, you speak directly to the people doing the work. Feel free to message us.</p>",
 '<p>אנחנו צוות קטן של שניים מג׳וליס. אנחנו מכינים לוחיות NFC שבנגיעה פשוטה פותחות ללקוחות תפריט, אינסטגרם, ביקורות בגוגל, Wi‑Fi ותשלום בביט. אנחנו דואגים להכול: עיצוב והדפסה, חיבור הקישורים שלכם, בניית תפריט דיגיטלי ועזרה בהתקנה. המטרה שלנו היא לעזור לכם להביא יותר לקוחות ולהגדיל את העסק. כשעובדים איתנו, מדברים ישירות עם מי שעושה את העבודה. מוזמנים לכתוב לנו.</p>'),
('id="about-cta">Talk to us</a>', 'id="about-cta">דברו איתנו</a>'),
('aria-label="Julis, 2498000, Western Galilee, Israel. Open in Google Maps"', 'aria-label="ג׳וליס, 2498000, הגליל המערבי. פתיחה בגוגל מפות"'),
('<strong>Julis, 2498000</strong><span>Western Galilee, Israel</span><span class="map-open">Open in Google Maps</span>', '<strong>ג׳וליס, 2498000</strong><span>הגליל המערבי</span><span class="map-open">פתיחה בגוגל מפות</span>'),
('<span class="map-credit">Map data © Google</span>', '<span class="map-credit" dir="ltr">Map data © Google</span>'),
('<figcaption>Based in Julis. We install anywhere in the north.</figcaption>', '<figcaption>נמצאים בג׳וליס. מתקינים בכל הצפון.</figcaption>'),
# faq
('id="faq-title">Questions owners ask</h2>', 'id="faq-title">שאלות שבעלי עסקים שואלים</h2>'),
('<span class="faq-q">Do my customers need an app?</span>', '<span class="faq-q">הלקוחות צריכים אפליקציה?</span>'),
('<p>No. They hold their phone near the plate and your link opens in the phone’s browser, like any website.</p>', '<p>לא. מצמידים את הטלפון ללוחית והקישור שלכם נפתח בדפדפן, כמו כל אתר.</p>'),
('<span class="faq-q">Which phones work?</span>', '<span class="faq-q">באילו טלפונים זה עובד?</span>'),
('<p>Most phones from the last few years, the same ones that can pay by tap. If many of your customers use older phones, tell us and we’ll find a solution together.</p>', '<p>ברוב הטלפונים מהשנים האחרונות, אותם טלפונים שיכולים לשלם בהצמדה. אם להרבה מהלקוחות שלכם יש טלפונים ישנים, ספרו לנו ונמצא פתרון יחד.</p>'),
('<span class="faq-q">How much do the plates cost?</span>', '<span class="faq-q">כמה עולות הלוחיות?</span>'),
('<p>One plate is ₪200, 2 plates are ₪300, 5 are ₪500 and 10 are ₪800, in any mix of Bit, Instagram, Google review and Wi‑Fi. The Menu plate is priced on its own, so <a class="text-link" href="#contact" data-pack="Menu plate (quote)" data-plates="menu">ask us for a quote</a>.</p>',
 '<p>לוחית אחת ₪200, 2 לוחיות ₪300, 5 לוחיות ₪500 ו־10 לוחיות ₪800, בכל שילוב של ביט, אינסטגרם, ביקורות בגוגל ו־Wi‑Fi. ללוחית התפריט יש מחיר נפרד, אז <a class="text-link" href="#contact" data-pack="Menu plate (quote)" data-plates="menu">בקשו הצעת מחיר</a>.</p>'),
('<span class="faq-q">What does the Menu plate do?</span>', '<span class="faq-q">מה עושה לוחית התפריט?</span>'),
('<p>It opens your own page that we build for you: your main page and your full menu, with your Instagram, Google reviews, Wi‑Fi, Bit and WhatsApp underneath. Every plate in one tap, plus your menu.</p>', '<p>היא פותחת דף משלכם שאנחנו בונים בשבילכם: דף הבית והתפריט המלא, ומתחת האינסטגרם, הביקורות בגוגל, ה־Wi‑Fi, הביט והוואטסאפ. כל הלוחיות בנגיעה אחת, ועוד התפריט.</p>'),
('<span class="faq-q">Where do the plates go?</span>', '<span class="faq-q">איפה שמים את הלוחיות?</span>'),
('<p>They stick flat onto a surface. Wi‑Fi and Instagram work well on the tables, Bit at the till and Google review by the door. We help you choose the spots and come to you to install them, anywhere in the north.</p>', '<p>הם נדבקים שטוח על משטח. Wi‑Fi ואינסטגרם עובדים מצוין על השולחנות, ביט ליד הקופה וביקורות בגוגל ליד הדלת. אנחנו עוזרים לבחור את המקומות ומגיעים אליכם להתקין, בכל הצפון.</p>'),
('<span class="faq-q">What if a plate breaks or stops working?</span>', '<span class="faq-q">מה אם לוחית נשברת או מפסיקה לעבוד?</span>'),
('<p>It’s on us. Every plate comes with a full 3-month warranty from the day you buy. If anything doesn’t work or goes wrong in that time, we replace, repair or rebuild it for free.</p>', '<p>זה עלינו. לכל לוחית יש אחריות מלאה ל־3 חודשים מיום הקנייה. אם משהו לא עובד או מתקלקל בתקופה הזאת, אנחנו מחליפים, מתקנים או בונים מחדש בחינם.</p>'),
('<span class="faq-q">How do I order?</span>', '<span class="faq-q">איך מזמינים?</span>'),
('<p>Fill in the form below or message us on WhatsApp. A real person replies, usually within a couple of hours, and helps you pick the right plates.</p>', '<p>ממלאים את הטופס למטה או כותבים לנו בוואטסאפ. אדם אמיתי עונה, בדרך כלל תוך כמה שעות, ועוזר לכם לבחור את הלוחיות המתאימות.</p>'),
('<p><b>Still have a question?</b> <span>Ask us, we usually reply within a couple of hours.</span></p>', '<p><b>יש לכם עוד שאלה?</b> <span>שאלו אותנו, בדרך כלל עונים תוך כמה שעות.</span></p>'),
# contact
('id="contact-title">Register your interest</h2>', 'id="contact-title">השאירו פרטים</h2>'),
("<p>Leave your details and we'll get back to you within a couple of hours.</p>", '<p>השאירו פרטים ונחזור אליכם תוך כמה שעות.</p>'),
('</svg>Chat on WhatsApp', '</svg>דברו איתנו בוואטסאפ'),
('</svg>055-263-1814</a>\n        </div>', '</svg><span dir="ltr">055-263-1814</span></a>\n        </div>'),
('<b>Quick, real replies</b><span>A real person answers, usually within a couple of hours.</span>', '<b>תשובה מהירה ואמיתית</b><span>אדם אמיתי עונה, בדרך כלל תוך כמה שעות.</span>'),
('<b>Help choosing</b><span>We help you pick the plates that fit your place.</span>', '<b>עזרה בבחירה</b><span>עוזרים לכם לבחור את הלוחיות שמתאימים לעסק.</span>'),
('<b>Done for you</b><span>Design, printing and setup, all handled by us.</span>', '<b>הכול עלינו</b><span>עיצוב, הדפסה והגדרה, אנחנו דואגים להכול.</span>'),
('<label for="f-name">Name</label>', '<label for="f-name">שם</label>'),
('Please enter your name.', 'נא למלא שם.'),
('<label for="f-business">Business name</label>', '<label for="f-business">שם העסק</label>'),
('Please enter your business name.', 'נא למלא את שם העסק.'),
('<label for="f-phone">Phone or WhatsApp</label>', '<label for="f-phone">טלפון או וואטסאפ</label>'),
('Please enter a phone number we can reach you on.', 'נא למלא מספר טלפון שאפשר להשיג אתכם בו.'),
('<label for="f-type">Business type</label>', '<label for="f-type">סוג העסק</label>'),
('<option value="">Select…</option>', '<option value="">בחרו…</option>'),
('<option>Cafe</option>', '<option>בית קפה</option>'),
('<option>Restaurant</option>', '<option>מסעדה</option>'),
('<option>Bar</option>', '<option>בר</option>'),
('<option>Bakery</option>', '<option>מאפייה</option>'),
('<option>Shop or salon</option>', '<option>חנות או סלון</option>'),
('<option>Other</option>', '<option>אחר</option>'),
('Please choose a business type.', 'נא לבחור סוג עסק.'),
('<legend>Which plates are you interested in? <span class="legend-hint">Pick as many as you like</span></legend>', '<legend>אילו לוחיות מעניינות אתכם? <span class="legend-hint">אפשר לבחור כמה</span></legend>'),
('value="Bit payment"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Bit payment</label>', 'value="תשלום בביט"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>תשלום בביט</label>'),
('value="Instagram"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Instagram</label>', 'value="אינסטגרם"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>אינסטגרם</label>'),
('value="Menu"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Menu</label>', 'value="תפריט"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>תפריט</label>'),
('value="Google review"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Google review</label>', 'value="ביקורות בגוגל"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>ביקורות בגוגל</label>'),
('value="Wi-Fi"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Wi-Fi</label>', 'value="Wi-Fi"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Wi‑Fi</label>'),
('value="Not sure yet"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>Not sure yet</label>', 'value="עוד לא בטוח"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>עוד לא בטוחים</label>'),
('<label for="f-message">Message (optional)</label>', '<label for="f-message">הודעה (לא חובה)</label>'),
('Something went wrong. Please try again, or message us on WhatsApp at 055-263-1814.', 'משהו השתבש. נסו שוב, או כתבו לנו בוואטסאפ ל־055-263-1814.'),
('id="f-submit">Send my details on WhatsApp</button>', 'id="f-submit">שלחו את הפרטים בוואטסאפ</button>'),
('This opens WhatsApp with your details ready to send. We only use them to contact you about this request.', 'זה פותח את וואטסאפ עם הפרטים שלכם מוכנים לשליחה. נשתמש בהם רק כדי לחזור אליכם בנוגע לפנייה.'),
# footer
('<p>Menus and links, one tap away.</p>', '<p>תפריטים וקישורים, במרחק נגיעה.</p>'),
('id="footer-links-title">Quick links</h2>', 'id="footer-links-title">קישורים</h2>'),
('id="footer-about">About</a>', 'id="footer-about">עלינו</a>'),
('id="footer-services">Services</a>', 'id="footer-services">הלוחיות</a>'),
('id="footer-faq">FAQ</a>', 'id="footer-faq">שאלות נפוצות</a>'),
('id="footer-contact">Contact</a>', 'id="footer-contact">צרו קשר</a>'),
('id="footer-contact-title">Contact</h2>', 'id="footer-contact-title">יצירת קשר</h2>'),
('<span class="k">Phone</span><a href="tel:+972552631814">055-263-1814</a>', '<span class="k">טלפון</span><a href="tel:+972552631814" dir="ltr">055-263-1814</a>'),
('<span class="k">WhatsApp</span><a href="https://wa.me/972552631814" target="_blank" rel="noopener">055-263-1814</a>', '<span class="k">וואטסאפ</span><a href="https://wa.me/972552631814" target="_blank" rel="noopener" dir="ltr">055-263-1814</a>'),
('<span class="k">Email</span><a href="mailto:knanamer777@gmail.com" class="footer-email">', '<span class="k">אימייל</span><a href="mailto:knanamer777@gmail.com" class="footer-email" dir="ltr">'),
('<span class="k">Instagram</span><a href="https://www.instagram.com/nfc.mk.1/" target="_blank" rel="noopener" class="footer-email">', '<span class="k">אינסטגרם</span><a href="https://www.instagram.com/nfc.mk.1/" target="_blank" rel="noopener" class="footer-email" dir="ltr">'),
('© 2026 nfc.mk. All rights reserved.', '© 2026 nfc.mk. כל הזכויות שמורות.'),
# script
("msg.value = pack === 'Custom pack' ? \"I'd like a custom pack: \" : pack === 'Menu plate (quote)' ? \"I'd like a quote for the Menu plate with my own page and digital menu.\" : \"I'm interested in the \" + pack + '.';",
 "msg.value = pack === 'Custom pack' ? 'אני רוצה חבילה בהתאמה אישית: ' : pack === 'Menu plate (quote)' ? 'אשמח להצעת מחיר ללוחית תפריט עם דף משלי ותפריט דיגיטלי.' : 'מתעניין/ת ב' + pack + '.';"),
("\"Hi nfc.mk, I'm interested.\",", "'שלום nfc.mk, אני מתעניין/ת.',"),
("'Name: ' + v('f-name')", "'שם: ' + v('f-name')"),
("'Business: ' + v('f-business')", "'עסק: ' + v('f-business')"),
("'Phone: ' + v('f-phone')", "'טלפון: ' + v('f-phone')"),
("lines.push('Pack: ' + packField.value)", "lines.push('חבילה: ' + (packField.value === 'Menu plate (quote)' ? 'לוחית תפריט (הצעת מחיר)' : packField.value === 'Custom pack' ? 'חבילה בהתאמה אישית' : packField.value))"),
("lines.push('Interested in: ' + plates.join(', '))", "lines.push('מעוניין/ת ב: ' + plates.join(', '))"),
("lines.push('Message: ' + v('f-message'))", "lines.push('הודעה: ' + v('f-message'))"),
("'Almost done. Press send in WhatsApp to finish.'", "'כמעט סיימנו. לחצו שליחה בוואטסאפ כדי לסיים.'"),
("'Your message is ready with everything you filled in. If WhatsApp did not open, tap the button below.'", "'ההודעה מוכנה עם כל מה שמילאתם. אם וואטסאפ לא נפתח, לחצו על הכפתור למטה.'"),
("</svg>Send on WhatsApp';", "</svg>שליחה בוואטסאפ';"),
("back.textContent = 'Edit my details';", "back.textContent = 'עריכת הפרטים';"),
("'1':  { price: '₪200', each: '₪200 a plate', save: '', who: 'Single plate: one spot, like the till or the counter.', pack: 'Single plate (₪200)'",
 "'1':  { price: '₪200', each: '₪200 ללוחית', save: '', who: 'לוחית בודדת: למקום אחד, כמו הקופה או הדלפק.', pack: 'לוחית בודדת (₪200)'"),
("'2':  { price: '₪300', each: '₪150 a plate', save: 'You save ₪100', who: 'Starter pack: for a shop, bakery or kiosk.', pack: 'Starter pack (2 plates, ₪300)'",
 "'2':  { price: '₪300', each: '₪150 ללוחית', save: 'חוסכים ₪100', who: 'חבילת פתיחה: לחנות, מאפייה או קיוסק.', pack: 'חבילת פתיחה (2 לוחיות, ₪300)'"),
("'5':  { price: '₪500', each: '₪100 a plate', save: 'You save ₪500', who: 'Café pack: enough for your tables and the counter.', pack: 'Café pack (5 plates, ₪500)'",
 "'5':  { price: '₪500', each: '₪100 ללוחית', save: 'חוסכים ₪500', who: 'חבילת בית קפה: מספיק לשולחנות ולדלפק.', pack: 'חבילת בית קפה (5 לוחיות, ₪500)'"),
("'10': { price: '₪800', each: '₪80 a plate', save: 'You save ₪1,200', who: 'Restaurant & bar pack: every table, the till and the door.', pack: 'Restaurant & bar pack (10 plates, ₪800)'",
 "'10': { price: '₪800', each: '₪80 ללוחית', save: 'חוסכים ₪1,200', who: 'חבילת מסעדה ובר: כל השולחנות, הקופה והדלת.', pack: 'חבילת מסעדה ובר (10 לוחיות, ₪800)'"),
("sv.textContent = d.save || 'Regular price';", "sv.textContent = d.save || 'מחיר רגיל';"),
# viewer data-pack names (used in WhatsApp text)
('data-pack="Bit payment plate"', 'data-pack="לוחית תשלום בביט"'),
('data-pack="Instagram follow plate"', 'data-pack="לוחית מעקב באינסטגרם"'),
('data-pack="Google review plate"', 'data-pack="לוחית ביקורות בגוגל"'),
('data-pack="Wi-Fi plate"', 'data-pack="לוחית Wi-Fi"'),
]
missing = []
for a, b in R:
    n = s.count(a)
    if n == 0:
        missing.append(a[:70])
        continue
    s = s.replace(a, b)
# grammar: לוחית is feminine
FIX = [
('פותח את ביט עם הפרטים שלכם מוכנים', 'פותחת את ביט עם הפרטים שלכם מוכנים'),
('פותח את ביט עם פרטי התשלום שלכם', 'פותחת את ביט עם פרטי התשלום שלכם'),
('מתאים לדלפק או לשולחן', 'מתאימה לדלפק או לשולחן'),
('פותח את הפרופיל שלכם מיד', 'פותחת את הפרופיל שלכם מיד'),
('מתאים במיוחד לשולחנות', 'מתאימה במיוחד לשולחנות'),
('פותח ישר את דף הביקורות', 'פותחת ישר את דף הביקורות'),
('מושלם ליד הדלת או עם החשבון', 'מושלמת ליד הדלת או עם החשבון'),
('מתחבר בנגיעה אחת', 'מתחברת בנגיעה אחת'),
('מתאים לכל שולחן', 'מתאימה לכל שולחן'),
('אותם בשבילכם', 'אותן בשבילכם'),
('הם נדבקים שטוח על משטח', 'הן נדבקות שטוח על משטח'),
('הלוחיות שמתאימים לעסק', 'הלוחיות שמתאימות לעסק'),
]
for a, b in FIX:
    if a not in s:
        missing.append('FIX ' + a)
    s = s.replace(a, b)
if missing:
    print('MISSING:'); [print(' ', m) for m in missing]
    sys.exit(1)

# split head/body
i = s.index('</style>') + len('</style>')
head, body = s[:i], s[i:]
head = head.replace('family=Figtree:wght@400;500;600&family=Manrope:wght@600;700;800&family=Poppins:wght@700', 'family=Heebo:wght@400;500;600;700;800&family=Poppins:wght@700')
head = head.replace('<title>nfc.mk</title>', '<title>nfc.mk</title>')
rtl_css = '''<style>
:root { --font-heading: "Heebo", "Segoe UI", system-ui, sans-serif; --font-body: "Heebo", "Segoe UI", system-ui, sans-serif; }
body { letter-spacing: 0; }
h1, h2, h3, .hero h1, .h-lead { letter-spacing: -0.01em; }
.hero h1 { line-height: 1.1; }
.label, .opt-tag, .mcard-kicker { letter-spacing: 0; text-transform: none; }
.h-lead, .h-rev, .h-fol, .h-pay { background-image: linear-gradient(270deg, var(--hl-b1), var(--hl-b2)); }
.text-link svg.icon, .pc-cta svg.icon { transform: scaleX(-1); }
.logo, .logo-word, .wa-number, .copyright { direction: ltr; }
.logo { justify-content: flex-start; }
.site-header .logo { direction: ltr; flex-direction: row-reverse; justify-content: flex-end; }
</style>'''
doc = '<!doctype html>\n<html lang="he" dir="rtl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' + head + '\n' + rtl_css + '\n</head>\n<body>\n' + body + '\n</body>\n</html>\n'
doc = doc.replace('href="index.html" lang="en"', 'href="en.html" lang="en"')  # Hebrew links to the English page
open(out, 'w', encoding='utf-8').write(doc)
# report remaining english-looking visible text
txt = re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>', '', body, flags=re.S)
txt = re.sub(r'<[^>]+>', '\n', txt)
left = [l.strip() for l in txt.split('\n') if re.search(r'[A-Za-z]{3,}', l) and not re.search(r'[֐-׿]', l)]
print('english-only lines left:', sorted(set(left)))
