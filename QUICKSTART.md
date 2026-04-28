# 🚀 StayDesi - Quick Start Guide

**Get StayDesi running in 10 minutes**

---

## 📋 Checklist (5 Steps)

### Step 1: Clone & Install (2 min)
```bash
git clone https://github.com/yourusername/ppsky3.git
cd ppsky3
npm install
```

### Step 2: Get API Keys (3 min)
Collect these (most have free tiers):

| Service | Free Tier | Get Key |
|---------|-----------|---------|
| **Supabase** (Database) | ✅ 500MB | https://supabase.com |
| **Google OAuth** | ✅ Unlimited | https://console.cloud.google.com |
| **Razorpay** (Payments) | ✅ Test mode | https://razorpay.com |
| **Upstash Redis** | ✅ Free tier | https://upstash.com |
| **Cloudinary** (Images) | ✅ 25GB/mo | https://cloudinary.com |
| **Anthropic Claude** | ✅ $5 free | https://console.anthropic.com |

### Step 3: Configure Environment (2 min)
```bash
# Copy template
cp .env .env.local

# Edit with your keys
nano .env.local
```

Minimum config:
```env
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
NEXTAUTH_URL=http://localhost:9000
NEXTAUTH_SECRET=$(openssl rand -base64 32)
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
RAZORPAY_KEY_ID=xxx
RAZORPAY_KEY_SECRET=xxx
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=xxx
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
ANTHROPIC_API_KEY=xxx
```

### Step 4: Setup Database (2 min)
```bash
npx prisma migrate dev --name init
npx prisma db seed  # Optional: loads sample data
```

### Step 5: Run Server (1 min)
```bash
npm run dev
```

✅ **Visit: http://localhost:9000**

---

## 🧪 First Test (2 minutes)

### Test 1: Login
1. Open http://localhost:9000
2. Click "Sign in with Google"
3. Use any Google account
4. ✅ Should see dashboard

### Test 2: Create Listing
1. Click "Become a Host"
2. Fill form (all required):
   - Title: "My Cozy Apartment"
   - City: "Goa"
   - Price: "5000"
   - Category: "Beach"
3. Click "Create"
4. ✅ Listing appears in dashboard

### Test 3: Create Booking
1. Logout (click account icon)
2. Login with different Google account
3. Go to search
4. Click any listing
5. Select dates & click "Book Now"
6. ✅ See payment modal

---

## 💳 Test Payments

Use these test cards (Razorpay):

**Success:**
```
4111 1111 1111 1111
CVV: 123 | Expiry: 12/28
```

**Failure:**
```
4000 0000 0000 0002
CVV: 123 | Expiry: 12/28
```

---

## 🌍 Multi-Language Test

1. Go to homepage
2. Click language toggle (bottom-right)
3. Select: தமிழ் / తెలుగు / বাংলা
4. ✅ All text changes

---

## 🆔 Aadhaar Test

1. Go to Profile → Verification
2. Click "Verify Aadhaar"
3. Enter: `123456789012`
4. Check consent & click "Verify"
5. ✅ Shows as verified

---

## 🔑 Enable Phone OTP (Optional)

1. Sign up on MSG91.com
2. Add to .env.local:
   ```env
   MSG91_AUTH_KEY=your_auth_key
   MSG91_TEMPLATE_ID=your_template
   MSG91_SENDER_ID=VIRGOI
   ```
3. Restart server
4. Now "Login with Phone" appears

---

## 📱 Enable WhatsApp (Optional)

1. Sign up on Twilio.com
2. Get WhatsApp Business Account
3. Add to .env.local:
   ```env
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_WHATSAPP_FROM=+1234567890
   ```
4. Restart server
5. Users can opt-in for WhatsApp notifications

---

## 🐛 Troubleshooting

### Port 9000 in use?
```bash
lsof -ti:9000 | xargs kill -9
PORT=3001 npm run dev
```

### Database error?
```bash
# Test connection
npx prisma db execute --stdin < /dev/null

# Reset (⚠️ deletes data)
npx prisma db push --force-reset
```

### Build fails?
```bash
rm -rf .next node_modules
npm install
npm run dev
```

### API keys not working?
```bash
# Verify .env.local exists
ls -la .env.local

# Check format
cat .env.local | grep RAZORPAY
```

---

## 📊 What's Included?

✅ **Complete Features:**
- Authentication (Google OAuth + Phone OTP)
- Listing management (Create, Edit, Delete)
- Bookings with price breakdown
- Razorpay payments (cards, UPI, net banking)
- Aadhaar verification (Verhoeff checksum)
- WhatsApp notifications (Twilio)
- Multi-language (EN, HI, TA, TE, BN)
- UPI deep links (GPay, PhonePe, Paytm)
- GST invoices (corporate & standard)
- Host-guest messaging
- Rate limiting & caching

---

## 🚢 Deploy to Production

### Vercel (30 seconds)
```bash
npm install -g vercel
vercel --prod
# Set env vars in dashboard
```

### Docker
```bash
docker build -t staydesi .
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  staydesi
```

---

## 📚 Documentation

| Document | Topics |
|----------|--------|
| [README.md](README.md) | Overview, features, architecture |
| [SETUP.md](SETUP.md) | Detailed setup, all API keys |
| [TESTING.md](TESTING.md) | 25 feature tests, step-by-step |
| [API_DOCS.md](API_DOCS.md) | All endpoints, request/response |

---

## 🎯 Next Steps

1. ✅ **Setup**: Follow steps above
2. ✅ **Test**: Try 3 tests in "First Test" section
3. ✅ **Explore**: Visit different pages, create listings
4. ✅ **Build**: Read [TESTING.md](TESTING.md) for feature testing
5. ✅ **Deploy**: Push to GitHub & deploy on Vercel

---

## 🤖 Default Test Accounts

### Host Account
- Email: `host@example.com`
- Password: Via Google OAuth
- Listings: Create your own

### Guest Account
- Email: `guest@example.com`
- Password: Via Google OAuth
- Books listings

*Use different Google accounts for testing host vs guest*

---

## 💡 Pro Tips

1. **Fast Reload**: Save file → browser auto-updates
2. **Database GUI**: `npx prisma studio` → opens at localhost:5555
3. **Test Payment**: Use card `4111 1111 1111 1111` for success
4. **Check Redis**: `curl $UPSTASH_REDIS_REST_URL/ping`
5. **View Logs**: `npm run dev` shows all API requests

---

## ✅ Success Checklist

- [ ] Server running at http://localhost:9000
- [ ] Can login with Google OAuth
- [ ] Can create listing as host
- [ ] Can book listing as guest
- [ ] Razorpay payment works (test card)
- [ ] All 5 languages selectable
- [ ] Aadhaar verification works
- [ ] No errors in console (F12)

---

## 🚨 Common Issues

| Issue | Fix |
|-------|-----|
| "Error connecting to database" | Check DATABASE_URL in .env.local |
| "Invalid Google credentials" | Verify CLIENT_ID/SECRET match |
| "Razorpay key error" | Check RAZORPAY_KEY_ID vs KEY_SECRET |
| "Port 9000 in use" | Kill process: `lsof -ti:9000 \| xargs kill -9` |
| "Module not found" | Run `npm install` |
| "Prisma error" | Run `npx prisma generate` |

---

## 📞 Need Help?

- **GitHub Issues**: Open an issue with error message
- **SETUP.md**: Detailed setup guide
- **TESTING.md**: Feature testing examples
- **Email**: support@staydesi.in

---

**You're all set! 🎉 Start building with StayDesi**

Next: Check out [TESTING.md](TESTING.md) to test all features step-by-step
