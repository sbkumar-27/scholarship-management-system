const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

export function daysFromNowIso(days) {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}

export function daysAgoIso(days) {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

export function hoursAgoIso(hours) {
  return new Date(Date.now() - hours * HOUR_MS).toISOString();
}

export const DOC_REQUIREMENTS = [
  {
    docType: 'income_certificate',
    label: 'Income Certificate',
    description: 'Valid family annual income certificate issued by Tehsildar / e-Sevai.',
  },
  {
    docType: 'marksheet',
    label: 'Latest Marksheet',
    description: 'Most recent semester or Class 12 consolidated marksheet.',
  },
  {
    docType: 'community_certificate',
    label: 'Community Certificate',
    description: 'Community / category certificate issued by Revenue Department.',
  },
  {
    docType: 'id_proof',
    label: 'ID Proof',
    description: 'College ID card or Aadhaar card for identity verification.',
  },
];

export const DOC_LABEL_MAP = DOC_REQUIREMENTS.reduce((acc, item) => {
  acc[item.docType] = item.label;
  return acc;
}, {});

export const INDIAN_STATES = [
  'Tamil Nadu',
  'Andhra Pradesh',
  'Karnataka',
  'Kerala',
  'Puducherry',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'West Bengal',
  'Other',
];

export const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'];
export const GENDERS = ['Female', 'Male', 'Other'];
export const STUDY_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'];

export const INITIAL_DEMO_USER = {
  _id: 'stu_kavya_001',
  name: 'Kavya Subramanian',
  email: 'kavya.subramanian@ceg.annauniv.edu',
  phone: '9840127634',
  role: 'student',
  onboardingComplete: true,
  profile: {
    personal: {
      dob: '2005-06-14',
      gender: 'Female',
      category: 'OBC',
      state: 'Tamil Nadu',
      address: '42, Bharathi Salai, Triplicane, Chennai - 600005',
    },
    education: {
      college: 'College of Engineering, Guindy (Anna University)',
      course: 'B.E. Computer Science and Engineering',
      year: '3rd Year',
      cgpa: 8.74,
      class12Percent: 94.5,
    },
    family: {
      fatherName: 'Subramanian Natarajan',
      motherName: 'Meenakshi Subramanian',
      occupation: 'Tailoring & Small Retail',
      annualIncome: 180000,
    },
  },
  documents: [
    {
      docType: 'income_certificate',
      filePath: '/uploads/kavya_income_certificate_2026.pdf',
      fileName: 'income_certificate_tn_2026.pdf',
      fileSize: 428540,
      uploadedAt: daysAgoIso(14),
    },
    {
      docType: 'marksheet',
      filePath: '/uploads/kavya_sem5_marksheet.pdf',
      fileName: 'ceg_semester_5_marksheet.pdf',
      fileSize: 612400,
      uploadedAt: daysAgoIso(14),
    },
    {
      docType: 'community_certificate',
      filePath: '/uploads/kavya_community_cert.pdf',
      fileName: 'obc_community_certificate.pdf',
      fileSize: 384120,
      uploadedAt: daysAgoIso(14),
    },
    {
      docType: 'id_proof',
      filePath: '/uploads/kavya_college_id.png',
      fileName: 'college_id_proof.png',
      fileSize: 295000,
      uploadedAt: daysAgoIso(14),
    },
  ],
  verification: {
    status: 'admin_verified',
    aiChecks: [
      {
        field: 'Student Name',
        entered: 'Kavya Subramanian',
        found: 'Kavya Subramanian',
        match: true,
      },
      {
        field: 'Annual Family Income',
        entered: '₹1,80,000',
        found: '₹1,80,000',
        match: true,
      },
      {
        field: 'Category',
        entered: 'OBC',
        found: 'OBC (Tamil Nadu)',
        match: true,
      },
      {
        field: 'Class 12 Percentage',
        entered: '94.5%',
        found: '94.5%',
        match: true,
      },
    ],
    adminRemark: 'Verified against Tamil Nadu e-District income and community records.',
  },
  externalScholarships: [
    {
      _id: 'ext_001',
      name: 'Tamil Nadu First Graduate Tuition Concession',
      provider: 'Directorate of Technical Education, Tamil Nadu',
      amount: 25000,
      verified: true,
    },
    {
      _id: 'ext_002',
      name: 'Madras Educational Trust Merit Grant',
      provider: 'Madras Educational Trust',
      amount: 15000,
      verified: false,
    },
  ],
};

export const INITIAL_SCHOLARSHIPS = [
  {
    _id: 'sch_01',
    name: 'Pudhumai Penn Higher Education Assurance',
    provider: 'Department of Social Welfare, Govt. of Tamil Nadu',
    amount: 12000,
    slots: 15,
    deadline: daysFromNowIso(4),
    description:
      'Financial assistance scheme supporting undergraduate female students domiciled in Tamil Nadu to complete higher education without financial disruption.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: ['Female'],
      maxIncome: 400000,
      minClass12: 75,
      minCgpa: 6.5,
      categories: null,
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_02',
    name: 'Tamil Nadu Backward Classes Welfare Merit Scholarship',
    provider: 'BC, MBC & Minorities Welfare Dept., Tamil Nadu',
    amount: 45000,
    slots: 8,
    deadline: daysFromNowIso(12),
    description:
      'Merit-cum-means scholarship for OBC and EWS undergraduate students enrolled in recognised colleges across Tamil Nadu.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: null,
      maxIncome: 250000,
      minClass12: 75,
      minCgpa: 7.5,
      categories: ['OBC', 'EWS'],
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'marksheet', 'community_certificate', 'id_proof'],
  },
  {
    _id: 'sch_03',
    name: 'AICTE Pragati Scholarship for Technical Education',
    provider: 'All India Council for Technical Education',
    amount: 50000,
    slots: 5,
    deadline: daysFromNowIso(6),
    description:
      'Supports meritorious girl students pursuing technical degree programmes (B.E. / B.Tech) in AICTE-approved institutions.',
    criteria: {
      states: null,
      genders: ['Female'],
      maxIncome: 800000,
      minClass12: 80,
      minCgpa: 7.0,
      categories: null,
      courseKeywords: ['B.E.', 'B.Tech', 'Engineering'],
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_04',
    name: 'Chennai Engineering Excellence Endowment',
    provider: 'Madras Industrialists Education Trust',
    amount: 60000,
    slots: 4,
    deadline: daysFromNowIso(18),
    description:
      'Endowment grant awarded to high-performing engineering undergraduates from economically modest households in Tamil Nadu.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: null,
      maxIncome: 350000,
      minClass12: 85,
      minCgpa: 8.5,
      categories: null,
      courseKeywords: ['B.E.', 'B.Tech', 'Engineering'],
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_05',
    name: 'Central Sector Scheme of Scholarship for College Students',
    provider: 'Department of Higher Education, Govt. of India',
    amount: 20000,
    slots: 20,
    deadline: daysFromNowIso(26),
    description:
      'National merit scholarship supporting undergraduate college students who scored above the 80th percentile in Class 12 board examinations.',
    criteria: {
      states: null,
      genders: null,
      maxIncome: 450000,
      minClass12: 80,
      minCgpa: 7.0,
      categories: null,
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_06',
    name: 'Adi Dravidar & Tribal Welfare Post-Matric Scholarship',
    provider: 'Adi Dravidar and Tribal Welfare Dept., Tamil Nadu',
    amount: 55000,
    slots: 12,
    deadline: daysFromNowIso(15),
    description:
      'Tuition and maintenance allowance for SC and ST students pursuing undergraduate and professional courses in Tamil Nadu.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: null,
      maxIncome: 250000,
      minClass12: 60,
      minCgpa: 6.0,
      categories: ['SC', 'ST'],
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'community_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_07',
    name: 'Kalaignar Centenary Rural STEM Fellowship',
    provider: 'Tamil Nadu State Council for Higher Education',
    amount: 75000,
    slots: 3,
    deadline: daysFromNowIso(22),
    description:
      'High-value fellowship reserved for top-decile STEM undergraduates with CGPA 9.0 or above and annual family income under ₹1,50,000.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: null,
      maxIncome: 150000,
      minClass12: 90,
      minCgpa: 9.0,
      categories: null,
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
  {
    _id: 'sch_08',
    name: 'Thanthai Periyar Higher Education Grant (Cycle I)',
    provider: 'Tamil Nadu Collegiate Education Trust',
    amount: 30000,
    slots: 10,
    deadline: daysFromNowIso(-4),
    description:
      'Annual academic grant supporting undergraduate students in government and aided institutions across Tamil Nadu.',
    criteria: {
      states: ['Tamil Nadu'],
      genders: null,
      maxIncome: 300000,
      minClass12: 75,
      minCgpa: 7.0,
      categories: null,
      courseKeywords: null,
    },
    requiredDocs: ['income_certificate', 'marksheet', 'id_proof'],
  },
];

export const INITIAL_APPLICATIONS = [
  {
    _id: 'app_001',
    trackingId: 'PAT-2026-00018',
    scholarshipId: 'sch_01',
    status: 'approved',
    adminRemark: 'Approved after verification of semester marksheet and e-Sevai income certificate.',
    createdAt: daysAgoIso(11),
    history: [
      {
        status: 'submitted',
        date: daysAgoIso(11),
        note: 'Application submitted by student.',
      },
      {
        status: 'verified',
        date: daysAgoIso(8),
        note: 'Documents and academic records verified by nodal officer.',
      },
      {
        status: 'approved',
        date: daysAgoIso(4),
        note: 'Approved for Cycle 2026-27 disbursement.',
      },
    ],
  },
  {
    _id: 'app_002',
    trackingId: 'PAT-2026-00031',
    scholarshipId: 'sch_02',
    status: 'verified',
    adminRemark: 'OBC community certificate and income details verified. Pending final committee release.',
    createdAt: daysAgoIso(6),
    history: [
      {
        status: 'submitted',
        date: daysAgoIso(6),
        note: 'Application submitted by student.',
      },
      {
        status: 'verified',
        date: hoursAgoIso(3),
        note: 'Profile and category documents verified by district review team.',
      },
    ],
  },
  {
    _id: 'app_003',
    trackingId: 'PAT-2026-00042',
    scholarshipId: 'sch_05',
    status: 'submitted',
    adminRemark: '',
    createdAt: daysAgoIso(2),
    history: [
      {
        status: 'submitted',
        date: daysAgoIso(2),
        note: 'Application submitted by student. Awaiting initial review.',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    _id: 'notif_001',
    message: 'Application PAT-2026-00031 for Tamil Nadu Backward Classes Welfare Merit Scholarship passed verification.',
    read: false,
    link: '/status',
    createdAt: hoursAgoIso(3),
  },
  {
    _id: 'notif_002',
    message: 'AICTE Pragati Scholarship for Technical Education closes in 6 days.',
    read: false,
    link: '/scholarships/sch_03',
    createdAt: daysAgoIso(1),
  },
  {
    _id: 'notif_003',
    message: 'Application PAT-2026-00018 for Pudhumai Penn Higher Education Assurance has been approved.',
    read: true,
    link: '/status',
    createdAt: daysAgoIso(4),
  },
  {
    _id: 'notif_004',
    message: 'Your uploaded documents were verified by the administration.',
    read: true,
    link: '/profile',
    createdAt: daysAgoIso(9),
  },
];
