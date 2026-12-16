# WISHLY

ანონიმური სურვილებისა და სიკეთის პლატფორმა საქართველოში.

**სლოგანი:** გახდი მიზეზი, რის გამოც ვიღაცის სურვილი ახდება.

## ტექნოლოგიები

- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Lucide React
- localStorage persistence (მზადაა მომავალი Supabase/Postgres ინტეგრაციისთვის)

## გაშვება

```bash
npm install
npm run dev
```

## დემო ანგარიშები

| როლი | ელფოსტა | პაროლი |
|------|---------|--------|
| მომხმარებელი | dreamer1@example.com | wishly123 |
| Wish Maker | maker1@example.com | wishly123 |
| ადმინი | admin@wishly.ge | admin123 |

ელფოსტა საჯაროდ არასოდეს ჩანს — მხოლოდ ანონიმური სახელები.

## გვერდები

- `/` — მთავარი
- `/explore` — სურვილების აღმოჩენა
- `/wishes/:id` — დეტალები
- `/create` — სურვილის შექმნა
- `/fulfill/:id` — ასრულება (ფიზიკური / ფინანსური)
- `/completed` — შესრულებული სურვილები
- `/dashboard` — პირადი დაფა
- `/messages` — ანონიმური მიმოწერა
- `/admin` — ადმინისტრაცია
- `/login`, `/register`, `/forgot-password`, `/reset-password`

## გადახდები

ფინანსური მხარდაჭერა სიმულირებულია (`src/services/paymentService.ts`). რეალური თანხა არ ირიცხება.
