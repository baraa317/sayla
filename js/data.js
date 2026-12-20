/*
  بيانات المتجر المنشورة — هذا الملف هو اللي بيشوفه كل الزوار.
  أسهل طريقة لتعديله: من لوحة التحكم (#admin) ← تبويب "نشر البيانات" ← انسخ/نزّل الملف الجديد وبدّله بهذا.
  المنتجات الموجودة حالياً أمثلة للتجربة فقط.
*/
window.STORE_DATA = {
  "version": 2,
  "settings": {
    "storeName": "Sayla",
    "tagline": "قطع مختارة بخامات تحسّها قبل ما تلبسها. اختار مقاسك ولونك، وطلبك بيوصلنا مباشرة على واتساب.",
    "whatsapp": "972598585790",
    "currency": "₪",
    "adminHash": "e411e28ac5522730e58242ea77363935f032b390d1fb93be82e7d51bbf7f3fd4"
  },
  "categories": [
    { "id": "tshirts", "name": "تيشيرتات", "art": "tshirt" },
    { "id": "shirts", "name": "قمصان", "art": "shirt" },
    { "id": "hoodies", "name": "هوديز", "art": "hoodie" },
    { "id": "jackets", "name": "جاكيتات", "art": "jacket" },
    { "id": "pants", "name": "بناطيل", "art": "pants" },
    { "id": "dresses", "name": "فساتين", "art": "dress" },
    { "id": "skirts", "name": "تنانير", "art": "skirt" },
    { "id": "abayas", "name": "عبايات", "art": "abaya" },
    { "id": "shoes", "name": "أحذية", "art": "shoes" },
    { "id": "bags", "name": "شنط", "art": "bag" }
  ],
  "products": [
    {
      "id": "p1",
      "name": "تيشيرت قطن أساسي",
      "cat": "tshirts",
      "price": 45,
      "oldPrice": 60,
      "desc": "قطن 100% بقصّة مريحة، مناسب للاستخدام اليومي. متوفر بكذا لون.",
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "أبيض",
          "hex": "#f4f1ec"
        },
        {
          "name": "أسود",
          "hex": "#1f1f22"
        },
        {
          "name": "كحلي",
          "hex": "#22304f"
        },
        {
          "name": "أحمر",
          "hex": "#b8233a"
        }
      ],
      "art": "tshirt",
      "images": [
        "images/tee-white.jpg",
        "images/tee-colors.jpg"
      ],
      "isNew": false,
      "createdAt": 20
    },
    {
      "id": "p2",
      "name": "تيشيرت أسود بشعار صغير",
      "cat": "tshirts",
      "price": 55,
      "oldPrice": null,
      "desc": "قماش ثقيل بيحافظ على شكله بعد الغسيل، بشعار مطبوع على الصدر.",
      "sizes": [
        "M",
        "L",
        "XL",
        "XXL"
      ],
      "colors": [
        {
          "name": "أسود",
          "hex": "#1f1f22"
        }
      ],
      "art": "tshirt",
      "images": [
        "images/tee-black.jpg"
      ],
      "isNew": true,
      "createdAt": 30
    },
    {
      "id": "p3",
      "name": "تيشيرت رمادي ميليه",
      "cat": "tshirts",
      "price": 49,
      "oldPrice": null,
      "desc": "قطن ناعم بلون رمادي مزرق، خفيف ومناسب للصيف.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "رمادي فاتح",
          "hex": "#a9b8c6"
        }
      ],
      "art": "tshirt",
      "images": [
        "images/tee-heather.jpg"
      ],
      "isNew": false,
      "createdAt": 12
    },
    {
      "id": "p4",
      "name": "قميص قطني منقّط",
      "cat": "shirts",
      "price": 115,
      "oldPrice": null,
      "desc": "قميص بنقشة ناعمة وأزرار أمامية، بيمشي للدوام والطلعات.",
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "أزرق",
          "hex": "#5577a8"
        }
      ],
      "art": "shirt",
      "images": [
        "images/shirt-dots.jpg"
      ],
      "isNew": false,
      "createdAt": 18
    },
    {
      "id": "p5",
      "name": "قميص رسمي كلاسيك",
      "cat": "shirts",
      "price": 135,
      "oldPrice": 160,
      "desc": "قميص رسمي بياقة كلاسيكية، مناسب للدوام والمناسبات.",
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "كحلي",
          "hex": "#22304f"
        },
        {
          "name": "أبيض",
          "hex": "#f4f1ec"
        },
        {
          "name": "خمري",
          "hex": "#6e1230"
        }
      ],
      "art": "shirt",
      "images": [
        "images/shirts-formal.jpg"
      ],
      "isNew": false,
      "createdAt": 15
    },
    {
      "id": "p6",
      "name": "هودي رمادي كلاسيك",
      "cat": "hoodies",
      "price": 150,
      "oldPrice": null,
      "desc": "مبطّن من الداخل، بكبّوس قابل للشد.",
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "XXL"
      ],
      "colors": [
        {
          "name": "رمادي",
          "hex": "#8c8d91"
        }
      ],
      "art": "hoodie",
      "images": [
        "images/hoodie-grey.jpg"
      ],
      "isNew": true,
      "createdAt": 32
    },
    {
      "id": "p7",
      "name": "سويتشيرت قطني",
      "cat": "hoodies",
      "price": 120,
      "oldPrice": 140,
      "desc": "سويتشيرت مريح بياقة دائرية، دافي وخفيف.",
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "أبيض",
          "hex": "#f4f1ec"
        },
        {
          "name": "برتقالي",
          "hex": "#e8731c"
        }
      ],
      "art": "hoodie",
      "images": [
        "images/sweat-white.jpg",
        "images/sweat-orange.jpg"
      ],
      "isNew": false,
      "createdAt": 22
    },
    {
      "id": "p8",
      "name": "جاكيت جلد",
      "cat": "jackets",
      "price": 320,
      "oldPrice": 380,
      "desc": "جلد صناعي ناعم بسحّاب جانبي، ستايل كلاسيكي ما بيروح موضته.",
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "أسود",
          "hex": "#1f1f22"
        }
      ],
      "art": "jacket",
      "images": [
        "images/jacket-leather.jpg"
      ],
      "isNew": false,
      "createdAt": 14
    },
    {
      "id": "p9",
      "name": "معطف شتوي طويل",
      "cat": "jackets",
      "price": 340,
      "oldPrice": null,
      "desc": "قماش مخلوط صوف بحزام على الخصر، دافئ ورسمي.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "جملي",
          "hex": "#b88a56"
        }
      ],
      "art": "jacket",
      "images": [
        "images/coat-camel.jpg"
      ],
      "isNew": true,
      "createdAt": 34
    },
    {
      "id": "p10",
      "name": "جاكيت بومبر",
      "cat": "jackets",
      "price": 210,
      "oldPrice": null,
      "desc": "جاكيت خفيف بسحّاب وأساور مطاطية، لطقس بين الفصول.",
      "sizes": [
        "M",
        "L",
        "XL"
      ],
      "colors": [
        {
          "name": "نحاسي",
          "hex": "#b36b4c"
        }
      ],
      "art": "jacket",
      "images": [
        "images/bomber.jpg"
      ],
      "isNew": false,
      "createdAt": 16
    },
    {
      "id": "p11",
      "name": "بنطلون جينز داكن",
      "cat": "pants",
      "price": 140,
      "oldPrice": null,
      "desc": "جينز بقصّة مستقيمة ولون داكن بيمشي مع كل شي.",
      "sizes": [
        "30",
        "32",
        "34",
        "36"
      ],
      "colors": [
        {
          "name": "كحلي غامق",
          "hex": "#1e2433"
        }
      ],
      "art": "pants",
      "images": [
        "images/jeans-dark.jpg"
      ],
      "isNew": false,
      "createdAt": 10
    },
    {
      "id": "p12",
      "name": "بنطلون جوقر قماش",
      "cat": "pants",
      "price": 110,
      "oldPrice": 135,
      "desc": "خصر مطاطي وجيوب أمامية، مريح للبيت والطلعات.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "زهري",
          "hex": "#e0a196"
        }
      ],
      "art": "pants",
      "images": [
        "images/joggers-pink.jpg"
      ],
      "isNew": false,
      "createdAt": 13
    },
    {
      "id": "p13",
      "name": "شورت جينز",
      "cat": "pants",
      "price": 85,
      "oldPrice": null,
      "desc": "شورت جينز فاتح بخصر عالي وأطراف مطوية.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "أزرق فاتح",
          "hex": "#9fbfdc"
        }
      ],
      "art": "pants",
      "images": [
        "images/shorts-denim.jpg"
      ],
      "isNew": true,
      "createdAt": 28
    },
    {
      "id": "p14",
      "name": "فستان سهرة أوف شولدر",
      "cat": "dresses",
      "price": 280,
      "oldPrice": null,
      "desc": "فستان طويل بكتاف مكشوفة وقماش بيلمع خفيف، للسهرات والمناسبات.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "بنفسجي",
          "hex": "#6b1f4f"
        }
      ],
      "art": "dress",
      "images": [
        "images/dress-purple.jpg"
      ],
      "isNew": true,
      "createdAt": 33
    },
    {
      "id": "p15",
      "name": "فستان مورد بحزام",
      "cat": "dresses",
      "price": 180,
      "oldPrice": 220,
      "desc": "قطن خفيف بنقشة ورد وحزام على الخصر.",
      "sizes": [
        "XS",
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "أحمر",
          "hex": "#c8102e"
        }
      ],
      "art": "dress",
      "images": [
        "images/dress-floral.jpg"
      ],
      "isNew": false,
      "createdAt": 17
    },
    {
      "id": "p16",
      "name": "فستان ماكسي طويل",
      "cat": "dresses",
      "price": 240,
      "oldPrice": null,
      "desc": "فستان طويل بتنورة واسعة بتتحرك مع كل خطوة.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "أحمر",
          "hex": "#c8102e"
        }
      ],
      "art": "dress",
      "images": [
        "images/dress-maxi.jpg"
      ],
      "isNew": false,
      "createdAt": 19
    },
    {
      "id": "p17",
      "name": "فستان صيفي أبيض",
      "cat": "dresses",
      "price": 160,
      "oldPrice": 190,
      "desc": "فستان قصير بكتاف مكشوفة وكشكش، خفيف للصيف.",
      "sizes": [
        "XS",
        "S",
        "M"
      ],
      "colors": [
        {
          "name": "أبيض",
          "hex": "#f4f1ec"
        }
      ],
      "art": "dress",
      "images": [
        "images/dress-white.jpg"
      ],
      "isNew": false,
      "createdAt": 21
    },
    {
      "id": "p18",
      "name": "تنورة قصيرة كلوش",
      "cat": "skirts",
      "price": 95,
      "oldPrice": null,
      "desc": "تنورة كلوش بخصر عالي، بتمشي مع القمصان والتيشيرتات.",
      "sizes": [
        "S",
        "M",
        "L"
      ],
      "colors": [
        {
          "name": "أسود",
          "hex": "#1f1f22"
        }
      ],
      "art": "skirt",
      "images": [
        "images/skirt-black.jpg"
      ],
      "isNew": false,
      "createdAt": 11
    },
    {
      "id": "p19",
      "name": "عباية كريب سادة",
      "cat": "abayas",
      "price": 230,
      "oldPrice": null,
      "desc": "كريب بيسقط بانسيابية، بأكمام واسعة.",
      "sizes": [
        "52",
        "54",
        "56",
        "58"
      ],
      "colors": [
        {
          "name": "أسود",
          "hex": "#1f1f22"
        },
        {
          "name": "رمادي فحمي",
          "hex": "#3c3d42"
        }
      ],
      "art": "abaya",
      "images": [],
      "isNew": false,
      "createdAt": 9
    },
    {
      "id": "p20",
      "name": "سنيكرز جلد أبيض",
      "cat": "shoes",
      "price": 190,
      "oldPrice": 230,
      "desc": "جلد صناعي ناعم بنعل مريح للمشي.",
      "sizes": [
        "40",
        "41",
        "42",
        "43",
        "44"
      ],
      "colors": [
        {
          "name": "أبيض",
          "hex": "#f4f1ec"
        }
      ],
      "art": "shoes",
      "images": [],
      "isNew": false,
      "createdAt": 8
    },
    {
      "id": "p21",
      "name": "شنطة يد جلد لامع",
      "cat": "bags",
      "price": 165,
      "oldPrice": null,
      "desc": "شنطة يد بقفل معدني ويد علوية، حجم متوسط.",
      "sizes": [],
      "colors": [
        {
          "name": "أحمر",
          "hex": "#c8102e"
        }
      ],
      "art": "bag",
      "images": [
        "images/bag-red.jpg"
      ],
      "isNew": true,
      "createdAt": 31
    }
  ]
};
