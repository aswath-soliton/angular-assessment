const students = [
  {
    id: 'ST-1001',
    name: 'Aanya Rao',
    department: 'Computer Science',
    enrolmentDate: '2022-08-15',
    status: 'currentStudent'
  },
  {
    id: 'ST-1002',
    name: 'Vikram Shah',
    department: 'Mechanical Engineering',
    enrolmentDate: '2020-07-01',
    status: 'recentPassOut'
  },
  {
    id: 'ST-1003',
    name: 'Mira Thomas',
    department: 'Business Analytics',
    enrolmentDate: '2019-06-10',
    status: 'alumni'
  },
  {
    id: 'ST-1004',
    name: 'Rohan Iyer',
    department: 'Physics',
    enrolmentDate: '2017-05-20',
    status: 'alumni'
  },
  {
    id: 'ST-1005',
    name: 'Leah Wilson',
    department: 'Computer Science',
    enrolmentDate: '2027-01-05',
    status: 'upcoming'
  },
  {
    id: 'ST-1006',
    name: 'Sara Khan',
    department: 'Design',
    enrolmentDate: '2021-09-12',
    status: 'recentPassOut'
  }
];

const interests = [
  {
    studentId: 'ST-1001',
    interests: ['Machine Learning', 'Robotics', 'Badminton']
  },
  {
    studentId: 'ST-1002',
    interests: ['Automotive Systems', '3D Printing']
  },
  {
    studentId: 'ST-1003',
    interests: ['Forecasting', 'Data Visualization', 'Chess']
  },
  {
    studentId: 'ST-1004',
    interests: ['Quantum Mechanics', 'Astronomy']
  },
  {
    studentId: 'ST-1005',
    interests: ['UI Systems', 'Illustration']
  },
  {
    studentId: 'ST-1006',
    interests: ['Product Design', 'Motion Graphics', 'Cycling']
  }
];

module.exports = {
  students,
  interests
};
