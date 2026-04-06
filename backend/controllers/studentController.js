const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const RiskScore = require('../models/RiskScore');
const Prediction = require('../models/Prediction');

exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id })
      .populate('department')
      .populate({
        path: 'user',
        select: '-password'
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const allowedUpdates = ['parentName', 'parentPhone'];
    for (let i = 0; i < allowedUpdates.length; i++) {
      const field = allowedUpdates[i];
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    }

    if (req.body.address !== undefined) {
      student.address = req.body.address;
    }

    await student.save();

    const userUpdates = {};
    if (req.body.name !== undefined) {
      userUpdates.name = req.body.name;
    }
    if (req.body.phone !== undefined) {
      userUpdates.phone = req.body.phone;
    }
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.user.id, userUpdates);
    }

    const refreshed = await Student.findOne({ user: req.user.id })
      .populate('department')
      .populate({ path: 'user', select: '-password' });

    res.status(200).json({
      success: true,
      data: refreshed
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const { subject, semester } = req.query;
    const query = { student: student._id };

    if (subject) query.subject = subject;
    if (semester) query.semester = semester;

    const attendance = await Attendance.find(query).populate('subject').sort('-date');
    const totalDays = attendance.length;
    const presentDays = attendance.filter((a) => a.status === 'present').length;
    const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        attendance,
        summary: {
          totalDays,
          presentDays,
          absentDays: attendance.filter((a) => a.status === 'absent').length,
          lateDays: attendance.filter((a) => a.status === 'late').length,
          attendancePercentage: attendancePercentage.toFixed(2)
        }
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

exports.getMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const marks = await Marks.find({ student: student._id }).populate('subject').sort('-semester');
    let totalGradePoints = 0;
    let totalCredits = 0;

    for (let i = 0; i < marks.length; i++) {
      if (marks[i].subject) {
        totalGradePoints += marks[i].gradePoints * marks[i].subject.credits;
        totalCredits += marks[i].subject.credits;
      }
    }

    const cgpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        marks,
        cgpa,
        totalCredits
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

exports.getRiskAssessment = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const riskScore = await RiskScore.findOne({ student: student._id });

    if (!riskScore) {
      return res.status(404).json({
        success: false,
        message: 'Risk assessment not available yet'
      });
    }

    res.status(200).json({
      success: true,
      data: riskScore
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

exports.getPredictions = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const predictions = await Prediction.find({ student: student._id }).sort('-semester');

    res.status(200).json({
      success: true,
      data: predictions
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
    const student = await Student.findOne({ user: req.user.id })
      .populate('department')
      .populate({ path: 'user', select: 'name email phone role' });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const recentAttendance = await Attendance.find({ student: student._id })
      .populate('subject')
      .sort('-date')
      .limit(10);

    const recentMarks = await Marks.find({ student: student._id })
      .populate('subject')
      .sort('-createdAt')
      .limit(10);

    const riskScore = await RiskScore.findOne({ student: student._id });
    const prediction = await Prediction.findOne({ student: student._id }).sort('-semester');

    res.status(200).json({
      success: true,
      data: {
        student,
        recentAttendance,
        recentMarks,
        riskScore,
        prediction,
        stats: {
          totalSubjects: await Marks.countDocuments({ student: student._id }),
          attendanceRate: await getAttendanceRate(student._id),
          currentCGPA: await getCurrentCGPA(student._id)
        }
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

async function getAttendanceRate(studentId) {
  const attendance = await Attendance.find({ student: studentId });
  const total = attendance.length;
  const present = attendance.filter((a) => a.status === 'present').length;
  return total > 0 ? ((present / total) * 100).toFixed(2) : 0;
}

async function getCurrentCGPA(studentId) {
  const marks = await Marks.find({ student: studentId }).populate('subject');
  let totalPoints = 0;
  let totalCredits = 0;

  for (let i = 0; i < marks.length; i++) {
    if (marks[i].subject) {
      totalPoints += marks[i].gradePoints * marks[i].subject.credits;
      totalCredits += marks[i].subject.credits;
    }
  }

  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
}
