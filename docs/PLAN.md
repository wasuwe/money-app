# 💰 Money App — แอปบันทึกรายรับรายจ่าย

## ภาพรวม
แอปมือถือสำหรับจดรายรับรายจ่ายให้เร็วที่สุด ดูยอดคงเหลือรายเดือน และรู้ว่าเงินหมดไปกับหมวดไหน
ข้อมูลเก็บในเครื่องทั้งหมด ไม่มี backend

---

## Tech Stack

| ส่วน | เทคโนโลยี | เหตุผล |
|---|---|---|
| Framework | **Expo + TypeScript** | เริ่มเร็ว ทดสอบผ่าน Expo Go ได้ทันที |
| Navigation | **Expo Router** | file-based routing รองรับ Tabs + Modal |
| Database | **expo-sqlite** | ใช้ SQL รวมยอด/แยกหมวดได้ง่าย |
| State | ไม่ใช้ library | ดึงข้อมูลจาก DB ใหม่ทุกครั้งที่เข้าหน้าจอ (`useFocusEffect`) |

---

## หน้าจอ

| หน้า | ไฟล์ | เนื้อหา |
|---|---|---|
| **รายการ** (แท็บ 1) | `app/(tabs)/index.tsx` | เลือกเดือน, การ์ดยอดรายรับ/รายจ่าย/คงเหลือ, รายการเรียงตามวันที่, ปัดเพื่อลบ, ปุ่ม + |
| **สรุป** (แท็บ 2) | `app/(tabs)/summary.tsx` | ยอดแยกตามหมวด เรียงมาก→น้อย พร้อม % และแถบ, สลับรายรับ/รายจ่าย |
| **เพิ่มรายการ** (modal) | `app/add.tsx` | ฟอร์ม: ประเภท, จำนวนเงิน, หมวด, วันที่, โน้ต |

### Navigation flow
```
Tabs
 ├── รายการ ──(ปุ่ม +)──► Modal: เพิ่มรายการ ──(บันทึก)──► กลับหน้ารายการ
 └── สรุป
```

---

## โครงสร้างโฟลเดอร์
```
money-app/
├── app/
│   ├── _layout.tsx          # SQLiteProvider + Stack
│   ├── add.tsx              # หน้าเพิ่มรายการ (modal)
│   └── (tabs)/
│       ├── _layout.tsx      # Tabs
│       ├── index.tsx        # หน้ารายการ
│       └── summary.tsx      # หน้าสรุป
├── components/
│   ├── TransactionItem.tsx
│   ├── MonthSwitcher.tsx
│   └── SummaryCard.tsx
├── db/
│   ├── schema.ts            # migration
│   └── transactions.ts      # query functions
├── constants/
│   └── categories.ts        # หมวด + อีโมจิ + สี
└── utils/
    └── format.ts            # จัดรูปแบบเงิน/วันที่
```

---

## Data Model

### ตาราง `transactions`

| คอลัมน์ | ชนิด | หมายเหตุ |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `type` | TEXT | `'income'` หรือ `'expense'` |
| `amount` | INTEGER | เก็บเป็น **สตางค์** เลี่ยงปัญหาทศนิยม |
| `category` | TEXT | คีย์ของหมวด (อ้างอิง `constants/categories.ts`) |
| `note` | TEXT | ไม่บังคับ |
| `date` | TEXT | `'YYYY-MM-DD'` |
| `created_at` | TEXT | default `datetime('now')` |

- Index ที่ `date`
- กรองรายเดือนด้วย `substr(date, 1, 7) = 'YYYY-MM'`

### หมวด (ตายตัวใน MVP)
- **รายจ่าย:** อาหาร, เดินทาง, ช้อปปิ้ง, บิล/ค่าน้ำไฟ, สุขภาพ, บันเทิง, อื่นๆ
- **รายรับ:** เงินเดือน, งานเสริม, ได้รับ, อื่นๆ

### ฟังก์ชันใน `db/transactions.ts`
- `addTransaction(tx)`
- `deleteTransaction(id)`
- `listByMonth(month)`
- `monthTotals(month)` → `{ income, expense, balance }`
- `categoryTotals(month, type)` → `[{ category, total }]`

---

## ฟีเจอร์ MVP
- [ ] เพิ่มรายการรายรับ/รายจ่าย
- [ ] แสดงรายการรายเดือน + เลื่อนเดือน
- [ ] ปัดเพื่อลบรายการ
- [ ] การ์ดสรุปรายรับ/รายจ่าย/คงเหลือ
- [ ] หน้าสรุปยอดตามหมวด

## แผนทำงาน
| วัน | งาน |
|---|---|
| 1 | สร้างโปรเจกต์, ตั้ง Router + Tabs, รันบน Expo Go |
| 2 | ตั้ง SQLite + migration + ฟังก์ชัน query |
| 3 | ฟอร์มเพิ่มรายการ (validate จำนวนเงิน, เลือกหมวด) |
| 4 | หน้ารายการ + MonthSwitcher + SummaryCard |
| 5 | หน้าสรุปตามหมวด |
| 6–7 | ขัด UI, empty state, ทดสอบเครื่องจริง |

## ต่อยอดหลัง MVP
- แก้ไขรายการ
- งบประมาณต่อหมวด + แจ้งเตือนเมื่อใกล้เกิน
- กราฟวงกลม/แท่ง
- Export CSV / สำรองข้อมูล
- Dark mode
- ล็อกแอปด้วย Face ID / ลายนิ้วมือ

## เรื่องที่ต้องตัดสินใจ
- **คีย์บอร์ดตัวเลข:** ใช้ `decimal-pad` ของระบบ หรือทำปุ่มตัวเลขเอง
- **หมวด:** ตายตัว (แนะนำสำหรับ MVP) หรือให้ผู้ใช้เพิ่มเองได้
