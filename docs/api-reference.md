# مرجع الـ API الكامل — Virtual Office

> كل الـ endpoints (150) من الـ Postman collection، موسّعة بالأشكال الحقيقية المُتحقق منها live على السيرفر.
> آخر تحديث: 2026-12-23

## أساسيات عامة

| الموضوع | التفاصيل |
|---|---|
| **Base URL** | `https://web-production-80f2e45c.up.railway.app/api/v1` |
| **المصادقة** | Laravel Sanctum بكوكي سيشن — الأول `GET /sanctum/csrf-cookie` (خارج `/api/v1`)، وبعدين ابعت هيدر `X-XSRF-TOKEN` مع أي طلب معدّل (POST/PUT/PATCH/DELETE) |
| **هيدر Origin** | **إلزامي** — الباك إند بيرمي 500 على `POST /auth/login` لو غايب (المتصفحات بتبعته تلقائيًا) |
| **شكل النجاح** | `{ "data": … }` أو `{ "message": "…" }` |
| **شكل الخطأ** | `{ "message": "…", "errors": { "field": ["…"] } }` (422)، أو `{ "message": "…" }` (401/403/404) |
| **الـ IDs** | ULIDs (مثل `01ma0ktassz3p2zre2gvbgwtvq`) |
| **القوائم** | paginated بالشكل اللارافيلي: `data` + `links` + `meta` (`current_page`, `last_page`, `total`) |
| **الفلوس** | كل المبالغ في الفوترة **بالسنت** (48000 = $480) |
| **الأدوار** | `admin` / `mentor` / `student` جوه المؤسسة + `is_platform_admin` على مستوى المنصة (بدون عضوية) |

---

## المصادقة والحساب

*Authentication and account* — تسجيل الدخول (برقم الموبايل)، التحقق بخطوتين، استعادة كلمة المرور، الجلسات، والملف الشخصي.

### `POST` `/auth/login`
**Sign in with phone number and password**

**Request body:**

```json
{
  "phone": "{{phone}}",
  "password": "{{password}}"
}
```

> مُتحقق منه live ✅ — لو 2FA مفعّلة بيرجع `202` مع `code: "two_factor_required"` وبتكمّل على `/auth/login/verify`. لو الشركة لسه مستنية الموافقة بيرجع `403` مع `code: "organization_pending"`.

**Response (مُتحقق منه):**

```json
{
  "data": {
    "id": "01ma0ktb3kc131mwedwtny9z10",
    "name": "Org Admin",
    "phone": "+201000000001",
    "email": null,
    "is_platform_admin": false,
    "two_factor_enabled": false,
    "avatar": { "color": "#1aa5d3", "face": null, "skin": "#a86b43", "hair": "curly", "hair_color": "#2f4fa8" },
    "memberships": [
      {
        "id": "01ma0ktbdsf9zyv4g28p3qv5te",
        "role": "admin",
        "status": "active",
        "organization": {
          "id": "01ma0ktassz3p2zre2gvbgwtvq",
          "name": "Demo Academy",
          "slug": "demo-academy",
          "timezone": "Africa/Cairo",
          "status": "active",
          "min_attendance_percent": 80,
          "rules": { "idle_tracking": false, "breaks_allowed": true, "mentor_lateness_alerts": false, "recording_consent_notice": true, "two_factor_required": false },
          "settings": { "reports": { "send_time": "08:00", "weekly_day": 1 } }
        }
      }
    ],
    "support_access": []
  }
}
```

### `POST` `/auth/login/verify`
**Second sign-in step**

**Request body:**

```json
{
  "code": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "phone": "string",
    "email": "string",
    "is_platform_admin": true,
    "two_factor_enabled": true,
    "two_factor_required": true,
    "avatar": {
      "color": "string",
      "face": "string",
      "skin": "string",
      "hair": "string",
      "hair_color": "string"
    },
    "memberships": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "support_access": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "expires_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        }
      }
    ]
  }
}
```

### `POST` `/auth/login/code`
**Send a new SMS code for the sign-in in progress**

### `POST` `/auth/logout`
**Sign out of this browser**

### `POST` `/auth/password/code`
**Send a password-reset code by SMS**

> مُتحقق منه live ✅ — بيرجع `202` برسالة عامة (مش بيكشف لو الرقم موجود). الكود بيتبعت SMS وبيموت بعد 10 دقايق.

**Response (مُتحقق منه):**

```json
{ "message": "If the number belongs to an account, a code has been sent." }
```

### `POST` `/auth/password/reset`
**Set a new password with the SMS code**

**Request body:**

```json
{
  "code": "",
  "password": "{{password}}",
  "password_confirmation": "{{password}}"
}
```

> مُتحقق منه live ✅ — كود غلط/منتهي → `422` مع `errors.code`. نجاح → `200` وبيتحط SMS تأكيد.

**Response (مُتحقق منه):**

```json
{ "message": "Password updated. Sign in with the new password." }
```

### `POST` `/auth/register`
**Register a company**

**Request body:**

```json
{
  "company_name": "",
  "name": "",
  "phone": "{{phone}}",
  "password": "{{password}}",
  "student_count": "1-20",
  "password_confirmation": "{{password}}"
}
```

> مُتحقق منه live ✅ — `student_count` لازم تكون قيمة من: `1-20` / `21-50` / `51-100` / `201-500` / `500+`. الشركة بتتسجل بحالة `pending` ومحدش يقدر يدخل لحد ما أدمن المنصة يوافق.

**Response (مُتحقق منه):**

```json
{ "message": "Request sent. You can sign in once Probe Org is approved." }
```

### `GET` `/auth/sessions`
**The signed-in user's devices (active sessions)**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "ip_address": "string",
      "user_agent": "string",
      "last_active_at": "string",
      "current": true
    }
  ]
}
```

### `DELETE` `/auth/sessions`
**Sign out of every other device**

**Response 200:**

```json
{
  "data": {
    "revoked": 1
  }
}
```

### `DELETE` `/auth/sessions/{session}`
**Sign out one device**

### `GET` `/me`
**The signed-in user**

> أدمن المنصة بيرجع بـ `memberships: []` و `is_platform_admin: true`.

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "phone": "string",
    "email": "string",
    "is_platform_admin": true,
    "two_factor_enabled": true,
    "two_factor_required": true,
    "avatar": {
      "color": "string",
      "face": "string",
      "skin": "string",
      "hair": "string",
      "hair_color": "string"
    },
    "memberships": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "support_access": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "expires_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        }
      }
    ]
  }
}
```

