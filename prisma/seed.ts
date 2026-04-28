import { PrismaClient, Role, Language, PropertyType, Category, ListingStatus, VerificationStatus, ExperienceType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding StayDesi database...\n");

  // ─── HOSTS ────────────────────────────────────────────

  const hostGoa = await prisma.user.upsert({
    where: { email: "priya.fernandes@staydesi.in" },
    update: {},
    create: {
      name: "Priya Fernandes",
      email: "priya.fernandes@staydesi.in",
      phone: "9876543210",
      phoneVerified: true,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      bio: "Born and raised in Goa. I love sharing the coastal life with travelers from around the world. My family has been in the hospitality business for three generations.",
      role: Role.HOST,
      preferredLanguage: Language.en,
      aadhaarVerified: true,
      hostProfile: {
        create: {
          displayName: "Priya",
          gstNumber: "30AABCP1234G1Z5",
          gstVerified: true,
          panNumber: "AABCP1234G",
          superhost: true,
          responseRate: 98,
          responseTimeMin: 15,
          acceptanceRate: 95,
          totalEarningsInr: 1850000,
          languages: [Language.en, Language.hi, Language.mr],
          bankAccountName: "Priya Fernandes",
          bankName: "State Bank of India",
          bankIfsc: "SBIN0001234",
        },
      },
    },
  });

  const hostManali = await prisma.user.upsert({
    where: { email: "vikram.thakur@staydesi.in" },
    update: {},
    create: {
      name: "Vikram Thakur",
      email: "vikram.thakur@staydesi.in",
      phone: "9876543211",
      phoneVerified: true,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      bio: "Mountain enthusiast and host in the beautiful Kullu Valley. I run a family-owned cottage with views of the Himalayas that will take your breath away.",
      role: Role.HOST,
      preferredLanguage: Language.hi,
      aadhaarVerified: true,
      hostProfile: {
        create: {
          displayName: "Vikram",
          superhost: true,
          responseRate: 96,
          responseTimeMin: 30,
          acceptanceRate: 90,
          totalEarningsInr: 920000,
          languages: [Language.en, Language.hi],
        },
      },
    },
  });

  const hostRajasthan = await prisma.user.upsert({
    where: { email: "meera.rathore@staydesi.in" },
    update: {},
    create: {
      name: "Meera Rathore",
      email: "meera.rathore@staydesi.in",
      phone: "9876543212",
      phoneVerified: true,
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
      bio: "I restored my family's 200-year-old haveli in Jaipur and opened it to guests. Experience authentic Rajasthani hospitality with home-cooked dal bati churma.",
      role: Role.HOST,
      preferredLanguage: Language.hi,
      aadhaarVerified: true,
      hostProfile: {
        create: {
          displayName: "Meera",
          gstNumber: "08AABCM5678H1Z3",
          gstVerified: true,
          superhost: false,
          responseRate: 88,
          responseTimeMin: 45,
          acceptanceRate: 85,
          totalEarningsInr: 650000,
          languages: [Language.en, Language.hi],
        },
      },
    },
  });

  const hostKerala = await prisma.user.upsert({
    where: { email: "anand.nair@staydesi.in" },
    update: {},
    create: {
      name: "Anand Nair",
      email: "anand.nair@staydesi.in",
      phone: "9876543213",
      phoneVerified: true,
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
      bio: "Living on the backwaters of Alleppey for 40 years. My houseboat is a traditional kettuvallam converted into a comfortable floating home. Freshly caught fish for dinner!",
      role: Role.HOST,
      preferredLanguage: Language.en,
      aadhaarVerified: true,
      hostProfile: {
        create: {
          displayName: "Anand",
          gstNumber: "32AABCN9012J1Z1",
          gstVerified: true,
          superhost: true,
          responseRate: 99,
          responseTimeMin: 10,
          acceptanceRate: 97,
          totalEarningsInr: 2100000,
          languages: [Language.en, Language.hi, Language.ta],
        },
      },
    },
  });

  const hostCoorg = await prisma.user.upsert({
    where: { email: "kavitha.somanna@staydesi.in" },
    update: {},
    create: {
      name: "Kavitha Somanna",
      email: "kavitha.somanna@staydesi.in",
      phone: "9876543214",
      phoneVerified: true,
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
      bio: "Our family coffee estate in Coorg has been producing the finest arabica for decades. Stay among the coffee plants and wake up to mist-covered hills.",
      role: Role.HOST,
      preferredLanguage: Language.en,
      aadhaarVerified: true,
      hostProfile: {
        create: {
          displayName: "Kavitha",
          superhost: true,
          responseRate: 94,
          responseTimeMin: 20,
          acceptanceRate: 92,
          totalEarningsInr: 1350000,
          languages: [Language.en, Language.hi],
        },
      },
    },
  });

  console.log("✅ Created 5 hosts\n");

  // ─── SAMPLE GUEST ─────────────────────────────────────

  const guest = await prisma.user.upsert({
    where: { email: "rahul.sharma@gmail.com" },
    update: {},
    create: {
      name: "Rahul Sharma",
      email: "rahul.sharma@gmail.com",
      phone: "9988776655",
      phoneVerified: true,
      role: Role.GUEST,
      preferredLanguage: Language.hi,
      aadhaarVerified: true,
    },
  });

  console.log("✅ Created sample guest\n");

  // ─── LISTINGS ─────────────────────────────────────────

  // Helper: convert INR to paise
  const inr = (rupees: number) => rupees * 100;

  // 1. Goa Beach Villa
  const goaListing = await prisma.listing.create({
    data: {
      title: "Sunset Beach Villa with Private Pool — South Goa",
      slug: "sunset-beach-villa-south-goa",
      description: `Welcome to our stunning 3-bedroom beach villa in Benaulim, South Goa — just 200 meters from the golden sands.

Wake up to the sound of waves and enjoy your morning chai by the private infinity pool overlooking coconut palms. The villa features a fully equipped kitchen with a local cook available on request (Goan fish curry is a must!).

The property is surrounded by a lush tropical garden with a hammock area, outdoor shower, and a barbecue pit for those sunset seafood sessions. Palolem and Colva beaches are a short drive away.

Perfect for families, couples, or a group of friends looking for a luxurious yet authentic Goan experience. We provide complimentary bicycles to explore the village.`,
      status: ListingStatus.PUBLISHED,
      verificationStatus: VerificationStatus.VERIFIED,
      propertyType: PropertyType.VILLA,
      category: Category.BEACH,
      address: "House No. 42, Vas Vaddo",
      landmark: "Near Benaulim Beach",
      city: "Benaulim",
      state: "Goa",
      pincode: "403716",
      latitude: 15.2643,
      longitude: 73.9365,
      maxGuests: 8,
      bedrooms: 3,
      beds: 4,
      bathrooms: 3,
      amenities: [
        "Private pool", "WiFi 100 Mbps", "AC in all rooms", "Beach access",
        "Full kitchen", "Cook available", "Free parking", "Bicycles",
        "BBQ grill", "Outdoor shower", "Smart TV", "Washing machine",
        "Hot water", "Power backup", "First aid kit", "Fire extinguisher",
      ],
      houseRules: "No loud music after 10 PM. Respect the local village community. No smoking indoors. Pets allowed with prior approval.",
      pricePerNightInr: inr(8500),
      cleaningFeeInr: inr(1500),
      securityDepositInr: inr(5000),
      weeklyDiscountPct: 10,
      monthlyDiscountPct: 20,
      extraGuestFeeInr: inr(500),
      baseGuestCount: 4,
      instantBook: true,
      selfCheckIn: true,
      petsAllowed: true,
      wifiAvailable: true,
      acAvailable: true,
      parkingAvailable: true,
      avgRating: 4.92,
      reviewCount: 147,
      viewCount: 8420,
      bookingCount: 312,
      hostId: hostGoa.id,
      images: {
        create: [
          { cloudinaryId: "staydesi/goa-villa-1", url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200", order: 0, isCover: true, caption: "Villa exterior with pool" },
          { cloudinaryId: "staydesi/goa-villa-2", url: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200", order: 1, isCover: false, caption: "Living room" },
          { cloudinaryId: "staydesi/goa-villa-3", url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200", order: 2, isCover: false, caption: "Master bedroom" },
          { cloudinaryId: "staydesi/goa-villa-4", url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200", order: 3, isCover: false, caption: "Pool at sunset" },
          { cloudinaryId: "staydesi/goa-villa-5", url: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200", order: 4, isCover: false, caption: "Beach nearby" },
        ],
      },
    },
  });

  // 2. Manali Mountain Cottage
  const manaliListing = await prisma.listing.create({
    data: {
      title: "Himalayan View Cottage with Fireplace — Old Manali",
      slug: "himalayan-view-cottage-old-manali",
      description: `Escape to our cozy wooden cottage perched on a hillside in Old Manali with panoramic views of the Dhauladhar range and the Beas River valley.

Built with traditional Himachali wood and stone, this 2-bedroom cottage features a crackling fireplace, heated floors, and floor-to-ceiling windows framing snow-capped peaks. The sun-drenched balcony is perfect for morning yoga or evening maggi with chai.

Located in a quiet apple orchard, you're just a 10-minute walk from the cafes and shops of Old Manali, yet far enough to enjoy complete tranquility. Solang Valley, Rohtang Pass, and Jogini Falls are easy day trips.

Our caretaker Ramu bhai lives next door and prepares authentic Himachali siddu and trout on request. We also arrange guided treks and paragliding.`,
      status: ListingStatus.PUBLISHED,
      verificationStatus: VerificationStatus.VERIFIED,
      propertyType: PropertyType.COTTAGE,
      category: Category.MOUNTAINS,
      address: "Apple Orchard Lane, Goshal Village",
      landmark: "Near Manu Temple",
      city: "Manali",
      state: "Himachal Pradesh",
      pincode: "175131",
      latitude: 32.2718,
      longitude: 77.1740,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: [
        "Fireplace", "Heated floors", "Mountain view", "WiFi",
        "Full kitchen", "Balcony", "Caretaker on-site", "Hot water (24/7)",
        "Bonfire area", "Parking", "Trekking arrangement", "First aid kit",
      ],
      houseRules: "No smoking inside the cottage. Carry warm clothes in winter. Trek at your own risk. Gate closes at 11 PM.",
      pricePerNightInr: inr(3500),
      cleaningFeeInr: inr(500),
      securityDepositInr: inr(2000),
      weeklyDiscountPct: 15,
      monthlyDiscountPct: 30,
      extraGuestFeeInr: inr(400),
      baseGuestCount: 2,
      instantBook: false,
      selfCheckIn: false,
      acAvailable: false,
      wifiAvailable: true,
      parkingAvailable: true,
      avgRating: 4.85,
      reviewCount: 93,
      viewCount: 5670,
      bookingCount: 198,
      hostId: hostManali.id,
      images: {
        create: [
          { cloudinaryId: "staydesi/manali-cottage-1", url: "https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=1200", order: 0, isCover: true, caption: "Cottage with mountain backdrop" },
          { cloudinaryId: "staydesi/manali-cottage-2", url: "https://images.unsplash.com/photo-1595521624992-48a59aef95e3?w=1200", order: 1, isCover: false, caption: "Cozy interior with fireplace" },
          { cloudinaryId: "staydesi/manali-cottage-3", url: "https://images.unsplash.com/photo-1470770841108-b6c14eb3000f?w=1200", order: 2, isCover: false, caption: "Mountain view from balcony" },
          { cloudinaryId: "staydesi/manali-cottage-4", url: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1200", order: 3, isCover: false, caption: "Apple orchard" },
        ],
      },
    },
  });

  // 3. Rajasthan Heritage Haveli
  const jaipurListing = await prisma.listing.create({
    data: {
      title: "200-Year-Old Heritage Haveli — Pink City, Jaipur",
      slug: "heritage-haveli-pink-city-jaipur",
      description: `Step back in time at our lovingly restored 200-year-old haveli in the heart of Jaipur's Pink City. This architectural gem features original jharokha windows, hand-painted frescoes, and a central courtyard with a tulsi plant — just as it was two centuries ago.

The 4-bedroom haveli retains its old-world charm while offering modern comforts: AC, WiFi, and ensuite bathrooms with copper fixtures. Each room is themed after a Rajasthani raga and decorated with antique furniture, block-printed fabrics, and mirrorwork.

Wake up to the sound of temple bells, enjoy breakfast on the rooftop terrace with views of Nahargarh Fort, and spend evenings watching the city glow in golden light. Our family cook prepares traditional Rajasthani thalis — dal bati churma, laal maas, and fresh ghevar.

Hawa Mahal, City Palace, and Jantar Mantar are all within walking distance. We arrange heritage walks, block-printing workshops, and camel cart rides.`,
      status: ListingStatus.PUBLISHED,
      verificationStatus: VerificationStatus.VERIFIED,
      propertyType: PropertyType.HERITAGE_HAVELI,
      category: Category.HERITAGE,
      address: "Haveli No. 18, Chandpole Bazaar",
      landmark: "Near Hawa Mahal",
      city: "Jaipur",
      state: "Rajasthan",
      pincode: "302001",
      latitude: 26.9235,
      longitude: 75.8267,
      maxGuests: 10,
      bedrooms: 4,
      beds: 5,
      bathrooms: 4,
      amenities: [
        "Rooftop terrace", "Central courtyard", "WiFi", "AC",
        "Home-cooked meals", "Heritage architecture", "Antique furnishings",
        "Hot water", "City view", "Parking", "Laundry service",
        "Block-printing workshop", "Heritage walk available",
      ],
      houseRules: "Please remove shoes before entering rooms. No alcohol on the rooftop after 10 PM. Photography of frescoes with flash is not allowed. Respect the heritage structure.",
      pricePerNightInr: inr(6000),
      cleaningFeeInr: inr(800),
      securityDepositInr: inr(3000),
      weeklyDiscountPct: 12,
      monthlyDiscountPct: 25,
      extraGuestFeeInr: inr(600),
      baseGuestCount: 2,
      instantBook: true,
      selfCheckIn: false,
      acAvailable: true,
      wifiAvailable: true,
      parkingAvailable: true,
      avgRating: 4.78,
      reviewCount: 67,
      viewCount: 4320,
      bookingCount: 145,
      hostId: hostRajasthan.id,
      images: {
        create: [
          { cloudinaryId: "staydesi/jaipur-haveli-1", url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200", order: 0, isCover: true, caption: "Haveli courtyard" },
          { cloudinaryId: "staydesi/jaipur-haveli-2", url: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=1200", order: 1, isCover: false, caption: "Rooftop with Nahargarh Fort view" },
          { cloudinaryId: "staydesi/jaipur-haveli-3", url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200", order: 2, isCover: false, caption: "Heritage bedroom" },
          { cloudinaryId: "staydesi/jaipur-haveli-4", url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200", order: 3, isCover: false, caption: "Hand-painted frescoes" },
        ],
      },
    },
  });

  // 4. Kerala Houseboat
  const keralaListing = await prisma.listing.create({
    data: {
      title: "Premium Kettuvallam Houseboat — Alleppey Backwaters",
      slug: "kettuvallam-houseboat-alleppey-backwaters",
      description: `Cruise through the enchanting backwaters of Alleppey on our traditional kettuvallam — a handcrafted wooden houseboat made without a single nail, following centuries-old techniques.

This premium 2-bedroom houseboat features a covered upper deck with cane chairs for birdwatching, a dining area serving fresh Kerala cuisine, and bedrooms with large windows opening to the emerald waterways. Watch kingfishers dive, palm trees sway, and village life unfold from your floating home.

Our experienced crew of three — a captain, a cook, and a helper — ensures a seamless experience. Meals are the highlight: think karimeen (pearl spot fish) pollichathu, appam with stew, and freshly toddy-tapped from roadside palms.

The overnight cruise covers the Vembanad Lake route, passing through narrow canals, paddy fields, and coir-making villages. You'll dock at a quiet spot under the stars — pure magic.`,
      status: ListingStatus.PUBLISHED,
      verificationStatus: VerificationStatus.VERIFIED,
      propertyType: PropertyType.HOUSEBOAT,
      category: Category.BACKWATERS,
      address: "Finishing Point Jetty, ATDC Boat House",
      landmark: "Alleppey Boat Jetty",
      city: "Alleppey",
      state: "Kerala",
      pincode: "688013",
      latitude: 9.4981,
      longitude: 76.3388,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: [
        "Full crew (3 members)", "All meals included", "Upper deck",
        "Ensuite bathrooms", "Life jackets", "Fishing equipment",
        "Birdwatching deck", "Sunset cruise", "Village stop",
        "Fresh Kerala cuisine", "Toddy tasting",
      ],
      houseRules: "Life jackets must be worn by children at all times. No swimming in backwaters. No plastic bottles — we provide filtered water. Checkout by 9 AM.",
      pricePerNightInr: inr(12000),
      cleaningFeeInr: inr(0),
      securityDepositInr: inr(3000),
      weeklyDiscountPct: 0,
      monthlyDiscountPct: 0,
      extraGuestFeeInr: inr(1500),
      baseGuestCount: 2,
      instantBook: false,
      selfCheckIn: false,
      acAvailable: true,
      wifiAvailable: false,
      parkingAvailable: false,
      avgRating: 4.95,
      reviewCount: 203,
      viewCount: 12400,
      bookingCount: 487,
      hostId: hostKerala.id,
      images: {
        create: [
          { cloudinaryId: "staydesi/kerala-boat-1", url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200", order: 0, isCover: true, caption: "Houseboat on backwaters" },
          { cloudinaryId: "staydesi/kerala-boat-2", url: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200", order: 1, isCover: false, caption: "Upper deck" },
          { cloudinaryId: "staydesi/kerala-boat-3", url: "https://images.unsplash.com/photo-1590080875897-59f5a0db2e4b?w=1200", order: 2, isCover: false, caption: "Bedroom interior" },
          { cloudinaryId: "staydesi/kerala-boat-4", url: "https://images.unsplash.com/photo-1567157577867-05ccb1388e13?w=1200", order: 3, isCover: false, caption: "Kerala thali" },
        ],
      },
    },
  });

  // 5. Coorg Coffee Estate Bungalow
  const coorgListing = await prisma.listing.create({
    data: {
      title: "Colonial Coffee Estate Bungalow — Madikeri, Coorg",
      slug: "coffee-estate-bungalow-madikeri-coorg",
      description: `Nestled in a 50-acre Arabica coffee estate at 3,800 feet above sea level, this colonial-era bungalow in Coorg is where time slows down and the aroma of coffee fills every breath.

The 3-bedroom bungalow was built in 1920 and retains its original Burma teak floors, high ceilings, and wraparound verandah. We've added modern comforts — plush beds, rain showers, and a fully stocked bar with local wines and coffee liqueur.

Wake up to misty mornings with a cup of estate-grown filter coffee. Take a guided coffee plantation walk, learn the bean-to-cup process, and pick your own beans during harvest season (Nov–Feb). Afternoons are for hiking to the nearby Abbi Falls or spotting Malabar giant squirrels in the canopy.

Evenings feature bonfire sessions with Coorgi pandi curry and akki roti prepared by our estate cook, Parvathi akka. The stargazing from the verandah is unmatched — zero light pollution.`,
      status: ListingStatus.PUBLISHED,
      verificationStatus: VerificationStatus.VERIFIED,
      propertyType: PropertyType.BUNGALOW,
      category: Category.COUNTRYSIDE,
      address: "Somanna Estate, Galibeedu Post",
      landmark: "12 km from Madikeri Town",
      city: "Madikeri",
      state: "Karnataka",
      pincode: "571201",
      latitude: 12.4244,
      longitude: 75.7382,
      maxGuests: 6,
      bedrooms: 3,
      beds: 3,
      bathrooms: 3,
      amenities: [
        "Coffee plantation walk", "Estate-grown filter coffee", "Bonfire",
        "WiFi", "Hot water", "Full kitchen", "Cook available",
        "Verandah", "Mountain view", "Trekking trails", "Birdwatching",
        "Parking", "Caretaker on-site", "Power backup", "Stargazing",
      ],
      houseRules: "No loud music — wildlife sanctuary nearby. Don't pluck coffee beans without guide. Carry leech socks during monsoon. Gate closes at 9 PM for security.",
      pricePerNightInr: inr(5500),
      cleaningFeeInr: inr(800),
      securityDepositInr: inr(2000),
      weeklyDiscountPct: 15,
      monthlyDiscountPct: 30,
      extraGuestFeeInr: inr(500),
      baseGuestCount: 2,
      instantBook: true,
      selfCheckIn: false,
      petsAllowed: true,
      acAvailable: false,
      wifiAvailable: true,
      parkingAvailable: true,
      avgRating: 4.88,
      reviewCount: 112,
      viewCount: 6890,
      bookingCount: 234,
      hostId: hostCoorg.id,
      images: {
        create: [
          { cloudinaryId: "staydesi/coorg-estate-1", url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200", order: 0, isCover: true, caption: "Estate bungalow" },
          { cloudinaryId: "staydesi/coorg-estate-2", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200", order: 1, isCover: false, caption: "Misty morning view" },
          { cloudinaryId: "staydesi/coorg-estate-3", url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=1200", order: 2, isCover: false, caption: "Coffee plantation" },
          { cloudinaryId: "staydesi/coorg-estate-4", url: "https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=1200", order: 3, isCover: false, caption: "Verandah seating" },
        ],
      },
    },
  });

  console.log("✅ Created 5 listings:\n");
  console.log(`   🏖️  ${goaListing.title}`);
  console.log(`   🏔️  ${manaliListing.title}`);
  console.log(`   🏛️  ${jaipurListing.title}`);
  console.log(`   🚢  ${keralaListing.title}`);
  console.log(`   ☕  ${coorgListing.title}`);

  // ─── SAMPLE REVIEWS ───────────────────────────────────

  // Create sample bookings first (needed for reviews)
  const sampleBookings = await Promise.all([
    prisma.booking.create({
      data: {
        listingId: goaListing.id,
        guestId: guest.id,
        status: "CHECKED_OUT",
        checkIn: new Date("2026-01-10"),
        checkOut: new Date("2026-01-13"),
        nights: 3,
        guests: 2,
        nightlyRateInr: inr(8500),
        subtotalInr: inr(25500),
        cleaningFeeInr: inr(1500),
        securityDepositInr: inr(5000),
        serviceFeeInr: inr(3570),
        gstAmountInr: inr(642),
        totalInr: inr(31212),
        hostPayoutInr: inr(26235),
        paymentStatus: "CAPTURED",
        paymentMethod: "UPI",
        invoiceNumber: "SD-2026-00001",
      },
    }),
    prisma.booking.create({
      data: {
        listingId: keralaListing.id,
        guestId: guest.id,
        status: "CHECKED_OUT",
        checkIn: new Date("2026-02-14"),
        checkOut: new Date("2026-02-15"),
        nights: 1,
        guests: 2,
        nightlyRateInr: inr(12000),
        subtotalInr: inr(12000),
        cleaningFeeInr: inr(0),
        securityDepositInr: inr(3000),
        serviceFeeInr: inr(1680),
        gstAmountInr: inr(302),
        totalInr: inr(13982),
        hostPayoutInr: inr(11640),
        paymentStatus: "CAPTURED",
        paymentMethod: "CARD",
        invoiceNumber: "SD-2026-00002",
      },
    }),
  ]);

  // Create reviews
  await Promise.all([
    prisma.review.create({
      data: {
        bookingId: sampleBookings[0].id,
        listingId: goaListing.id,
        authorId: guest.id,
        rating: 5,
        cleanliness: 5,
        communication: 5,
        location: 5,
        value: 4.5,
        accuracy: 5,
        checkIn: 5,
        text: "Absolutely stunning villa! Priya was an incredible host — she even arranged a local fish market tour for us. The pool was spotless, the beach was a 2-minute walk, and her cook made the best prawn curry I've ever had. We're already planning our next trip. Highly recommend for anyone visiting South Goa!",
        verifiedStay: true,
        hostReply: "Thank you so much, Rahul! It was a pleasure hosting you and your family. The prawns are always freshest in January 😄 See you next time!",
        hostRepliedAt: new Date("2026-01-15"),
      },
    }),
    prisma.review.create({
      data: {
        bookingId: sampleBookings[1].id,
        listingId: keralaListing.id,
        authorId: guest.id,
        rating: 5,
        cleanliness: 5,
        communication: 5,
        location: 5,
        value: 5,
        accuracy: 5,
        checkIn: 5,
        text: "The houseboat experience was magical — especially for Valentine's Day. The crew was attentive, the karimeen fish was heavenly, and falling asleep to the gentle rocking of the boat under a blanket of stars was unforgettable. Anand bhai's recommendations for the village stops were perfect. This is the real Kerala.",
        verifiedStay: true,
      },
    }),
  ]);

  console.log("\n✅ Created sample bookings and reviews");

  // ─── SAMPLE EXPERIENCES ───────────────────────────────

  await Promise.all([
    prisma.experience.create({
      data: {
        title: "Spice Plantation Walk & Keralan Cooking Class",
        slug: "spice-walk-cooking-class-alleppey",
        description: "Join Anand for a 4-hour immersive experience through a family spice garden. Learn to identify cardamom, pepper, cinnamon, and clove plants. Then cook a full Kerala sadhya (feast) with 12 dishes including avial, olan, and payasam using freshly picked spices.",
        type: ExperienceType.COOKING_CLASS,
        status: ListingStatus.PUBLISHED,
        verificationStatus: VerificationStatus.VERIFIED,
        city: "Alleppey",
        state: "Kerala",
        meetingPoint: "ATDC Boat Jetty, Alleppey",
        latitude: 9.4981,
        longitude: 76.3388,
        durationMinutes: 240,
        maxParticipants: 8,
        languages: [Language.en, Language.hi],
        includes: ["All ingredients", "Recipe booklet", "Spice samples to take home", "Full meal"],
        whatToBring: ["Comfortable clothes", "Mosquito repellent"],
        pricePerPersonInr: inr(2500),
        groupDiscountPct: 10,
        coverImageUrl: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800",
        images: [
          "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800",
          "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=800",
        ],
        avgRating: 4.9,
        reviewCount: 45,
        bookingCount: 120,
        hostId: hostKerala.id,
      },
    }),
    prisma.experience.create({
      data: {
        title: "Sunrise Trek to Jogini Falls — Manali",
        slug: "sunrise-trek-jogini-falls-manali",
        description: "A moderate 3-hour trek from Vashisht village to the stunning 150-ft Jogini Falls. We start at 5:30 AM to catch the sunrise over the Pir Panjal range. The trail passes through deodar forests and Himalayan meadows. Hot chai and parathas at the top!",
        type: ExperienceType.TREK,
        status: ListingStatus.PUBLISHED,
        verificationStatus: VerificationStatus.VERIFIED,
        city: "Manali",
        state: "Himachal Pradesh",
        meetingPoint: "Vashisht Temple, Manali",
        latitude: 32.2718,
        longitude: 77.1740,
        durationMinutes: 180,
        maxParticipants: 12,
        languages: [Language.en, Language.hi],
        includes: ["Certified guide", "Breakfast at top", "First aid support", "Trekking poles"],
        whatToBring: ["Sturdy shoes", "Water bottle", "Warm layer", "Sunscreen"],
        pricePerPersonInr: inr(1200),
        groupDiscountPct: 15,
        coverImageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800",
        images: [
          "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800",
          "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=800",
        ],
        avgRating: 4.8,
        reviewCount: 78,
        bookingCount: 250,
        hostId: hostManali.id,
      },
    }),
  ]);

  console.log("✅ Created 2 sample experiences\n");

  // ─── SAMPLE WISHLISTS ─────────────────────────────────

  await Promise.all([
    prisma.wishlist.create({
      data: {
        userId: guest.id,
        listingId: manaliListing.id,
        name: "Mountain Escapes",
      },
    }),
    prisma.wishlist.create({
      data: {
        userId: guest.id,
        listingId: coorgListing.id,
        name: "Weekend Getaways",
      },
    }),
  ]);

  console.log("✅ Created sample wishlists\n");

  // ─── NOTIFICATIONS ────────────────────────────────────

  await prisma.notification.createMany({
    data: [
      {
        userId: guest.id,
        title: "Welcome to StayDesi! 🏡",
        body: "Start exploring unique stays across India — from Goan villas to Himalayan cottages.",
        link: "/",
      },
      {
        userId: guest.id,
        title: "Your Goa trip review is live",
        body: "Priya replied to your review of Sunset Beach Villa. Check it out!",
        link: `/listings/${goaListing.slug}`,
      },
    ],
  });

  console.log("✅ Created notifications\n");

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Seeding complete! StayDesi is ready.");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seeding failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
