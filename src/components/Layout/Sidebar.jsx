import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaCalendarCheck,
  FaChartLine,
  FaUserGraduate,
  FaRobot,
  FaExclamationTriangle,
  FaUserCog,
  FaTachometerAlt,
} from 'react-icons/fa';

const Sidebar = ({ isOpen, userRole }) => {
  const menuItems = {
    student: [
      { path: '/dashboard', icon: FaTachometerAlt, name: 'Dashboard' },
      { path: '/attendance', icon: FaCalendarCheck, name: 'Attendance' },
      { path: '/marks', icon: FaChartLine, name: 'Marks & Grades' },
      { path: '/risk-assessment', icon: FaExclamationTriangle, name: 'Risk Assessment' },
      { path: '/predictions', icon: FaRobot, name: 'AI Predictions' },
      { path: '/profile', icon: FaUserGraduate, name: 'Profile' },
    ],
    faculty: [
      { path: '/dashboard', icon: FaTachometerAlt, name: 'Dashboard' },
      { path: '/attendance', icon: FaCalendarCheck, name: 'Mark Attendance' },
      { path: '/marks', icon: FaChartLine, name: 'Upload Marks' },
      { path: '/predictions', icon: FaRobot, name: 'At-Risk Students' },
      { path: '/profile', icon: FaUserCog, name: 'Profile' },
    ],
    admin: [
      { path: '/dashboard', icon: FaTachometerAlt, name: 'Dashboard' },
      { path: '/predictions', icon: FaRobot, name: 'AI Analytics' },
      { path: '/profile', icon: FaUserCog, name: 'Profile' },
    ],
  };

  const items = menuItems[userRole] || menuItems.student;

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 256 : 80 }}
      className="fixed left-0 top-0 h-full bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-xl z-50"
    >
      <div className="p-4 flex items-center justify-center border-b border-gray-700">
        <FaRobot className="text-3xl text-blue-400" />
        {isOpen && (
          <span className="ml-2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Academic AI
          </span>
        )}
      </div>

      <nav className="mt-6 px-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 mb-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              <Icon className="text-xl min-w-[20px]" />
              {isOpen && <span className="ml-3 font-medium">{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>
    </motion.aside>
  );
};

export default Sidebar;
