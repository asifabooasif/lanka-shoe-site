# Lanka Shoe — setup notes

## What's new in this update
- **Futuristic visual refresh**: aurora-mesh hero, glassmorphism header/modals,
  gold + electric-cyan accent system, Space Grotesk/Inter type, glowing
  hover states, staggered card reveals, skeleton loaders on the product grid.
- **Analytics dashboard** (Admin → Analytics): revenue trend, orders-by-status,
  top products by revenue, and payment-method split, all built from your real
  `orders` data with Chart.js. Range selector: 7 / 14 / 30 days / all time.
- **Order-status notifications**: a bell icon in the header lights up when
  any of your orders changes status (comparing against what you've already
  seen, stored locally). Each order on the Orders page now shows a colored
  status pill and a progress track.
- **Product reviews & star ratings**: shoppers can leave a star rating +
  comment on the product detail view; average rating shows on product cards
  and in the detail modal. Stored locally for now — same pattern as coupons
  below, so it's a drop-in swap to a real `reviews` table + RLS later.
- **Bug fix — dark mode Tailwind utilities**: several `dark:` prefixed
  Tailwind classes (e.g. on Admin, Blog, FAQ, Orders, Products, Wishlist)
  were silently inert because Tailwind's CDN defaults to OS-preference dark
  mode, not the `.dark` class your toggle button actually applies. Added
  `tailwind.config = { darkMode: 'class' }` on every page so those utilities
  now respond correctly to the dark-mode toggle.
- **Null-safety fixes**: order total/items are now defensively guarded
  (`o.total || 0`, `o.items || []`) in the admin order list, the customer
  Orders page, and Track Order — previously a `null` value from Supabase
  would have thrown a JS error and blanked the section.


## 1. Deploy
This is a plain multi-page static site — no build step. Push to GitLab as-is and
Vercel will serve it exactly like the old single-file version did.

## 2. Create your admin account (fixes "invalid username or password")
1. Supabase Dashboard → **Authentication → Users → Add user**
2. Email: `admin@lankashoe.com`, set a password, check **Auto Confirm User**.
3. Supabase Dashboard → **Table Editor → users** → find (or add) the row for that
   user's `id` and set `role` to `admin`.
   (The site no longer trusts the email address to decide who's an admin — it
   reads the `role` column, which is the correct, secure way to do it.)

## 3. Database columns this version expects
Run this in the SQL editor if the column doesn't exist yet:
```sql
alter table orders add column if not exists payment_method text;
```

## 4. Row Level Security (important)
The old version only *hid* admin buttons in the UI — anyone could still call
the Supabase API directly. Add RLS policies so the database itself enforces
this, e.g.:
```sql
create policy "Admins can write products"
on products for all
using (exists (select 1 from users where users.id = auth.uid() and users.role = 'admin'))
with check (exists (select 1 from users where users.id = auth.uid() and users.role = 'admin'));

create policy "Anyone can read products"
on products for select using (true);

create policy "Users see their own orders, admins see all"
on orders for select
using (user_id = auth.uid() or exists (select 1 from users where users.id = auth.uid() and users.role = 'admin'));

create policy "Users can insert their own orders"
on orders for insert with check (user_id = auth.uid());

create policy "Only admins can update orders"
on orders for update
using (exists (select 1 from users where users.id = auth.uid() and users.role = 'admin'));
```

## 5. Social login (Google / Facebook)
Currently wired to real Supabase OAuth, but each provider needs to be turned
on: Supabase Dashboard → **Authentication → Providers** → enable Google /
Facebook and add your site's URL under **Redirect URLs**. Until you do that,
those buttons will show an error toast instead of failing silently.

## 6. What changed from the single-file version
- Split into real pages: `index.html`, `products.html`, `wishlist.html`,
  `orders.html`, `blog.html`, `faq.html`, `admin.html` — sharing `css/style.css`
  and the modules in `js/`.
- Admin **Save Product** / **Edit Product** now actually write to Supabase
  (previously just showed a toast and did nothing).
- Social login now calls real Supabase OAuth (previously a fake toast).
- Checkout now offers **Bank Transfer** or **Cash on Delivery** — no fake
  card-number field.
- Admin can update an order's status, and that's what the customer sees on
  their Orders page.
- Not carried over yet: the Analytics charts page (Chart.js dashboards) —
  say the word if you want that rebuilt against real order data next.
