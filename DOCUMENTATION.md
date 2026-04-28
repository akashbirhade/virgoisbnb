# 📚 StayDesi Documentation

Complete documentation for running, testing, and understanding StayDesi.

---

## 📖 Documentation Files

### 🚀 Getting Started

#### **[QUICKSTART.md](QUICKSTART.md)** (10 min read)
**Best for: First-time setup, quick testing**
- 5-step setup checklist
- Get API keys (links provided)
- First 3 tests to validate setup
- Troubleshooting quick fixes
- ✅ **START HERE if you're new**

#### **[README.md](README.md)** (5 min read)
**Best for: Project overview, features, architecture**
- Project description & key features
- Tech stack overview
- Quick start overview
- Growth roadmap
- Performance metrics

#### **[SETUP.md](SETUP.md)** (20 min read)
**Best for: Detailed configuration, all API keys**
- Complete prerequisites
- All required API keys with signup links
- Step-by-step setup (6 steps)
- Database setup details
- Running dev/prod servers
- Docker deployment
- Comprehensive troubleshooting

---

### 🧪 Testing & Validation

#### **[TESTING.md](TESTING.md)** (30 min read)
**Best for: Testing all features, validation**
- **28 comprehensive tests** covering:
  - Authentication (Google OAuth, Phone OTP)
  - Listings (Create, Edit, Publish, Delete)
  - Bookings (Search, Book, Cancel)
  - Payments (Razorpay, Refunds)
  - Aadhaar verification
  - WhatsApp notifications
  - Multi-language support
  - UPI deep links
  - GST invoices
  - Messaging

- Step-by-step instructions for each test
- Expected outputs
- API curl examples
- Advanced testing (rate limiting, caching, error handling)
- Debugging tips

---

### 🔌 API Reference

#### **API_DOCS.md** (Coming Soon)
**Best for: Developer API reference**
- All 22 endpoints documented
- Request/response examples
- Error codes & handling
- Rate limits
- Authentication headers
- Rate limiting rules

---

### 🏗️ Architecture

#### **ARCHITECTURE.md** (Coming Soon)
**Best for: Understanding system design**
- System design overview
- Data flow diagrams
- Database schema
- Authentication flow
- Payment flow
- Caching strategy
- Deployment architecture

---

## 🎯 Choose Your Path

### 👤 "I want to get started NOW"
→ Start with [QUICKSTART.md](QUICKSTART.md) (10 min)

### 👨‍💻 "I want to understand what I'm building"
→ Read [README.md](README.md) → Then [SETUP.md](SETUP.md)

### 🧪 "I want to test every feature"
→ Complete [TESTING.md](TESTING.md) (all 28 tests)

### 🔧 "I want detailed API documentation"
→ Check [API_DOCS.md](API_DOCS.md) (coming soon)

### 🏛️ "I want to understand the architecture"
→ Read [ARCHITECTURE.md](ARCHITECTURE.md) (coming soon)

---

## 📋 Quick Navigation

### Setup & Installation
1. Clone: `git clone ...`
2. Install: `npm install`
3. Configure: Create `.env.local` with API keys
4. Database: `npx prisma migrate dev --name init`
5. Run: `npm run dev`

**Reference**: [QUICKSTART.md](QUICKSTART.md) or [SETUP.md](SETUP.md)

### First-Time Tests
1. Test login (Google OAuth)
2. Test listing creation
3. Test booking creation
4. Test payment (use test card)

**Reference**: [TESTING.md](TESTING.md) - Tests 1-10

### Feature Testing
- Authentication tests (Tests 1-3)
- Listings tests (Tests 4-7)
- Bookings tests (Tests 8-9)
- Payments tests (Tests 10-11)
- Aadhaar tests (Test 12)
- WhatsApp tests (Tests 13-14)
- Language tests (Tests 15-17)
- UPI tests (Tests 18-19)
- GST tests (Tests 20-21)
- Messaging tests (Tests 22-23)

**Reference**: [TESTING.md](TESTING.md) - All tests

---

## 🔑 Key Sections by Topic

### Payment Flow
- See: [SETUP.md](SETUP.md) "Test Payments"
- See: [TESTING.md](TESTING.md) Tests 10-11
- API: `POST /api/payments/create-order`, `POST /api/payments/verify`

### Authentication
- See: [SETUP.md](SETUP.md) "Login Methods"
- See: [TESTING.md](TESTING.md) Tests 1-3
- API: Google OAuth + MSG91 OTP

### Multi-Language
- See: [TESTING.md](TESTING.md) Tests 15-17
- Languages: EN, HI, TA, TE, BN (5 total)
- Feature: Language toggle (bottom-right corner)

### Aadhaar Verification
- See: [TESTING.md](TESTING.md) Test 12
- Validates: Verhoeff checksum + SHA-256 hash
- API: `POST /api/auth/aadhaar/verify`

### WhatsApp Notifications
- See: [TESTING.md](TESTING.md) Tests 13-14
- Provider: Twilio WhatsApp Business API
- API: `POST /api/users/whatsapp`

### Listings Management
- Create: [TESTING.md](TESTING.md) Test 4
- Edit: [TESTING.md](TESTING.md) Test 5
- Delete: [TESTING.md](TESTING.md) Test 7
- API: `POST /api/listings`, `PUT /api/listings/[id]`, `DELETE /api/listings/[id]`

### Booking & Refunds
- Create: [TESTING.md](TESTING.md) Test 9
- Cancel: [TESTING.md](TESTING.md) Test 11
- Refund policy: >7d=100%, 3-7d=50%, <3d=0%

