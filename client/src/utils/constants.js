export const DOC_REQUIREMENTS = [
  {
    docType: 'incomeCertificate',
    label: 'Income Certificate',
    description: 'Valid family annual income certificate issued by Tehsildar / e-Sevai.',
    required: true,
  },
  {
    docType: 'marksheet',
    label: 'Latest Marksheet',
    description: 'Most recent semester or Class 12 consolidated marksheet.',
    required: true,
  },
  {
    docType: 'communityCertificate',
    label: 'Community Certificate',
    description: 'Community / category certificate issued by Revenue Department.',
    required: false,
  },
  {
    docType: 'idProof',
    label: 'ID Proof',
    description: 'College ID card or Aadhaar card for identity verification.',
    required: false,
  },
];

export const DOC_LABEL_MAP = {
  incomeCertificate: 'Income Certificate',
  marksheet: 'Latest Marksheet',
  communityCertificate: 'Community Certificate',
  idProof: 'ID Proof',
  income_certificate: 'Income Certificate',
  community_certificate: 'Community Certificate',
  id_proof: 'ID Proof',
};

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
  'Rajasthan',
  'Other',
];

export const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'];
export const GENDERS = ['Female', 'Male', 'Other'];
export const STUDY_YEARS = [
  { value: 1, label: '1st year' },
  { value: 2, label: '2nd year' },
  { value: 3, label: '3rd year' },
  { value: 4, label: '4th year' },
  { value: 5, label: '5th year' },
];

export const CRITERIA_OPTIONS = {
  categories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
  genders: ['Male', 'Female', 'Other'],
  courses: [
    'B.Tech Computer Science',
    'B.Tech Mechanical',
    'B.E. Electronics',
    'B.Sc Physics',
    'M.Sc Chemistry',
    'B.Com Honours',
    'B.Arch',
    'MBBS',
  ],
  states: [
    'Maharashtra',
    'Karnataka',
    'Tamil Nadu',
    'Kerala',
    'Telangana',
    'Delhi',
    'West Bengal',
    'Rajasthan',
    'Gujarat',
  ],
  requiredDocs: [
    'incomeCertificate',
    'marksheet',
    'communityCertificate',
    'idProof',
  ],
};