### `PATCH` `/me`
**Change own security settings (e.g**

**Request body:**

```json
{
  "two_factor_enabled": true,
  "password": "{{password}}"
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "phone": "string",
    "email": "string",
    "is_platform_admin": true,
    "two_factor_enabled": true,
    "two_factor_required": true,
    "avatar": {
      "color": "string",
      "face": "string",
      "skin": "string",
      "hair": "string",
      "hair_color": "string"
    },
    "memberships": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "support_access": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "expires_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        }
      }
    ]
  }
}
```

### `PUT` `/me/avatar`
**Choose own avatar**

**Request body:**

```json
{
  "avatar": {
    "color": "#7e68ff",
    "face": "🐱",
    "skin": "#f6d7bf",
    "hair": "short",
    "hair_color": "#1f1a17"
  }
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "phone": "string",
    "email": "string",
    "is_platform_admin": true,
    "two_factor_enabled": true,
    "two_factor_required": true,
    "avatar": {
      "color": "string",
      "face": "string",
      "skin": "string",
      "hair": "string",
      "hair_color": "string"
    },
    "memberships": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "support_access": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "expires_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        }
      }
    ]
  }
}
```

### `GET` `/me/export`
**Personal data export**

**Response 200:**

```json
{
  "exported_at": "string",
  "profile": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "phone": "string",
    "email": "string",
    "status": "active",
    "phone_verified_at": "2026-12-20T09:00:00Z",
    "two_factor_enabled": true,
    "avatar": {
      "color": "string",
      "face": "string",
      "skin": "string",
      "hair": "string",
      "hair_color": "string"
    },
    "created_at": "2026-12-20T09:00:00Z"
  },
  "memberships": [
    {
      "organization": "string",
      "role": "admin",
      "status": "invited",
      "joined_at": "2026-12-20T09:00:00Z"
    }
  ],
  "attendance": [
    {
      "scheduled_start": "2026-12-20T09:00:00Z",
      "scheduled_end": "2026-12-20T09:00:00Z",
      "status": "on_time",
      "first_join_at": "2026-12-20T09:00:00Z",
      "last_leave_at": "2026-12-20T09:00:00Z",
      "counted_late_seconds": 1,
      "connected_seconds": 1,
      "disconnected_seconds": 1,
      "break_seconds": 1,
      "idle_seconds": 1,
      "audio_seconds": 1,
      "video_seconds": 1
    }
  ],
  "messages_sent": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "organization_id": "01m9xsevjn5gfw9r35zcdernxz",
      "conversation_id": "01m9xsevjn5gfw9r35zcdernxz",
      "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
      "body": "string",
      "created_at": "2026-12-20T09:00:00Z",
      "guest_id": "01m9xsevjn5gfw9r35zcdernxz"
    }
  ],
  "actions": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "organization_id": "01m9xsevjn5gfw9r35zcdernxz",
      "actor_user_id": "01m9xsevjn5gfw9r35zcdernxz",
      "action": "string",
      "target_type": "string",
      "target_id": "01m9xsevjn5gfw9r35zcdernxz",
      "before": [
        "string"
      ],
      "after": [
        "string"
      ],
      "reason": "string",
      "ip_address": "string",
      "user_agent": "string",
      "created_at": "2026-12-20T09:00:00Z"
    }
  ]
}
```

### `DELETE` `/me?`
**Deletes the account**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `password` | `—` | — |

**Response 200:**

```json
{
  "message": "string"
}
```

## الدعوات والروابط

*Invitations and links* — روابط الدخول (ضيف/دعوة/خاصة) — الاستعلام عنها وقبولها.

### `GET` `/links/{token}`
**Look up a link (guest, invitation, private or sign-in link) before **

**Response 200:**

```json
{
  "data": {
    "type": "private",
    "label": "string",
    "role": "admin",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "workspace_id": "01m9xsevjn5gfw9r35zcdernxz"
    },
    "requires_approval": true,
    "expires_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/links/{token}/code`
**Invitations only**

### `POST` `/links/{token}/accept`
**Use a link**

**Response 200:**

```json
{
  "data": {
    "type": "private",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "workspace_id": "01m9xsevjn5gfw9r35zcdernxz"
    }
  }
}
```

## المؤسسة والأعضاء والفرق

*Organization, members and teams* — إدارة المؤسسة، العضويات (الأدوار والحالات)، الفرق، ووصول الدعم.

### `GET` `/orgs/{organization}`
**The organization**

> مُتحقق منه live ✅ — `rules` و `settings` بيحملوا نفس مفاتيح السياسات (الباك بيعكسهم في بعض).

**Response (مُتحقق منه):**

```json
{
  "data": {
    "id": "01ma0ktassz3p2zre2gvbgwtvq",
    "name": "Demo Academy",
    "timezone": "Africa/Cairo",
    "status": "active",
    "min_attendance_percent": 80,
    "rules": { "idle_tracking": false, "breaks_allowed": true, "mentor_lateness_alerts": true, "recording_consent_notice": true, "two_factor_required": false },
    "settings": { "reports": { "send_time": "08:00", "weekly_day": 1 }, "min_attendance_percent": 80, "recording_retention_days": 30, "attendance_retention_days": 365 }
  }
}
```

### `PATCH` `/orgs/{organization}`
**Change the organization's name, timezone or settings (attendance mi**

**Request body:**

```json
{
  "name": "",
  "timezone": "",
  "settings": {
    "recording_retention_days": 1,
    "attendance_retention_days": 30,
    "min_attendance_percent": 1,
    "idle_tracking": true,
    "breaks_allowed": true,
    "mentor_lateness_alerts": true,
    "recording_consent_notice": true,
    "two_factor_required": true,
    "ai_transcripts": true
  }
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `GET` `/orgs/{organization}/members?`
**List members, filtered by role, status, team or a search text**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `role` | `—` | — |
| `status` | `—` | — |
| `search` | `—` | — |
| `team_id` | `—` | — |

> مُتحقق منه live ✅ — **admin فقط** (المنتور/الطالب بياخدوا 403). النتيجة paginated (`links` + `meta`).

**Response (مُتحقق منه):**

```json
{
  "data": [
    {
      "id": "01ma0ktbdsf9zyv4g28p3qv5te",
      "role": "admin",
      "status": "active",
      "user": { "id": "01ma0ktb3kc131mwedwtny9z10", "name": "Org Admin", "phone": "+201000000001", "avatar": { "color": "#1aa5d3" } },
      "teams": [],
      "last_seen_at": "2026-12-22T23:03:11+00:00",
      "created_at": "2026-12-16T23:43:19.000000Z"
    }
  ],
  "links": { "first": "…", "last": "…", "prev": null, "next": null },
  "meta": { "current_page": 1, "last_page": 1, "per_page": 15, "total": 10 }
}
```

### `POST` `/orgs/{organization}/members`
**Add a member by phone number with a role (admin, mentor, student)**

**Request body:**

```json
{
  "name": "",
  "phone": "{{phone}}",
  "role": "admin"
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "role": "admin",
    "status": "invited",
    "user": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "phone": "string",
      "avatar": {
        "color": "string",
        "face": "string",
        "skin": "string",
        "hair": "string",
        "hair_color": "string"
      }
    },
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "mentors": "string",
    "last_seen_at": "string",
    "sessions_revoked_at": "2026-12-20T09:00:00Z",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "slug": "string",
      "timezone": "string",
      "status": "active",
      "min_attendance_percent": 1,
      "rules": {
        "idle_tracking": true,
        "breaks_allowed": true,
        "mentor_lateness_alerts": true,
        "recording_consent_notice": true,
        "two_factor_required": true
      },
      "settings": {},
      "ai_transcripts_available": true,
      "created_at": "2026-12-20T09:00:00Z",
      "student_count": "string",
      "rejection_reason": "string",
      "contact": {
        "name": "string",
        "phone": "string"
      }
    },
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `GET` `/orgs/{organization}/members/{membership}`
**One membership with its user details**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "role": "admin",
    "status": "invited",
    "user": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "phone": "string",
      "avatar": {
        "color": "string",
        "face": "string",
        "skin": "string",
        "hair": "string",
        "hair_color": "string"
      }
    },
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "mentors": "string",
    "last_seen_at": "string",
    "sessions_revoked_at": "2026-12-20T09:00:00Z",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "slug": "string",
      "timezone": "string",
      "status": "active",
      "min_attendance_percent": 1,
      "rules": {
        "idle_tracking": true,
        "breaks_allowed": true,
        "mentor_lateness_alerts": true,
        "recording_consent_notice": true,
        "two_factor_required": true
      },
      "settings": {},
      "ai_transcripts_available": true,
      "created_at": "2026-12-20T09:00:00Z",
      "student_count": "string",
      "rejection_reason": "string",
      "contact": {
        "name": "string",
        "phone": "string"
      }
    },
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `PUT` `/orgs/{organization}/members/{membership}`
**Change a member's role or status (`active`, `suspended`, `deactivat**

**Request body:**

```json
{
  "role": "admin",
  "status": "active",
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "role": "admin",
    "status": "invited",
    "user": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "phone": "string",
      "avatar": {
        "color": "string",
        "face": "string",
        "skin": "string",
        "hair": "string",
        "hair_color": "string"
      }
    },
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "mentors": "string",
    "last_seen_at": "string",
    "sessions_revoked_at": "2026-12-20T09:00:00Z",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "slug": "string",
      "timezone": "string",
      "status": "active",
      "min_attendance_percent": 1,
      "rules": {
        "idle_tracking": true,
        "breaks_allowed": true,
        "mentor_lateness_alerts": true,
        "recording_consent_notice": true,
        "two_factor_required": true
      },
      "settings": {},
      "ai_transcripts_available": true,
      "created_at": "2026-12-20T09:00:00Z",
      "student_count": "string",
      "rejection_reason": "string",
      "contact": {
        "name": "string",
        "phone": "string"
      }
    },
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/orgs/{organization}/members/{membership}/revoke-sessions`
**Sign a member out of this organization on every device**

**Request body:**

```json
{
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "role": "admin",
    "status": "invited",
    "user": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "phone": "string",
      "avatar": {
        "color": "string",
        "face": "string",
        "skin": "string",
        "hair": "string",
        "hair_color": "string"
      }
    },
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "mentors": "string",
    "last_seen_at": "string",
    "sessions_revoked_at": "2026-12-20T09:00:00Z",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "slug": "string",
      "timezone": "string",
      "status": "active",
      "min_attendance_percent": 1,
      "rules": {
        "idle_tracking": true,
        "breaks_allowed": true,
        "mentor_lateness_alerts": true,
        "recording_consent_notice": true,
        "two_factor_required": true
      },
      "settings": {},
      "ai_transcripts_available": true,
      "created_at": "2026-12-20T09:00:00Z",
      "student_count": "string",
      "rejection_reason": "string",
      "contact": {
        "name": "string",
        "phone": "string"
      }
    },
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `GET` `/orgs/{organization}/mentorship`
**The mentor / student links of the caller**

**Response 200:**

```json
{
  "data": {
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "mentors": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "students": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ]
      }
    ]
  }
}
```

### `GET` `/orgs/{organization}/teams`
**List teams**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "members_count": 1,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "role": "admin",
          "status": "invited",
          "user": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "phone": "string",
            "avatar": {}
          },
          "teams": [
            {}
          ],
          "mentors": "string",
          "last_seen_at": "string",
          "sessions_revoked_at": "2026-12-20T09:00:00Z",
          "organization": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "slug": "string",
            "timezone": "string",
            "status": "active",
            "min_attendance_percent": 1,
            "rules": {},
            "settings": {},
            "ai_transcripts_available": true,
            "created_at": "2026-12-20T09:00:00Z",
            "student_count": "string",
            "rejection_reason": "string",
            "contact": {}
          },
          "created_at": "2026-12-20T09:00:00Z"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/teams`
**Create a team**

### `GET` `/orgs/{organization}/teams/{team}`
**One team with its members**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "members_count": 1,
    "members": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `PUT` `/orgs/{organization}/teams/{team}`
**Rename a team or replace its members**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "members_count": 1,
    "members": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `DELETE` `/orgs/{organization}/teams/{team}`
**Delete a team**

### `GET` `/orgs/{organization}/support-access`
**GET /orgs/{organization}/support-access**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "requested_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "reason": "string",
      "hours": 1,
      "status": "pending",
      "decided_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "decided_at": "2026-12-20T09:00:00Z",
      "expires_at": "2026-12-20T09:00:00Z",
      "revoked_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "revoked_at": "2026-12-20T09:00:00Z",
      "created_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/support-access/{supportAccessGrant}/approve`
