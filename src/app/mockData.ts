// Mock data for smartphones
export const smartphones = [
  {
    id: 1,
    name: "iPhone 15 Pro Max",
    brand: "Apple",
    brandId: "apple",
    releaseDate: "2023-09-22",
    price: "$1,199",
    marketPrice: "$1,150 - $1,250",
    availability: "Available",
    rating: 4.8,
    reviewCount: 2834,
    image: "https://via.placeholder.com/300x400.jpg?text=iPhone 15 Pro Max",
    keyFeatures: {
      display: "6.7-inch OLED, 120Hz, 2796x1290",
      chipset: "A17 Pro",
      ram: "8GB",
      storage: "256GB - 1TB",
      camera: "48MP main + 12MP ultra-wide + 12MP telephoto",
      battery: "4685mAh, Fast charging, MagSafe",
      os: "iOS 17"
    },
    specs: {
      ram: "8GB",
      storage: "256GB - 1TB",
      camera: "48MP Main",
      os: "iOS 17",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands 1,2,3,5,7,8,12,13,14,18,19,20,21,25,26,28,30,32,38,40,41,46,48,66,70,77,78,79 SA/NSA/Sub6/mmWave)"
      },
      launch: {
        announced: "2023, September 12",
        status: "Available"
      },
      body: {
        dimensions: "159.9 x 76.7 x 8.2 mm (6.30 x 3.02 x 0.32 in)",
        weight: "221 g (7.80 oz)",
        build: "Glass front, titanium frame, glass back"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 2,
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    brandId: "samsung",
    releaseDate: "2024-01-24",
    price: "$1,299",
    marketPrice: "$1,200 - $1,350",
    availability: "Available",
    rating: 4.8,
    reviewCount: 16809,
    image: "https://via.placeholder.com/300x400.jpg?text=Samsung Galaxy S24 Ultra",
    keyFeatures: {
      display: "6.8-inch Dynamic LTPO AMOLED 2X, 120Hz, 1440x3120",
      chipset: "Snapdragon 8 Gen 3",
      ram: "12GB",
      storage: "256GB - 1TB",
      camera: "200MP main + 12MP ultra-wide + 10MP telephoto 3x + 50MP periscope 5x",
      battery: "5000mAh, 45W wired, 15W wireless",
      os: "Android 14, One UI 6.1"
    },
    specs: {
      ram: "12GB",
      storage: "256GB - 1TB",
      camera: "200MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / CDMA / HSPA / EVDO / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (various global bands including n1, n2, n3, n5, n7, n8, n12, n20, n25, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, January 17",
        status: "Available"
      },
      body: {
        dimensions: "162.3 x 79.0 x 8.6 mm (6.39 x 3.11 x 0.34 in)",
        weight: "233 g (8.21 oz)",
        build: "Glass front (Corning Gorilla Armor), glass back, titanium frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 3,
    name: "Google Pixel 8 Pro",
    brand: "Google",
    brandId: "google",
    releaseDate: "2023-10-12",
    price: "$999",
    marketPrice: "$900 - $1,050",
    availability: "Available",
    rating: 4.8,
    reviewCount: 2000,
    image: "https://via.placeholder.com/300x400.jpg?text=Google Pixel 8 Pro",
    keyFeatures: {
      display: "6.7-inch LTPO OLED, 120Hz, 1344x2992",
      chipset: "Google Tensor G3",
      ram: "12GB",
      storage: "128GB - 1TB",
      camera: "50MP main + 48MP ultra-wide + 48MP telephoto 5x",
      battery: "5050mAh, 30W wired, 23W wireless",
      os: "Android 14"
    },
    specs: {
      ram: "12GB",
      storage: "128GB - 1TB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n12, n20, n28, n38, n40, n41, n66, n77, n78, mmWave in some regions)"
      },
      launch: {
        announced: "2023, October 04",
        status: "Available"
      },
      body: {
        dimensions: "162.6 x 76.5 x 8.8 mm (6.40 x 3.01 x 0.35 in)",
        weight: "213 g (7.51 oz)",
        build: "Glass front (Corning Gorilla Glass Victus 2), glass back, aluminum frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 4,
    name: "OnePlus 12",
    brand: "OnePlus",
    brandId: "oneplus",
    releaseDate: "2024-01-23",
    price: "$799",
    marketPrice: "$750 - $900",
    availability: "Available",
    rating: 4.7,
    reviewCount: 1500,
    image: "https://via.placeholder.com/300x400.jpg?text=OnePlus 12",
    keyFeatures: {
      display: "6.82-inch LTPO AMOLED, 120Hz, 1440x3168",
      chipset: "Snapdragon 8 Gen 3",
      ram: "12GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP main + 48MP ultra-wide + 64MP telephoto 3x",
      battery: "5400mAh, 100W wired, 50W wireless",
      os: "Android 14, OxygenOS 14"
    },
    specs: {
      ram: "12GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2023, December 05",
        status: "Available"
      },
      body: {
        dimensions: "164.3 x 75.8 x 9.2 mm (6.47 x 2.98 x 0.36 in)",
        weight: "220 g (7.76 oz)",
        build: "Glass front (Corning Gorilla Glass Victus 2), glass back, aluminum frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 5,
    name: "iPhone 15 Pro",
    brand: "Apple",
    brandId: "apple",
    releaseDate: "2023-09-22",
    price: "$999",
    marketPrice: "$950 - $1,050",
    availability: "Available",
    rating: 4.8,
    reviewCount: 2150,
    image: "https://via.placeholder.com/300x400.jpg?text=iPhone 15 Pro",
    keyFeatures: {
      display: "6.1-inch OLED, 120Hz, 2556x1179",
      chipset: "A17 Pro",
      ram: "8GB",
      storage: "128GB - 1TB",
      camera: "48MP main + 12MP ultra-wide + 12MP telephoto",
      battery: "3274mAh, Fast charging, MagSafe",
      os: "iOS 17"
    },
    specs: {
      ram: "8GB",
      storage: "128GB - 1TB",
      camera: "48MP Main",
      os: "iOS 17",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands 1,2,3,5,7,8,12,13,14,18,19,20,21,25,26,28,30,32,38,40,41,46,48,66,70,77,78,79 SA/NSA/Sub6/mmWave)"
      },
      launch: {
        announced: "2023, September 12",
        status: "Available"
      },
      body: {
        dimensions: "146.6 x 70.6 x 8.2 mm (5.77 x 2.78 x 0.32 in)",
        weight: "187 g (6.60 oz)",
        build: "Glass front, titanium frame, glass back"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 6,
    name: "Samsung Galaxy S24+",
    brand: "Samsung",
    brandId: "samsung",
    releaseDate: "2024-01-24",
    price: "$1,099",
    marketPrice: "$1,000 - $1,150",
    availability: "Available",
    rating: 4.7,
    reviewCount: 12500,
    image: "https://via.placeholder.com/300x400.jpg?text=Samsung Galaxy S24 Plus",
    keyFeatures: {
      display: "6.7-inch Dynamic LTPO AMOLED 2X, 120Hz, 1080x2340",
      chipset: "Snapdragon 8 Gen 3",
      ram: "12GB",
      storage: "256GB - 512GB",
      camera: "50MP main + 12MP ultra-wide + 10MP telephoto 3x",
      battery: "4900mAh, 45W wired, 15W wireless",
      os: "Android 14, One UI 6.1"
    },
    specs: {
      ram: "12GB",
      storage: "256GB - 512GB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / CDMA / HSPA / EVDO / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (various global bands including n1, n2, n3, n5, n7, n8, n12, n20, n25, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, January 17",
        status: "Available"
      },
      body: {
        dimensions: "158.5 x 75.9 x 7.7 mm (6.24 x 2.99 x 0.30 in)",
        weight: "196 g (6.91 oz)",
        build: "Glass front (Corning Gorilla Armor), glass back, aluminum frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 7,
    name: "Google Pixel 8",
    brand: "Google",
    brandId: "google",
    releaseDate: "2023-10-12",
    price: "$699",
    marketPrice: "$650 - $750",
    availability: "Available",
    rating: 4.6,
    reviewCount: 1800,
    image: "https://via.placeholder.com/300x400.jpg?text=Google Pixel 8",
    keyFeatures: {
      display: "6.2-inch LTPO OLED, 120Hz, 1080x2400",
      chipset: "Google Tensor G3",
      ram: "8GB",
      storage: "128GB - 512GB",
      camera: "50MP main + 12MP ultra-wide",
      battery: "4575mAh, 27W wired, 18W wireless",
      os: "Android 14"
    },
    specs: {
      ram: "8GB",
      storage: "128GB - 512GB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n12, n20, n28, n38, n40, n41, n66, n77, n78, mmWave in some regions)"
      },
      launch: {
        announced: "2023, October 04",
        status: "Available"
      },
      body: {
        dimensions: "150.5 x 70.8 x 8.9 mm (5.93 x 2.79 x 0.35 in)",
        weight: "187 g (6.60 oz)",
        build: "Glass front (Corning Gorilla Glass Victus 2), glass back, aluminum frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: false
  },
  {
    id: 8,
    name: "Xiaomi 14 Ultra",
    brand: "Xiaomi",
    brandId: "xiaomi",
    releaseDate: "2024-02-22",
    price: "$1,199",
    marketPrice: "$1,100 - $1,300",
    availability: "Available",
    rating: 4.8,
    reviewCount: 3200,
    image: "https://via.placeholder.com/300x400.jpg?text=Xiaomi 14 Ultra",
    keyFeatures: {
      display: "6.73-inch LTPO AMOLED, 120Hz, 1440x3200",
      chipset: "Snapdragon 8 Gen 3",
      ram: "16GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP main + 50MP ultra-wide + 50MP telephoto 3.2x + 50MP periscope 5x",
      battery: "5300mAh, 90W wired, 80W wireless",
      os: "Android 14, HyperOS"
    },
    specs: {
      ram: "16GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, February 22",
        status: "Available"
      },
      body: {
        dimensions: "161.4 x 75.3 x 9.2 mm (6.35 x 2.96 x 0.36 in)",
        weight: "224 g (7.90 oz)",
        build: "Glass front (Corning Gorilla Glass Victus 2), glass back, titanium frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 9,
    name: "Sony Xperia 1 VI",
    brand: "Sony",
    brandId: "sony",
    releaseDate: "2024-05-11",
    price: "$1,299",
    marketPrice: "$1,200 - $1,400",
    availability: "Available",
    rating: 4.5,
    reviewCount: 890,
    image: "https://via.placeholder.com/300x400.jpg?text=Sony Xperia 1 VI",
    keyFeatures: {
      display: "6.5-inch 4K OLED, 120Hz, 1644x3840",
      chipset: "Snapdragon 8 Gen 3",
      ram: "12GB",
      storage: "256GB - 512GB",
      camera: "48MP main + 12MP ultra-wide + 12MP telephoto 5x",
      battery: "5000mAh, 30W wired, 15W wireless",
      os: "Android 14"
    },
    specs: {
      ram: "12GB",
      storage: "256GB - 512GB",
      camera: "48MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, May 11",
        status: "Available"
      },
      body: {
        dimensions: "164 x 71 x 8.2 mm (6.46 x 2.80 x 0.32 in)",
        weight: "187 g (6.60 oz)",
        build: "Glass front, aluminum frame, glass back"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: false
  },
  {
    id: 10,
    name: "Asus ROG Phone 8",
    brand: "Asus",
    brandId: "asus",
    releaseDate: "2024-03-15",
    price: "$999",
    marketPrice: "$950 - $1,100",
    availability: "Available",
    rating: 4.6,
    reviewCount: 2100,
    image: "https://via.placeholder.com/300x400.jpg?text=Asus ROG Phone 8",
    keyFeatures: {
      display: "6.78-inch AMOLED, 165Hz, 1080x2448",
      chipset: "Snapdragon 8 Gen 3",
      ram: "12GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP main + 13MP ultra-wide + 32MP front",
      battery: "5500mAh, 65W wired, 15W wireless",
      os: "Android 14, ROG UI"
    },
    specs: {
      ram: "12GB - 24GB",
      storage: "256GB - 1TB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, March 15",
        status: "Available"
      },
      body: {
        dimensions: "173 x 77 x 10.3 mm (6.81 x 3.03 x 0.41 in)",
        weight: "225 g (7.94 oz)",
        build: "Glass front, plastic frame, glass back"
      }
    },
    category: "gaming",
    status: "latest",
    has5G: true,
    popular: false
  },
  {
    id: 11,
    name: "Nothing Phone (2a)",
    brand: "Nothing",
    brandId: "nothing",
    releaseDate: "2024-03-05",
    price: "$399",
    marketPrice: "$350 - $450",
    availability: "Available",
    rating: 4.4,
    reviewCount: 3200,
    image: "https://via.placeholder.com/300x400.jpg?text=Nothing Phone 2a",
    keyFeatures: {
      display: "6.7-inch AMOLED, 120Hz, 1080x2412",
      chipset: "MediaTek Dimensity 7200 Pro",
      ram: "8GB - 12GB",
      storage: "128GB - 256GB",
      camera: "50MP main + 50MP ultra-wide",
      battery: "5000mAh, 45W wired",
      os: "Android 14, Nothing OS 2.5"
    },
    specs: {
      ram: "8GB - 12GB",
      storage: "128GB - 256GB",
      camera: "50MP Main",
      os: "Android 14",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, March 05",
        status: "Available"
      },
      body: {
        dimensions: "161.7 x 76.3 x 8.6 mm (6.37 x 3.00 x 0.34 in)",
        weight: "190 g (6.70 oz)",
        build: "Glass front, glass back, aluminum frame"
      }
    },
    category: "budget",
    status: "latest",
    has5G: true,
    popular: false
  },
  {
    id: 12,
    name: "Motorola Edge 40 Pro",
    brand: "Motorola",
    brandId: "motorola",
    releaseDate: "2023-09-18",
    price: "$699",
    marketPrice: "$650 - $750",
    availability: "Available",
    rating: 4.5,
    reviewCount: 1800,
    image: "https://via.placeholder.com/300x400.jpg?text=Motorola Edge 40 Pro",
    keyFeatures: {
      display: "6.7-inch pOLED, 165Hz, 1080x2400",
      chipset: "Snapdragon 8 Gen 2",
      ram: "8GB - 12GB",
      storage: "256GB - 512GB",
      camera: "50MP main + 50MP ultra-wide + 12MP telephoto 2x",
      battery: "4600mAh, 125W wired",
      os: "Android 13, My UX"
    },
    specs: {
      ram: "8GB - 12GB",
      storage: "256GB - 512GB",
      camera: "50MP Main",
      os: "Android 13",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2023, September 18",
        status: "Available"
      },
      body: {
        dimensions: "161.2 x 71.8 x 8.6 mm (6.35 x 2.83 x 0.34 in)",
        weight: "175 g (6.17 oz)",
        build: "Glass front, plastic frame, glass back"
      }
    },
    category: "mid-range",
    status: "current",
    has5G: true,
    popular: false
  },
  {
    id: 13,
    name: "Huawei P60 Pro",
    brand: "Huawei",
    brandId: "huawei",
    releaseDate: "2024-03-23",
    price: "$1,199",
    marketPrice: "$1,100 - $1,300",
    availability: "Available",
    rating: 4.7,
    reviewCount: 2900,
    image: "https://via.placeholder.com/300x400.jpg?text=Huawei P60 Pro",
    keyFeatures: {
      display: "6.67-inch LTPO OLED, 120Hz, 1220x2712",
      chipset: "Kirin 9000S",
      ram: "8GB - 12GB",
      storage: "256GB - 1TB",
      camera: "48MP main + 48MP ultra-wide + 48MP telephoto 3.5x",
      battery: "4815mAh, 88W wired, 50W wireless",
      os: "HarmonyOS 4.0"
    },
    specs: {
      ram: "8GB - 12GB",
      storage: "256GB - 1TB",
      camera: "48MP Main",
      os: "HarmonyOS 4.0",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n2, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2024, March 23",
        status: "Available"
      },
      body: {
        dimensions: "161 x 74.5 x 8.3 mm (6.34 x 2.93 x 0.33 in)",
        weight: "200 g (7.05 oz)",
        build: "Glass front, glass back, aluminum frame"
      }
    },
    category: "new",
    status: "latest",
    has5G: true,
    popular: true
  },
  {
    id: 14,
    name: "iPhone 14 Pro Max",
    brand: "Apple",
    brandId: "apple",
    releaseDate: "2022-09-16",
    price: "$1,099",
    marketPrice: "$1,000 - $1,150",
    availability: "Available",
    rating: 4.7,
    reviewCount: 15400,
    image: "https://via.placeholder.com/300x400.jpg?text=iPhone 14 Pro Max",
    keyFeatures: {
      display: "6.7-inch OLED, 120Hz, 2796x1290",
      chipset: "A16 Bionic",
      ram: "6GB",
      storage: "128GB - 1TB",
      camera: "48MP main + 12MP ultra-wide + 12MP telephoto",
      battery: "4325mAh, Fast charging, MagSafe",
      os: "iOS 16"
    },
    specs: {
      ram: "6GB",
      storage: "128GB - 1TB",
      camera: "48MP Main",
      os: "iOS 16",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands 1,2,3,5,7,8,12,13,14,18,19,20,21,25,26,28,30,32,38,40,41,46,48,66,70,77,78,79 SA/NSA/Sub6/mmWave)"
      },
      launch: {
        announced: "2022, September 07",
        status: "Available"
      },
      body: {
        dimensions: "160.7 x 77.6 x 7.9 mm (6.33 x 3.06 x 0.31 in)",
        weight: "240 g (8.47 oz)",
        build: "Glass front, stainless steel frame, glass back"
      }
    },
    category: "current",
    status: "popular",
    has5G: true,
    popular: true
  },
  {
    id: 15,
    name: "Samsung Galaxy A54",
    brand: "Samsung",
    brandId: "samsung",
    releaseDate: "2023-03-15",
    price: "$349",
    marketPrice: "$300 - $400",
    availability: "Available",
    rating: 4.3,
    reviewCount: 8900,
    image: "https://via.placeholder.com/300x400.jpg?text=Samsung Galaxy A54",
    keyFeatures: {
      display: "6.4-inch Super AMOLED, 120Hz, 1080x2340",
      chipset: "Exynos 1380",
      ram: "6GB - 8GB",
      storage: "128GB - 256GB",
      camera: "50MP main + 12MP ultra-wide + 5MP macro",
      battery: "5000mAh, 25W wired",
      os: "Android 13, One UI 5.1"
    },
    specs: {
      ram: "6GB - 8GB",
      storage: "128GB - 256GB",
      camera: "50MP Main",
      os: "Android 13",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2023, March 15",
        status: "Available"
      },
      body: {
        dimensions: "158.2 x 76.7 x 8.2 mm (6.23 x 3.02 x 0.32 in)",
        weight: "202 g (7.13 oz)",
        build: "Glass front, plastic frame, plastic back"
      }
    },
    category: "budget",
    status: "popular",
    has5G: true,
    popular: false
  },
  {
    id: 16,
    name: "OnePlus Nord CE 3 Lite",
    brand: "OnePlus",
    brandId: "oneplus",
    releaseDate: "2023-04-04",
    price: "$299",
    marketPrice: "$250 - $350",
    availability: "Available",
    rating: 4.2,
    reviewCount: 4200,
    image: "https://via.placeholder.com/300x400.jpg?text=OnePlus Nord CE 3 Lite",
    keyFeatures: {
      display: "6.72-inch IPS LCD, 120Hz, 1080x2400",
      chipset: "Snapdragon 782G",
      ram: "8GB",
      storage: "128GB - 256GB",
      camera: "108MP main + 2MP depth + 2MP macro",
      battery: "5000mAh, 67W wired",
      os: "Android 13, OxygenOS 13.1"
    },
    specs: {
      ram: "8GB",
      storage: "128GB - 256GB",
      camera: "108MP Main",
      os: "Android 13",
      network: {
        technology: "GSM / HSPA / LTE / 5G",
        bands: "2G, 3G, 4G, 5G (bands n1, n3, n5, n7, n8, n20, n28, n38, n40, n41, n66, n77, n78)"
      },
      launch: {
        announced: "2023, April 04",
        status: "Available"
      },
      body: {
        dimensions: "165.5 x 76 x 8.3 mm (6.52 x 2.99 x 0.33 in)",
        weight: "195 g (6.88 oz)",
        build: "Glass front, plastic frame, plastic back"
      }
    },
    category: "budget",
    status: "popular",
    has5G: true,
    popular: false
  }
];

