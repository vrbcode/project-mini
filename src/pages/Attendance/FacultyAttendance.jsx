import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const FacultyAttendance = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      loadStudents(selectedSubject);
    }
  }, [selectedSubject]);

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/faculty/subjects');
      const list = response.data?.data || [];
      setSubjects(list);
      if (list.length > 0) {
        setSelectedSubject(list[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load faculty subjects.');
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async (subjectId) => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/faculty/subjects/${subjectId}/students`);
      const list = response.data?.data || [];
      setStudents(list);
      const nextStatuses = {};
      for (let i = 0; i < list.length; i++) {
        nextStatuses[list[i].studentId] = statuses[list[i].studentId] || 'present';
      }
      setStatuses(nextStatuses);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students for this subject.');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const selectedSubjectInfo = useMemo(() => {
    for (let i = 0; i < subjects.length; i++) {
      if (subjects[i]._id === selectedSubject) {
        return subjects[i];
      }
    }
    return null;
  }, [subjects, selectedSubject]);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setMessage('');
      setError('');
      const attendanceList = students.map((student) => ({
        studentId: student.studentId,
        status: statuses[student.studentId] || 'present',
      }));
      const response = await api.post('/attendance/bulk-mark', {
        subjectId: selectedSubject,
        date,
        attendanceList,
      });
      setMessage(`Attendance saved for ${response.data?.count || attendanceList.length} students.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-bg rounded-2xl p-6 text-white"
      >
        <h1 className="text-2xl font-bold">Faculty Attendance</h1>
        <p className="text-blue-100 mt-2">Select a subject, review the roster, and submit daily attendance.</p>
      </motion.div>

      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="input-field"
            >
              {subjects.length === 0 && <option value="">No subjects available</option>}
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.code} - {subject.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleSubmit}
              disabled={!selectedSubject || students.length === 0 || submitting}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {selectedSubjectInfo && (
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-gray-700">
            <p><span className="font-semibold">Subject:</span> {selectedSubjectInfo.name}</p>
            <p><span className="font-semibold">Department:</span> {selectedSubjectInfo.department?.name || 'N/A'}</p>
            <p><span className="font-semibold">Semester:</span> {selectedSubjectInfo.semester}</p>
          </div>
        )}

        {message && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3">{message}</div>}
        {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3">{error}</div>}
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Student Roster</h2>
          <span className="text-sm text-gray-500">{students.length} students</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : students.length === 0 ? (
          <p className="text-gray-500">No students were found for the selected subject.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Student</th>
                  <th className="text-left py-3 px-4">Student ID</th>
                  <th className="text-left py-3 px-4">Semester</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{student.user?.name || 'Unnamed Student'}</td>
                    <td className="py-3 px-4">{student.studentId}</td>
                    <td className="py-3 px-4">{student.semester}</td>
                    <td className="py-3 px-4">
                      <select
                        value={statuses[student.studentId] || 'present'}
                        onChange={(e) => setStatuses({ ...statuses, [student.studentId]: e.target.value })}
                        className="border rounded-lg px-3 py-2"
                      >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                        <option value="excused">Excused</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyAttendance;