**POST /orgs/{organization}/support-access/{supportAccessGrant}/approve**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "reason": "string",
    "hours": 1,
    "status": "pending",
    "decided_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "decided_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/orgs/{organization}/support-access/{supportAccessGrant}/deny`
**POST /orgs/{organization}/support-access/{supportAccessGrant}/deny**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "reason": "string",
    "hours": 1,
    "status": "pending",
    "decided_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "decided_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/orgs/{organization}/support-access/{supportAccessGrant}/revoke`
**POST /orgs/{organization}/support-access/{supportAccessGrant}/revoke**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "reason": "string",
    "hours": 1,
    "status": "pending",
    "decided_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "decided_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

## المكاتب والغرف

*Offices (workspaces) and rooms* — المكاتب الافتراضية وخرائطها وغرفها وإعدادات كل غرفة.

### `GET` `/orgs/{organization}/workspaces`
**List the organization's offices (workspaces)**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "map": {
        "width": 1,
        "height": 1,
        "spawn": {
          "x": 1,
          "y": 1
        },
        "obstacles": [
          {
            "x": 1,
            "y": 1,
            "w": 1,
            "h": 1
          }
        ],
        "theme": "string",
        "furniture": [
          {
            "kind": "string",
            "x": 1,
            "y": 1,
            "w": 1,
            "h": 1,
            "rotated": true,
            "solid": true
          }
        ]
      },
      "rooms": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "privacy": "public",
          "guests_allowed": true,
          "bounds": {
            "x": 1,
            "y": 1,
            "w": 1,
            "h": 1
          },
          "floor": "string",
          "microphone_allowed": true,
          "camera_allowed": true,
          "screen_share_allowed": true,
          "recording_allowed": true,
          "members": [
            {}
          ],
          "created_at": "2026-12-20T09:00:00Z"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z",
      "updated_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/workspaces`
**Create an office with its map (size, walls, spawn point, theme, fur**

**Request body:**

```json
{
  "name": "",
  "map": {
    "width": 10,
    "height": 10,
    "spawn": {
      "x": 0,
      "y": 0
    },
    "obstacles": [
      {
        "x": 0,
        "y": 0,
        "w": 1,
        "h": 1
      }
    ],
    "theme": "midnight",
    "furniture": [
      {
        "kind": "desk",
        "x": 0,
        "y": 0
      }
    ]
  }
}
```

### `GET` `/orgs/{organization}/workspaces/{workspace}`
**One office with its map and rooms (admins also get each room's memb**

> مُتحقق منه live ✅ — الغرف بحدودها (bounds) على الماب.

**Response (مُتحقق منه):**

```json
{
  "data": {
    "id": "…", "name": "Main Office", "map": { "…": "…" },
    "rooms": [
      {
        "id": "…", "name": "Meeting Room",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": { "x": 0, "y": 0, "w": 10, "h": 8 },
        "floor": "…",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": []
      }
    ]
  }
}
```

### `PUT` `/orgs/{organization}/workspaces/{workspace}`
**Rename an office or replace its map**

**Request body:**

```json
{
  "map": {
    "width": 10,
    "height": 10,
    "spawn": {
      "x": 0,
      "y": 0
    },
    "obstacles": [
      {
        "x": 0,
        "y": 0,
        "w": 1,
        "h": 1
      }
    ],
    "theme": "midnight",
    "furniture": [
      {
        "kind": "desk",
        "x": 0,
        "y": 0
      }
    ]
  }
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "map": {
      "width": 1,
      "height": 1,
      "spawn": {
        "x": 1,
        "y": 1
      },
      "obstacles": [
        {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        }
      ],
      "theme": "string",
      "furniture": [
        {
          "kind": "string",
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1,
          "rotated": true,
          "solid": true
        }
      ]
    },
    "rooms": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        },
        "floor": "string",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z",
    "updated_at": "2026-12-20T09:00:00Z"
  }
}
```

### `DELETE` `/orgs/{organization}/workspaces/{workspace}`
**Delete an office**

### `POST` `/orgs/{organization}/workspaces/{workspace}/rooms`
**Create a room inside an office**

### `PUT` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}`
**Change a room (same fields as create, all optional)**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "privacy": "public",
    "guests_allowed": true,
    "bounds": {
      "x": 1,
      "y": 1,
      "w": 1,
      "h": 1
    },
    "floor": "string",
    "microphone_allowed": true,
    "camera_allowed": true,
    "screen_share_allowed": true,
    "recording_allowed": true,
    "members": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `DELETE` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}`
**Delete a room**

## المكتب المباشر

*Live office: world, voice/video, meetings, presence* — الحضور اللحظي (presence)، توكنز الصوت/الصورة (LiveKit)، والتحكم في الميتنجز.

### `POST` `/guest/world-token`
**Guest version**

**Request body:**

```json
{
  "workspace_id": ""
}
```

**Response 200:**

```json
{
  "data": {
    "token": "string",
    "url": "string",
    "expires_at": "string",
    "workspace": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    }
  }
}
```

### `POST` `/orgs/{organization}/workspaces/{workspace}/world-token`
**Get a short-lived (120 s, single-use) token and URL to join the off**

**Response 200:**

```json
{
  "data": {
    "token": "string",
    "url": "string",
    "expires_at": "string"
  }
}
```

### `POST` `/guest/media-token`
**Guest version**

**Request body:**

```json
{
  "workspace_id": ""
}
```

**Response 200:**

```json
{
  "data": {
    "token": "string",
    "url": "string",
    "room": "string",
    "sources": [
      "string"
    ],
    "host": true,
    "expires_at": "string"
  }
}
```

### `POST` `/orgs/{organization}/workspaces/{workspace}/media-token`
**Get a LiveKit token for voice/video**

**Response 200:**

```json
{
  "data": {
    "token": "string",
    "url": "string",
    "room": "string",
    "sources": [
      "string"
    ],
    "host": true,
    "expires_at": "string"
  }
}
```

### `PUT` `/guest/meeting/hand`
**Guest version of raise / lower hand**

**Request body:**

```json
{
  "workspace_id": "",
  "room_id": "",
  "raised": true
}
```

### `POST` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/mute`
**Host control**

**Request body:**

```json
{
  "muted": true
}
```

**Response 200:**

```json
{
  "data": {
    "mute_all": true,
    "screen_share": true
  }
}
```

### `PUT` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/screen-share`
**Host control**

**Request body:**

```json
{
  "allowed": true
}
```

**Response 200:**

```json
{
  "data": {
    "mute_all": true,
    "screen_share": true
  }
}
```

### `POST` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hands`
**Host control**

**Request body:**

```json
{
  "identity": ""
}
```

### `PUT` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/meeting/hand`
**Raise or lower your own hand in a meeting room you may enter**

**Request body:**

```json
{
  "raised": true
}
```

### `GET` `/orgs/{organization}/presence`
**Who is connected right now, where (office, room) and their status**

> مُتحقق منه live ✅ — متاح لكل الأدوار. **ملاحظتين مهمتين**: `place` بيتقبل في الـ POST بس مش بيترجع هنا (دايمًا null)، والسجلات القديمة مش بتتنضف (الـ timeout مش مُطبَّق عند القراءة) — الاتنين مكتوبين في تذكرة للباك إند.

**Response (مُتحقق منه):**

```json
{
  "data": [
    {
      "membership": { "id": "01ma0ktc17zcc8jmnsc5t5gsr0", "name": "Mentor One", "role": "mentor" },
      "since": "2026-12-21T09:28:03+00:00",
      "presence": "online",
      "place": null
    }
  ]
}
```

### `POST` `/orgs/{organization}/presence`
**Report this browser's presence**

**Request body:**

```json
{
  "connection_id": "",
  "action": "join"
}
```

> مُتحقق منه live ✅ — `connection_id` لازم يكون حروف/أرقام/شرطات وبحد أدنى ~8 حروف (النقاط مرفوضة — UUID شغال). بيرجع إعدادات الـ heartbeat. حقل `place` بيتقبل بس مش بيترجع في الـ GET حاليًا.

**Response (مُتحقق منه):**

```json
{ "data": { "heartbeat_seconds": 30, "timeout_seconds": 90 } }
```

## الضيوف وروابط الوصول

*Guests and access links* — إنشاء روابط الوصول، وإدارة الضيوف المنتظرين (قبول/رفض)، وشات الضيف.

### `GET` `/orgs/{organization}/access-links?`
**List access links (optionally one `type`)**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `type` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "type": "private",
      "label": "string",
      "role": "admin",
      "phone": "string",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "room": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "workspace_id": "01m9xsevjn5gfw9r35zcdernxz"
      },
      "permissions": {
        "microphone": true,
        "camera": true,
        "screen_share": true,
        "chat": true
      },
      "requires_approval": true,
      "max_uses": 1,
      "uses_count": 1,
      "status": "revoked",
      "expires_at": "2026-12-20T09:00:00Z",
      "revoked_at": "2026-12-20T09:00:00Z",
      "created_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/access-links`
**Create a link**

**Request body:**

```json
{
  "type": "private"
}
```

