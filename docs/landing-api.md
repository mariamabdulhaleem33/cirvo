# Landing pages ↔ API

The public landing pages read their copy from three public endpoints:

| Endpoint | Used by | What it provides |
|---|---|---|
| `GET /api/v1/site/{page}?locale=en\|ar` | every landing page | editable copy per page & language |
| `GET /api/v1/plans?locale=en\|ar` | pricing cards + compare table | plan names, badges, prices, limits, features |
| `POST /api/v1/contact` | contact form | stores the message for platform admins |

## How the copy reaches the UI

The backend `content` object uses its own schema (see below). The frontend
translates it into the component shapes with **`src/lib/siteAdapters.ts`**
(`adaptSiteContent(page, content)`), then merges each section over the built-in
copy in `src/constants/landing/*`:

- plain objects merge recursively;
- arrays of objects merge **item by item** and the API list decides the item
  count — so text comes from the API while UI-only fields (icons, colours,
  avatar initials, ids) stay in the frontend;
- keys the API doesn't send keep the built-in copy.

Wiring lives in `src/hooks/queries/useSiteQueries.ts`
(`useSitePageQuery`, `useSiteSection`, `usePlansQuery`, `useContactMutation`).

## 1. `GET /api/v1/site/{page}`

`page` ∈ `home`, `features`, `about`, `pricing`, `security`, `help`,
`contact`, `careers`, `terms`.

```json
{
  "data": {
    "page": "home",
    "locale": "en",
    "content": { "...": "page-specific object, see below" },
    "updated_at": null
  }
}
```

### `home`

| Key | Shape | Feeds |
|---|---|---|
| `title` | string | document title |
| `hero` | `{ title, text, primary: {label,to}, secondary: {label,to} }` | hero |
| `customers` | `{ label, names: string[] }` | trusted-by strip |
| `steps` | `{ title, text, items: [{title,text}] }` | workflow |
| `lateness` | `{ title, text, checks: string[], example: {start_label,start,grace_label,grace,join_label,join,minutes,minutes_label,status,note} }` | attendance feature |
| `recordings` | `{ title, text, checks: string[], uploads: [{title,meta,status}] }` | Drive recordings feature |
| `links` | `{ title, text, button: {label,to}, status, items: [{title,meta}] }` | access links feature |
| `roles` | `{ title, text, items: [{title,text}] }` | roles section |
| `pricing` | `{ title, text }` | pricing header |
| `faq` | `{ title, items: [{q,a}] }` | FAQ |
| `quotes` | `{ title, text, items: [{text,name,role,initials}] }` | testimonials |
| `more` | `{ title, items: [{title,text,link:{label,to}}] }` | explore cards |

### `features`

`title`, `hero {badge,title,text}`, `parts {title,text}`,
`office {title,text,rooms:[{name,tag}],speaking,video,presence,demo:{label,to}}`,
`attendance {title,text,timeline:[{label,time}],status}`,
`reports {title,text,metric,trend,caption}`,
`schedules {title,text,days}`,
`recordings {title,text,uploads:[{title,status}]}`,
`access {title,text,doors:[{label,meta}]}`,
`details {title,text,sheet_title,cirvo_title,items:[{label,sheet,cirvo}]}`.

### `about`

`title`, `hero {badge,title,text}`, `stats:[{value,label}]`,
`story {title,paragraphs:string[]}`,
`beliefs {title,in_product,items:[{title,tagline,headline,product,meters:[{label,value}]}]}`,
`team {title,items:[{initials,name,role,bio,status}]}`.

### `pricing`

`title`, `hero {title,text}`, `period {label,monthly,yearly}`,
`compare {title,text,features_label,period_label,yes,no,note,groups:[{title,rows:[{label,values:[starter,academy,institution]}]}]}`.
`values` may be `"yes"` / `"no"` (translated with `compare.yes` / `compare.no`)
or any text.

### `security`

`title`, `hero {badge,title,text}`, `pillars:[{title,text}]`,
`protect {title,columns:string[][]}`,
`report {title,text,button:{label,to}}`.

### `help`

`title`, `hero {badge,title,text}`, `search {label,placeholder}`,
`labels {most_read,results,count,no_match}`,
`topics:[{id,title,text}]`, `articles:[{topic,top,q,a}]`,
`support {title,text,button:{label,to}}`.
Only articles with `top: true` are shown in “Most read”.

### `contact`

`title`, `hero {badge,title,text}`,
`form {title,name,organization,phone,email,size,sizes,message,submit,sent}`,
`reach:[{label,value,to}]`.

## 2. `GET /api/v1/plans?locale=en|ar`

```json
{
  "data": [
    {
      "key": "academy",
      "name": "Academy",
      "blurb": "For mentors and students across several teams.",
      "badge": "Most teams",
      "highlights": ["Unlimited members", "..."],
      "cta": { "label": "Start 14-day trial", "to": "/register" },
      "price_per_seat": { "month": 800, "year": 8000 },
      "limits": { "seats": null, "workspaces": 5, "rooms": null, "storage_gb": 100, "guest_minutes": 5000 },
      "features": ["recordings", "guest_links"],
      "free": false,
      "trial": true
    }
  ],
  "meta": { "currency": "USD", "yearly_months": 10, "trial_days": 14 }
}
```

- Prices are in the **smallest currency unit** (cents): `800` → `$8`.
- `price_per_seat.month` / `.year` feed the pricing cards and compare-table headers.
- `limits` fill the **Members / Workspaces / Rooms** rows of the compare table:
  `null` → “Unlimited”, a number → “Up to N”.
- `cta.to` is a backend route; `/register` → `/auth/register-company`,
  `/contact` → `/security/contact`.

## 3. `POST /api/v1/contact`

```json
{
  "name": "Mona Example",
  "organization": "Acme Academy",
  "email": "mona@example.com",
  "phone": "+201000000000",
  "team_size": "16-50",
  "message": "We would like a demo.",
  "locale": "en"
}
```

| Field | Required | Notes |
|---|---|---|
| `name` | yes | max 120 chars |
| `organization` | yes | max 160 chars |
| `email` | yes | max 191 chars, valid email |
| `phone` | no | E.164 — sent as `countryCode + number` |
| `team_size` | no | max 20 chars |
| `message` | yes | max 5000 chars |
| `locale` | no | `en` / `ar` — sent from the active UI language |

Response **201** `{ "data": { "received": true } }`.
Errors: **422** `{ message, errors: { field: [..] } }` (shown next to the fields),
**429** when the 5-per-hour IP limit is hit (shown as a toast).

## Where things live

| Piece | File |
|---|---|
| Page types | `src/types/site.ts` |
| API calls | `src/services/site.service.ts`, `plansService` in `src/services/billing.service.ts` |
| Hooks | `src/hooks/queries/useSiteQueries.ts` |
| API → UI translation | `src/lib/siteAdapters.ts` |
| Merge helper | `src/lib/deepMerge.ts` |
| Price / limit formatting | `src/lib/plans.ts` |
| Contact form | `src/components/landing/security/ContactFormCard.tsx` |
| Pricing cards / compare table | `src/components/ui/PricingCards.tsx`, `src/components/landing/pricing/ComparePlansSection.tsx` |
