import React, { useState, useEffect } from 'react';
import { studentService } from '../../services/student';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';

const StudentAttendance = () => {
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    try {
      const response = await studentService.getAttendance();
      setAttendance(response.data);
    } catch (error) {
      console.error('Failed to load attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const summary = attendance?.summary || {};
  const records = attendance?.attendance || [];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-bg rounded-2xl p-6 text-white"
      >
        <h1 className="text-2xl font-bold">My Attendance</h1>
        <p className="text-blue-100 mt-2">Track your attendance records across all subjects</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaCalendarAlt className="text-blue-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Total Days</p>
          <p className="text-2xl font-bold text-gray-800">{summary.totalDays || 0}</p>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaCheckCircle className="text-green-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Present</p>
          <p className="text-2xl font-bold text-gray-800">{summary.presentDays || 0}</p>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaTimesCircle className="text-red-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Absent</p>
          <p className="text-2xl font-bold text-gray-800">{summary.absentDays || 0}</p>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaClock className="text-orange-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Attendance %</p>
          <p className="text-2xl font-bold text-gray-800">{summary.attendancePercentage || 0}%</p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Attendance Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Date</th>
                <th className="text-left py-3 px-4">Subject</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{new Date(record.date).toLocaleDateString()}</td>
                  <td className="py-3 px-4">{record.subject?.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      record.status === 'present'
                        ? 'bg-green-100 text-green-600'
                        : record.status === 'absent'
                        ? 'bg-red-100 text-red-600'
                        : 'bg-orange-100 text-orange-600'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{record.remarks || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default StudentAttendance;
