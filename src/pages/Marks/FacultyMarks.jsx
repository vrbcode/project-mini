import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const FacultyMarks = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [examType, setExamType] = useState('final');
  const [marksMap, setMarksMap] = useState({});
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
      const nextMarks = {};
      for (let i = 0; i < list.length; i++) {
        nextMarks[list[i].studentId] = marksMap[list[i].studentId] || {
          internalMarks: '',
          externalMarks: '',
        };
      }
      setMarksMap(nextMarks);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students for marks upload.');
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

  const handleScoreChange = (studentId, field, value) => {
    setMarksMap({
      ...marksMap,
      [studentId]: {
        ...(marksMap[studentId] || {}),
        [field]: value,
      },
    });
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setMessage('');
      setError('');
      const marksList = students.map((student) => ({
        studentId: student.studentId,
        internalMarks: Number(marksMap[student.studentId]?.internalMarks || 0),
        externalMarks: Number(marksMap[student.studentId]?.externalMarks || 0),
      }));
      const response = await api.post('/marks/bulk-upload', {
        subjectId: selectedSubject,
        examType,
        marksList,
      });
      setMessage(`Marks saved for ${response.data?.count || marksList.length} students.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload marks.');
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
        <h1 className="text-2xl font-bold">Faculty Marks Upload</h1>
        <p className="text-blue-100 mt-2">Select a subject, enter internal and external marks, and save in bulk.</p>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Exam Type</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              className="input-field"
            >
              <option value="internal">Internal</option>
              <option value="external">External</option>
              <option value="final">Final</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleSubmit}
              disabled={!selectedSubject || students.length === 0 || submitting}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Save Marks'}
            </button>
          </div>
        </div>

        {selectedSubjectInfo && (
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-gray-700">
            <p><span className="font-semibold">Subject:</span> {selectedSubjectInfo.name}</p>
            <p><span className="font-semibold">Credits:</span> {selectedSubjectInfo.credits}</p>
            <p><span className="font-semibold">Semester:</span> {selectedSubjectInfo.semester}</p>
          </div>
        )}

        {message && <div className="rounded-lg bg-green-50 text-green-700 px-4 py-3">{message}</div>}
        {error && <div className="rounded-lg bg-red-50 text-red-700 px-4 py-3">{error}</div>}
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Marks Entry</h2>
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
                  <th className="text-left py-3 px-4">Internal Marks</th>
                  <th className="text-left py-3 px-4">External Marks</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{student.user?.name || 'Unnamed Student'}</td>
                    <td className="py-3 px-4">{student.studentId}</td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={marksMap[student.studentId]?.internalMarks || ''}
                        onChange={(e) => handleScoreChange(student.studentId, 'internalMarks', e.target.value)}
                        className="border rounded-lg px-3 py-2 w-28"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={marksMap[student.studentId]?.externalMarks || ''}
                        onChange={(e) => handleScoreChange(student.studentId, 'externalMarks', e.target.value)}
                        className="border rounded-lg px-3 py-2 w-28"
                      />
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

export default FacultyMarks;