### `DELETE` `/orgs/{organization}/access-links/{accessLink}`
**Revoke a link**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "type": "private",
    "label": "string",
    "role": "admin",
    "phone": "string",
    "user": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "workspace_id": "01m9xsevjn5gfw9r35zcdernxz"
    },
    "permissions": {
      "microphone": true,
      "camera": true,
      "screen_share": true,
      "chat": true
    },
    "requires_approval": true,
    "max_uses": 1,
    "uses_count": 1,
    "status": "revoked",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `GET` `/guest`
**The guest's own state**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "display_name": "string",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "status": "waiting",
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "workspace_id": "01m9xsevjn5gfw9r35zcdernxz"
    },
    "permissions": {
      "microphone": true,
      "camera": true,
      "screen_share": true,
      "chat": true
    },
    "expires_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/guest/leave`
**Leave (ends the guest session)**

### `GET` `/orgs/{organization}/guests`
**Guests waiting to be let in, oldest first**

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/orgs/{organization}/guests/{guest}/admit`
**Let a waiting guest in**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "display_name": "string",
    "status": "waiting",
    "link": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "label": "string"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "created_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z"
  }
}
```

### `POST` `/orgs/{organization}/guests/{guest}/deny`
**Refuse a waiting guest**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "display_name": "string",
    "status": "waiting",
    "link": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "label": "string"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "created_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z"
  }
}
```

### `GET` `/guest/rooms/{room}/messages?`
**Messages of the room chat (when the guest's link allows chat)**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `after` | `—` | — |
| `before` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/guest/rooms/{room}/messages`
**Send a message to the room chat**

**Request body:**

```json
{
  "body": ""
}
```

## الجداول والجلسات

*Schedules and sessions* — جداول الأعضاء والفرق، الاستثناءات (إجازات)، والجلسات المجدولة.

### `GET` `/orgs/{organization}/schedules?`
**List schedules (filter by member, team or name)**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `membership_id` | `—` | — |
| `team_id` | `—` | — |
| `search` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "kind": "weekly",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "team": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "members_count": 1,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "role": "admin",
            "status": "invited",
            "user": {},
            "teams": [],
            "mentors": "string",
            "last_seen_at": "string",
            "sessions_revoked_at": "2026-12-20T09:00:00Z",
            "organization": {},
            "created_at": "2026-12-20T09:00:00Z"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      },
      "room": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        },
        "floor": "string",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      },
      "days": [
        1
      ],
      "starts_on": "string",
      "ends_on": "string",
      "start_time": "string",
      "end_time": "string",
      "timezone": "string",
      "grace_minutes": 1,
      "min_attendance_minutes": 1,
      "break_minutes": 1,
      "breaks": [
        {
          "start": "string",
          "end": "string"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z",
      "updated_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/schedules`
**Create a schedule for a member or a team**

**Request body:**

```json
{
  "kind": "weekly",
  "name": "",
  "starts_on": "2026-12-20",
  "start_time": "",
  "end_time": ""
}
```

### `GET` `/orgs/{organization}/schedules/{schedule}`
**One schedule**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "kind": "weekly",
    "membership": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "role": "admin",
      "status": "invited",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "phone": "string",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "teams": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "mentors": "string",
      "last_seen_at": "string",
      "sessions_revoked_at": "2026-12-20T09:00:00Z",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "status": "active",
        "min_attendance_percent": 1,
        "rules": {
          "idle_tracking": true,
          "breaks_allowed": true,
          "mentor_lateness_alerts": true,
          "recording_consent_notice": true,
          "two_factor_required": true
        },
        "settings": {},
        "ai_transcripts_available": true,
        "created_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string",
        "contact": {
          "name": "string",
          "phone": "string"
        }
      },
      "created_at": "2026-12-20T09:00:00Z"
    },
    "team": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "members_count": 1,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "role": "admin",
          "status": "invited",
          "user": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "phone": "string",
            "avatar": {}
          },
          "teams": [
            {}
          ],
          "mentors": "string",
          "last_seen_at": "string",
          "sessions_revoked_at": "2026-12-20T09:00:00Z",
          "organization": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "slug": "string",
            "timezone": "string",
            "status": "active",
            "min_attendance_percent": 1,
            "rules": {},
            "settings": {},
            "ai_transcripts_available": true,
            "created_at": "2026-12-20T09:00:00Z",
            "student_count": "string",
            "rejection_reason": "string",
            "contact": {}
          },
          "created_at": "2026-12-20T09:00:00Z"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "privacy": "public",
      "guests_allowed": true,
      "bounds": {
        "x": 1,
        "y": 1,
        "w": 1,
        "h": 1
      },
      "floor": "string",
      "microphone_allowed": true,
      "camera_allowed": true,
      "screen_share_allowed": true,
      "recording_allowed": true,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    },
    "days": [
      1
    ],
    "starts_on": "string",
    "ends_on": "string",
    "start_time": "string",
    "end_time": "string",
    "timezone": "string",
    "grace_minutes": 1,
    "min_attendance_minutes": 1,
    "break_minutes": 1,
    "breaks": [
      {
        "start": "string",
        "end": "string"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z",
    "updated_at": "2026-12-20T09:00:00Z"
  }
}
```

### `PUT` `/orgs/{organization}/schedules/{schedule}`
**Change a schedule; future sessions are regenerated**

**Request body:**

```json
{
  "name": "",
  "days": [
    1
  ],
  "starts_on": "2026-12-20",
  "ends_on": "2026-12-20",
  "start_time": "",
  "end_time": "",
  "timezone": "",
  "grace_minutes": 0,
  "min_attendance_minutes": 1,
  "break_minutes": 0,
  "breaks": [
    {
      "start": "",
      "end": ""
    }
  ],
  "room_id": "",
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "kind": "weekly",
    "membership": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "role": "admin",
      "status": "invited",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "phone": "string",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "teams": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "mentors": "string",
      "last_seen_at": "string",
      "sessions_revoked_at": "2026-12-20T09:00:00Z",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "status": "active",
        "min_attendance_percent": 1,
        "rules": {
          "idle_tracking": true,
          "breaks_allowed": true,
          "mentor_lateness_alerts": true,
          "recording_consent_notice": true,
          "two_factor_required": true
        },
        "settings": {},
        "ai_transcripts_available": true,
        "created_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string",
        "contact": {
          "name": "string",
          "phone": "string"
        }
      },
      "created_at": "2026-12-20T09:00:00Z"
    },
    "team": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "members_count": 1,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "role": "admin",
          "status": "invited",
          "user": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "phone": "string",
            "avatar": {}
          },
          "teams": [
            {}
          ],
          "mentors": "string",
          "last_seen_at": "string",
          "sessions_revoked_at": "2026-12-20T09:00:00Z",
          "organization": {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string",
            "slug": "string",
            "timezone": "string",
            "status": "active",
            "min_attendance_percent": 1,
            "rules": {},
            "settings": {},
            "ai_transcripts_available": true,
            "created_at": "2026-12-20T09:00:00Z",
            "student_count": "string",
            "rejection_reason": "string",
            "contact": {}
          },
          "created_at": "2026-12-20T09:00:00Z"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "privacy": "public",
      "guests_allowed": true,
      "bounds": {
        "x": 1,
        "y": 1,
        "w": 1,
        "h": 1
      },
      "floor": "string",
      "microphone_allowed": true,
      "camera_allowed": true,
      "screen_share_allowed": true,
      "recording_allowed": true,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    },
    "days": [
      1
    ],
    "starts_on": "string",
    "ends_on": "string",
    "start_time": "string",
    "end_time": "string",
    "timezone": "string",
    "grace_minutes": 1,
    "min_attendance_minutes": 1,
    "break_minutes": 1,
    "breaks": [
      {
        "start": "string",
        "end": "string"
      }
    ],
    "created_at": "2026-12-20T09:00:00Z",
    "updated_at": "2026-12-20T09:00:00Z"
  }
}
```

### `DELETE` `/orgs/{organization}/schedules/{schedule}`
**End a schedule**

### `GET` `/orgs/{organization}/schedule-exceptions?`
**List exceptions (leave, absence, holidays) in a date range**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `from` | `—` | — |
| `to` | `—` | — |
| `membership_id` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "kind": "holiday",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "starts_on": "string",
      "ends_on": "string",
      "reason": "string",
      "created_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/orgs/{organization}/schedule-exceptions`
**Add an exception**

**Request body:**

```json
{
  "kind": "holiday",
  "starts_on": "2026-12-20",
  "ends_on": "2026-12-20"
}
```

### `DELETE` `/orgs/{organization}/schedule-exceptions/{scheduleException}`
**Remove an exception**

