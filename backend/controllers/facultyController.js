const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');

exports.getProfile = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ user: req.user.id })
      .populate('department')
      .populate('subjects')
      .populate({
        path: 'user',
        select: '-password'
      });

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: 'Faculty profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: faculty
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.getSubjects = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ user: req.user.id });
    const subjects = await Subject.find({ _id: { $in: faculty.subjects } }).populate('department');

    res.status(200).json({
      success: true,
      data: subjects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.getSubjectStudents = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { semester } = req.query;

    const faculty = await Faculty.findOne({ user: req.user.id });
    const subject = await Subject.findById(subjectId).populate('department');

    if (!faculty || !subject) {
      return res.status(404).json({
        success: false,
        message: 'Faculty or subject not found'
      });
    }

    const handlesSubject = faculty.subjects.some((id) => id.toString() === subjectId);
    if (!handlesSubject) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const query = {
      enrollmentStatus: 'active',
      department: subject.department?._id || subject.department,
      semester: semester || subject.semester,
    };

    const students = await Student.find(query)
      .populate('user', 'name email')
      .populate('department')
      .sort({ studentId: 1 });

    res.status(200).json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ user: req.user.id })
      .populate('department')
      .populate('subjects');

    const subjects = await Subject.find({ _id: { $in: faculty.subjects } });
    const totalStudents = await Student.countDocuments({
      department: faculty.department?._id || faculty.department,
      enrollmentStatus: 'active'
    });

    const recentAttendance = await Attendance.find({
      markedBy: faculty._id
    })
      .sort('-date')
      .limit(50)
      .populate({
        path: 'student',
        populate: {
          path: 'user',
          select: 'name email'
        }
      })
      .populate('subject');

    res.status(200).json({
      success: true,
      data: {
        faculty,
        subjects: subjects.length,
        totalStudents,
        recentAttendance
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};
