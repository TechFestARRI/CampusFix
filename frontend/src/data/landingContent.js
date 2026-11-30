export const STATS_ITEMS = [
  {
    value: '6',
    label: 'Issue Categories',
    trend: 'Electrical to Network',
    points: '2,20 22,17 44,14 68,9 90,5',
  },
  {
    value: '3',
    label: 'Lifecycle Stages',
    trend: 'Received → In Progress → Resolved',
    points: '2,22 32,14 62,14 90,4',
  },
  {
    value: '4',
    label: 'AWS Serverless Layers',
    trend: 'Amplify · API GW · Lambda · DynamoDB',
    points: '2,18 28,15 58,10 90,6',
  },
  {
    value: '0',
    label: 'Personal Phone Fields',
    trend: 'Zero-PII student reporting',
    points: '2,13 30,13 60,13 90,13',
  },
];

export const GALLERY_ITEMS = [
  {
    title: 'Electrical & Cooling',
    subtitle: 'Ceiling fans, tube lights, and lab power boards',
    image: '/images/gallery-electrical.jpg',
    alt: 'Lecture hall acoustic ceiling with recessed lighting and ceiling fan fixture',
  },
  {
    title: 'Water & Sanitation',
    subtitle: 'Drinking water coolers, taps, and block washrooms',
    image: '/images/gallery-water.jpg',
    alt: 'Stainless steel campus drinking water station recessed into dark slate alcove',
  },
  {
    title: 'Classroom Fixtures',
    subtitle: 'Projectors, HDMI ports, podiums, and seating',
    image: '/images/gallery-classroom.jpg',
    alt: 'Tiered university lecture hall with wooden desks and ceiling-mounted projector',
  },
  {
    title: 'Campus Network',
    subtitle: 'Hostel Wi-Fi access points and lab Ethernet racks',
    image: '/images/gallery-network.jpg',
    alt: 'Wall-mounted campus network rack and wireless access point in concrete corridor',
  },
];

export const BLOG_POSTS = [
  {
    id: 'contract-lock',
    title: 'Locking the DynamoDB issueId contract before writing code',
    date: 'Nov 30, 2026',
    author: 'Person A & Person B',
    image: '/images/blog-contract.jpg',
    alt: 'Campus electrical meter and structured maintenance checklist on a slate desk',
    summary:
      'By agreeing on exact JSON keys—issueId, category, location, description, status, createdAt, and updatedAt—frontend and backend progress in parallel without schema rework.',
  },
  {
    id: 'zero-pii-reporting',
    title: 'Why CampusFix collects zero phone numbers on report forms',
    date: 'Nov 30, 2026',
    author: 'Person B',
    image: '/images/blog-students.jpg',
    alt: 'Two engineering students reviewing a tablet and campus building floor plan',
    summary:
      'Students hesitate to post complaints when personal phone numbers circulate in chat groups. Issuing a UUID v4 tracking ID protects privacy while keeping status verifiable.',
  },
  {
    id: 'mock-to-live-api',
    title: 'Moving cleanly from mockApi.js to live API Gateway',
    date: 'Nov 30, 2026',
    author: 'Person B',
    image: '/images/blog-walkway.jpg',
    alt: 'Lit campus walkway outside a brick and concrete academic building at dusk',
    summary:
      'Switching VITE_API_BASE_URL connects the exact same validation, loading states, and Copy ID confirmation flow to Person A’s live Lambda endpoints with zero UI rewrites.',
  },
];