// Editor's Choice (subset)
export const editorsChoice = smartphones.slice(0, 3);

// Mock data for brands
export const brands = [
  {
    id: 'apple',
    name: 'Apple',
    logo: 'https://via.placeholder.com/100x100.jpg?text=Apple',
    deviceCount: 42,
    foundedYear: 1976,
    country: 'United States',
    isActive: true,
    popularity: 95
  },
  {
    id: 'samsung',
    name: 'Samsung',
    logo: 'https://via.placeholder.com/100x100.jpg?text=Samsung',
    deviceCount: 158,
    foundedYear: 1938,
    country: 'South Korea',
    isActive: true,
    popularity: 90
  }
];

export const countries = Array.from(new Set(brands.map(brand => brand.country)));

// Mock data for glossary terms
export const glossaryTerms: {
  id: string;
  term: string;
  category: 'Network' | 'Display' | 'Platform' | 'Camera' | 'Battery' | 'Connectivity' | 'Sensors';
  shortDefinition: string;
  fullDefinition: string;
  relatedImages?: string[];
  relatedTerms?: string[];
  examples?: string[];
}[] = [
  // Network terms
  {
    id: '5g',
    term: '5G',
    category: 'Network',
    shortDefinition: 'Fifth-generation cellular network technology that provides faster data speeds, lower latency, and increased connectivity.',
    fullDefinition: '5G (fifth-generation) is the latest iteration of cellular network technology, succeeding 4G LTE. It offers significantly faster download and upload speeds (up to 10 Gbps theoretically), reduced latency (as low as 1ms), and the ability to connect many more devices simultaneously.',
    relatedTerms: ['4G LTE', 'mmWave', 'Sub-6 GHz'],
    examples: ['iPhone 15 Pro Max supports 5G with mmWave in the US']
  },
  {
    id: 'oled',
    term: 'OLED',
    category: 'Display',
    shortDefinition: 'Organic Light-Emitting Diode display technology that provides deep blacks, vibrant colors, and power efficiency.',
    fullDefinition: 'OLED displays use organic compounds that emit light when an electric current is applied. Each pixel emits its own light, allowing for perfect blacks and infinite contrast ratios.',
    relatedImages: ['https://via.placeholder.com/400x300.jpg?text=OLED Display Technology'],
    relatedTerms: ['AMOLED', 'LCD'],
    examples: ['iPhone 15 Pro Max uses Super Retina XDR OLED display']
  },
  {
    id: '50mp-camera',
    term: '50MP Main Camera',
    category: 'Camera',
    shortDefinition: '50-megapixel primary camera sensor that captures high-resolution images with detailed information.',
    fullDefinition: 'A 50MP main camera uses a large sensor to capture images with 50 million pixels, providing high resolution and detail. Modern 50MP sensors often use pixel binning for better low-light performance.',
    relatedTerms: ['Pixel Binning', 'Ultra-wide Camera'],
    examples: ['Google Pixel 8 Pro uses 50MP main camera with computational photography']
  },
  {
    id: 'fast-charging',
    term: 'Fast Charging',
    category: 'Battery',
    shortDefinition: 'Rapid charging technology that significantly reduces time required to charge device battery to full capacity.',
    fullDefinition: 'Fast charging uses higher voltage and current to charge batteries quickly. Technologies include Qualcomm Quick Charge, USB Power Delivery (PD), and proprietary solutions.',
    relatedTerms: ['USB PD', 'Wireless Charging'],
    examples: ['OnePlus 12 supports 100W fast charging for quick power-ups']
  }
];

