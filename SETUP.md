# 🏠 StayDesi - Setup Guide

Production-grade Airbnb clone for India with UPI payments, Aadhaar verification, WhatsApp notifications, and vernacular support.

---

## 📋 Prerequisites

- **Node.js**: v18+ (check: `node --version`)
- **npm**: v9+ (check: `npm --version`)
- **Git**: For cloning repo
- **PostgreSQL**: Via Supabase (recommended) or local
- **API Keys** (see section below)

---

## 🔐 Required API Keys & Accounts

### 1. **Supabase (PostgreSQL Database)**
- Sign up: https://supabase.com
- Create a project
- Copy `DATABASE_URL` and `DIRECT_URL` from Project Settings → Database

### 2. **Google OAuth** (Email/Password login)
- Go: https://console.cloud.google.com
- Create OAuth 2.0 credentials (Web application)
- Add redirect URI: `http://localhost:9000/api/auth/callback/google`
- Copy `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

### 3. **Razorpay** (Payments)
- Sign up: https://razorpay.com
- Go to Settings → API Keys
- Copy `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`
- Get Webhook Secret from Settings → Webhooks

### 4. **Upstash Redis** (Rate Limiting & Cache)
- Sign up: https://upstash.com
- Create Redis database
- Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`

### 5. **Cloudinary** (Image Storage)
- Sign up: https://cloudinary.com
- Go to Dashboard
- Copy `CLOUD_NAME`, `API_KEY`, `API_SECRET`

### 6. **Anthropic Claude API** (AI Features)
- Sign up: https://console.anthropic.com
- Create API key
- Copy `ANTHROPIC_API_KEY`

### 7. **MSG91** (Phone OTP) - Optional
- Sign up: https://msg91.com
- Go to API section
- Copy `AUTH_KEY`, `TEMPLATE_ID`, set `SENDER_ID` = "VIRGOI"

### 8. **Twilio** (WhatsApp Notifications) - Optional
- Sign up: https://twilio.com
- Get WhatsApp Business Account
- Copy `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`

### 9. **Pusher** (Real-time) - Optional
- Sign up: https://pusher.com
- Copy app credentials

---

## 🚀 Quick Start (5 minutes)

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/ppsky3.git
cd ppsky3
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Create `.env.local` File
Copy `.env` template and fill in credentials:

```bash
# Create from template
cp .env .env.local

# Edit with your API keys
nano .env.local
```

**Minimum required for testing:**
```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:9000"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
GOOGLE_CLIENT_ID="your-id"
GOOGLE_CLIENT_SECRET="your-secret"
RAZORPAY_KEY_ID="your-id"
RAZORPAY_KEY_SECRET="your-secret"
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="your-token"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"
ANTHROPIC_API_KEY="your-api-key"
```

### 4. Setup Database
```bash
# Run migrations
npx prisma migrate dev --name init

# Seed sample data (optional)
npx prisma db seed
```

### 5. Generate NextAuth Secret
```bash
# If you don't have one yet:
openssl rand -base64 32

# Copy output to NEXTAUTH_SECRET in .env.local
```

### 6. Run Development Server
```bash
npm run dev
```

Server starts at: **http://localhost:9000**

---

## 📱 Login Methods

### Option 1: Google OAuth
- Click "Sign in with Google"
- Use your Google account
- Auto-creates account with email

### Option 2: Phone OTP (if MSG91 configured)
- Enter 10-digit Indian mobile number
- Receive OTP via SMS
- Enter OTP to login

### Option 3: Development Mode (Bypass Auth)
In `lib/auth.ts`, temporarily disable auth for testing:
```typescript
// For testing only - comment out in production
if (process.env.SKIP_AUTH === "true") {
  return { user: { id: "test-user", role: "GUEST" } };
}
```

Then:
```bash
SKIP_AUTH=true npm run dev
```

---

## 🗄️ Database Setup

### Check Database Connection
```bash
# Test Supabase connection
npx prisma db push --skip-generate

# View current schema
npx prisma studio
```

Opens database GUI at: **http://localhost:5555**

---

## 🏃 Running the Project

### Development Mode
```bash
npm run dev
```
- Fast reload with HMR
- Debug logs visible
- Runs on port 9000
- Press `q` to stop

### Production Build
```bash
npm run build
npm start
```
- Optimized bundle
- Better performance
- Runs on port 3000

### With Docker (Optional)
```bash
docker build -t staydesi .
docker run -p 9000:3000 staydesi
```

---

## 🧪 Testing Features

See **TESTING.md** for complete feature testing guide with:
- Payment flow testing (Razorpay)
- Aadhaar verification
- WhatsApp notifications
- Vernacular support (Tamil/Telugu/Bengali)
- UPI deep links
- Listing creation & management
- Booking & cancellation
- GST invoice generation

Run:
```bash
cat TESTING.md
```

---

## 🐛 Troubleshooting

### Port 9000 Already in Use
```bash
# Find and kill process on port 9000
lsof -ti:9000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Database Connection Error
```bash
# Check credentials in .env.local
echo $DATABASE_URL

# Test connection
npx prisma db execute --stdin < test.sql
```

### Prisma Schema Errors
```bash
# Regenerate Prisma client
npx prisma generate

# Reset database (⚠️ DELETES DATA)
npx prisma db push --force-reset
```

### API Keys Not Loading
```bash
# Verify .env.local exists (not .env)
ls -la .env*

# Check variables are exported
grep RAZORPAY_KEY_ID .env.local
```

### Build Fails
```bash
# Clean build cache
rm -rf .next
rm -rf node_modules

# Reinstall
npm install
npm run build
```

---

## 📊 Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | Homepage with listings |
| GET | `/listings` | Search all listings |
| POST | `/api/listings` | Create new listing (host) |
| GET | `/api/listings/[id]` | Get listing details |
| POST | `/api/bookings` | Create booking (guest) |
| GET | `/api/bookings` | My bookings |
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |
| POST | `/api/auth/aadhaar/verify` | Verify Aadhaar |
| POST | `/api/users/whatsapp` | Opt-in to WhatsApp |
| GET | `/api/messages` | List conversations |
| POST | `/api/messages` | Send message |

---

## 🌍 Multi-Language Support

**Supported Languages:**
- English (en)
- Hindi (hi)
- Tamil (ta)
- Telugu (te)
- Bengali (bn)

Toggle language in bottom-right corner of homepage.

---

## 💳 Test Payments (Razorpay)

### Successful Payment
- Card Number: `4111 1111 1111 1111`
- CVV: `123`
- Expiry: Any future date

### Failed Payment
- Card Number: `4000 0000 0000 0002`
- CVV: `123`
- Expiry: Any future date

---

## 📞 Support & Feedback

- **Issues**: Create GitHub issue
- **Documentation**: See docs/ folder
- **Email**: support@staydesi.in (example)

---

## ✅ Checklist Before Going Live

- [ ] All API keys configured
- [ ] Database backups enabled (Supabase)
- [ ] NEXTAUTH_SECRET changed to secure random value
- [ ] Razorpay webhook endpoint configured
- [ ] WhatsApp Business Account verified (if using)
- [ ] GST number added (if business)
- [ ] Privacy policy & terms updated
- [ ] Error logging configured (Sentry)
- [ ] CORS configured properly
- [ ] Rate limits adjusted for production

---

## 📚 Additional Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://prisma.io/docs)
- [Razorpay Docs](https://razorpay.com/docs)
- [NextAuth Docs](https://next-auth.js.org)

---

**Happy Building! 🚀**
