const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';
const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');

// ---------- helpers ----------

// Turn Mongoose / MongoDB errors into friendly JSON responses.
function handleError(res, error, duplicateMessage) {
  if (error.code === 11000) {
    return res.status(409).json({ error: duplicateMessage });
  }
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ error: message });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
}

function clean(value) {
  return value === undefined || value === null ? '' : String(value).trim();
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toStudentJson(s) {
  return { studentId: s.studentId, name: s.name, phone: s.phone, zip: s.zip };
}

function toCourseJson(c) {
  return { courseId: c.courseId, name: c.name };
}

// ---------- students ----------

// GET /api/students            -> all students
// GET /api/students?name=john  -> students whose name contains "john"
app.get('/api/students', async (req, res) => {
  try {
    const name = clean(req.query.name);
    const filter = name ? { name: { $regex: escapeRegex(name), $options: 'i' } } : {};
    const students = await Student.find(filter).sort({ name: 1 });
    res.json(students.map(toStudentJson));
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const student = {
      name: clean(req.body.name),
      studentId: clean(req.body.studentId),
      phone: clean(req.body.phone),
      zip: clean(req.body.zip),
    };
    if (!student.name || !student.studentId || !student.phone || !student.zip) {
      return res.status(400).json({ error: 'All fields (name, student ID, phone, ZIP) are required' });
    }
    if (await Student.exists({ studentId: student.studentId })) {
      return res.status(409).json({ error: 'A student with this ID already exists' });
    }
    const created = await Student.create(student);
    res.status(201).json({ message: 'Student added successfully', student: toStudentJson(created) });
  } catch (error) {
    handleError(res, error, 'A student with this ID already exists');
  }
});

// Deleting a student also deletes that student's enrollments.
app.delete('/api/students/:studentId', async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({ studentId: req.params.studentId });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    const result = await Enrollment.deleteMany({ student: student._id });
    res.json({
      message: `Student deleted (${result.deletedCount} enrollment(s) removed)`,
      student: toStudentJson(student),
    });
  } catch (error) {
    handleError(res, error);
  }
});

// ---------- courses ----------

app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses.map(toCourseJson));
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = { courseId: clean(req.body.courseId), name: clean(req.body.name) };
    if (!course.courseId || !course.name) {
      return res.status(400).json({ error: 'Course ID and course name are required' });
    }
    if (await Course.exists({ courseId: course.courseId })) {
      return res.status(409).json({ error: 'A course with this ID already exists' });
    }
    const created = await Course.create(course);
    res.status(201).json({ message: 'Course added successfully', course: toCourseJson(created) });
  } catch (error) {
    handleError(res, error, 'A course with this ID already exists');
  }
});

// Deleting a course also deletes that course's enrollments.
app.delete('/api/courses/:courseId', async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ courseId: req.params.courseId });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const result = await Enrollment.deleteMany({ course: course._id });
    res.json({
      message: `Course deleted (${result.deletedCount} enrollment(s) removed)`,
      course: toCourseJson(course),
    });
  } catch (error) {
    handleError(res, error);
  }
});

// ---------- enrollments ----------

// GET /api/courses/:courseId/students -> every student enrolled in the course
app.get('/api/courses/:courseId/students', async (req, res) => {
  try {
    const course = await Course.findOne({ courseId: req.params.courseId });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const enrollments = await Enrollment.find({ course: course._id }).populate('student');
    const students = enrollments
      .filter((e) => e.student)
      .map((e) => toStudentJson(e.student))
      .sort((a, b) => a.name.localeCompare(b.name));
    res.json(students);
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/api/enrollments', async (req, res) => {
  try {
    const studentId = clean(req.body.studentId);
    const courseId = clean(req.body.courseId);
    if (!studentId || !courseId) {
      return res.status(400).json({ error: 'Please select both a student and a course' });
    }
    const [student, course] = await Promise.all([
      Student.findOne({ studentId }),
      Course.findOne({ courseId }),
    ]);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (await Enrollment.exists({ student: student._id, course: course._id })) {
      return res.status(409).json({ error: 'This student is already enrolled in this course' });
    }
    await Enrollment.create({ student: student._id, course: course._id });
    res.status(201).json({ message: `${student.name} enrolled in ${course.courseId}` });
  } catch (error) {
    handleError(res, error, 'This student is already enrolled in this course');
  }
});

// Unknown API routes return JSON 404s.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// ---------- serve the built Vue app ----------

app.use(express.static(DIST_DIR));

// Any other GET request returns index.html so Vue Router can handle it
// (this is what stops page refreshes from giving a 404).
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  res.sendFile(path.join(DIST_DIR, 'index.html'), (err) => {
    if (err) {
      res
        .status(404)
        .send('Frontend not built yet. Run "npm run build" from the project folder, then restart.');
    }
  });
});

// ---------- start ----------

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    // Creates the collections and unique indexes automatically on an empty database.
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
    console.log(`Connected to MongoDB at ${MONGODB_URI}`);
  } catch (error) {
    console.error('Could not connect to MongoDB. Is MongoDB Community Edition running?');
    console.error(error.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start();