### `GET` `/orgs/{organization}/scheduled-sessions?`
**Expected sessions in a date range**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `from` | `—` | — |
| `to` | `—` | — |
| `membership_id` | `—` | — |
| `team_id` | `—` | — |
| `state` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "schedule_id": "01m9xsevjn5gfw9r35zcdernxz",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "room": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        },
        "floor": "string",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      },
      "local_date": "string",
      "starts_at": "2026-12-20T09:00:00Z",
      "ends_at": "2026-12-20T09:00:00Z",
      "timezone": "string",
      "policy": {},
      "state": "scheduled",
      "exception_id": "01m9xsevjn5gfw9r35zcdernxz",
      "recordings": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_name": "string",
          "started_by": {
            "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          },
          "status": "recording",
          "started_at": "string",
          "ended_at": "string",
          "size_bytes": 1,
          "duration_seconds": 1,
          "upload_status": "pending",
          "upload_attempts": 1,
          "upload_progress": 1,
          "next_attempt_at": "string",
          "last_error": "string",
          "stop_reason": "string",
          "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
          "drive_url": "string",
          "uploaded_at": "string",
          "transcript_status": "string",
          "transcript_error": "string",
          "transcribed_at": "string",
          "transcript": "string"
        }
      ]
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `GET` `/orgs/{organization}/scheduled-sessions/{scheduledSession}`
**One session with its room and recordings**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "schedule_id": "01m9xsevjn5gfw9r35zcdernxz",
    "membership": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "role": "admin",
      "status": "invited",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "phone": "string",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "teams": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "mentors": "string",
      "last_seen_at": "string",
      "sessions_revoked_at": "2026-12-20T09:00:00Z",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "status": "active",
        "min_attendance_percent": 1,
        "rules": {
          "idle_tracking": true,
          "breaks_allowed": true,
          "mentor_lateness_alerts": true,
          "recording_consent_notice": true,
          "two_factor_required": true
        },
        "settings": {},
        "ai_transcripts_available": true,
        "created_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string",
        "contact": {
          "name": "string",
          "phone": "string"
        }
      },
      "created_at": "2026-12-20T09:00:00Z"
    },
    "room": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "privacy": "public",
      "guests_allowed": true,
      "bounds": {
        "x": 1,
        "y": 1,
        "w": 1,
        "h": 1
      },
      "floor": "string",
      "microphone_allowed": true,
      "camera_allowed": true,
      "screen_share_allowed": true,
      "recording_allowed": true,
      "members": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "created_at": "2026-12-20T09:00:00Z"
    },
    "local_date": "string",
    "starts_at": "2026-12-20T09:00:00Z",
    "ends_at": "2026-12-20T09:00:00Z",
    "timezone": "string",
    "policy": {},
    "state": "scheduled",
    "exception_id": "01m9xsevjn5gfw9r35zcdernxz",
    "recordings": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
        "room_id": "01m9xsevjn5gfw9r35zcdernxz",
        "room_name": "string",
        "started_by": {
          "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        },
        "status": "recording",
        "started_at": "string",
        "ended_at": "string",
        "size_bytes": 1,
        "duration_seconds": 1,
        "upload_status": "pending",
        "upload_attempts": 1,
        "upload_progress": 1,
        "next_attempt_at": "string",
        "last_error": "string",
        "stop_reason": "string",
        "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
        "drive_url": "string",
        "uploaded_at": "string",
        "transcript_status": "string",
        "transcript_error": "string",
        "transcribed_at": "string",
        "transcript": "string"
      }
    ]
  }
}
```

## الحضور والتقارير

*Attendance and reports* — سجلات الحضور بالتفصيل، ملخصات، لوحة الأرقام، وتصدير CSV.

### `GET` `/orgs/{organization}/attendance`
**Per-session attendance detail for a date range (up to 62 days)**

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `GET` `/orgs/{organization}/attendance/dashboard`
**Dashboard numbers for a date range**

**Response 200:**

```json
{
  "data": {
    "from": "string",
    "to": "string",
    "totals": [
      "string"
    ],
    "teams": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      }
    ],
    "days": [
      {
        "date": "string"
      }
    ]
  }
}
```

### `GET` `/orgs/{organization}/attendance/summary?`
**Per-member totals; `period` = `day` / `week` / `month` adds a trend**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `period` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `GET` `/orgs/{organization}/attendance/export`
**Download the per-session detail as a CSV file (times in each sessio**

### `GET` `/orgs/{organization}/attendance/{attendanceSession}`
**One attendance record**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "scheduled_session": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "schedule_id": "01m9xsevjn5gfw9r35zcdernxz",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "room": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        },
        "floor": "string",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      },
      "local_date": "string",
      "starts_at": "2026-12-20T09:00:00Z",
      "ends_at": "2026-12-20T09:00:00Z",
      "timezone": "string",
      "policy": {},
      "state": "scheduled",
      "exception_id": "01m9xsevjn5gfw9r35zcdernxz",
      "recordings": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_name": "string",
          "started_by": {
            "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          },
          "status": "recording",
          "started_at": "string",
          "ended_at": "string",
          "size_bytes": 1,
          "duration_seconds": 1,
          "upload_status": "pending",
          "upload_attempts": 1,
          "upload_progress": 1,
          "next_attempt_at": "string",
          "last_error": "string",
          "stop_reason": "string",
          "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
          "drive_url": "string",
          "uploaded_at": "string",
          "transcript_status": "string",
          "transcript_error": "string",
          "transcribed_at": "string",
          "transcript": "string"
        }
      ]
    },
    "membership": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "role": "admin",
      "status": "invited",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "phone": "string",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "teams": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "mentors": "string",
      "last_seen_at": "string",
      "sessions_revoked_at": "2026-12-20T09:00:00Z",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "status": "active",
        "min_attendance_percent": 1,
        "rules": {
          "idle_tracking": true,
          "breaks_allowed": true,
          "mentor_lateness_alerts": true,
          "recording_consent_notice": true,
          "two_factor_required": true
        },
        "settings": {},
        "ai_transcripts_available": true,
        "created_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string",
        "contact": {
          "name": "string",
          "phone": "string"
        }
      },
      "created_at": "2026-12-20T09:00:00Z"
    },
    "status": "on_time",
    "counted_late_seconds": 1,
    "calculated_status": "on_time",
    "calculated_counted_late_seconds": 1,
    "raw_late_seconds": 1,
    "first_join_at": "2026-12-20T09:00:00Z",
    "last_leave_at": "2026-12-20T09:00:00Z",
    "connected_seconds": 1,
    "disconnected_seconds": 1,
    "break_seconds": 1,
    "idle_seconds": 1,
    "audio_seconds": 1,
    "video_seconds": 1,
    "early_leave_seconds": 1,
    "disconnect_count": 1,
    "finalized_at": "2026-12-20T09:00:00Z",
    "corrected": true,
    "corrections": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "status": "on_time",
        "counted_late_seconds": 1,
        "reason": "string",
        "before": {},
        "corrected_by": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "events": "string"
  }
}
```

### `POST` `/orgs/{organization}/attendance/{attendanceSession}/corrections`
**Correct an attendance record by hand (status and optionally lateness)**

**Request body:**

```json
{
  "status": "on_time",
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "scheduled_session": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "schedule_id": "01m9xsevjn5gfw9r35zcdernxz",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "role": "admin",
        "status": "invited",
        "user": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "phone": "string",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "teams": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "mentors": "string",
        "last_seen_at": "string",
        "sessions_revoked_at": "2026-12-20T09:00:00Z",
        "organization": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "slug": "string",
          "timezone": "string",
          "status": "active",
          "min_attendance_percent": 1,
          "rules": {
            "idle_tracking": true,
            "breaks_allowed": true,
            "mentor_lateness_alerts": true,
            "recording_consent_notice": true,
            "two_factor_required": true
          },
          "settings": {},
          "ai_transcripts_available": true,
          "created_at": "2026-12-20T09:00:00Z",
          "student_count": "string",
          "rejection_reason": "string",
          "contact": {
            "name": "string",
            "phone": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "room": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "privacy": "public",
        "guests_allowed": true,
        "bounds": {
          "x": 1,
          "y": 1,
          "w": 1,
          "h": 1
        },
        "floor": "string",
        "microphone_allowed": true,
        "camera_allowed": true,
        "screen_share_allowed": true,
        "recording_allowed": true,
        "members": [
          {
            "id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          }
        ],
        "created_at": "2026-12-20T09:00:00Z"
      },
      "local_date": "string",
      "starts_at": "2026-12-20T09:00:00Z",
      "ends_at": "2026-12-20T09:00:00Z",
      "timezone": "string",
      "policy": {},
      "state": "scheduled",
      "exception_id": "01m9xsevjn5gfw9r35zcdernxz",
      "recordings": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_id": "01m9xsevjn5gfw9r35zcdernxz",
          "room_name": "string",
          "started_by": {
            "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
            "name": "string"
          },
          "status": "recording",
          "started_at": "string",
          "ended_at": "string",
          "size_bytes": 1,
          "duration_seconds": 1,
          "upload_status": "pending",
          "upload_attempts": 1,
          "upload_progress": 1,
          "next_attempt_at": "string",
          "last_error": "string",
          "stop_reason": "string",
          "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
          "drive_url": "string",
          "uploaded_at": "string",
          "transcript_status": "string",
          "transcript_error": "string",
          "transcribed_at": "string",
          "transcript": "string"
        }
      ]
    },
    "membership": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "role": "admin",
      "status": "invited",
      "user": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "phone": "string",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "teams": [
        {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        }
      ],
      "mentors": "string",
      "last_seen_at": "string",
      "sessions_revoked_at": "2026-12-20T09:00:00Z",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "status": "active",
        "min_attendance_percent": 1,
        "rules": {
          "idle_tracking": true,
          "breaks_allowed": true,
          "mentor_lateness_alerts": true,
          "recording_consent_notice": true,
          "two_factor_required": true
        },
        "settings": {},
        "ai_transcripts_available": true,
        "created_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string",
        "contact": {
          "name": "string",
          "phone": "string"
        }
      },
      "created_at": "2026-12-20T09:00:00Z"
    },
    "status": "on_time",
    "counted_late_seconds": 1,
    "calculated_status": "on_time",
    "calculated_counted_late_seconds": 1,
    "raw_late_seconds": 1,
    "first_join_at": "2026-12-20T09:00:00Z",
    "last_leave_at": "2026-12-20T09:00:00Z",
    "connected_seconds": 1,
    "disconnected_seconds": 1,
    "break_seconds": 1,
    "idle_seconds": 1,
    "audio_seconds": 1,
    "video_seconds": 1,
    "early_leave_seconds": 1,
    "disconnect_count": 1,
    "finalized_at": "2026-12-20T09:00:00Z",
    "corrected": true,
    "corrections": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "status": "on_time",
        "counted_late_seconds": 1,
        "reason": "string",
        "before": {},
        "corrected_by": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string"
        },
        "created_at": "2026-12-20T09:00:00Z"
      }
    ],
    "events": "string"
  }
}
```

