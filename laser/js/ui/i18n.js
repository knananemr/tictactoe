// js/ui/i18n.js
// Hebrew. The app is written in English; when Hebrew is chosen (Settings > Language) every
// piece of text the app puts on the page is replaced by its Hebrew wording as it arrives,
// and the page reads right to left. Text the owner typed (names, notes) is never touched:
// it always sits in an element marked dir="auto" or dir="ltr", or in <bdi>, and those are skipped.
// The choice is kept in this browser (core/storage.js); it is a preference, not client data.
(function (L) {
  'use strict';

  const TEMPLATES = Object.freeze({
    before: 'היי {name}, תזכורת לטיפול הלייזר שלך בתאריך {date} בשעה {time}. יש לגלח את האזור יום לפני, ' +
      'להימנע משמש ומשיזוף עצמי, ולהגיע עם עור נקי (ללא קרם או דאודורנט על האזור). אם התחלת ליטול ' +
      'תרופה חדשה, חשוב לעדכן אותי לפני הטיפול. אשמח לאישור הגעה, או להודעה אם צריך מועד אחר.',
    sameDay: 'היי {name}, נתראה היום בשעה {time}. נא להגיע עם עור מגולח ונקי.',
    rebook: 'היי {name}, עברו {weeks} שבועות מאז הטיפול האחרון שלך, וזה הזמן המתאים לטיפול הבא. ' +
      'איזה יום נוח לך?',
    lead: 'היי {name}, תודה על ההתעניינות בהסרת שיער בלייזר. רוצה לקבוע טיפול ראשון? אשמח לענות על כל שאלה.'
  });

  const DICT = {
    // navigation and chrome
    'Home': 'בית', 'Schedule': 'יומן', 'Clients': 'לקוחות', 'Leads': 'מתעניינים', 'Progress': 'התקדמות',
    'Settings': 'הגדרות', 'Dashboard': 'לוח בקרה', 'New': 'חדש', 'Main': 'ראשי', 'Summary': 'סיכום',
    'Skip to content': 'דילוג לתוכן', 'Close': 'סגירה', 'Cancel': 'ביטול', 'Save': 'שמירה',
    'Save and add another': 'שמירה והוספת עוד', 'Edit': 'עריכה', 'Delete': 'מחיקה', 'Undo': 'ביטול הפעולה',
    'Saved': 'נשמר', 'required': 'חובה', 'More': 'עוד', 'Change': 'שינוי', 'Reload': 'טעינה מחדש',
    'Try again': 'לנסות שוב', 'Reopen': 'פתיחה מחדש', 'Discard': 'ביטול הטיוטה', 'Not set': 'לא הוגדר',
    'Today': 'היום', 'Tomorrow': 'מחר', 'Yesterday': 'אתמול', 'today': 'היום', 'tomorrow': 'מחר', 'yesterday': 'אתמול',
    'Off': 'כבוי', 'On': 'פעיל', 'Open': 'פתוחים', 'All': 'הכול', 'Add': 'הוספה',
    'That record was not found.': 'הרשומה לא נמצאה.', 'Not saved.': 'לא נשמר.',
    'Not saved. Your last change is only on this screen.': 'לא נשמר. השינוי האחרון נמצא רק על המסך הזה.',
    'This tab is out of date because the app was changed in another tab. What you typed is kept.':
      'הלשונית הזו אינה מעודכנת כי בוצע שינוי בלשונית אחרת. מה שהוקלד נשמר.',
    'Save a backup of my data': 'שמירת גיבוי של הנתונים שלי',

    // dashboard
    'visits': 'תורים', 'Active clients': 'לקוחות פעילים', 'Open leads': 'מתעניינים פתוחים',
    'To do': 'לטיפול', 'All caught up': 'הכול מעודכן', 'Next 7 days': '7 הימים הבאים',
    'All appointments': 'כל התורים', 'No appointments today.': 'אין תורים היום.',
    'Nothing booked for the next 7 days.': 'אין תורים ב-7 הימים הבאים.',
    'Treatment': 'טיפול', 'Appointment': 'תור', 'Client': 'לקוח/ה', 'Lead': 'מתעניין/ת',
    'Send reminder': 'שליחת תזכורת', 'Message': 'הודעה', 'Ask again': 'לשאול שוב', 'Book': 'קביעת תור',
    'Finish': 'סיום', 'Getting started': 'צעדים ראשונים', 'Add your first client.': 'הוספת הלקוח הראשון.',
    'Save your first backup file and check it.': 'שמירת קובץ גיבוי ראשון ובדיקתו.',
    'Saved, not checked yet': 'נשמר, עדיין לא נבדק', 'Done:': 'בוצע:',
    'Back up now': 'גיבוי עכשיו', 'No backup yet': 'עדיין אין גיבוי', 'Backed up today': 'גובה היום',
    'Last backup today': 'גיבוי אחרון: היום', 'Check your backup': 'בדיקת הגיבוי',
    'Choose the file you just saved.': 'יש לבחור את הקובץ שנשמר עכשיו.', 'Check a backup file': 'בדיקת קובץ גיבוי',
    'Welcome': 'ברוכים הבאים', 'Start': 'התחלה', 'I have a backup file': 'יש לי קובץ גיבוי',
    'Where your data lives': 'איפה הנתונים נשמרים', 'What "automatic" means here': 'מה פירוש "אוטומטי" כאן',
    'Phone and computer': 'טלפון ומחשב',
    'Your clients are saved in this browser on this device only: not on the internet, not in GitHub. Your protection is the backup file.':
      'הלקוחות נשמרים בדפדפן הזה, במכשיר הזה בלבד: לא באינטרנט ולא ב-GitHub. ההגנה שלך היא קובץ הגיבוי.',
    'The app works out by itself who needs a reminder and writes the message. You press Send. It cannot send anything while it is closed.':
      'האפליקציה מחשבת בעצמה מי צריך תזכורת וכותבת את ההודעה. השליחה נעשית בלחיצה שלך. היא לא יכולה לשלוח דבר כשהיא סגורה.',
    'Your phone and your computer do not share data. In the next step you try the app on both and choose where your client list lives. Until then, add only two or three clients.':
      'הטלפון והמחשב אינם חולקים נתונים. כדאי לבחור מכשיר אחד שבו תישמר רשימת הלקוחות.',
    "Everything you type stays in this browser on this device. If this browser's history or site data is cleared, the data is deleted. Your protection is the backup file, kept somewhere outside this computer.":
      'כל מה שמוקלד נשאר בדפדפן הזה, במכשיר הזה. אם ההיסטוריה או נתוני האתרים של הדפדפן יימחקו, הנתונים יימחקו. ההגנה שלך היא קובץ הגיבוי, שנשמר מחוץ למחשב הזה.',
    "An iPhone cannot open the file on your computer. To use the app on a phone, the app's code (never your data) is published at a web address and added to the Home Screen. Moving the client list from one device to the other takes one backup and one import.":
      'אייפון אינו יכול לפתוח את הקובץ שבמחשב. כדי להשתמש באפליקציה בטלפון, הקוד שלה (לעולם לא הנתונים) מתפרסם בכתובת אינטרנט ומתווסף למסך הבית. העברת רשימת הלקוחות ממכשיר למכשיר נעשית בגיבוי אחד ובטעינה אחת.',
    'Used Laser before and see nothing here? You opened it in a different browser or a different place. Your data is still where you used it.':
      'כבר השתמשת ב-Laser ולא רואים כאן כלום? האפליקציה נפתחה בדפדפן אחר או במקום אחר. הנתונים עדיין נמצאים היכן שהשתמשת בה.',
    'Every time you open the app it works out by itself who needs a reminder today, who is due for their next session and who to follow up with, and it prepares each message. It cannot send anything while it is closed, and it cannot press Send for you: you tap Send, WhatsApp opens with the text ready, and you press send there. Fully hands-off sending needs a paid messaging service and a server. That is a possible later upgrade.':
      'בכל פתיחה האפליקציה מחשבת בעצמה מי צריך תזכורת היום, למי הגיע הזמן לטיפול הבא ועם מי צריך לחזור לדבר, ומכינה כל הודעה. היא לא יכולה לשלוח דבר כשהיא סגורה, ולא יכולה ללחוץ על שליחה במקומך: בלחיצה על שליחה וואטסאפ נפתח עם הטקסט מוכן, והשליחה נעשית שם. שליחה אוטומטית לגמרי דורשת שירות הודעות בתשלום ושרת. זה שדרוג אפשרי בהמשך.',
    'Currency': 'מטבע', 'Country code for phone numbers': 'קידומת מדינה למספרי טלפון',

    // statuses
    'Booked': 'נקבע', 'Done': 'בוצע', 'Cancelled': 'בוטל', 'No-show': 'לא הגיע/ה', 'No outcome': 'ללא סיכום',
    'Remind today': 'להזכיר היום', 'Reminder ready': 'תזכורת מוכנה', 'Reminder late': 'תזכורת באיחור',
    'Due today': 'היום', 'Asked today': 'נשאל/ה היום', 'Not seen for a while': 'לא הגיע/ה זמן רב',
    'New lead': 'מתעניין/ת חדש/ה', 'Contacted': 'נוצר קשר', 'Follow up today': 'מעקב היום',
    'Follow-up late': 'מעקב באיחור', 'Not interested': 'לא מעוניין/ת',
    'Active': 'פעיל/ה', 'Paused': 'בהשהיה', 'Course finished': 'סדרת הטיפולים הסתיימה',

    // schedule
    'Upcoming': 'קרובים', 'Ask to rebook': 'להזמין שוב', 'Add treatment': 'הוספת טיפול',
    'Book appointment': 'קביעת תור', 'Needs an outcome': 'ממתינים לסיכום',
    'Finish, or mark as no-show': 'לסיים, או לסמן שלא הגיע/ה', 'Nothing is booked.': 'אין תורים קבועים.',
    'Earlier': 'קודם', 'Later': 'הבא', 'No treatments in this month.': 'אין טיפולים בחודש הזה.',
    'Ask for the next session': 'לבקש לקבוע את הטיפול הבא', 'Nobody needs asking right now.': 'אין כרגע את מי לשאול.',
    'A client appears here a week before their next session is due, when nothing is booked for them.':
      'לקוח מופיע כאן שבוע לפני מועד הטיפול הבא שלו, כשלא נקבע לו תור.',
    'Remind me in a week': 'להזכיר לי בעוד שבוע', 'Pause this client': 'השהיית הלקוח/ה',
    'Make active again': 'החזרה לפעילות', 'Move to another day': 'העברה ליום אחר',
    'Cancel appointment': 'ביטול התור', 'More for this appointment': 'עוד אפשרויות לתור הזה',
    'Hidden for a week.': 'הוסתר לשבוע.', 'Client paused.': 'הלקוח/ה בהשהיה.',
    'Marked as course finished.': 'סומן שסדרת הטיפולים הסתיימה.', 'Client is active again.': 'הלקוח/ה שוב פעיל/ה.',
    'Marked as no-show.': 'סומן שלא הגיע/ה.', 'Appointment cancelled.': 'התור בוטל.',
    'Deleted, with its payment.': 'נמחק, יחד עם התשלום.',

    // session form
    'Finish appointment': 'סיום תור', 'Edit treatment': 'עריכת טיפול', 'Move appointment': 'העברת תור',
    'Date': 'תאריך', 'Time': 'שעה', 'Paid': 'שולם', 'Note': 'הערה', 'Next session': 'הטיפול הבא',
    'Do not book now': 'לא לקבוע עכשיו', 'Type 0 if nothing was paid.': 'אם לא שולם דבר, יש להקליד 0.',
    'Books the next appointment at the same time of day.': 'קובע את התור הבא באותה שעה.',
    'Choose a client': 'יש לבחור לקוח/ה', 'Enter a date': 'יש להזין תאריך',
    'Enter a time, for example 14:00': 'יש להזין שעה, למשל 14:00',
    'A treatment cannot be in the future. Book an appointment instead.': 'טיפול לא יכול להיות בעתיד. אפשר לקבוע תור במקום.',
    'Choose today or a later day': 'יש לבחור את היום או תאריך מאוחר יותר',
    'Enter what was paid. Type 0 if nothing.': 'יש להזין כמה שולם. אם לא שולם, להקליד 0.',
    'Enter a time, so the next session can be booked at the same time': 'יש להזין שעה, כדי שהטיפול הבא ייקבע לאותה שעה',
    'Add a client first.': 'קודם יש להוסיף לקוח/ה.',
    'Enter a number': 'יש להזין מספר', 'Use digits only': 'ספרות בלבד', 'Too many decimals': 'יותר מדי ספרות אחרי הנקודה',
    'Too large': 'מספר גדול מדי', 'Not a number': 'זה לא מספר',

    // messages
    'Appointment reminder': 'תזכורת לתור', 'Reminder for today': 'תזכורת להיום',
    'Ask to book the next session': 'בקשה לקבוע את הטיפול הבא', 'Message to a lead': 'הודעה למתעניין/ת',
    'Message to': 'הודעה אל', 'Text message': 'הודעת SMS', 'Email': 'אימייל', 'Copy the text': 'העתקת הטקסט',
    'Mark as done': 'סימון כבוצע', 'No phone number saved for this person.': 'לא נשמר מספר טלפון.',
    'Laser prepares the message and opens the app you choose. You press send there.':
      'Laser מכינה את ההודעה ופותחת את האפליקציה שבחרת. השליחה נעשית שם, בלחיצה שלך.',
    'Could not prepare the link. Use Copy the text.': 'לא ניתן להכין את הקישור. אפשר להשתמש בהעתקת הטקסט.',
    'Marked as done.': 'סומן כבוצע.', 'Text copied. Marked as done.': 'הטקסט הועתק. סומן כבוצע.',

    // clients
    'Contacts': 'אנשי קשר', 'Sessions and payments': 'טיפולים ותשלומים',
    'Search name, phone or email': 'חיפוש לפי שם, טלפון או אימייל', 'No clients yet.': 'עדיין אין לקוחות.',
    'Add your first client': 'הוספת לקוח ראשון', "No client matches '": "לא נמצא לקוח שמתאים ל-'",
    'Clear search': 'ניקוי החיפוש', 'Number copied': 'המספר הועתק', 'Delete client': 'מחיקת הלקוח/ה',
    'was deleted.': 'נמחק/ה.', 'Add your country code in': 'יש להוסיף קידומת מדינה ב',
    'to message by WhatsApp': 'כדי לשלוח הודעות בוואטסאפ',
    'All clients': 'כל הלקוחות', 'Back to clients': 'חזרה ללקוחות', 'This client was not found.': 'הלקוח/ה לא נמצא/ה.',
    'Call': 'חיוג', 'WhatsApp': 'וואטסאפ', 'Special notes': 'הערות מיוחדות', 'Sessions': 'טיפולים',
    'Total paid': 'שולם בסך הכול', 'Last visit': 'ביקור אחרון', 'Next visit': 'הביקור הבא',
    'None yet': 'עדיין אין', 'Not booked': 'לא נקבע', 'Profile': 'פרופיל', 'Phone': 'טלפון',
    'Hair colour': 'צבע שיער', 'Hair thickness': 'עובי שיער', 'Weeks between sessions': 'שבועות בין טיפולים',
    'Client since': 'לקוח/ה מאז', 'Before using Laser': 'לפני השימוש ב-Laser', 'History': 'היסטוריה',
    'No treatments or appointments yet.': 'עדיין אין טיפולים או תורים.',
    'Black': 'שחור', 'Dark brown': 'חום כהה', 'Light brown': 'חום בהיר', 'Blonde': 'בלונד', 'Red': 'ג׳ינג׳י',
    'Grey / white': 'אפור / לבן', 'Fine': 'דק', 'Medium': 'בינוני', 'Coarse': 'עבה',

    // client form
    'New client': 'לקוח/ה חדש/ה', 'Edit client': 'עריכת לקוח/ה', 'Full name': 'שם מלא', 'Name': 'שם',
    'Shown in yellow on the client page.': 'מוצג בצהוב בעמוד הלקוח/ה.',
    'Earlier (already my client)': 'מוקדם יותר (כבר לקוח/ה שלי)',
    'Since when? Leave empty if you do not remember.': 'ממתי? אפשר להשאיר ריק אם לא זוכרים.',
    'Choose Earlier for clients you already had, so they are not counted as new this month.':
      'ללקוחות קיימים יש לבחור "מוקדם יותר", כדי שלא ייספרו כחדשים החודש.',
    'Sessions done before using Laser': 'טיפולים שכבר נעשו לפני השימוש ב-Laser',
    'Paid in total before using Laser': 'סכום ששולם בסך הכול לפני השימוש ב-Laser',
    'Enter a name': 'יש להזין שם', 'Enter a valid date': 'יש להזין תאריך תקין',
    'The date cannot be in the future': 'התאריך לא יכול להיות בעתיד',
    'Enter an email address like name@example.com': 'יש להזין כתובת אימייל, למשל name@example.com',
    'Use a number from 1 to 26': 'יש להזין מספר בין 1 ל-26', 'Use a number from 0 to 999': 'יש להזין מספר בין 0 ל-999',
    'WhatsApp cannot use this number': 'וואטסאפ לא יכול להשתמש במספר הזה',
    'Add your country code in Settings to message by WhatsApp': 'יש להוסיף קידומת מדינה בהגדרות כדי לשלוח הודעות בוואטסאפ',
    'Restored what you were typing.': 'שוחזר מה שהוקלד.', 'Saved:': 'נשמר:',

    // leads
    'Make client': 'הפיכה ללקוח/ה', 'Add a lead': 'הוספת מתעניין/ת', 'Edit lead': 'עריכת מתעניין/ת',
    'Delete lead': 'מחיקת המתעניין/ת', 'No leads yet.': 'עדיין אין מתעניינים.', 'No open leads.': 'אין מתעניינים פתוחים.',
    'Write down everyone who asks about laser, so nobody is forgotten.': 'כדאי לרשום כל מי ששואל על לייזר, כדי שאף אחד לא יישכח.',
    'Contacted, follow up in 3 days': 'נוצר קשר, מעקב בעוד 3 ימים', 'Contacted, no follow-up': 'נוצר קשר, ללא מעקב',
    'Interested in': 'מתעניין/ת ב', 'For example: legs and underarms.': 'למשל: רגליים ובתי שחי.',
    'Follow up on': 'תאריך מעקב', 'Leave empty for no follow-up date.': 'אפשר להשאיר ריק אם אין תאריך מעקב.',
    'Marked as contacted.': 'סומן שנוצר קשר.', 'Marked as contacted. Follow-up in 3 days.': 'סומן שנוצר קשר. מעקב בעוד 3 ימים.',
    'Marked as not interested.': 'סומן כלא מעוניין/ת.', 'Now a client.': 'עכשיו לקוח/ה.',

    // progress
    'Money received': 'כסף שהתקבל', 'People treated': 'מטופלים', 'New clients': 'לקוחות חדשים',
    'Money received, month by month': 'כסף שהתקבל, חודש אחר חודש', 'Set aside to invest': 'לשים בצד להשקעה',
    'Percent of what you receive': 'אחוז ממה שמתקבל', 'This month:': 'החודש:', '. This year:': '. השנה:',
    'Type a percent, for example 20, to see how much to put aside each month.': 'יש להקליד אחוז, למשל 20, כדי לראות כמה לשים בצד בכל חודש.',
    'Every month': 'כל החודשים', 'Month': 'חודש', 'Treatments': 'טיפולים', 'so far': 'עד כה',
    'Same as the month before': 'כמו בחודש הקודם', 'Use a whole number from 0 to 100': 'יש להזין מספר שלם בין 0 ל-100',

    // settings
    'Language': 'שפה', 'Money': 'כסף', 'Other code': 'קוד אחר', 'Currency code': 'קוד מטבע',
    'Three letters, for example THB': 'שלוש אותיות, למשל THB', 'Choose a currency from the list': 'יש לבחור מטבע מהרשימה',
    'Sessions and reminders': 'טיפולים ותזכורות', 'Usual price of a session': 'המחיר הרגיל לטיפול',
    'Filled in for you when you add a treatment. Leave empty for none.': 'מתמלא אוטומטית בהוספת טיפול. אפשר להשאיר ריק.',
    'After this many weeks a client is listed under Ask to rebook.': 'אחרי מספר השבועות הזה הלקוח/ה מופיע/ה ב"להזמין שוב".',
    'Remind clients before an appointment': 'תזכורת ללקוחות לפני תור',
    'Remind clients on the day itself': 'תזכורת ללקוחות ביום התור',
    '1 day before': 'יום לפני', '2 days before': 'יומיים לפני', '3 days before': '3 ימים לפני', '1 week before': 'שבוע לפני',
    'Messages': 'הודעות', 'WhatsApp on a computer opens': 'וואטסאפ במחשב נפתח',
    'In the browser': 'בדפדפן', 'WhatsApp app': 'באפליקציית וואטסאפ', 'WhatsApp Web': 'ב-WhatsApp Web',
    'Use 1 to 4 digits, for example 972': 'יש להזין 1 עד 4 ספרות, למשל 972',
    'Message texts': 'נוסחי ההודעות', 'Reminder before an appointment': 'תזכורת לפני תור',
    'Reminder on the day': 'תזכורת ביום התור', 'Asking for the next session': 'בקשה לקבוע את הטיפול הבא',
    'First message to a lead': 'הודעה ראשונה למתעניין/ת', 'Reset to the original text': 'חזרה לנוסח המקורי',
    'You can use {name}, {date} and {time}.': 'אפשר להשתמש ב-{name}, {date} ו-{time}.',
    'You can use {name} and {time}.': 'אפשר להשתמש ב-{name} ו-{time}.',
    'You can use {name} and {weeks}.': 'אפשר להשתמש ב-{name} ו-{weeks}.',
    'You can use {name}.': 'אפשר להשתמש ב-{name}.',
    'Write a message, or reset to the original text': 'יש לכתוב הודעה, או לחזור לנוסח המקורי',
    'Backup': 'גיבוי', 'Load a backup': 'טעינת גיבוי', 'Undo the last import': 'ביטול הטעינה האחרונה',
    "This file contains your clients' names, phone numbers and notes as readable text. Keep it private. Never put it in the GitHub folder.":
      'הקובץ מכיל את שמות הלקוחות, מספרי הטלפון וההערות כטקסט קריא. יש לשמור עליו פרטי. אין לשים אותו בתיקיית GitHub.',
    'Backup saved. Move it off this computer: iCloud Drive, a USB stick, or an email to yourself.':
      'הגיבוי נשמר. כדאי להעביר אותו מחוץ למחשב: iCloud Drive, דיסק און קי, או אימייל לעצמך.',
    'Backup loaded.': 'הגיבוי נטען.', 'Import undone.': 'הטעינה בוטלה.', 'Replace my data': 'החלפת הנתונים שלי',
    'This file is not a Laser backup. Nothing was changed.': 'הקובץ אינו גיבוי של Laser. דבר לא שונה.',
    'This backup cannot be loaded. Nothing was changed.': 'לא ניתן לטעון את הגיבוי. דבר לא שונה.',
    'This device': 'המכשיר הזה', 'Where this copy runs': 'איפה העותק הזה פועל', 'How this app works': 'איך האפליקציה עובדת',
    'Erase this device': 'מחיקת כל הנתונים מהמכשיר', 'I understand this cannot be undone': 'ברור לי שאי אפשר לבטל את הפעולה',
    'This removes everything Laser has saved in this browser: clients, appointments, payments and settings.':
      'הפעולה מוחקת את כל מה ש-Laser שמרה בדפדפן הזה: לקוחות, תורים, תשלומים והגדרות.',
    'Colours': 'צבעים', 'Red: late, act now': 'אדום: באיחור, לטפל עכשיו',
    'Yellow: important today or this week': 'צהוב: חשוב היום או השבוע',
    'Green: finished, nothing more to do': 'ירוק: הסתיים, אין מה לעשות',
    'Blue: planned or waiting': 'כחול: מתוכנן או בהמתנה', 'Grey: inactive or closed': 'אפור: לא פעיל או סגור',
    'Israeli new shekel (ILS)': 'שקל חדש (ILS)', 'US dollar (USD)': 'דולר אמריקאי (USD)',
    'Euro (EUR)': 'אירו (EUR)', 'British pound (GBP)': 'לירה שטרלינג (GBP)'
  };

  // a phone number or code inside a Hebrew sentence keeps its own left-to-right order
  function ltr(text) { return '\u2066' + text + '\u2069'; }
  function daysWord(n) { return +n === 1 ? 'יום אחד' : +n === 2 ? 'יומיים' : n + ' ימים'; }
  function count(n, one, many) { return n === '1' ? one : n + ' ' + many; }

  // Texts that hold a number, a date or a name: [pattern, wording]. First match wins.
  const PATTERNS = [
    [/^(Today|Tomorrow|Yesterday), (.+)$/, function (m) { return DICT[m[1]] + ', ' + m[2]; }],
    [/^(\d+) of (\d+)$/, function (m) { return m[1] + ' מתוך ' + m[2]; }],
    [/^(\d+) of (\d+) done, (.+) received$/, function (m) { return m[1] + ' מתוך ' + m[2] + ' בוצעו, התקבלו ' + m[3]; }],
    [/^([\d,]+) treatments?, (.+) received$/, function (m) { return count(m[1], 'טיפול אחד', 'טיפולים') + ', התקבלו ' + m[2]; }],
    [/^([\d,]+) sessions? before using Laser$/, function (m) { return count(m[1], 'טיפול אחד', 'טיפולים') + ' לפני השימוש ב-Laser'; }],
    [/^([\d,]+) (?:sessions?|treatments?)$/, function (m) { return count(m[1], 'טיפול אחד', 'טיפולים'); }],
    [/^([\d,]+) clients?$/, function (m) { return count(m[1], 'לקוח אחד', 'לקוחות'); }],
    [/^(\d+) new this month$/, function (m) { return m[1] + ' חדשים החודש'; }],
    [/^(\d+) new$/, function (m) { return m[1] + ' חדשים'; }],
    [/^\+(\d+) wk, (.+)$/, function (m) { return '+' + m[1] + ' שב׳, ' + m[2]; }],
    [/^In (\d+) weeks$/, function (m) { return 'בעוד ' + m[1] + ' שבועות'; }],
    [/^Appointment (.+) at (\d\d:\d\d)$/, function (m) { return 'תור ' + t(m[1]) + ' בשעה ' + m[2]; }],
    [/^Ask for the next session\. Last visit (.+)$/, function (m) { return 'לבקש לקבוע את הטיפול הבא. ביקור אחרון: ' + m[1]; }],
    [/^Last session (.+), every (\d+) weeks$/, function (m) { return 'טיפול אחרון: ' + m[1] + ', כל ' + m[2] + ' שבועות'; }],
    [/^Last backup: (\d+) days? ago$/, function (m) { return 'גיבוי אחרון: לפני ' + daysWord(m[1]); }],
    [/^Backed up (\d+) days? ago$/, function (m) { return 'גובה לפני ' + daysWord(m[1]); }],
    [/^Last backup (today|(\d+) days? ago), (\d+) changes? since$/, function (m) {
      return 'גיבוי אחרון: ' + (m[2] ? 'לפני ' + daysWord(m[2]) : 'היום') + ', ' + m[3] + ' שינויים מאז';
    }],
    [/^You have changes from the last (\d+) days that are not in a backup file\.$/, function (m) { return 'יש שינויים מ-' + m[1] + ' הימים האחרונים שאינם בקובץ גיבוי.'; }],
    [/^No backup for (\d+) days\. If this browser's data is cleared, those changes are gone\.$/, function (m) { return 'אין גיבוי כבר ' + m[1] + ' ימים. אם נתוני הדפדפן יימחקו, השינויים האלה יאבדו.'; }],
    [/^Last (.+)$/, function (m) { return 'אחרון: ' + m[1]; }],
    [/^Next (.+)$/, function (m) { return 'הבא: ' + m[1]; }],
    [/^Overdue (\d+) d$/, function (m) { return 'באיחור של ' + daysWord(m[1]); }],
    [/^Due in (\d+) d$/, function (m) { return 'בעוד ' + daysWord(m[1]); }],
    [/^Asked (\d+) d ago$/, function (m) { return 'נשאל/ה לפני ' + daysWord(m[1]); }],
    [/^No answer (\d+) d$/, function (m) { return 'אין תשובה ' + daysWord(m[1]); }],
    [/^Follow up (.+)$/, function (m) { return 'מעקב: ' + t(m[1]); }],
    [/^Added (.+)$/, function (m) { return 'נוסף: ' + m[1]; }],
    [/^Received in (.+)$/, function (m) { return 'התקבל ב-' + m[1]; }],
    [/^(.+) so far$/, function (m) { return m[1] + ' עד כה'; }],
    [/^Paid \((\w+)\)$/, function (m) { return 'שולם (' + m[1] + ')'; }],
    [/^To: (.+?)( \(add your country code in Settings to use WhatsApp\))?$/, function (m) {
      return 'אל: ' + ltr(m[1]) + (m[2] ? ' (יש להוסיף קידומת מדינה בהגדרות כדי להשתמש בוואטסאפ)' : '');
    }],
    [/^WhatsApp will use (.+)$/, function (m) { return 'וואטסאפ ישתמש במספר ' + ltr(m[1]); }],
    [/^Leave empty for the usual (\d+) weeks\.$/, function (m) { return 'אפשר להשאיר ריק, ואז ייחשבו ' + m[1] + ' שבועות כרגיל.'; }],
    [/^(\d+) \(the usual\)$/, function (m) { return m[1] + ' (הרגיל)'; }],
    [/^Using (less than )?(.+) of about 5 MB$/, function (m) { return 'בשימוש: ' + (m[1] ? 'פחות מ-' : '') + m[2] + ' מתוך כ-5 MB'; }],
    [/^Booked for (.+) at (\d\d:\d\d)$/, function (m) { return 'נקבע ל-' + m[1] + ' בשעה ' + m[2]; }],
    [/^Saved\. Next session booked for (.+)\.$/, function (m) { return 'נשמר. הטיפול הבא נקבע ל-' + m[1] + '.'; }],
    [/^Heads up: (.+) is booked at (\S+) on (.+)\. Press save again to keep this time anyway\.$/, function (m) {
      return 'לתשומת לב: ל' + m[1] + ' כבר קבוע תור בשעה ' + m[2] + ' ב-' + m[3] + '. לחיצה נוספת על שמירה תקבע את השעה בכל זאת.';
    }],
    [/^Up (.+) on the month before$/, function (m) { return m[1] + ' יותר מהחודש הקודם'; }],
    [/^Down (.+) on the month before$/, function (m) { return m[1] + ' פחות מהחודש הקודם'; }],
    [/^Currency: (.+) \((\w+)\)\. Country code: \+(\d+)\. Correct\?$/, function (m) {
      return 'מטבע: ' + t(m[1] + ' (' + m[2] + ')') + '. קידומת מדינה: ' + ltr('+' + m[3]) + '. נכון?';
    }],
    [/^More for (.+)$/, function (m) { return 'עוד אפשרויות: ' + m[1]; }],
    [/^Call (.+)$/, function (m) { return 'חיוג אל ' + m[1]; }],
    [/^WhatsApp (.+)$/, function (m) { return 'וואטסאפ אל ' + m[1]; }],
    [/^Email (.+)$/, function (m) { return 'אימייל אל ' + m[1]; }],
    [/^Copy number of (.+)$/, function (m) { return 'העתקת המספר של ' + m[1]; }],
    [/^Money received in the last 12 months\. Best month: (.+), (.+)\.$/, function (m) { return 'כסף שהתקבל ב-12 החודשים האחרונים. החודש הטוב ביותר: ' + m[1] + ', ' + m[2] + '.'; }],
    [/^With (\d+), (.+) becomes (.+)$/, function (m) { return 'עם ' + m[1] + ', ' + ltr(m[2]) + ' הופך ל-' + ltr(m[3]); }],
    [/^(.+) becomes (.+)$/, function (m) { return ltr(m[1]) + ' הופך ל-' + ltr(m[2]); }]
  ];

  let lang = 'en';

  // t('Save') -> 'שמירה' in Hebrew; the text itself in English or when there is no wording for it.
  function t(text) {
    if (lang !== 'he') return text;
    const key = String(text).replace(/\s+/g, ' ').trim();
    if (key === '') return text;
    if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
    for (let i = 0; i < PATTERNS.length; i++) {
      const m = PATTERNS[i][0].exec(key);
      if (m) return PATTERNS[i][1](m);
    }
    return text;
  }

  // ---- the page --------------------------------------------------------------------------

  const ATTRS = ['aria-label', 'placeholder', 'title'];

  // true for text the owner typed, and for places that hold no wording
  function isTheirs(el, root) {
    for (let e = el; e && e !== root; e = e.parentElement) {
      const tag = e.tagName;
      if (tag === 'BDI' || tag === 'TEXTAREA' || tag === 'SCRIPT' || tag === 'STYLE') return true;
      if (e !== document.documentElement && e.hasAttribute('dir')) return true;
    }
    return false;
  }

  function textNode(node) {
    const before = node.nodeValue;
    if (!before || !/[A-Za-z]/.test(before) || isTheirs(node.parentElement, document.body)) return;
    const after = t(before);
    if (after === before) return;
    const lead = /^\s*/.exec(before)[0];
    const tail = /\s*$/.exec(before)[0];
    node.nodeValue = lead + after + tail;
  }

  function attributes(el) {
    for (let i = 0; i < ATTRS.length; i++) {
      const value = el.getAttribute(ATTRS[i]);
      if (value && /[A-Za-z]/.test(value)) {
        const after = t(value);
        if (after !== value) el.setAttribute(ATTRS[i], after);
      }
    }
  }

  function subtree(node) {
    if (node.nodeType === 3) { textNode(node); return; }
    if (node.nodeType !== 1) return;
    attributes(node);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) {
      if (walker.currentNode.nodeType === 3) textNode(walker.currentNode);
      else attributes(walker.currentNode);
    }
  }

  function read() { return L.core.storage.language(); }

  // start() is called once, before the app draws.
  function start() {
    lang = read();
    if (lang !== 'he') return;
    L.uiLocale = 'he';
    document.documentElement.lang = 'he';
    document.documentElement.dir = 'rtl';
    subtree(document.body);
    new MutationObserver(function (changes) {
      for (let i = 0; i < changes.length; i++) {
        const change = changes[i];
        if (change.type === 'characterData') textNode(change.target);
        else if (change.type === 'attributes') attributes(change.target);
        else for (let j = 0; j < change.addedNodes.length; j++) subtree(change.addedNodes[j]);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // choose('he' | 'en') keeps the choice and tells the caller to reload the page.
  function choose(next) {
    return L.core.storage.setLanguage(next);
  }

  L.i18n = {
    start: start,
    choose: choose,
    t: t,
    lang: function () { return lang; },
    hebrewTemplates: TEMPLATES
  };
})(window.Laser);
