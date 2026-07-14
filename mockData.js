// Mock Database for Education Institution Portal

const INITIAL_MOCK_DATA = {
  institutions: [
    {
      id: "inst-1",
      name: "Özel Boğaziçi Lisesi",
      type: "YKS", // YKS, LGS, KPSS, DGS
      logoColor: "#6366f1",
      address: "Beşiktaş, İstanbul",
      phone: "+90 (212) 555 1234",
      stats: { totalStudents: 120, totalTeachers: 18, attendanceRate: 94 }
    },
    {
      id: "inst-2",
      name: "Bahçeşehir Akademi (LGS/YKS)",
      type: "LGS/YKS",
      logoColor: "#a855f7",
      address: "Çankaya, Ankara",
      phone: "+90 (312) 444 5678",
      stats: { totalStudents: 240, totalTeachers: 35, attendanceRate: 96 }
    },
    {
      id: "inst-3",
      name: "Kuzey KPSS & DGS Hazırlık",
      type: "KPSS/DGS",
      logoColor: "#0ea5e9",
      address: "Bornova, İzmir",
      phone: "+90 (232) 333 9876",
      stats: { totalStudents: 310, totalTeachers: 24, attendanceRate: 88 }
    }
  ],

  // Predefined users for quick login
  users: {
    managers: [
      {
        id: "mgr-1",
        username: "mudur",
        password: "123",
        name: "Ahmet Hakan Yılmaz",
        role: "manager",
        institutionId: "inst-1",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Ahmet"
      },
      {
        id: "mgr-2",
        username: "mudur2",
        password: "123",
        name: "Zeynep Karaca",
        role: "manager",
        institutionId: "inst-2",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Zeynep"
      }
    ],
    teachers: [
      {
        id: "tch-1",
        username: "ogretmen",
        password: "123",
        name: "Murat Özkan",
        role: "teacher",
        institutionId: "inst-1",
        subject: "Matematik",
        classes: ["12-A", "12-B", "11-A"],
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Murat",
        schedule: [
          { day: "Pazartesi", hour: "09:00 - 10:30", class: "12-A", subject: "Matematik" },
          { day: "Pazartesi", hour: "11:00 - 12:30", class: "12-B", subject: "Matematik" },
          { day: "Salı", hour: "09:00 - 10:30", class: "11-A", subject: "Geometri" },
          { day: "Çarşamba", hour: "14:00 - 15:30", class: "12-A", subject: "Analitik Geometri" },
          { day: "Perşembe", hour: "10:40 - 12:10", class: "12-B", subject: "Matematik" },
          { day: "Cuma", hour: "09:00 - 10:30", class: "11-A", subject: "Matematik" }
        ]
      },
      {
        id: "tch-2",
        username: "ogretmen2",
        password: "123",
        name: "Elif Demir",
        role: "teacher",
        institutionId: "inst-1",
        subject: "Fizik",
        classes: ["12-A", "12-B"],
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Elif",
        schedule: [
          { day: "Pazartesi", hour: "13:30 - 15:00", class: "12-A", subject: "Fizik" },
          { day: "Salı", hour: "11:00 - 12:30", class: "12-B", subject: "Fizik" },
          { day: "Çarşamba", hour: "09:00 - 10:30", class: "12-A", subject: "Modern Fizik" },
          { day: "Cuma", hour: "11:00 - 12:30", class: "12-B", subject: "Mekanik" }
        ]
      }
    ],
    parents: [
      {
        id: "prt-1",
        username: "veli",
        password: "123",
        name: "Mustafa Kaya",
        role: "parent",
        institutionId: "inst-1",
        studentId: "std-1",
        phone: "+90 (532) 111 2233",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Mustafa",
        paymentPlan: {
          total: 85000,
          paid: 45000,
          remaining: 40000,
          installments: [
            { id: "inst-p1", period: "Eylül 2026", amount: 15000, status: "Ödendi", date: "2026-09-05" },
            { id: "inst-p2", period: "Kasım 2026", amount: 15000, status: "Ödendi", date: "2026-11-04" },
            { id: "inst-p3", period: "Ocak 2027", amount: 15000, status: "Ödendi", date: "2027-01-08" },
            { id: "inst-p4", period: "Mart 2027", amount: 20000, status: "Ödenmedi", date: "2027-03-05" },
            { id: "inst-p5", period: "Mayıs 2027", amount: 20000, status: "Ödenmedi", date: "2027-05-05" }
          ]
        }
      },
      {
        id: "prt-2",
        username: "veli2",
        password: "123",
        name: "Seda Bulut",
        role: "parent",
        institutionId: "inst-1",
        studentId: "std-2",
        phone: "+90 (543) 222 3344",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Seda",
        paymentPlan: {
          total: 90000,
          paid: 90000,
          remaining: 0,
          installments: [
            { id: "inst-p6", period: "Peşin Ödeme", amount: 90000, status: "Ödendi", date: "2026-08-15" }
          ]
        }
      }
    ]
  },

  students: [
    {
      id: "std-1",
      name: "Ali Kaya",
      class: "12-A",
      institutionId: "inst-1",
      number: "402",
      parentName: "Mustafa Kaya",
      attendance: [
        { date: "2026-09-08", status: "Gelmedi" },
        { date: "2026-10-12", status: "Geç Kaldı" },
        { date: "2026-11-20", status: "Gelmedi" }
      ],
      examScores: [
        { name: "TYT-1 Deneme", date: "2026-09-15", math: 32.5, science: 14, turkish: 35, social: 12, total: 93.5 },
        { name: "TYT-2 Deneme", date: "2026-10-22", math: 34, science: 15.5, turkish: 32, social: 14.5, total: 96 },
        { name: "TYT-3 Deneme", date: "2026-11-30", math: 31, science: 13.5, turkish: 36, social: 13, total: 93.5 },
        { name: "TYT-4 Deneme", date: "2026-12-18", math: 36.5, science: 17.5, turkish: 37, social: 15, total: 106 }
      ],
      homeworks: [
        { id: "hw-1", subject: "Matematik", title: "Trigonometri Fasikülü S. 45-60", deadline: "2026-07-16", status: "Yapıldı", feedback: "Harika netlik, tüm sorular doğru çözülmüş." },
        { id: "hw-2", subject: "Fizik", title: "Elektriksel Kuvvet Test 3-4", deadline: "2026-07-18", status: "Yapılmadı", feedback: "" },
        { id: "hw-3", subject: "Matematik", title: "Türev Çıkmış Sorular Analizi", deadline: "2026-07-22", status: "Beklemede", feedback: "" }
      ],
      feedback: [
        { id: "fb-1", teacherName: "Murat Özkan", date: "2026-07-10", text: "Matematik netleri LGS/YKS için çok istikrarlı gidiyor. Geometride analitik konusuna biraz daha ağırlık vermesi gerekiyor." },
        { id: "fb-2", teacherName: "Elif Demir", date: "2026-07-12", text: "Fizik derslerine katılımı çok iyi. Sadece ödev teslimlerinde biraz daha dakik olması gerekiyor." }
      ]
    },
    {
      id: "std-2",
      name: "Ece Bulut",
      class: "12-A",
      institutionId: "inst-1",
      number: "305",
      parentName: "Seda Bulut",
      attendance: [
        { date: "2026-10-05", status: "Geç Kaldı" }
      ],
      examScores: [
        { name: "TYT-1 Deneme", date: "2026-09-15", math: 22, science: 10, turkish: 38, social: 16, total: 86 },
        { name: "TYT-2 Deneme", date: "2026-10-22", math: 24.5, science: 11, turkish: 39, social: 17.5, total: 92 },
        { name: "TYT-3 Deneme", date: "2026-11-30", math: 28, science: 13, turkish: 37.5, social: 18, total: 96.5 }
      ],
      homeworks: [
        { id: "hw-1", subject: "Matematik", title: "Trigonometri Fasikülü S. 45-60", deadline: "2026-07-16", status: "Yapıldı", feedback: "Çok düzenli." },
        { id: "hw-2", subject: "Fizik", title: "Elektriksel Kuvvet Test 3-4", deadline: "2026-07-18", status: "Yapıldı", feedback: "Aferin, başarılı." }
      ],
      feedback: [
        { id: "fb-3", teacherName: "Murat Özkan", date: "2026-07-11", text: "Ece son haftalarda matematik dersinde büyük ilerleme gösterdi. Temel işlemlerden ziyade yeni nesil sorulara odaklanmalıyız." }
      ]
    }
  ],

  announcements: [
    {
      id: "ann-1",
      title: "YKS Deneme Sınavı Tarihi",
      content: "Değerli öğrencilerimiz, 18 Temmuz Cumartesi günü saat 10:00'da kurumumuzda Türkiye Geneli TYT Deneme Sınavı yapılacaktır. Katılım zorunludur.",
      target: "all",
      date: "2026-07-14",
      author: "Müdürlük"
    },
    {
      id: "ann-2",
      title: "Veli Bilgilendirme Toplantısı",
      content: "19 Temmuz Pazar günü saat 14:00'da konferans salonumuzda dönem ortası rehberlik ve veli görüşmeleri toplantısı gerçekleştirilecektir.",
      target: "parents",
      date: "2026-07-13",
      author: "Ahmet Hakan Yılmaz"
    }
  ],

  messages: [
    {
      id: "msg-1",
      from: "tch-1", // Murat Öğretmen
      to: "prt-1",   // Mustafa Veli
      senderName: "Murat Özkan",
      receiverName: "Mustafa Kaya",
      text: "Mustafa Bey merhaba, Ali'nin son matematik ödevinde yapamadığı soruları okul sonrasında birlikte inceledik. Bilginiz olsun.",
      time: "14:32",
      date: "2026-07-14",
      read: true
    },
    {
      id: "msg-2",
      from: "prt-1",
      to: "tch-1",
      senderName: "Mustafa Kaya",
      receiverName: "Murat Özkan",
      text: "Çok teşekkür ederim Murat Hocam, ilgilendiğiniz için çok memnunuz.",
      time: "14:45",
      date: "2026-07-14",
      read: true
    },
    {
      id: "msg-3",
      from: "prt-1",
      to: "mgr-1", // Veli'den Müdür'e
      senderName: "Mustafa Kaya",
      receiverName: "Ahmet Hakan Yılmaz",
      text: "Ahmet Bey, yemekhane menüsü hakkında bazı veliler olarak görüşlerimizi bildirmek istemiştik, müsait bir vaktiniz var mıdır?",
      time: "10:15",
      date: "2026-07-13",
      read: true
    }
  ],

  feedbacks: [
    {
      id: "fdb-1",
      sender: "Mustafa Kaya (Veli)",
      content: "Okul kütüphanesindeki çalışma saatlerinin hafta sonu akşam 20:00'ye kadar uzatılmasını talep ediyoruz.",
      date: "2026-07-12",
      status: "Beklemede"
    },
    {
      id: "fdb-2",
      sender: "Murat Özkan (Öğretmen)",
      content: "12-A sınıfındaki akıllı tahta projeksiyonunun lambası zayıfladı, değiştirilmesi gerekiyor.",
      date: "2026-07-13",
      status: "Okundu"
    }
  ],

  appointments: [
    {
      id: "apt-1",
      parentId: "prt-1",
      parentName: "Mustafa Kaya",
      teacherId: "tch-1",
      teacherName: "Murat Özkan",
      date: "2026-07-20",
      time: "15:00",
      type: "Yüz Yüze",
      status: "Onaylandı"
    }
  ],

  financials: {
    income: [
      { id: "inc-1", item: "Veli Taksit Ödemesi (Mustafa Kaya)", amount: 15000, date: "2026-07-08", category: "Kayıt Geliri" },
      { id: "inc-2", item: "Yaz Kampı Ücreti", amount: 48000, date: "2026-07-10", category: "Yaz Kampı" }
    ],
    expense: [
      { id: "exp-1", item: "Öğretmen Maaşları (Temmuz)", amount: 120000, date: "2026-07-01", category: "Maaş" },
      { id: "exp-2", item: "Elektrik/Su/İnternet Faturaları", amount: 8500, date: "2026-07-03", category: "Fatura" },
      { id: "exp-3", item: "Deneme Sınavı Kitapçık Alımı", amount: 12000, date: "2026-07-05", category: "Eğitim Materyali" }
    ]
  }
};
