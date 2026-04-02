import React, { useState, useEffect } from 'react';
import { studentService } from '../../services/student';
import { motion } from 'framer-motion';
import { FaChartLine, FaTrophy, FaAward } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StudentMarks = () => {
  const [marks, setMarks] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMarks();
  }, []);

  const loadMarks = async () => {
    try {
      const response = await studentService.getMarks();
      setMarks(response.data);
    } catch (error) {
      console.error('Failed to load marks:', error);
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

  const marksList = marks?.marks || [];
  const chartData = marksList.map((mark) => ({
    subject: mark.subject?.name,
    marks: mark.totalMarks,
    grade: mark.grade,
  }));

  const gradeColors = {
    O: 'bg-purple-100 text-purple-600',
    'A+': 'bg-blue-100 text-blue-600',
    A: 'bg-green-100 text-green-600',
    'B+': 'bg-yellow-100 text-yellow-600',
    B: 'bg-orange-100 text-orange-600',
    C: 'bg-red-100 text-red-600',
    P: 'bg-cyan-100 text-cyan-600',
    F: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-bg rounded-2xl p-6 text-white"
      >
        <h1 className="text-2xl font-bold">My Marks & Grades</h1>
        <p className="text-blue-100 mt-2">Track your academic performance across all subjects</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaTrophy className="text-yellow-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Current CGPA</p>
          <p className="text-3xl font-bold text-gray-800">{marks?.cgpa || 'N/A'}</p>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaAward className="text-purple-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Total Credits</p>
          <p className="text-3xl font-bold text-gray-800">{marks?.totalCredits || 0}</p>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white rounded-2xl shadow-lg p-6 text-center">
          <FaChartLine className="text-blue-500 text-3xl mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Subjects</p>
          <p className="text-3xl font-bold text-gray-800">{marksList.length}</p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Marks Overview</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subject" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="marks" fill="#a855f7" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Subject-wise Marks</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Subject</th>
                <th className="text-left py-3 px-4">Internal Marks</th>
                <th className="text-left py-3 px-4">External Marks</th>
                <th className="text-left py-3 px-4">Total</th>
                <th className="text-left py-3 px-4">Grade</th>
                <th className="text-left py-3 px-4">Grade Points</th>
              </tr>
            </thead>
            <tbody>
              {marksList.map((mark, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{mark.subject?.name}</td>
                  <td className="py-3 px-4">{mark.internalMarks}</td>
                  <td className="py-3 px-4">{mark.externalMarks}</td>
                  <td className="py-3 px-4 font-bold">{mark.totalMarks}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${gradeColors[mark.grade] || 'bg-gray-100 text-gray-600'}`}>
                      {mark.grade}
                    </span>
                  </td>
                  <td className="py-3 px-4">{mark.gradePoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default StudentMarks;