### `GET` `/orgs/{organization}/correction-requests?`
**Attendance review requests**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `status` | `—` | — |
| `attendance_session_id` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/orgs/{organization}/correction-requests`
**Ask an admin to review one of your attendance records, with a reason**

**Request body:**

```json
{
  "attendance_session_id": "",
  "reason": ""
}
```

### `POST` `/orgs/{organization}/correction-requests/{correctionRequest}/dismiss`
**Close a review request without a correction (with a reason)**

**Request body:**

```json
{
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "kind": "review",
    "status": "pending",
    "reason": "string",
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string",
      "role": "admin"
    },
    "attendance": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "membership": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "schedule_name": "string",
      "local_date": "string",
      "starts_at": "2026-12-20T09:00:00Z",
      "ends_at": "2026-12-20T09:00:00Z",
      "timezone": "string",
      "status": "on_time"
    },
    "created_at": "2026-12-20T09:00:00Z",
    "resolved_at": "2026-12-20T09:00:00Z"
  }
}
```

### `DELETE` `/orgs/{organization}/attendance/history`
**Delete sessions that ended more than a year ago, with their attenda**

**Response 200:**

```json
{
  "data": {
    "sessions": 1,
    "presence": 1,
    "events": 1,
    "before": "string"
  }
}
```

### `GET` `/orgs/{organization}/report-settings`
**When report emails are sent (daily time, weekly day)**

**Response 200:**

```json
{
  "data": {
    "send_time": "string",
    "weekly_day": 1
  }
}
```

### `PUT` `/orgs/{organization}/report-settings`
**Change when report emails are sent**

**Request body:**

```json
{
  "send_time": "",
  "weekly_day": 1
}
```

**Response 200:**

```json
{
  "data": {
    "send_time": "string",
    "weekly_day": 1
  }
}
```

### `GET` `/orgs/{organization}/report-recipients`
**Who receives the report and alert emails**

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/orgs/{organization}/report-recipients`
**Add a recipient**

### `PUT` `/orgs/{organization}/report-recipients/{reportRecipient}`
**Change a recipient (same fields as create, all optional)**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "daily_summary": true,
    "weekly_summary": true,
    "alerts": true
  }
}
```

### `DELETE` `/orgs/{organization}/report-recipients/{reportRecipient}`
**Remove a recipient**

### `GET` `/orgs/{organization}/report-deliveries?`
**History of sent report emails and their status**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `kind` | `—` | — |
| `status` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `GET` `/orgs/{organization}/audit-logs?`
**The organization's audit trail (who did what, when), with filters**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `action` | `—` | — |
| `target_type` | `—` | — |
| `target_id` | `—` | — |
| `actor_user_id` | `—` | — |
| `from` | `—` | — |
| `to` | `—` | — |

> مُتحقق منه live ✅ — سجل إضافة فقط.

**Response (مُتحقق منه):**

```json
{
  "data": [
    {
      "id": "…", "action": "member.role_changed",
      "actor": { "id": "…", "name": "Org Admin" },
      "target_type": "membership", "target_id": "…",
      "before": { "…": "…" }, "after": { "…": "…" },
      "reason": null, "ip_address": "…",
      "created_at": "…"
    }
  ]
}
```

## الرسائل والإشعارات

*Messages and notifications* — المحادثات (عامة/مباشرة)، الرسائل، وإشعارات المستخدم.

### `GET` `/orgs/{organization}/conversations`
**The caller's conversations (direct messages and channels) with unre**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "kind": "general",
      "name": "string",
      "team_id": "01m9xsevjn5gfw9r35zcdernxz",
      "room_id": "01m9xsevjn5gfw9r35zcdernxz",
      "other": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "role": "admin",
        "avatar": {
          "color": "string",
          "face": "string",
          "skin": "string",
          "hair": "string",
          "hair_color": "string"
        }
      },
      "last_message": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "body": "string",
        "sender": {
          "id": "01m9xsevjn5gfw9r35zcdernxz",
          "name": "string",
          "role": "admin",
          "avatar": {
            "color": "string",
            "face": "string",
            "skin": "string",
            "hair": "string",
            "hair_color": "string"
          }
        },
        "created_at": "2026-12-20T09:00:00Z"
      },
      "unread_count": 1,
      "last_message_at": "2026-12-20T09:00:00Z"
    }
  ]
}
```

### `POST` `/orgs/{organization}/conversations`
**Open (or create) the direct conversation with another active member**

**Request body:**

```json
{
  "membership_id": ""
}
```

**Response 200:**

```json
{
  "data": {}
}
```

### `GET` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/conversation`
**The chat conversation of an office room the member may enter**

**Response 200:**

```json
{
  "data": {}
}
```

### `GET` `/orgs/{organization}/conversations/{conversation}/messages?`
**Messages of a conversation (page with `before` / `after`)**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `after` | `—` | — |
| `before` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/orgs/{organization}/conversations/{conversation}/messages`
**Send a message**

**Request body:**

```json
{
  "body": ""
}
```

### `GET` `/orgs/{organization}/notifications`
**The latest 30 notifications, newest first, and the unread count**

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "type": "string",
      "subject_id": "01m9xsevjn5gfw9r35zcdernxz",
      "data": {},
      "read_at": "string",
      "created_at": "string"
    }
  ],
  "meta": {
    "unread": 1
  }
}
```

### `POST` `/orgs/{organization}/notifications/read`
**Mark the given notifications read, or all when `ids` is omitted**

**Request body:**

```json
{
  "ids": [
    1
  ]
}
```

**Response 200:**

```json
{
  "data": {
    "unread": 0
  }
}
```

## التسجيلات وتكامل جوجل

*Recordings and Google integrations* — تسجيلات الجلسات، وربط Google Drive/Calendar.

### `POST` `/orgs/{organization}/workspaces/{workspace}/rooms/{room}/recordings`
**Start recording a meeting room (Google Drive must be connected)**

**Request body:**

```json
{
  "consent": "yes"
}
```

### `GET` `/orgs/{organization}/recordings?`
**List recordings (admins**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `workspace_id` | `—` | — |
| `room_id` | `—` | — |
| `status` | `—` | — |
| `upload_status` | `—` | — |
| `from` | `—` | Started on or after this local date (organization timezone). |
| `to` | `—` | Started on or before this local date (organization timezone). |
| `search` | `—` | Words in the room name or the transcript (searchable transcripts, SRS 2.3). |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
      "room_id": "01m9xsevjn5gfw9r35zcdernxz",
      "room_name": "string",
      "started_by": {
        "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "status": "recording",
      "started_at": "string",
      "ended_at": "string",
      "size_bytes": 1,
      "duration_seconds": 1,
      "upload_status": "pending",
      "upload_attempts": 1,
      "upload_progress": 1,
      "next_attempt_at": "string",
      "last_error": "string",
      "stop_reason": "string",
      "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
      "drive_url": "string",
      "uploaded_at": "string",
      "transcript_status": "string",
      "transcript_error": "string",
      "transcribed_at": "string",
      "transcript": "string"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `GET` `/orgs/{organization}/recordings/{recording}`
**One recording with its status, upload status and Drive link**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_name": "string",
    "started_by": {
      "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "status": "recording",
    "started_at": "string",
    "ended_at": "string",
    "size_bytes": 1,
    "duration_seconds": 1,
    "upload_status": "pending",
    "upload_attempts": 1,
    "upload_progress": 1,
    "next_attempt_at": "string",
    "last_error": "string",
    "stop_reason": "string",
    "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
    "drive_url": "string",
    "uploaded_at": "string",
    "transcript_status": "string",
    "transcript_error": "string",
    "transcribed_at": "string",
    "transcript": "string"
  }
}
```

### `DELETE` `/orgs/{organization}/recordings/{recording}`
**Delete a finished recording here and from Drive**

### `POST` `/orgs/{organization}/recordings/{recording}/stop`
**Stop a running recording; it is then uploaded to Drive automatically**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_name": "string",
    "started_by": {
      "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "status": "recording",
    "started_at": "string",
    "ended_at": "string",
    "size_bytes": 1,
    "duration_seconds": 1,
    "upload_status": "pending",
    "upload_attempts": 1,
    "upload_progress": 1,
    "next_attempt_at": "string",
    "last_error": "string",
    "stop_reason": "string",
    "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
    "drive_url": "string",
    "uploaded_at": "string",
    "transcript_status": "string",
    "transcript_error": "string",
    "transcribed_at": "string",
    "transcript": "string"
  }
}
```

### `POST` `/orgs/{organization}/recordings/{recording}/retry`
**Retry a failed Drive upload (never creates duplicates)**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "workspace_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_id": "01m9xsevjn5gfw9r35zcdernxz",
    "room_name": "string",
    "started_by": {
      "membership_id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "status": "recording",
    "started_at": "string",
    "ended_at": "string",
    "size_bytes": 1,
    "duration_seconds": 1,
    "upload_status": "pending",
    "upload_attempts": 1,
    "upload_progress": 1,
    "next_attempt_at": "string",
    "last_error": "string",
    "stop_reason": "string",
    "drive_file_id": "01m9xsevjn5gfw9r35zcdernxz",
    "drive_url": "string",
    "uploaded_at": "string",
    "transcript_status": "string",
    "transcript_error": "string",
    "transcribed_at": "string",
    "transcript": "string"
  }
}
```

### `GET` `/drive/callback?`
**Google returns here after consent; it redirects the browser back to**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `code` | `—` | — |

### `GET` `/orgs/{organization}/drive`
**The organization's Google Drive connection**

**Response 200:**

```json
{
  "data": {
    "state": "connected",
    "account_email": "string",
    "folder_name": "string",
    "folder_url": "string",
    "last_error": "string",
    "connected_at": "string"
  }
}
```

### `DELETE` `/orgs/{organization}/drive`
**Disconnect Google Drive (files already uploaded stay in Drive)**

### `POST` `/orgs/{organization}/drive/connect`
**Start connecting Google Drive**

**Request body:**

```json
{
  "folder_name": "",
  "return_path": ""
}
```

**Response 200:**

```json
{
  "data": {
    "authorization_url": "string"
  }
}
```

### `GET` `/calendar/callback?`
**Google returns here after consent; it redirects the browser back to**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `code` | `—` | — |

### `GET` `/orgs/{organization}/calendar`
**The caller's Google Calendar connection for this organization**

**Response 200:**

```json
{
  "data": {
    "state": "connected",
    "account_email": "string",
    "last_error": "string",
    "last_synced_at": "string",
    "connected_at": "string"
  }
}
```

### `DELETE` `/orgs/{organization}/calendar`
**Disconnect**

### `POST` `/orgs/{organization}/calendar/connect`
**Start connecting Google Calendar**

**Request body:**

```json
{
  "return_path": ""
}
```

**Response 200:**

```json
{
  "data": {
    "authorization_url": "string"
  }
}
```

## الخطط والفوترة

*Plans and billing* — الاشتراك الحالي، الاستهلاك، الخطط المتاحة، والفواتير.

### `GET` `/plans?`
**Active plans with prices, limits and features (for the pricing page)**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `locale` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "key": "string",
      "name": "string",
      "blurb": "string",
      "badge": "string",
      "highlights": [
        "string"
      ],
      "cta": {
        "label": "string",
        "to": "string"
      },
      "price_per_seat": {
        "month": 1,
        "year": 1
      },
      "limits": {
        "seats": 1,
        "workspaces": 1,
        "rooms": 1,
        "storage_gb": 1,
        "guest_minutes": 1
      },
      "features": [
        "string"
      ],
      "free": true,
      "trial": true
    }
  ],
  "meta": {
    "currency": "string",
    "yearly_months": 1,
    "trial_days": 1
  }
}
```