### UPI Deep Links
- See: [TESTING.md](TESTING.md) Tests 18-19
- Apps: GPay, PhonePe, Paytm, BHIM
- Feature: Auto-generates UPI intent URLs

### GST Invoices
- See: [TESTING.md](TESTING.md) Tests 20-21
- Standard: SAC 998525, 12-18% GST
- Corporate: CGST+SGST vs IGST

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Port 9000 in use" | See [SETUP.md](SETUP.md) "Port already in use" |
| "Database error" | See [SETUP.md](SETUP.md) "Database connection error" |
| "Build fails" | See [SETUP.md](SETUP.md) "Build fails" |
| "API not working" | See [SETUP.md](SETUP.md) "API keys not loading" |
| "Test failing" | See [TESTING.md](TESTING.md) "Debugging" section |

---

## 📱 Development Workflow

### Day 1: Setup
- [ ] Read: [QUICKSTART.md](QUICKSTART.md)
- [ ] Setup: Follow 5-step checklist
- [ ] Run: `npm run dev`
- [ ] Verify: Open http://localhost:9000

### Day 2: First Tests
- [ ] Read: [TESTING.md](TESTING.md) intro
- [ ] Run: Tests 1-5 (auth + listings)
- [ ] Try: Create a listing, book it

### Day 3: Full Feature Test
- [ ] Read: All of [TESTING.md](TESTING.md)
- [ ] Run: All 28 tests
- [ ] Explore: Try each feature

### Day 4: Customization
- [ ] Read: [README.md](README.md) "Tech Stack"
- [ ] Modify: Brand colors, text, layout
- [ ] Deploy: Push to GitHub

### Day 5+: Production
- [ ] Read: [SETUP.md](SETUP.md) "Before going live"
- [ ] Deploy: [SETUP.md](SETUP.md) Vercel or Docker
- [ ] Monitor: Setup error logging (Sentry)
- [ ] Scale: Adjust rate limits for production

---

## 🎓 Learning Path

**1. Start** → [QUICKSTART.md](QUICKSTART.md)
- What: Project overview
- How: 5-step setup
- Time: 10 minutes

**2. Understand** → [README.md](README.md)
- What: All features explained
- How: Tech stack overview
- Time: 5 minutes

**3. Deep Dive** → [SETUP.md](SETUP.md)
- What: Detailed configuration
- How: Step-by-step guide
- Time: 20 minutes

**4. Test** → [TESTING.md](TESTING.md)
- What: All 28 features tested
- How: Step-by-step instructions
- Time: 30 minutes

**5. Learn API** → [API_DOCS.md](API_DOCS.md)
- What: All endpoints
- How: Request/response examples
- Time: 15 minutes (coming soon)

**6. Understand Architecture** → [ARCHITECTURE.md](ARCHITECTURE.md)
- What: System design
- How: Data flows, diagrams
- Time: 15 minutes (coming soon)

---

## 🚀 Deployment Checklist

Before deploying to production, check:

- [ ] All API keys configured ([SETUP.md](SETUP.md))
- [ ] Database backups enabled ([SETUP.md](SETUP.md))
- [ ] All 28 tests passing ([TESTING.md](TESTING.md))
- [ ] No errors in console
- [ ] Rate limits adjusted for traffic
- [ ] Error logging configured (Sentry)
- [ ] Monitoring setup (PostHog)
- [ ] Privacy policy updated
- [ ] Terms of service updated

---

## 📞 Support Resources

| Resource | Purpose |
|----------|---------|
| [README.md](README.md) | Project overview |
| [QUICKSTART.md](QUICKSTART.md) | Quick setup |
| [SETUP.md](SETUP.md) | Detailed setup |
| [TESTING.md](TESTING.md) | Feature testing |
| GitHub Issues | Bug reports |
| Email | support@staydesi.in |

---

## 📊 Documentation Stats

| Document | Lines | Topics | Time |
|----------|-------|--------|------|
| QUICKSTART.md | 200 | 15 | 10 min |
| README.md | 300 | 25 | 5 min |
| SETUP.md | 400 | 20 | 20 min |
| TESTING.md | 800 | 28 tests | 30 min |
| API_DOCS.md | 500 | 22 endpoints | 15 min (soon) |
| ARCHITECTURE.md | 400 | 8 sections | 15 min (soon) |

**Total**: 2,600+ lines of documentation

---

## ✅ How to Use This Docs

### New to Project?
1. Start: [QUICKSTART.md](QUICKSTART.md)
2. Follow: 5-step setup
3. Test: 3 first tests
4. Explore: Browse features

### Want Details?
- Setup: [SETUP.md](SETUP.md)
- Testing: [TESTING.md](TESTING.md)
- Features: [README.md](README.md)

### Have Errors?
- Check: [SETUP.md](SETUP.md) troubleshooting
- Debug: [TESTING.md](TESTING.md) debugging
- Report: GitHub Issues

### Ready to Build?
1. Read: [README.md](README.md) architecture
2. Follow: [TESTING.md](TESTING.md) feature guide
3. Deploy: [SETUP.md](SETUP.md) deployment

---

## 🎯 Your Next Step

👉 **[Read QUICKSTART.md →](QUICKSTART.md)**

You'll have a running app in 10 minutes! 🚀

---

**Last Updated**: April 28, 2026  
**Version**: Phase 3 (Production Ready)  
**Build Status**: ✅ Passing
