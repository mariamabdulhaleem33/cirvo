# مواصفة تعديل الـ Presence API — ميزة "الظهور داخل المكتب الافتراضي"

**للمطوّر:** الباك إند (Laravel)
**من:** فريق الفرونت إند
**التاريخ:** 2026-12-23
**الهدف:** إن مستخدمي المكتب الافتراضي يشوفوا بعض جوه الأوض (مين موجود، في أنهي أوضة، حالة المايك/الكاميرا) من غير ما نضيف سيرفر تالت.

---

## 1) الموجود حاليًا (متحقق منه بالتجربة على السيرفر المباشر)

| السلوك | الوضع الحالي | الدليل |
|---|---|---|
| `POST /api/v1/orgs/{org}/presence` (join/leave) | يعمل، يرجع `{heartbeat_seconds: 30, timeout_seconds: 90}` | ✅ |
| `GET /api/v1/orgs/{org}/presence` | يرجع `[{membership:{id,name,role}, since, presence, place}]` | ✅ |
| حقل `place` في الـ POST | **مقبول في الـ validation (200) لكن لا يُخزَّن ولا يُرجَع** — دائمًا `null` في الـ GET | ❌ |
| `since` | لا تتحدّث مع الـ heartbeat — ثابتة من أول join | ❌ |
| انتهاء الصلاحية (timeout) | **غير مُطبَّق عند القراءة**: سجلات بتاريخ 20-21 ديسمبر ما زالت تظهر `presence: "online"` رغم انقطاعها منذ أيام | ❌ |
| `GET /orgs/{org}/members` | admin فقط (403 لـ mentor/student) — الفرونت إند اتعامل مع ده، بس يُستحسن توثيقه | ⚠️ موثّق هنا فقط |

### إثبات قابل لإعادة التنفيذ (curl)

```bash
# 1) سجّل دخول أي حساب (mentor مثلًا) وخُد الـ session cookie
# 2) join مع place:
curl -X POST "https://<host>/api/v1/orgs/<ORG_ID>/presence" \
  -H "Content-Type: application/json" -H "X-XSRF-TOKEN: <token>" \
  -b "virtual-office-session=<session>" \
  -d '{"connection_id":"my-conn-01","action":"join","place":"meeting"}'
# ← 200 OK

# 3) اقرأ من حساب آخر:
curl "https://<host>/api/v1/orgs/<ORG_ID>/presence" -b "virtual-office-session=<session2>"
# ← place تظهر null دائمًا، وسجلات قديمة (زومبي) لا تختفي
```

---

## 2) المطلوب — الحد الأدنى (يفتح الميزة كاملة)

### أ. تخزين وإرجاع `place` (إلزامي)

- في `POST presence`: خزّن `place` (string, nullable, max:255) مع السجل.
- في `GET presence`: أرجِع `place` كما خُزِّن.
- الفرونت إند جاهز يستهلكه فورًا (بيبعت اسم الأوضة الحالية كل heartbeat).

### ب. تطبيق الـ timeout عند القراءة (إلزامي)

- أضِف `last_beat_at` يتحدّث مع كل heartbeat (join بنفس `connection_id`).
- في `GET presence`: استبعد السجلات اللي `last_beat_at` أقدم من `timeout_seconds` (90 ثانية).
- حاليًا السجلات الميتة بتتراكم للأبد.

### ج. (مستحسن) حقول حالة إضافية

لو حبيتم تفتحوا أكثر من "الأوضة"، الأفضل حقل JSON مرن:

```
POST body:  { connection_id, action, place?, state? }
GET entry:  { membership: {id, name, role}, since, last_beat_at, presence, place, state }
```

`state` (JSON object, nullable) — الفرونت إند هيبعت:

```json
{
  "x": 612,          // موقع اللاعب على الأرضية (وحدة الماب)
  "y": 520,
  "mic": true,       // حالة المايك
  "camera": false,
  "hand": false,     // رفع اليد
  "speaking": false  // بيتكلم فعلًا (مستوى صوت)
}
```

كده نقدر نظهر **الموقع الحقيقي وحالات الميديا** لكل شخص — كلها من نفس الـ endpoint الموجود.

### د. (مستحسن) تضمين avatar في membership

`membership: {id, name, role}` حاليًا — إضافة `user.avatar` (اللون على الأقل) توحّد الأفاتار بين الأجهزة.

---

## 3) مرحلة لاحقة (اختياري، ليس مطلوبًا الآن)

**Realtime بدل الـ polling:** قناة Reverb ‏`presence-office.{orgId}` تبث:
- `member.joined` / `member.left`
- `member.state.updated` (المكان/الميديا)

الفرونت إند حاليًا بيعمل poll كل 15 ثانية + heartbeat كل 30 — وهيفضل شغال كده، والـ realtime يضاف كتحسين بعدين من غير تغيير العقد.

> لو اتوفرت قناة realtime بحالة الميديا، ممكن كمان نبني عليها signaling لمكالمات WebRTC (صوت/صورة P2P) — مش مطلوب حاليًا.

---

## 4) ملاحظات الـ rate limiting

مع التفعيل الكامل كل مستخدم هيبعت:
- `POST presence` كل 30 ثانية (heartbeat)
- `GET presence` كل 15 ثانية

= 6 طلبات/دقيقة لكل مستخدم. لو فيه throttle على الـ API يتأكد إن السقف ≥ 120 طلب/دقيقة للمسارات دي.

---

## 5) معايير القبول (Definition of Done)

1. join بـ `place:"meeting"` → أي حساب تاني يقرأ `place:"meeting"` في خلال دورة polling واحدة.
2. heartbeat بيجدّد `last_beat_at`.
3. سجل بلا heartbeat لأكتر من 90 ثانية → لا يظهر في الـ GET.
4. `state` (لو اتنفذ) يرجع بنفس الشكل اللي اتبعت.
5. مفيش تغيير في صلاحيات الـ endpoint: متاح لكل أدوار الأورج (admin/mentor/student) زي ما هو.

---

## 6) حالة الفرونت إند

**جاهز ومربوط:**
- بيسجّل join عند فتح المكتب، heartbeat كل 30ث، leave عند الخروج ✅
- بيعرض كل الموجودين من الـ presence (اسم/دور/أوضة) لكل الأدوار ✅
- بيبعت `place` باسم الأوضة الحالية مع كل heartbeat ✅ (بينتظر التخزين عندكم)
- أول ما `place`/`state` يبتدوا يرجعوا، عرض مواقع وحالات الآخرين هيشتغل بتعديل بسيط عندنا (الكود مهيأ).