export type NewsArticle = {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: string;
  category: string;
  author: {
    name: string;
    bio: string;
    avatar: string;
    social: {
      twitter?: string;
      linkedin?: string;
      website?: string;
    };
  };
  readTime: number;
  comments: number;
  views: number;
  tags: string[];
  featured: boolean;
  contentBlocks?: any[]; // For rich content with embeds, images, etc.
};

// Mock data for news with detailed author info and rich content
export const news: NewsArticle[] = [
  {
    id: 1,
    title: "iPhone 16 Pro Rumors: Titanium Design and New Features",
    excerpt: "Apple's upcoming iPhone 16 Pro series may feature a redesigned titanium body along with improved camera capabilities and faster processors. Early leaks suggest major upgrades to the camera system and new AI features.",
    content: "According to recent leaks and analyst reports, Apple is preparing to make significant changes to its flagship iPhone lineup. The iPhone 16 Pro is expected to feature a titanium body, similar to what we saw with the iPhone 15 Pro Max.\n\nSources indicate improvements to the camera system with enhanced computational photography, and new AI-powered features for better image processing and understanding. Apple is reportedly working on a new 'ProMotion X2' display technology that could push refresh rates beyond the current 120Hz.\n\nThe new device might include an upgraded 'A18 Pro' chipset with significant performance improvements, especially for AI-related tasks. Early benchmarks suggest a 30% performance boost over the current A17 Pro chip.\n\nWhat makes this rumor particularly interesting is the potential for a periscope-style telephoto lens, similar to what Samsung and Huawei have implemented in their flagships. This would allow for better zoom capabilities without the physical protrusion we're seeing with current telephoto modules.",
    image: "https://via.placeholder.com/800x500.jpg?text=iPhone 16 Rumors",
    date: "2024-10-15",
    category: "Rumors",
    author: {
      name: "Tech Insider",
      bio: "Senior tech analyst with 8+ years covering Apple ecosystem and mobile industry trends.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Tech+Insider",
      social: {
        twitter: "@techinsider",
        linkedin: "tech-insider"
      }
    },
    readTime: 4,
    comments: 342,
    views: 15420,
    tags: ["Apple", "iPhone", "Rumors", "Titanium", "Camera"],
    featured: true,
    contentBlocks: [
      { type: 'text', content: "According to recent leaks and analyst reports..." },
      { type: 'pullquote', content: "The iPhone 16 Pro is expected to feature a titanium body, similar to what we saw with the iPhone 15 Pro Max." },
      { type: 'image', src: 'https://via.placeholder.com/600x400.jpg?text=Titanium+Design', caption: 'Conceptual design showing potential titanium body construction' },
      { type: 'text', content: "Sources indicate improvements to the camera system..." }
    ]
  },
  {
    id: 2,
    title: "Samsung Confirms Galaxy S25 Series Release Date",
    excerpt: "Samsung has officially announced the release schedule for its Galaxy S25 lineup, including specifications and pricing details. The new models will feature AI enhancements and improved displays.",
    content: "Samsung has officially confirmed release dates for its upcoming Galaxy S25 series during a press conference this week. The flagship models will feature advanced AI capabilities powered by Samsung's neural processing units, improved AMOLED displays with higher refresh rates, and enhanced camera systems with AI-assisted photography...",
    image: "https://via.placeholder.com/800x500.jpg?text=Galaxy S25",
    date: "2024-10-14",
    category: "News",
    author: {
      name: "Samsung Watch",
      bio: "Dedicated Samsung reporter covering Galaxy devices and One UI developments.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Samsung+Watch",
      social: {
        twitter: "@samsungwatch",
        website: "samsungwatch.com"
      }
    },
    readTime: 6,
    comments: 567,
    views: 23100,
    tags: ["Samsung", "Galaxy S25", "AI", "Display"],
    featured: false
  },
  {
    id: 3,
    title: "Google's Foldables Get Price Cut Ahead of Holiday Season",
    excerpt: "Google has reduced prices on its Pixel Fold and Pixel Fold 2, making them more competitive with other premium foldable phones. The move aims to boost sales before the holidays.",
    content: "Google has announced significant price reductions on its foldable phone lineup, with the Pixel Fold now priced at $1,399 and Pixel Fold 2 at $1,599. The company is offering additional incentives including extra storage upgrades and trade-in credits to make the devices more attractive...",
    image: "https://via.placeholder.com/800x500.jpg?text=Google Foldables",
    date: "2024-10-13",
    category: "Deals",
    author: {
      name: "Deal Hunter",
      bio: "Tech deals specialist tracking the best smartphone offers and discount strategies.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Deal+Hunter",
      social: {
        twitter: "@dealhunter",
        website: "dealhunterdaily.com"
      }
    },
    readTime: 3,
    comments: 198,
    views: 12800,
    tags: ["Google", "Foldable", "Discount", "Pixel"],
    featured: false
  },
  {
    id: 4,
    title: "OnePlus Introduces New Gaming-optimized Smartphone",
    excerpt: "OnePlus unveils its latest gaming smartphone with advanced cooling technology and high-refresh-rate display. The new model targets competitive mobile gamers.",
    content: "OnePlus has introduced its latest gaming-focused smartphone, featuring an advanced cooling system that can dissipate heat 30% faster than previous models. The device includes a 165Hz refresh rate display, enhanced audio system with 4 microphones for gaming, and improved battery life during extended gaming sessions...",
    image: "https://via.placeholder.com/800x500.jpg?text=OnePlus Gaming",
    date: "2024-10-12",
    category: "Launches",
    author: {
      name: "Gaming Guru",
      bio: "Mobile gaming expert with extensive experience testing gaming smartphones and performance benchmarks.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Gaming+Guru",
      social: {
        twitter: "@gamingguru"
      }
    },
    readTime: 5,
    comments: 423,
    views: 18750,
    tags: ["OnePlus", "Gaming", "Display", "Cooling"],
    featured: false
  },
  {
    id: 5,
    title: "Huawei Faces U.S. Bans: Impact on Global Smartphone Market",
    excerpt: "The latest U.S. restrictions on Huawei could significantly affect international supply chains and market dynamics. Experts analyze long-term implications for the Chinese manufacturer.",
    content: "Recent U.S. restrictions on Huawei have created new challenges for the Chinese technology giant. Analysts suggest this could reshape global smartphone supply chains, affecting semiconductor availability and forcing other manufacturers to reconsider their dependency on certain components...",
    image: "https://via.placeholder.com/800x500.jpg?text=Huawei Bans",
    date: "2024-10-11",
    category: "Analysis",
    author: {
      name: "Market Analyst",
      bio: "Economic analyst specializing in tech industry trends and global market dynamics.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Market+Analyst",
      social: {
        linkedin: "marketanalyst",
        website: "techmarketsanalysis.com"
      }
    },
    readTime: 7,
    comments: 234,
    views: 12340,
    tags: ["Huawei", "US Ban", "Supply Chain", "Market"],
    featured: true
  },
  {
    id: 6,
    title: "Top Accessories for Your New Smartphone",
    excerpt: "Essential accessories to complement your latest smartphone purchase, from cases to wireless chargers. A comprehensive guide to must-have smartphone peripherals.",
    content: "With new smartphones launching regularly, choosing the right accessories can enhance your experience significantly. From protective cases that preserve the device's aesthetics to wireless chargers that provide convenient charging solutions, this guide covers the essential accessories every smartphone owner should consider...",
    image: "https://via.placeholder.com/800x500.jpg?text=Accessories",
    date: "2024-10-10",
    category: "Tips",
    author: {
      name: "Accessory Expert",
      bio: "Accessories reviewer with years of experience testing and recommending smartphone peripherals.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Accessory+Expert",
      social: {
        twitter: "@accessoryexpert"
      }
    },
    readTime: 8,
    comments: 156,
    views: 9870,
    tags: ["Accessories", "Cases", "Chargers", "Tips"],
    featured: false
  },
  {
    id: 7,
    title: "Xiaomi 15 Ultra Camera Review: Revolutionizing Mobile Photography",
    excerpt: "Our comprehensive review of Xiaomi's latest flagship camera system reveals industry-leading performance and innovative features.",
    content: "The Xiaomi 15 Ultra sets new standards for mobile photography with its advanced camera system featuring a 50MP periscope telephoto with 5x optical zoom and improved image stabilization. The device also introduces new computational photography features powered by Xiaomi's AI algorithms...",
    image: "https://via.placeholder.com/800x500.jpg?text=Xiaomi Camera",
    date: "2024-10-09",
    category: "Reviews",
    author: {
      name: "Photography Pro",
      bio: "Professional mobile photographer reviewing camera systems and photography features.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Photography+Pro",
      social: {
        twitter: "@photopro",
        website: "mobilephotographyreviews.com"
      }
    },
    readTime: 9,
    comments: 445,
    views: 21500,
    tags: ["Xiaomi", "Camera", "Review", "Photography"],
    featured: false
  },
  {
    id: 8,
    title: "The Future of Foldable Phones: What to Expect in 2025",
    excerpt: "Industry experts share insights on upcoming foldable phone innovations and challenges that lie ahead for manufacturers.",
    content: "As foldable phones continue to evolve, manufacturers are addressing key challenges like durability, software optimization, and multi-app support. New form factors and improved hinge mechanisms are expected throughout 2025...",
    image: "https://via.placeholder.com/800x500.jpg?text=Foldable Future",
    date: "2024-10-08",
    category: "Trends",
    author: {
      name: "Future Tech",
      bio: "Technology futurist analyzing emerging trends and next-generation device innovations.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Future+Tech",
      social: {
        linkedin: "futuretech"
      }
    },
    readTime: 6,
    comments: 312,
    views: 16890,
    tags: ["Foldable", "Future", "Innovation", "Trends"],
    featured: true
  },
  {
    id: 9,
    title: "Sony Xperia 1 VI Pre-Orders Open with Exclusive Bundles",
    excerpt: "Sony's latest premium phone is now available for pre-order with attractive bundle deals and accessories.",
    content: "Sony has opened pre-orders for the Xperia 1 VI, featuring a 4K OLED display optimized for content creators. Buyers can choose from various bundle options including premium headphones, cases, and extended warranty packages...",
    image: "https://via.placeholder.com/800x500.jpg?text=Sony Pre-order",
    date: "2024-10-07",
    category: "Deals",
    author: {
      name: "Deal Scout",
      bio: "Deals specialist tracking pre-orders, bundles, and exclusive smartphone offers.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Deal+Scout",
      social: {
        website: "dealsandbundles.com"
      }
    },
    readTime: 3,
    comments: 99,
    views: 7650,
    tags: ["Sony", "Xperia", "Pre-order", "Bundles"],
    featured: false
  },
  {
    id: 10,
    title: "Battery Technology Breakthroughs in Modern Smartphones",
    excerpt: "Recent advancements in battery technology are enabling longer usage times and more sustainable charging solutions.",
    content: "Modern smartphones are seeing significant improvements in battery technology, from advanced lithium-ion chemistry to solid-state batteries in development. Fast charging technologies and AI-powered battery management systems are extending device life while reducing environmental impact...",
    image: "https://via.placeholder.com/800x500.jpg?text=Battery Tech",
    date: "2024-10-06",
    category: "Technology",
    author: {
      name: "Battery Guru",
      bio: "Battery technology expert specializing in mobile power systems and charging solutions.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Battery+Guru",
      social: {
        linkedin: "battery-guru",
        website: "batteryinsights.com"
      }
    },
    readTime: 5,
    comments: 278,
    views: 14230,
    tags: ["Battery", "Technology", "Fast Charging", "Sustainability"],
    featured: false
  },
  {
    id: 11,
    title: "Motorola Edge 40 Ultra Hands-On: Budget Flagship Reviewed",
    excerpt: "Our detailed hands-on review of Motorola's latest affordable flagship reveals impressive mid-range performance.",
    content: "The Motorola Edge 40 Ultra delivers flagship-level features at a budget-friendly price point, featuring excellent camera capabilities, smooth performance, and premium build quality that challenges higher-priced competitors...",
    image: "https://via.placeholder.com/800x500.jpg?text=Motorola Review",
    date: "2024-10-05",
    category: "Reviews",
    author: {
      name: "Review Specialist",
      bio: "Comprehensive device reviewer focusing on value-for-money smartphones and mid-range flagships.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=Review+Specialist",
      social: {
        twitter: "@reviewspecialist"
      }
    },
    readTime: 6,
    comments: 201,
    views: 11200,
    tags: ["Motorola", "Review", "Budget", "Flagship"],
    featured: false
  },
  {
    id: 12,
    title: "The Rise of AI-Enhanced Cameras in Smartphones",
    excerpt: "How artificial intelligence is transforming mobile photography and creating new possibilities for content creation.",
    content: "AI-powered cameras are revolutionizing smartphone photography, enabling features like real-time editing, subject enhancement, and scene understanding that was previously only possible on professional equipment...",
    image: "https://via.placeholder.com/800x500.jpg?text=AI Cameras",
    date: "2024-10-04",
    category: "Trends",
    author: {
      name: "AI Expert",
      bio: "AI and machine learning specialist focusing on artificial intelligence applications in mobile devices.",
      avatar: "https://via.placeholder.com/100x100.jpg?text=AI+Expert",
      social: {
        twitter: "@ai-expert",
        linkedin: "ai-expert"
      }
    },
    readTime: 8,
    comments: 389,
    views: 19870,
    tags: ["AI", "Camera", "Photography", "Innovation"],
    featured: true
  }
];

