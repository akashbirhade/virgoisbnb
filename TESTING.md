# 🧪 StayDesi - Feature Testing Guide

Complete step-by-step guide to test all features in StayDesi.

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Listings (Host Features)](#listings-host-features)
3. [Bookings (Guest Features)](#bookings-guest-features)
4. [Payments](#payments)
5. [Aadhaar Verification](#aadhaar-verification)
6. [WhatsApp Notifications](#whatsapp-notifications)
7. [Vernacular Support](#vernacular-support)
8. [UPI Payments](#upi-payments)
9. [GST Invoices](#gst-invoices)
10. [Messaging](#messaging)

---

## 🔐 Authentication

### Test 1: Google OAuth Login

**Steps:**
1. Open http://localhost:9000
2. Click "Sign in with Google"
3. Enter Google account credentials
4. Accept permissions
5. Redirected to dashboard

**Expected:**
- ✅ User logged in with Google email
- ✅ Persistent session across refreshes
- ✅ Profile shows user details

**Check:**
```bash
# In browser console:
fetch('/api/users/me').then(r => r.json()).then(console.log)
```

---

### Test 2: Phone OTP Login (if MSG91 configured)

**Steps:**
1. Click "Login with Phone"
2. Enter 10-digit Indian number: `9876543210`
3. Click "Send OTP"
4. Check SMS inbox for OTP
5. Enter OTP code
6. Click "Verify"

**Expected:**
- ✅ OTP sent (check SMS)
- ✅ User logged in after verification
- ✅ Session created

**Check:**
```bash
# Verify rate limiting (3 OTPs per 10 minutes)
# Try sending 4 OTPs - 4th should fail with 429
```

---

### Test 3: Session Persistence

**Steps:**
1. Login successfully
2. Refresh page (Cmd+R)
3. Visit different pages (/search, /listings, etc)
4. Close browser, reopen app

**Expected:**
- ✅ Stay logged in after refresh
- ✅ Session valid across pages
- ✅ Session persists for 30 days

---

## 🏠 Listings (Host Features)

### Test 4: Create Listing

**Prerequisites:** Logged in as user

**Steps:**
1. Go to `/listings/create` (or click "Become a Host")
2. Fill form:
   - Title: "Cozy Beach Villa Goa"
   - Description: "Beautiful beachfront villa with pool and garden..."
   - Category: "BEACH"
   - Property Type: "VILLA"
   - City: "Panaji"
   - State: "Goa"
   - Pincode: "403001"
   - Max Guests: "6"
   - Bedrooms: "3"
   - Beds: "4"
   - Bathrooms: "2"
   - Price per night: "5000" (₹)
   - Cleaning Fee: "500"
   - Amenities: Select WiFi, AC, Pool, Kitchen
3. Click "Create Listing"

**Expected:**
- ✅ Listing created in DRAFT status
- ✅ Auto-generates unique slug
- ✅ Host promoted to HOST role
- ✅ Redirect to listing details
- ✅ Can see in `/dashboard/host`

**API Test:**
```bash
curl http://localhost:9000/api/listings \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Listing",
    "description": "Test description...",
    "category": "BEACH",
    "propertyType": "VILLA",
    "city": "Goa",
    "state": "Goa",
    "pincode": "403001",
    "latitude": 15.4909,
    "longitude": 73.8278,
    "pricePerNightInr": 500000,
    "maxGuests": 6,
    "bedrooms": 3,
    "beds": 4,
    "bathrooms": 2,
    "amenities": ["WiFi", "AC", "Pool"]
  }'
```

---

### Test 5: Edit Listing

**Steps:**
1. Go to Host Dashboard → "My Listings"
2. Click on listing
3. Click "Edit"
4. Change:
   - Price: 6000 → 7000
   - Cleaning Fee: 500 → 600
5. Click "Save"

**Expected:**
- ✅ Listing updated
- ✅ Changes visible immediately
- ✅ Cache invalidated

---

### Test 6: Publish Listing

**Steps:**
1. Go to Host Dashboard → "My Listings"
2. Click listing in DRAFT status
3. Click "Publish"
4. Fill verification form if required

**Expected:**
- ✅ Status changes to PUBLISHED
- ✅ Appears in search results
- ✅ Becomes bookable

---

### Test 7: Delete Listing

**Steps:**
1. Go to Host Dashboard → "My Listings"
2. Click listing with NO active bookings
3. Click "Delete"
4. Confirm

**Expected:**
- ✅ Listing deleted
- ✅ No longer in search
- ✅ Cannot access via URL

**Should Fail:** If booking exists
```bash
# Try deleting listing with CONFIRMED booking
# Expected: 400 "Cannot delete listing with active bookings"
```

---

## 📅 Bookings (Guest Features)

### Test 8: Search Listings

**Steps:**
1. Go to http://localhost:9000
2. Use search bar:
   - Where: "Goa"
   - When: Select dates 7 days from now
   - Guests: 4
3. Click "Search"

**Expected:**
- ✅ Results filtered by criteria
- ✅ Shows available listings only
- ✅ Price displayed in ₹

---

### Test 9: Create Booking

**Prerequisites:** 
- Logged in as GUEST user
- Listing published and available

**Steps:**
1. Click listing from search results
2. Select check-in date: +7 days
3. Select check-out date: +10 days
4. Guests: 4
5. Click "Book Now"
6. Review price breakdown
7. Click "Confirm Booking"

**Expected:**
- ✅ Booking created in PENDING status
- ✅ Price breakdown shown:
  - Nightly rate × nights
  - Cleaning fee
  - Security deposit
  - Platform fee (5%)
  - GST (18%)
  - Total
- ✅ Payment order created
- ✅ Razorpay modal opens

**API Test:**
```bash
curl http://localhost:9000/api/bookings \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "listing-id-here",
    "checkIn": "2026-05-07T00:00:00Z",
    "checkOut": "2026-05-10T00:00:00Z",
    "guests": 4
  }'
```

---

## 💳 Payments

### Test 10: Razorpay Payment Flow

**Steps:**
1. From booking confirmation, click "Pay Now"
2. Razorpay modal opens
3. Select payment method:
   - Cards / UPI / Net Banking / EMI
4. Enter test card details:
   - Number: `4111 1111 1111 1111`
   - CVV: `123`
   - Expiry: `12/28`
5. Click "Pay"
6. Confirm OTP (auto-fills)

**Expected:**
- ✅ Payment captured
- ✅ Booking status → CONFIRMED
- ✅ Confirmation email sent
- ✅ Invoice generated
- ✅ Redirect to booking details

**API Test (Direct Order Creation):**
```bash
# Create payment order
curl http://localhost:9000/api/payments/create-order \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"bookingId": "booking-id-here"}'

# Should return:
# {
#   "razorpayOrderId": "order_xxx",
#   "razorpayKeyId": "key_xxx",
#   "amount": 50000,
#   "currency": "INR",
#   "upiLinks": { ... }
# }
```

---

### Test 11: Refund Policy

**Step 1: Cancel Booking (>7 days before check-in)**
```bash
curl http://localhost:9000/api/bookings/booking-id/cancel \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"reason": "Plans changed"}'
```

**Expected:** 100% refund

**Step 2: Cancel Booking (3-7 days before check-in)**

**Expected:** 50% refund

**Step 3: Cancel Booking (<3 days before check-in)**

**Expected:** 0% refund (non-refundable)

---

## ✅ Aadhaar Verification

### Test 12: Verify Aadhaar

**Prerequisites:** Logged in

**Steps:**
1. Go to Profile → "Verification"
2. Click "Verify Aadhaar"
3. Enter Aadhaar: `123456789012`
4. Check "I consent to Aadhaar verification"
5. Click "Verify"

**Expected:**
- ✅ Verifies checksum (Verhoeff algorithm)
- ✅ Hashes Aadhaar (never stored raw)
- ✅ Displays masked: XXXX-XXXX-9012
- ✅ Sets aadhaarVerified = true
- ✅ Prevents duplicate verification

**API Test:**
```bash
curl http://localhost:9000/api/auth/aadhaar/verify \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "aadhaarNumber": "123456789012",
    "consent": true
  }'
```

**Test Duplicate Prevention:**
- Verify Aadhaar with Account A
- Try verifying same Aadhaar with Account B
- Expected: 409 "This Aadhaar is already linked to another account"

---

## 📱 WhatsApp Notifications

### Test 13: WhatsApp Opt-in

**Prerequisites:** Logged in, Twilio configured

**Steps:**
1. Go to Profile → "Notifications"
2. Enter WhatsApp number: `+919876543210`
3. Check "Receive updates on WhatsApp"
4. Click "Save"

**Expected:**
- ✅ WhatsApp phone saved
- ✅ Opt-in flag set
- ✅ Receives booking confirmations via WhatsApp

**API Test:**
```bash
curl http://localhost:9000/api/users/whatsapp \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "whatsappPhone": "9876543210",
    "optIn": true
  }'
```

### Test 14: Booking Notification via WhatsApp

**Steps:**
1. User with WhatsApp opt-in creates booking
2. Payment successful
3. Check WhatsApp inbox (or Twilio logs)

**Expected:**
- ✅ Receives message:
  ```
  🏠 StayDesi — Booking Confirmed!
  
  Your booking for [PROPERTY] is confirmed!
  📅 Check-in: May 7
  📅 Check-out: May 10
  💰 Total: ₹15,000
  
  Your host [HOST NAME] will be expecting you.
  ```

**Check Twilio Logs:**
```bash
# Visit Twilio Dashboard → Message Logs
# Filter by WhatsApp
```

---

## 🌍 Vernacular Support

### Test 15: Tamil Language

**Steps:**
1. Open http://localhost:9000
2. Click language toggle (bottom-right)
3. Select "தமிழ்" (Tamil)
4. Page refreshes in Tamil

**Expected:**
- ✅ Hero section: "இந்தியாவின் தனித்துவமான தங்குமிடங்கள்"
- ✅ Categories: "கடற்கரைகள்", "மலைகள்", etc.
- ✅ Buttons: "தேடு", "ஆரம்பிக்கவும்", etc.
- ✅ Language persists on refresh

**Verify in Browser:**
```javascript
// Check locale in storage
localStorage.getItem('locale')  // Should be "ta"

// Check i18n context
console.log(document.documentElement.lang)  // Should be "ta"
```

### Test 16: Telugu Language

**Steps:**
1. Select "తెలుగు" (Telugu)
2. Verify all text changes

**Expected:**
- ✅ Categories: "సాగర సৈకतం" → "బీచ్‌లు"
- ✅ All 60+ keys translated

### Test 17: Bengali Language

**Steps:**
1. Select "বাংলা" (Bengali)
2. Verify translations

**Expected:**
- ✅ Hero: "ভারতের অনন্য থাকার জায়গা খুঁজুন"
- ✅ Search works in Bengali

---

## 💸 UPI Payments

### Test 18: UPI Deep Links

**Prerequisites:** Razorpay payment order created

**API Test:**
```bash
# Create order and check UPI links
curl http://localhost:9000/api/payments/create-order \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"bookingId": "booking-id"}' \
  | jq '.data.upiLinks'
```

**Expected Response:**
```json
{
  "generic": "upi://pay?pa=staydesi@razorpay&pn=StayDesi&am=5000.00&...",
  "gpay": "tez://upi/pay?...",
  "phonepe": "phonepe://pay?...",
  "paytm": "paytmmp://pay?...",
  "bhim": "upi://pay?...",
  "webFallback": "https://upi.link/pay?...",
  "qrData": "upi://pay?..."
}
```

### Test 19: UPI Mobile Link (Manual)

**Steps on Mobile:**
1. Open Chrome on Android phone
2. Visit: `http://192.168.x.x:9000` (your machine IP)
3. Create booking → "Pay Now"
4. Razorpay opens
5. Tap "UPI Link"
6. Select GPay/PhonePe app
7. App opens with pre-filled details

**Expected:**
- ✅ Deep link launches UPI app
- ✅ Amount pre-filled: ₹5,000
- ✅ Merchant: StayDesi
- ✅ Reference: Booking ID

---

## 📄 GST Invoices

### Test 20: Standard GST Invoice

**Prerequisites:** Completed booking with payment

**Steps:**
1. Go to Booking Details
2. Click "View Invoice"
3. Invoice displays with:
   - SAC Code: 998525
   - Line items with GST rate
   - CGST/SGST breakdown (intra-state) OR IGST (inter-state)

**Expected:**
- ✅ Accommodation GST: 12% (if nightly rate ≤ ₹7,500) or 18% (if > ₹7,500)
- ✅ Platform fee GST: 18%
- ✅ Security deposit: 0% GST
- ✅ Total matches booking amount

**API Test:**
```bash
curl "http://localhost:9000/api/bookings/booking-id/invoice" \
  | jq '.data.gstBreakdown'
```

### Test 21: Corporate GST Invoice

**Steps:**
1. Guest with corporate GSTIN: `29ABCPT5055K1Z0`
2. Complete booking
3. Click "View Invoice"
4. Enter company details:
   - Company Name: "ABC Corp"
   - GSTIN: `29ABCPT5055K1Z0`
   - State: "Maharashtra"
5. Click "Generate Corporate Invoice"

**Expected:**
- ✅ Invoice saved to GSTInvoice table
- ✅ Supplier GSTIN included
- ✅ Recipient GSTIN included
- ✅ Place of Supply shown
- ✅ IGST applied (inter-state supply)

**API Test:**
```bash
curl "http://localhost:9000/api/bookings/booking-id/invoice?gstin=29ABCPT5055K1Z0&company=ABC%20Corp&state=Maharashtra"
```

---

## 💬 Messaging

### Test 22: Send Message Between Host & Guest

**Prerequisites:** 
- User A = Host
- User B = Guest
- Both logged in (separate browser/incognito)

**Steps (Guest → Host):**
1. View listing
2. Click "Contact Host"
3. Type message: "Is WiFi included?"
4. Click "Send"

**Expected:**
- ✅ Message created
- ✅ Appears in conversation
- ✅ Timestamp shown
- ✅ Host receives notification

**API Test:**
```bash
curl http://localhost:9000/api/messages \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "recipientId": "host-user-id",
    "content": "Is WiFi included?"
  }'
```

### Test 23: Conversation Pagination

**Steps:**
1. Exchange 100+ messages
2. Go to Messages
3. Load older messages (scroll up)

**Expected:**
- ✅ Cursor pagination works
- ✅ Load 50 messages at a time
- ✅ "hasMore" indicates more available

**API Test:**
```bash
# Get first page
curl "http://localhost:9000/api/messages/conversation-id"

# Get next page using cursor
curl "http://localhost:9000/api/messages/conversation-id?cursor=message-id&limit=50"
```

---

## 🔑 User Profile

### Test 24: Profile Management

**Steps:**
1. Go to Profile
2. Update:
   - Name: "John Doe"
   - Bio: "Travel enthusiast"
   - Photo: Upload image
3. Click "Save"

**Expected:**
- ✅ Changes saved
- ✅ Photo uploaded to Cloudinary
- ✅ Changes visible immediately

**API Test:**
```bash
curl http://localhost:9000/api/users/me \
  -X PUT \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "bio": "Travel enthusiast"
  }'
```

### Test 25: Host Profile (GST, Banking)

**Steps:**
1. Go to Host Dashboard → "Profile"
2. Fill:
   - GST Number: `29ABCPT5055K1Z0`
   - PAN Number: `AAAPL5055K`
   - Payout Method: "UPI"
   - UPI ID: `john.doe@okhdfcbank`
   - Business Name: "John's Homestays"
3. Click "Save"

**Expected:**
- ✅ Profile saved
- ✅ GST validation (15 chars)
- ✅ PAN validation format
- ✅ UPI format validated
- ✅ Used for invoice generation

---

## 🏆 Advanced Testing

### Test 26: Rate Limiting

**Purpose:** Verify rate limiters work

```bash
# Test API rate limit (60/min)
for i in {1..65}; do
  curl http://localhost:9000/api/listings -s -o /dev/null -w "%{http_code}\n"
done
# Expected: 429 after 60 requests

# Test OTP rate limit (3/10min)
for i in {1..5}; do
  curl http://localhost:9000/api/auth/otp/send \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone":"9876543210"}' -s -w "%{http_code}\n"
done
# Expected: 429 after 3 requests
```

### Test 27: Caching

```bash
# First request (no cache)
time curl http://localhost:9000/api/listings?city=Goa -s > /dev/null

# Second request (from Redis cache - faster)
time curl http://localhost:9000/api/listings?city=Goa -s > /dev/null

# Expected: 2nd request ~100ms faster
```

### Test 28: Error Handling

**Test 400 Errors:**
```bash
# Missing required field
curl http://localhost:9000/api/listings \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"title": "Test"}'
# Expected: 400 with validation error
```

**Test 403 Errors:**
```bash
# Try to edit another user's listing
curl "http://localhost:9000/api/listings/other-users-listing-id" \
  -X PUT \
  -d '{"title": "Hacked!"}'
# Expected: 403 Unauthorized
```

---

## ✅ Final Checklist

- [ ] Can login with Google OAuth
- [ ] Can create listing as host
- [ ] Can book listing as guest
- [ ] Payment works with test card
- [ ] Aadhaar verification works
- [ ] WhatsApp notifications send
- [ ] Can switch to Tamil/Telugu/Bengali
- [ ] UPI links generate correctly
- [ ] GST invoice shows proper taxes
- [ ] Messages work between users
- [ ] Rate limiting kicks in
- [ ] All 404/403/400 errors handled gracefully

---

## 🐛 Debugging

### Enable Query Logging
```bash
# In .env.local
DATABASE_LOG=query,info

# Restart dev server
npm run dev
```

### Check Redis Connection
```bash
curl $UPSTASH_REDIS_REST_URL/ping -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN"
```

### Verify Razorpay Webhook
- Go to Razorpay Dashboard → Settings → Webhooks
- Check logs for callback events
- Should see: `payment.captured`, `payment.authorized`

---

## 📞 Support

- **Issues**: See GitHub issues
- **Logs**: Check browser console (F12) + server logs
- **Email**: support@staydesi.in

---

**Happy Testing! 🎉**
