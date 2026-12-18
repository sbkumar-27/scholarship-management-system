require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Scholarship = require('./models/Scholarship');
const Application = require('./models/Application');
const Notification = require('./models/Notification');
const { formatTrackingId } = require('./utils/trackingId');

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 59, 0);
  return date;
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set. Cannot run seed.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB for seeding.');

    await Promise.all([
      Notification.deleteMany({}),
      Application.deleteMany({}),
      Scholarship.deleteMany({}),
      User.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'Karthik Subramanian',
      email: 'admin@patrata.in',
      phone: '9840011223',
      password: 'admin123',
      role: 'admin',
      designation: 'Scholarship Officer',
      address: 'Directorate of Collegiate Education, EVK Sampath Maaligai, Chennai, Tamil Nadu',
    });

    const studentSeedData = [
      {
        name: 'Ananya Ramesh',
        email: 'ananya.ramesh@student.patrata.in',
        phone: '9840123401',
        password: 'student123',
        role: 'student',
        address: '14 Gandhi Nagar, Adyar, Chennai, Tamil Nadu 600020',
        profile: {
          personal: {
            dob: new Date('2005-04-12'),
            gender: 'Female',
            category: 'OBC',
            state: 'Tamil Nadu',
            address: '14 Gandhi Nagar, Adyar, Chennai, Tamil Nadu 600020',
          },
          education: {
            college: 'College of Engineering, Guindy (Anna University)',
            course: 'B.E. CSE',
            year: 3,
            cgpa: 9.4,
            class12Percent: 96.2,
          },
          family: {
            fatherName: 'Ramesh Balasubramanian',
            motherName: 'Lakshmi Ramesh',
            occupation: 'Tailoring Unit Worker',
            annualIncome: 180000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-ananya-income.pdf', uploadedAt: daysAgo(20) },
          { docType: 'marksheet', filePath: '/uploads/sample-ananya-marksheet.pdf', uploadedAt: daysAgo(20) },
          { docType: 'communityCertificate', filePath: '/uploads/sample-ananya-community.pdf', uploadedAt: daysAgo(20) },
          { docType: 'idProof', filePath: '/uploads/sample-ananya-id.png', uploadedAt: daysAgo(20) },
        ],
        verification: {
          status: 'admin_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹1,80,000', found: '₹1,80,000', match: true },
            { field: 'cgpa', entered: '9.4', found: '9.4', match: true },
            { field: 'category', entered: 'OBC', found: 'OBC', match: true },
          ],
          adminRemark: 'All certificates verified against revenue and university records.',
          updatedAt: daysAgo(15),
        },
        externalScholarships: [
          {
            name: 'Sundaram Foundation Merit Award',
            provider: 'Sundaram Educational Trust',
            amount: 35000,
            verified: true,
          },
        ],
        onboardingComplete: true,
      },
      {
        name: 'Karthikeyan Selvam',
        email: 'karthikeyan.s@student.patrata.in',
        phone: '9840123402',
        password: 'student123',
        role: 'student',
        address: '42 VOC Street, Madurai, Tamil Nadu 625001',
        profile: {
          personal: {
            dob: new Date('2005-08-22'),
            gender: 'Male',
            category: 'SC',
            state: 'Tamil Nadu',
            address: '42 VOC Street, Madurai, Tamil Nadu 625001',
          },
          education: {
            college: 'Thiagarajar College of Engineering, Madurai',
            course: 'B.Tech IT',
            year: 2,
            cgpa: 8.6,
            class12Percent: 91.5,
          },
          family: {
            fatherName: 'Selvam Perumal',
            motherName: 'Kavitha Selvam',
            occupation: 'Agricultural Labourer',
            annualIncome: 120000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-karthik-income.pdf', uploadedAt: daysAgo(14) },
          { docType: 'marksheet', filePath: '/uploads/sample-karthik-marksheet.pdf', uploadedAt: daysAgo(14) },
          { docType: 'communityCertificate', filePath: '/uploads/sample-karthik-community.pdf', uploadedAt: daysAgo(14) },
        ],
        verification: {
          status: 'ai_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹1,20,000', found: '₹1,20,000', match: true },
            { field: 'cgpa', entered: '8.6', found: '8.6', match: true },
            { field: 'category', entered: 'SC', found: 'SC', match: true },
          ],
          adminRemark: '',
          updatedAt: daysAgo(12),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
      {
        name: 'Divya Bharathi',
        email: 'divya.bharathi@student.patrata.in',
        phone: '9840123403',
        password: 'student123',
        role: 'student',
        address: '8 Cross Cut Road, Peelamedu, Coimbatore, Tamil Nadu 641004',
        profile: {
          personal: {
            dob: new Date('2006-01-19'),
            gender: 'Female',
            category: 'EWS',
            state: 'Tamil Nadu',
            address: '8 Cross Cut Road, Peelamedu, Coimbatore, Tamil Nadu 641004',
          },
          education: {
            college: 'PSG College of Arts and Science, Coimbatore',
            course: 'B.Sc Physics',
            year: 2,
            cgpa: 8.2,
            class12Percent: 89.4,
          },
          family: {
            fatherName: 'Muruganandam Iyer',
            motherName: 'Geetha Muruganandam',
            occupation: 'Small Grocery Shopkeeper',
            annualIncome: 240000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-divya-income.pdf', uploadedAt: daysAgo(18) },
          { docType: 'marksheet', filePath: '/uploads/sample-divya-marksheet.pdf', uploadedAt: daysAgo(18) },
          { docType: 'idProof', filePath: '/uploads/sample-divya-id.jpg', uploadedAt: daysAgo(18) },
        ],
        verification: {
          status: 'ai_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹2,40,000', found: '₹2,40,000', match: true },
            { field: 'cgpa', entered: '8.2', found: '8.2', match: true },
          ],
          adminRemark: '',
          updatedAt: daysAgo(16),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
      {
        name: 'Praveen Kumar',
        email: 'praveen.kumar@student.patrata.in',
        phone: '9840123404',
        password: 'student123',
        role: 'student',
        address: '21 Nungambakkam High Road, Chennai, Tamil Nadu 600034',
        profile: {
          personal: {
            dob: new Date('2005-11-03'),
            gender: 'Male',
            category: 'General',
            state: 'Tamil Nadu',
            address: '21 Nungambakkam High Road, Chennai, Tamil Nadu 600034',
          },
          education: {
            college: 'Loyola College, Chennai',
            course: 'B.Com',
            year: 3,
            cgpa: 7.4,
            class12Percent: 86.0,
          },
          family: {
            fatherName: 'Suresh Kumar',
            motherName: 'Padma Suresh',
            occupation: 'Private Accountant',
            annualIncome: 550000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-praveen-income.pdf', uploadedAt: daysAgo(10) },
          { docType: 'marksheet', filePath: '/uploads/sample-praveen-marksheet.pdf', uploadedAt: daysAgo(10) },
          { docType: 'idProof', filePath: '/uploads/sample-praveen-id.png', uploadedAt: daysAgo(10) },
        ],
        verification: {
          status: 'admin_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹5,50,000', found: '₹5,50,000', match: true },
            { field: 'cgpa', entered: '7.4', found: '7.4', match: true },
          ],
          adminRemark: 'Documents verified.',
          updatedAt: daysAgo(8),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
      {
        name: 'Meera Natarajan',
        email: 'meera.natarajan@student.patrata.in',
        phone: '9840123405',
        password: 'student123',
        role: 'student',
        address: '7 Yercaud Main Road, Salem, Tamil Nadu 636008',
        profile: {
          personal: {
            dob: new Date('2005-06-27'),
            gender: 'Female',
            category: 'ST',
            state: 'Tamil Nadu',
            address: '7 Yercaud Main Road, Salem, Tamil Nadu 636008',
          },
          education: {
            college: 'Government College of Technology, Coimbatore',
            course: 'B.E. ECE',
            year: 3,
            cgpa: 7.9,
            class12Percent: 87.8,
          },
          family: {
            fatherName: 'Natarajan Mani',
            motherName: 'Saradha Natarajan',
            occupation: 'Forest Guard',
            annualIncome: 150000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-meera-income.pdf', uploadedAt: daysAgo(15) },
          { docType: 'marksheet', filePath: '/uploads/sample-meera-marksheet.pdf', uploadedAt: daysAgo(15) },
          { docType: 'communityCertificate', filePath: '/uploads/sample-meera-community.pdf', uploadedAt: daysAgo(15) },
        ],
        verification: {
          status: 'ai_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹1,50,000', found: '₹1,50,000', match: true },
            { field: 'cgpa', entered: '7.9', found: '7.9', match: true },
            { field: 'category', entered: 'ST', found: 'ST', match: true },
          ],
          adminRemark: '',
          updatedAt: daysAgo(13),
        },
        externalScholarships: [
          {
            name: 'Salem District Tribal Welfare Stipend',
            provider: 'Salem District Collectorate',
            amount: 12000,
            verified: false,
          },
        ],
        onboardingComplete: true,
      },
      {
        name: 'Vigneshwaran Murugan',
        email: 'vigneshwaran.m@student.patrata.in',
        phone: '9840123406',
        password: 'student123',
        role: 'student',
        address: '105 Thillai Nagar, Tiruchirappalli, Tamil Nadu 620018',
        profile: {
          personal: {
            dob: new Date('2004-12-10'),
            gender: 'Male',
            category: 'OBC',
            state: 'Tamil Nadu',
            address: '105 Thillai Nagar, Tiruchirappalli, Tamil Nadu 620018',
          },
          education: {
            college: 'National Institute of Technology, Tiruchirappalli',
            course: 'B.Tech AI & DS',
            year: 4,
            cgpa: 8.9,
            class12Percent: 95.0,
          },
          family: {
            fatherName: 'Murugan Sundar',
            motherName: 'Revathi Murugan',
            occupation: 'Senior Bank Clerk',
            annualIncome: 900000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-vignesh-income.pdf', uploadedAt: daysAgo(9) },
          { docType: 'marksheet', filePath: '/uploads/sample-vignesh-marksheet.pdf', uploadedAt: daysAgo(9) },
        ],
        verification: {
          status: 'ai_verified',
          aiChecks: [
            { field: 'annualIncome', entered: '₹9,00,000', found: '₹9,00,000', match: true },
            { field: 'cgpa', entered: '8.9', found: '8.9', match: true },
          ],
          adminRemark: '',
          updatedAt: daysAgo(7),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
      {
        name: 'Harini Venkatesh',
        email: 'harini.venkatesh@student.patrata.in',
        phone: '9840123407',
        password: 'student123',
        role: 'student',
        address: '19 Anna Salai, Vellore, Tamil Nadu 632001',
        profile: {
          personal: {
            dob: new Date('2006-03-15'),
            gender: 'Female',
            category: 'OBC',
            state: 'Tamil Nadu',
            address: '19 Anna Salai, Vellore, Tamil Nadu 632001',
          },
          education: {
            college: 'Madras Christian College, Tambaram',
            course: 'B.Sc Mathematics',
            year: 1,
            cgpa: 7.1,
            class12Percent: 84.5,
          },
          family: {
            fatherName: 'Venkatesh Narayanan',
            motherName: 'Uma Venkatesh',
            occupation: 'Textile Supervisor',
            annualIncome: 180000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-harini-income.pdf', uploadedAt: daysAgo(3) },
          { docType: 'marksheet', filePath: '/uploads/sample-harini-marksheet.pdf', uploadedAt: daysAgo(3) },
        ],
        verification: {
          status: 'ai_flagged',
          aiChecks: [
            {
              field: 'annualIncome',
              entered: '₹1,80,000',
              found: '₹4,60,000',
              match: false,
            },
            { field: 'cgpa', entered: '7.1', found: '7.1', match: true },
            { field: 'name', entered: 'Harini Venkatesh', found: 'Harini Venkatesh', match: true },
          ],
          adminRemark: 'Flagged for manual review due to income certificate discrepancy.',
          updatedAt: daysAgo(2),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
      {
        name: 'Sanjay Rajan',
        email: 'sanjay.rajan@student.patrata.in',
        phone: '9840123408',
        password: 'student123',
        role: 'student',
        address: '56 East Coast Road, Thanjavur, Tamil Nadu 613001',
        profile: {
          personal: {
            dob: new Date('2005-09-08'),
            gender: 'Male',
            category: 'General',
            state: 'Tamil Nadu',
            address: '56 East Coast Road, Thanjavur, Tamil Nadu 613001',
          },
          education: {
            college: 'Bishop Heber College, Tiruchirappalli',
            course: 'B.A. Economics',
            year: 2,
            cgpa: 6.1,
            class12Percent: 78.2,
          },
          family: {
            fatherName: 'Rajan Krishnan',
            motherName: 'Vasanthi Rajan',
            occupation: 'Bus Conductor',
            annualIncome: 360000,
          },
        },
        documents: [
          { docType: 'incomeCertificate', filePath: '/uploads/sample-sanjay-income.pdf', uploadedAt: daysAgo(1) },
          { docType: 'marksheet', filePath: '/uploads/sample-sanjay-marksheet.pdf', uploadedAt: daysAgo(1) },
        ],
        verification: {
          status: 'pending',
          aiChecks: [],
          adminRemark: '',
          updatedAt: daysAgo(1),
        },
        externalScholarships: [],
        onboardingComplete: true,
      },
    ];

    const students = [];
    for (const data of studentSeedData) {
      const student = await User.create(data);
      students.push(student);
    }

    const [ananya, karthik, divya, praveen, meera, vignesh, harini, sanjay] = students;

    const scholarshipSeedData = [
      {
        name: 'Tamil Nadu Dr. Kalam STEM Merit Grant',
        provider: 'TN Higher Education Directorate (Government)',
        amount: 50000,
        slots: 4,
        deadline: daysFromNow(-1),
        description:
          'State merit scholarship supporting high-achieving undergraduate STEM students from economically modest families in Tamil Nadu.',
        criteria: {
          minCgpa: 7.5,
          maxIncome: 400000,
          categories: [],
          genders: [],
          states: ['Tamil Nadu'],
          courses: ['B.E. CSE', 'B.Tech IT', 'B.E. ECE', 'B.Tech AI & DS', 'B.Sc Physics'],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'idProof'],
        isActive: true,
      },
      {
        name: 'Cauvery Vidya Samman Scholarship',
        provider: 'Cauvery Educational Foundation (Trust)',
        amount: 30000,
        slots: 5,
        deadline: daysFromNow(7),
        description:
          'Need-based annual grant for Tamil Nadu college students maintaining strong academic standing.',
        criteria: {
          minCgpa: 7.0,
          maxIncome: 300000,
          categories: [],
          genders: [],
          states: ['Tamil Nadu'],
          courses: [],
        },
        requiredDocs: ['incomeCertificate', 'marksheet'],
        isActive: true,
      },
      {
        name: 'Nila Women in Science Fellowship',
        provider: 'Nila Semiconductors India (CSR)',
        amount: 75000,
        slots: 3,
        deadline: daysFromNow(14),
        description:
          'CSR fellowship encouraging women undergraduates pursuing engineering and pure science degrees across India.',
        criteria: {
          minCgpa: 7.8,
          maxIncome: 500000,
          categories: [],
          genders: ['Female'],
          states: [],
          courses: ['B.E. CSE', 'B.Tech IT', 'B.Sc Physics', 'B.E. ECE', 'B.Sc Mathematics'],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'idProof'],
        isActive: true,
      },
      {
        name: 'Arignar Social Equity Tuition Support',
        provider: 'State Social Welfare Board (Government)',
        amount: 25000,
        slots: 8,
        deadline: daysFromNow(18),
        description:
          'Tuition assistance for SC and ST undergraduate students enrolled in recognized universities.',
        criteria: {
          minCgpa: 6.0,
          maxIncome: 250000,
          categories: ['SC', 'ST'],
          genders: [],
          states: [],
          courses: [],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'communityCertificate'],
        isActive: true,
      },
      {
        name: 'Vaigai First-Generation Scholars Aid',
        provider: 'Vaigai Charitable Trust (Trust)',
        amount: 20000,
        slots: 6,
        deadline: daysFromNow(21),
        description:
          'Supports undergraduate students from OBC, EWS, SC, and ST backgrounds with tuition and textbook expenses.',
        criteria: {
          minCgpa: 6.5,
          maxIncome: 350000,
          categories: ['OBC', 'EWS', 'SC', 'ST'],
          genders: [],
          states: [],
          courses: [],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'communityCertificate'],
        isActive: true,
      },
      {
        name: 'Coromandel Merit-Cum-Means Award',
        provider: 'Coromandel Logistics Ltd. (CSR)',
        amount: 40000,
        slots: 4,
        deadline: daysFromNow(25),
        description:
          'Merit-cum-means CSR award recognizing top academic performers across all undergraduate disciplines.',
        criteria: {
          minCgpa: 8.5,
          maxIncome: 900000,
          categories: [],
          genders: [],
          states: [],
          courses: [],
        },
        requiredDocs: ['incomeCertificate', 'marksheet'],
        isActive: true,
      },
      {
        name: 'Kaveri Commerce & Humanities Stipend',
        provider: 'Kaveri Heritage Guild (Trust)',
        amount: 15000,
        slots: 10,
        deadline: daysFromNow(30),
        description:
          'Annual academic stipend for promising students in Commerce, Economics, and Humanities.',
        criteria: {
          minCgpa: 6.0,
          maxIncome: 600000,
          categories: [],
          genders: [],
          states: [],
          courses: ['B.Com', 'B.A. Economics'],
        },
        requiredDocs: ['incomeCertificate', 'marksheet'],
        isActive: true,
      },
      {
        name: 'Bharathi Open Excellence Bursary',
        provider: 'National Academic Relief Council (Government)',
        amount: 10000,
        slots: 10,
        deadline: daysFromNow(35),
        description:
          'Accessible micro-bursary open to all undergraduate students across India meeting baseline CGPA norms.',
        criteria: {
          minCgpa: 6.5,
          maxIncome: 900000,
          categories: [],
          genders: [],
          states: [],
          courses: [],
        },
        requiredDocs: ['marksheet'],
        isActive: true,
      },
      {
        name: 'Pallava Tech Innovators Grant',
        provider: 'Pallava Systems Foundation (CSR)',
        amount: 60000,
        slots: 2,
        deadline: daysFromNow(39),
        description:
          'Competitive technology grant for top computer science and IT undergraduates building applied projects.',
        criteria: {
          minCgpa: 8.0,
          maxIncome: 450000,
          categories: [],
          genders: [],
          states: [],
          courses: ['B.E. CSE', 'B.Tech IT', 'B.Tech AI & DS'],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'idProof'],
        isActive: true,
      },
      {
        name: 'Sangam Rural & EWS Upliftment Scholarship',
        provider: 'Sangam Seva Samiti (Trust)',
        amount: 35000,
        slots: 5,
        deadline: daysFromNow(42),
        description:
          'Supports students from Tamil Nadu and Puducherry belonging to reserved and economically weaker sections.',
        criteria: {
          minCgpa: 7.0,
          maxIncome: 300000,
          categories: ['EWS', 'OBC', 'SC', 'ST'],
          genders: [],
          states: ['Tamil Nadu', 'Puducherry'],
          courses: [],
        },
        requiredDocs: ['incomeCertificate', 'marksheet', 'communityCertificate'],
        isActive: true,
      },
    ];

    const scholarships = await Scholarship.insertMany(scholarshipSeedData);
    const [
      kalamStem,
      cauvery,
      nilaWomen,
      arignarEquity,
      _vaigai,
      coromandel,
      kaveriCommerce,
    ] = scholarships;

    const applicationSeedData = [
      {
        trackingId: formatTrackingId(1, 2026),
        student: ananya._id,
        scholarship: kalamStem._id,
        status: 'approved',
        adminRemark: 'Top CGPA and verified family income; approved for 2026 cycle.',
        history: [
          { status: 'submitted', date: daysAgo(12), note: 'Application submitted for Tamil Nadu Dr. Kalam STEM Merit Grant' },
          { status: 'verified', date: daysAgo(8), note: 'Application verified by admin' },
          { status: 'approved', date: daysAgo(0), note: 'Top CGPA and verified family income; approved for 2026 cycle.' },
        ],
      },
      {
        trackingId: formatTrackingId(2, 2026),
        student: karthik._id,
        scholarship: kalamStem._id,
        status: 'verified',
        adminRemark: 'Eligible and verified; awaiting post-deadline committee selection.',
        history: [
          { status: 'submitted', date: daysAgo(10), note: 'Application submitted for Tamil Nadu Dr. Kalam STEM Merit Grant' },
          { status: 'verified', date: daysAgo(6), note: 'All documents checked and verified' },
        ],
      },
      {
        trackingId: formatTrackingId(3, 2026),
        student: meera._id,
        scholarship: kalamStem._id,
        status: 'verified',
        adminRemark: 'Documents verified.',
        history: [
          { status: 'submitted', date: daysAgo(9), note: 'Application submitted for Tamil Nadu Dr. Kalam STEM Merit Grant' },
          { status: 'verified', date: daysAgo(5), note: 'Application verified by admin' },
        ],
      },
      {
        trackingId: formatTrackingId(4, 2026),
        student: divya._id,
        scholarship: kalamStem._id,
        status: 'rejected',
        adminRemark: 'Strong academic record, but available slots were filled by higher-priority candidates.',
        history: [
          { status: 'submitted', date: daysAgo(11), note: 'Application submitted for Tamil Nadu Dr. Kalam STEM Merit Grant' },
          { status: 'verified', date: daysAgo(7), note: 'Application verified by admin' },
          { status: 'rejected', date: daysAgo(0), note: 'Strong academic record, but available slots were filled by higher-priority candidates.' },
        ],
      },
      {
        trackingId: formatTrackingId(5, 2026),
        student: ananya._id,
        scholarship: cauvery._id,
        status: 'verified',
        adminRemark: 'Verified; note student holds verified external scholarship coverage.',
        history: [
          { status: 'submitted', date: daysAgo(8), note: 'Application submitted for Cauvery Vidya Samman Scholarship' },
          { status: 'verified', date: daysAgo(4), note: 'Application verified by admin' },
        ],
      },
      {
        trackingId: formatTrackingId(6, 2026),
        student: divya._id,
        scholarship: cauvery._id,
        status: 'verified',
        adminRemark: 'Verified against income and marksheet records.',
        history: [
          { status: 'submitted', date: daysAgo(7), note: 'Application submitted for Cauvery Vidya Samman Scholarship' },
          { status: 'verified', date: daysAgo(3), note: 'Application verified by admin' },
        ],
      },
      {
        trackingId: formatTrackingId(7, 2026),
        student: karthik._id,
        scholarship: cauvery._id,
        status: 'reverification_required',
        adminRemark: '',
        history: [
          { status: 'submitted', date: daysAgo(9), note: 'Application submitted for Cauvery Vidya Samman Scholarship' },
          { status: 'verified', date: daysAgo(5), note: 'Application verified by admin' },
          { status: 'reverification_required', date: daysAgo(2), note: 'Student updated family details; application flagged for reverification.' },
        ],
      },
      {
        trackingId: formatTrackingId(8, 2026),
        student: ananya._id,
        scholarship: nilaWomen._id,
        status: 'submitted',
        adminRemark: '',
        history: [
          { status: 'submitted', date: daysAgo(4), note: 'Application submitted for Nila Women in Science Fellowship' },
        ],
      },
      {
        trackingId: formatTrackingId(9, 2026),
        student: meera._id,
        scholarship: nilaWomen._id,
        status: 'verified',
        adminRemark: 'Eligible and verified.',
        history: [
          { status: 'submitted', date: daysAgo(6), note: 'Application submitted for Nila Women in Science Fellowship' },
          { status: 'verified', date: daysAgo(2), note: 'Application verified by admin' },
        ],
      },
      {
        trackingId: formatTrackingId(10, 2026),
        student: karthik._id,
        scholarship: arignarEquity._id,
        status: 'submitted',
        adminRemark: '',
        history: [
          { status: 'submitted', date: daysAgo(3), note: 'Application submitted for Arignar Social Equity Tuition Support' },
        ],
      },
      {
        trackingId: formatTrackingId(11, 2026),
        student: praveen._id,
        scholarship: kaveriCommerce._id,
        status: 'submitted',
        adminRemark: '',
        history: [
          { status: 'submitted', date: daysAgo(2), note: 'Application submitted for Kaveri Commerce & Humanities Stipend' },
        ],
      },
      {
        trackingId: formatTrackingId(12, 2026),
        student: vignesh._id,
        scholarship: coromandel._id,
        status: 'submitted',
        adminRemark: '',
        history: [
          { status: 'submitted', date: daysAgo(1), note: 'Application submitted for Coromandel Merit-Cum-Means Award' },
        ],
      },
    ];

    await Application.insertMany(applicationSeedData);

    const notificationSeedData = [
      {
        user: ananya._id,
        message: 'Your profile verification has been verified by admin.',
        link: '/profile',
        read: true,
      },
      {
        user: ananya._id,
        message: 'Your application PAT-2026-00001 for Tamil Nadu Dr. Kalam STEM Merit Grant has been approved.',
        link: '/status',
        read: false,
      },
      {
        user: ananya._id,
        message: 'Your external scholarship "Sundaram Foundation Merit Award" has been verified.',
        link: '/profile',
        read: true,
      },
      {
        user: karthik._id,
        message: 'Your application PAT-2026-00002 for Tamil Nadu Dr. Kalam STEM Merit Grant has been verified.',
        link: '/status',
        read: true,
      },
      {
        user: karthik._id,
        message: 'Your application PAT-2026-00007 for Cauvery Vidya Samman Scholarship requires reverification because your family details were updated.',
        link: '/status',
        read: false,
      },
      {
        user: divya._id,
        message: 'Your application PAT-2026-00006 for Cauvery Vidya Samman Scholarship has been verified.',
        link: '/status',
        read: false,
      },
      {
        user: divya._id,
        message: 'Your application PAT-2026-00004 for Tamil Nadu Dr. Kalam STEM Merit Grant has been rejected.',
        link: '/status',
        read: false,
      },
      {
        user: praveen._id,
        message: 'Your profile verification has been verified by admin.',
        link: '/profile',
        read: true,
      },
      {
        user: praveen._id,
        message: 'Application PAT-2026-00011 submitted for Kaveri Commerce & Humanities Stipend.',
        link: '/status',
        read: false,
      },
      {
        user: meera._id,
        message: 'Your application PAT-2026-00009 for Nila Women in Science Fellowship has been verified.',
        link: '/status',
        read: false,
      },
      {
        user: meera._id,
        message: 'Your profile passed AI verification. You can now apply for eligible scholarships.',
        link: '/scholarships',
        read: true,
      },
      {
        user: vignesh._id,
        message: 'Application PAT-2026-00012 submitted for Coromandel Merit-Cum-Means Award.',
        link: '/status',
        read: false,
      },
      {
        user: vignesh._id,
        message: 'Your profile passed AI verification.',
        link: '/profile',
        read: true,
      },
      {
        user: harini._id,
        message: 'Action needed: AI verification flagged an income discrepancy (₹1,80,000 entered vs ₹4,60,000 on certificate). Awaiting admin review.',
        link: '/profile',
        read: false,
      },
      {
        user: harini._id,
        message: 'Your documents have been uploaded and submitted for verification.',
        link: '/profile',
        read: true,
      },
      {
        user: sanjay._id,
        message: 'Your onboarding is complete and your profile is pending verification.',
        link: '/profile',
        read: false,
      },
      {
        user: sanjay._id,
        message: 'Welcome to Patrata! Browse scholarships while your verification is in queue.',
        link: '/scholarships',
        read: true,
      },
    ];

    await Notification.insertMany(notificationSeedData);

    console.log('\n=== Patrata Seed Complete ===');
    console.log(`Admin:   ${admin.email} / admin123 (${admin.designation})`);
    console.log('\nStudents (password for all: student123):');
    for (const s of students) {
      const extInfo =
        s.externalScholarships.length > 0
          ? ` | External: ${s.externalScholarships[0].name} (₹${s.externalScholarships[0].amount}, verified=${s.externalScholarships[0].verified})`
          : '';
      console.log(
        `- ${s.email} | ${s.name} | ${s.profile.education.course} | CGPA ${s.profile.education.cgpa} | Income ₹${s.profile.family.annualIncome.toLocaleString('en-IN')} | ${s.verification.status}${extInfo}`
      );
    }
    console.log(
      `\nSeeded ${scholarships.length} scholarships (1 past-deadline) and ${applicationSeedData.length} applications.`
    );
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
