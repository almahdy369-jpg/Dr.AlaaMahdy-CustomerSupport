# Dr. Alaa Mahdy — Customer Support & Auto-Reply

أتمتة خدمة العملاء لـ د. آلاء مهدي (صيدلانية، أخصائية تغذية إكلينيكية، كوتش) على فيسبوك وإنستجرام وواتساب، مبنية على n8n.

## المحتوى
| الملف/الفولدر | الوصف |
|---|---|
| `workflows/facebook-instagram-cs-bot.json` | رد آلي على ماسنجر وإنستجرام: استقبال، تصنيف بـ Gemini، رد، تصعيد للدكتورة |
| `workflows/whatsapp-cs-bot.json` | نفس المنطق على واتساب، مع ربط شيت العميلات وحالات الاشتراك وسياسات الإلغاء والتجميد |
| `workflows/telegram-hold-resume-controller.json` | أزرار تليجرام لإيقاف البوت مع عميلة واستئنافه |
| `workflows/error-handler.json` | تسجيل الأخطاء في شيت، وتنبيه تليجرام، وتقرير يومي بالإيميل |
| `simulator/index.html` | محاكي تجريبي للمسارات (شات بشكل كل منصة + نتائج الشيتات والأخطاء) |
| `brand/` | دليل الهوية، الكتالوج، والألوان والخطوط |
| `assets/logo.png` | اللوجو الأساسي |

## الإعدادات والأسرار
الـ workflows بتشاور على credentials بالاسم والـ ID بس، والقيم الفعلية محفوظة في n8n نفسه. محتاجة تتضاف يدوياً عند الاستيراد:
- Facebook Graph (App) — Meta App
- Google Sheets / Gmail OAuth2
- Google Gemini (PaLM) API
- Telegram Bot
- WhatsApp Business API

الشيتات المستخدمة: `Alaa Support Bot KB` (أوراق FAQ وServices وSettings وEscalations وBookings) و`Error Log`.

## الاستيراد
في n8n: Workflows ← Import from File ← اختاري الملف، وبعدين اربطي الـ credentials من جديد.

## ملاحظات معروفة
- الـ error routing في شيتات التصعيد والحجوزات لسه بيتراجع: `continueRegularOutput` معناه إن الفشل ممكن ما يظهرش في شيت الأخطاء. محتاجين نتأكد بتجربة قبل ما نعتمد عليه.
- فرع "urgent" في After Reply شرطه نفس شرط التصعيد العام، فالتنبيه بيتبعت لكل حالة مش بس العاجلة.
- الرد الثابت للصوت والفيديو فيه "يا جميلة"، وده بيخالف تعليمات الـ prompt.
