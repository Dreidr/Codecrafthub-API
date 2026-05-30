
const express = require('express');
const fs = require('fs');

const app = express();
const PORT = 5001;
const FILE_NAME = 'courses.json';

app.use(express.json());

// Create courses.json if it doesn't exist
if (!fs.existsSync(FILE_NAME)) {
    fs.writeFileSync(FILE_NAME, '[]');
}

// Load courses from JSON file
function loadCourses() {
    try {
        const data = fs.readFileSync(FILE_NAME, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Save courses to JSON file
function saveCourses(courses) {
    fs.writeFileSync(
        FILE_NAME,
        JSON.stringify(courses, null, 2)
    );
}

// Generate next course ID
function getNextId(courses) {
    if (courses.length === 0) {
        return 1;
    }

    return Math.max(...courses.map(course => course.id)) + 1;
}

// Validate course data
function validateCourse(course) {
    const { name, description, target_date, status } = course;

    if (!name || !description || !target_date || !status) {
        return 'All fields are required';
    }

    const validStatuses = [
        'Not Started',
        'In Progress',
        'Completed'
    ];

    if (!validStatuses.includes(status)) {
        return 'Invalid status value';
    }

    return null;
}

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to CodeCraftHub API'
    });
});

// GET all courses
app.get('/api/courses', (req, res) => {
    const courses = loadCourses();
    res.json(courses);
});

// GET one course
app.get('/api/courses/:id', (req, res) => {
    const courses = loadCourses();

    const course = courses.find(
        c => c.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).json({
            error: 'Course not found'
        });
    }

    res.json(course);
});

// POST new course
app.post('/api/courses', (req, res) => {
    const validationError = validateCourse(req.body);

    if (validationError) {
        return res.status(400).json({
            error: validationError
        });
    }

    const courses = loadCourses();

    const newCourse = {
        id: getNextId(courses),
        name: req.body.name,
        description: req.body.description,
        target_date: req.body.target_date,
        status: req.body.status,
        created_at: new Date().toISOString()
    };

    courses.push(newCourse);

    saveCourses(courses);

    res.status(201).json(newCourse);
});

// PUT update course
app.put('/api/courses/:id', (req, res) => {
    const courses = loadCourses();

    const index = courses.findIndex(
        c => c.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            error: 'Course not found'
        });
    }

    const validationError = validateCourse(req.body);

    if (validationError) {
        return res.status(400).json({
            error: validationError
        });
    }

    courses[index] = {
        ...courses[index],
        name: req.body.name,
        description: req.body.description,
        target_date: req.body.target_date,
        status: req.body.status
    };

    saveCourses(courses);

    res.json(courses[index]);
});

// DELETE course
app.delete('/api/courses/:id', (req, res) => {
    const courses = loadCourses();

    const index = courses.findIndex(
        c => c.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            error: 'Course not found'
        });
    }

    courses.splice(index, 1);

    saveCourses(courses);

    res.json({
        message: 'Course deleted successfully'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `CodeCraftHub API running on http://localhost:${PORT}`
    );
});