### `GET` `/orgs/{organization}/billing`
**The organization's plan, subscription state, usage this month and l**

> مُتحقق منه live ✅ — الأسعار **بالسنت** (price_per_seat: 800 = $8).

**Response (مُتحقق منه):**

```json
{
  "data": {
    "subscription": {
      "plan": "pro", "plan_name": "Pro", "status": "active",
      "interval": "month", "seats": 60,
      "current_period_end": "2027-01-16",
      "price_per_seat": 800,
      "card": { "brand": "visa", "last4": "4242" }
    },
    "usage": {
      "seats": { "used": 10, "limit": 60 },
      "workspaces": { "used": 1, "limit": 3 },
      "storage_bytes": { "used": 0, "limit": 5368709120 },
      "guest_minutes": { "used": 0, "limit": 600 }
    },
    "plans": [ { "…": "…" } ]
  }
}
```

### `POST` `/orgs/{organization}/billing/checkout`
**Subscribe or change plan, seats or billing period**

**Request body:**

```json
{
  "plan": "academy",
  "interval": "month",
  "seats": 1
}
```

**Response 200:**

```json
{
  "data": {
    "checkout_url": "string",
    "invoice": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "number": "string",
      "kind": "trial",
      "status": "trial",
      "plan": "string",
      "from_plan": "string",
      "interval": "string",
      "seats": 1,
      "subtotal": 1,
      "credit": 1,
      "amount": 1,
      "currency": "string",
      "period_start": "string",
      "period_end": "string",
      "due_at": "string",
      "paid_at": "string",
      "payable": true,
      "last_error": "string",
      "created_at": "string"
    }
  }
}
```

### `POST` `/orgs/{organization}/billing/cancel`
**Stop renewing**

**Response 200:**

```json
{
  "data": {
    "plan": "string",
    "plan_name": "string",
    "status": "trialing",
    "interval": "string",
    "seats": 1,
    "trial_ends_at": "string",
    "current_period_start": "string",
    "current_period_end": "string",
    "grace_ends_at": "string",
    "cancel_at_period_end": true,
    "price_per_seat": 1,
    "card": {
      "brand": "string",
      "last4": "string"
    }
  }
}
```

### `POST` `/orgs/{organization}/billing/resume`
**Undo a cancellation before the period ends**

**Response 200:**

```json
{
  "data": {
    "plan": "string",
    "plan_name": "string",
    "status": "trialing",
    "interval": "string",
    "seats": 1,
    "trial_ends_at": "string",
    "current_period_start": "string",
    "current_period_end": "string",
    "grace_ends_at": "string",
    "cancel_at_period_end": true,
    "price_per_seat": 1,
    "card": {
      "brand": "string",
      "last4": "string"
    }
  }
}
```

### `GET` `/orgs/{organization}/billing/invoices`
**Invoices, newest first**

> مُتحقق منه live ✅ — المبالغ **بالسنت** (`amount: 48000` = $480).

**Response (مُتحقق منه):**

```json
{
  "data": [
    {
      "id": "…", "number": "INV-00002",
      "kind": "subscription", "status": "paid",
      "plan": "pro", "from_plan": "starter",
      "interval": "month", "seats": 60,
      "subtotal": 48000, "credit": 0, "amount": 48000, "currency": "USD",
      "period_start": "2026-12-16", "period_end": "2027-01-16",
      "due_at": null, "paid_at": "2026-12-16T…", "payable": false, "last_error": null
    }
  ]
}
```

### `GET` `/orgs/{organization}/billing/invoices/{invoice}`
**One invoice (e.g**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "number": "string",
    "kind": "trial",
    "status": "trial",
    "plan": "string",
    "from_plan": "string",
    "interval": "string",
    "seats": 1,
    "subtotal": 1,
    "credit": 1,
    "amount": 1,
    "currency": "string",
    "period_start": "string",
    "period_end": "string",
    "due_at": "string",
    "paid_at": "string",
    "payable": true,
    "last_error": "string",
    "created_at": "string"
  }
}
```

### `GET` `/orgs/{organization}/billing/invoices/{invoice}/pdf`
**Download an invoice as a PDF**

### `POST` `/orgs/{organization}/billing/invoices/{invoice}/pay`
**Pay an open invoice at the payment provider (answers a `checkout_url`)**

**Request body:**

```json
{
  "return_path": ""
}
```

**Response 200:**

```json
{
  "data": {
    "checkout_url": "string",
    "invoice": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "number": "string",
      "kind": "trial",
      "status": "trial",
      "plan": "string",
      "from_plan": "string",
      "interval": "string",
      "seats": 1,
      "subtotal": 1,
      "credit": 1,
      "amount": 1,
      "currency": "string",
      "period_start": "string",
      "period_end": "string",
      "due_at": "string",
      "paid_at": "string",
      "payable": true,
      "last_error": "string",
      "created_at": "string"
    }
  }
}
```

### `POST` `/billing/webhooks/{provider}`
**Payment callback from the provider (`paymob`)**

**Response 200:**

```json
{
  "ok": true
}
```

### `GET` `/billing/fake-checkout/{invoice}`
**Test checkout page used in development instead of a real provider**

**Response 200:**

```json
"string"
```

### `POST` `/billing/fake-checkout/{invoice}`
**Completes a test checkout**

## الموقع العام

*Public website* — محتوى صفحات الموقع العامة ونموذج التواصل.

### `GET` `/site/{page}?`
**Text of one public website page (`home`, `features`, `about`, `pric**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `locale` | `—` | — |

**Response 200:**

```json
{
  "data": {
    "page": "string",
    "locale": "string",
    "content": {},
    "updated_at": "string"
  }
}
```

### `POST` `/contact`
**Website contact form**

**Request body:**

```json
{
  "name": "",
  "organization": "",
  "email": "someone@example.com",
  "message": ""
}
```

## إدارة المنصة

*Platform administration* — لأدمن المنصة فقط: الموافقة على الشركات، الخطط، محتوى الموقع، ورسائل التواصل.