// Get trending news (top 5 by views)
export const trendingNews = news
  .sort((a, b) => b.views - a.views)
  .slice(0, 5);

// Get categories with counts
export const newsCategories = () => {
  const categoryCount: { [key: string]: number } = {};
  news.forEach(item => {
    categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
  });
  return Object.entries(categoryCount).map(([name, count]) => ({ name, count }));
};

// Get all unique tags
export const newsTags = () => {
  const tagSet = new Set<string>();
  news.forEach(item => {
    item.tags.forEach(tag => tagSet.add(tag));
  });
  return Array.from(tagSet);
};

export const users = [
  {
    id: 1,
    avatar: '/placeholder.svg',
    name: 'John Doe',
    email: 'john@example.com',
    username: 'johndoe',
    role: 'Admin',
    lastLogin: '2023-11-01 14:30',
    status: 'Active',
    bio: 'Senior administrator',
    social: {
      twitter: '@johndoe',
      linkedin: 'linkedin.com/in/johndoe',
      website: 'johndoe.com'
    },
    twoFactor: true,
    permissions: ['create', 'edit', 'delete', 'publish']
  },
  {
    id: 2,
    avatar: '/placeholder.svg',
    name: 'Jane Smith',
    email: 'jane@example.com',
    username: 'janesmith',
    role: 'Editor',
    lastLogin: '2023-10-28 09:15',
    status: 'Active',
    bio: 'Content editor',
    social: {
      twitter: '@janesmith',
      linkedin: 'linkedin.com/in/janesmith',
      website: 'janesmith.com'
    },
    twoFactor: false,
    permissions: ['create', 'edit']
  }
];