### `GET` `/platform/organizations?`
**All organizations (filter by status, e.g**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `status` | `—` | — |

> مُتحقق منه live ✅ — فلترة بـ `?status=pending|active|rejected|suspended`. بيانات التواصل جوه `contact`.

**Response (مُتحقق منه):**

```json
{
  "data": [
    {
      "id": "01mag82bxhmcy7zyw3rrhf36jj",
      "name": "Probe Org",
      "status": "pending",
      "student_count": "1-20",
      "rejection_reason": null,
      "contact": { "name": "Probe Admin", "phone": "+201199900007" },
      "created_at": "2026-12-23T…"
    }
  ]
}
```

### `POST` `/platform/organizations`
**Create an organization and its first admin (the admin sets a passwo**

**Request body:**

```json
{
  "name": "",
  "timezone": "",
  "admin": {
    "name": "",
    "phone": "{{phone}}"
  }
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `POST` `/platform/organizations/{organization}/approve`
**Approve a self-registered (pending or rejected) organization**

> مُتحقق منه live ✅ — بيوصل SMS للشركة فورًا ("X is approved. You can now sign in") وبيقدروا يسجلوا دخول.

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `POST` `/platform/organizations/{organization}/reject`
**Reject a pending organization, with a reason**

**Request body:**

```json
{
  "reason": ""
}
```

> مُتحقق منه live ✅ — `reason` إجباري، بيتخزن وبيظهر للمتقدم + بيتبعت SMS بالسبب.

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `GET` `/platform/plans`
**All plans, including inactive ones**

**Response 200:**

```json
{
  "data": [
    "string"
  ],
  "meta": {
    "currency": "string",
    "features": "string",
    "free_plan": "string",
    "trial_plan": "string"
  }
}
```

### `POST` `/platform/plans`
**Create a plan**

**Request body:**

```json
{
  "key": "",
  "price": 0,
  "content": [
    {
      "name": "",
      "blurb": "",
      "badge": "",
      "highlights": [
        ""
      ],
      "cta": {
        "label": "",
        "to": ""
      }
    }
  ]
}
```

### `PATCH` `/platform/plans/{plan}`
**Change a plan (plans are never deleted; set `active**

**Request body:**

```json
{
  "price": 0,
  "seats": 0,
  "workspaces": 0,
  "rooms": 0,
  "storage_gb": 0,
  "guest_minutes": 0,
  "features": [
    ""
  ],
  "active": true,
  "sort": 0,
  "content": [
    {
      "name": "",
      "blurb": "",
      "badge": "",
      "highlights": [
        ""
      ],
      "cta": {
        "label": "",
        "to": ""
      }
    }
  ]
}
```

**Response 200:**

```json
{
  "data": {
    "key": "string",
    "price": "string",
    "seats": 1,
    "workspaces": 1,
    "rooms": 1,
    "storage_gb": 1,
    "guest_minutes": 1,
    "features": [
      "string"
    ],
    "content": {},
    "active": true,
    "sort": 1,
    "updated_at": "string"
  }
}
```

### `GET` `/platform/site`
**Every website page and language, with when it was last edited**

**Response 200:**

```json
{
  "data": [
    {
      "page": "string",
      "locales": [
        "string"
      ]
    }
  ]
}
```

### `GET` `/platform/site/{page}/{locale}`
**One page in one language, with its default text**

**Response 200:**

```json
{
  "data": {
    "page": "string",
    "locale": "string",
    "content": {},
    "updated_at": "string",
    "default": {}
  }
}
```

### `PUT` `/platform/site/{page}/{locale}`
**Replace the text of one page in one language**

**Request body:**

```json
{
  "content": [
    ""
  ]
}
```

**Response 200:**

```json
{
  "data": {
    "page": "string",
    "locale": "string",
    "content": {},
    "updated_at": "string"
  }
}
```

### `DELETE` `/platform/site/{page}/{locale}`
**Reset one page in one language to its default text**

**Response 200:**

```json
{
  "data": {
    "page": "string",
    "locale": "string",
    "content": {},
    "updated_at": "string"
  }
}
```

### `GET` `/platform/contact-messages?`
**Messages sent through the website contact form**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `status` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ],
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "total": 1,
    "open": 0
  }
}
```

### `PATCH` `/platform/contact-messages/{contactMessage}`
**Mark a contact message handled / open**

**Request body:**

```json
{
  "handled": true
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "organization": "string",
    "email": "string",
    "phone": "string",
    "team_size": "string",
    "message": "string",
    "locale": "string",
    "handled_at": "string",
    "created_at": "string"
  }
}
```

### `GET` `/platform/audit-logs?`
**GET /platform/audit-logs**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `action` | `—` | — |

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `GET` `/platform/organizations/{organization}`
**One organization's lifecycle, plan and usage**

**Response 200:**

```json
{
  "data": {
    "admins": [
      {
        "name": "string",
        "phone": "string"
      }
    ],
    "members": [
      "string"
    ],
    "subscription": {
      "plan": "string",
      "status": "trialing",
      "seats": 1,
      "trial_ends_at": "2026-12-20T09:00:00Z",
      "current_period_end": "2026-12-20T09:00:00Z"
    },
    "usage": {
      "seats": {
        "used": 0,
        "limit": 1
      },
      "workspaces": {
        "used": 0,
        "limit": 1
      },
      "rooms": {
        "used": 0,
        "limit": 1
      },
      "storage_bytes": {
        "used": 1,
        "limit": 1
      },
      "guest_minutes": {
        "used": 1,
        "limit": 1
      }
    },
    "drive": "string"
  }
}
```

### `POST` `/platform/organizations/{organization}/suspend`
**Blocks the whole organization (EnsureActiveMember answers 404) unti**

**Request body:**

```json
{
  "reason": ""
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `POST` `/platform/organizations/{organization}/reactivate`
**POST /platform/organizations/{organization}/reactivate**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "name": "string",
    "slug": "string",
    "timezone": "string",
    "status": "active",
    "min_attendance_percent": 1,
    "rules": {
      "idle_tracking": true,
      "breaks_allowed": true,
      "mentor_lateness_alerts": true,
      "recording_consent_notice": true,
      "two_factor_required": true
    },
    "settings": {},
    "ai_transcripts_available": true,
    "created_at": "2026-12-20T09:00:00Z",
    "student_count": "string",
    "rejection_reason": "string",
    "contact": {
      "name": "string",
      "phone": "string"
    }
  }
}
```

### `GET` `/platform/overview`
**GET /platform/overview**

**Response 200:**

```json
{
  "data": {
    "organizations": {},
    "subscriptions": [
      {
        "plan": "string",
        "status": "string",
        "total": 1
      }
    ],
    "revenue": {
      "currency": "string",
      "last_30_days": 1,
      "paid_invoices_30_days": 0,
      "open_invoices": 0
    },
    "usage": {
      "users": 0,
      "active_members": 0,
      "workspaces": 0,
      "rooms": 0,
      "recordings": 0,
      "storage_bytes": 1
    },
    "inbox": {
      "unhandled_messages": 0
    },
    "signups": [
      {
        "week": "string",
        "total": 1
      }
    ],
    "recent_organizations": [
      {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string",
        "slug": "string",
        "timezone": "string",
        "settings": {},
        "status": "active",
        "created_at": "2026-12-20T09:00:00Z",
        "updated_at": "2026-12-20T09:00:00Z",
        "student_count": "string",
        "rejection_reason": "string"
      }
    ],
    "health": {
      "database": true,
      "cache": true,
      "queue_backlog": "string",
      "failed_jobs_24h": "string",
      "recording_uploads_failed": 0,
      "drive_connections_needing_attention": 0
    }
  }
}
```

### `GET` `/platform/settings`
**GET /platform/settings**

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `PATCH` `/platform/settings`
**PATCH /platform/settings**

**Request body:**

```json
{
  "registration_open": true
}
```

**Response 200:**

```json
{
  "data": [
    "string"
  ]
}
```

### `POST` `/platform/organizations/{organization}/support-access`
**POST /platform/organizations/{organization}/support-access**

**Request body:**

```json
{
  "reason": "",
  "hours": 1
}
```

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "reason": "string",
    "hours": 1,
    "status": "pending",
    "decided_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "decided_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

### `GET` `/platform/support-access?`
**GET /platform/support-access**

**Query params:**

| Param | مثال | الوصف |
|---|---|---|
| `organization_id` | `—` | — |

**Response 200:**

```json
{
  "data": [
    {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "organization": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "requested_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "reason": "string",
      "hours": 1,
      "status": "pending",
      "decided_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "decided_at": "2026-12-20T09:00:00Z",
      "expires_at": "2026-12-20T09:00:00Z",
      "revoked_by": {
        "id": "01m9xsevjn5gfw9r35zcdernxz",
        "name": "string"
      },
      "revoked_at": "2026-12-20T09:00:00Z",
      "created_at": "2026-12-20T09:00:00Z"
    }
  ],
  "links": {
    "first": "string",
    "last": "string",
    "prev": "string",
    "next": "string"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "links": [
      {
        "url": "string",
        "label": "string",
        "active": true
      }
    ],
    "path": "string",
    "per_page": 0,
    "to": 1,
    "total": 0
  }
}
```

### `POST` `/platform/support-access/{grant}/end`
**Withdraws a pending request or ends running access before it expires**

**Response 200:**

```json
{
  "data": {
    "id": "01m9xsevjn5gfw9r35zcdernxz",
    "organization": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "requested_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "reason": "string",
    "hours": 1,
    "status": "pending",
    "decided_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "decided_at": "2026-12-20T09:00:00Z",
    "expires_at": "2026-12-20T09:00:00Z",
    "revoked_by": {
      "id": "01m9xsevjn5gfw9r35zcdernxz",
      "name": "string"
    },
    "revoked_at": "2026-12-20T09:00:00Z",
    "created_at": "2026-12-20T09:00:00Z"
  }
}
```

---

*المجموع: 150 endpoint. الأمثلة المعلَّمة «مُتحقق منه» اتجربت على السيرفر المباشر؛ الباقي من توثيق الـ collection (أشكال الـ response فيه أحيانًا placeholders).* ✨
