import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import all route files
import tutorRoutes from './routes/tutorRoute.js';
import academicDataRoutes from './routes/academicDataRoute.js';
import discountRoutes from './routes/discountRoute.js';
import finalClassGradeRoutes from './routes/finalClassGradeRoute.js';
import gradeRoutes from './routes/gradeRoute.js';
import gradeClassesRoutes from './routes/gradeClassRoute.js';
import paymentsRoutes from './routes/paymentRoute.js';
import schoolGradesClassesRoutes from './routes/schoolsGradesClassRoute.js';
import schoolGradesRoutes from './routes/schoolGradeRoute.js';
import studentsRoutes from './routes/studentRoute.js';
import studentsTutorsRoutes from './routes/studentTutorRoute.js';
import studentTuitionsRoutes from './routes/studentTuitionRoute.js';
import teacherClassesRoutes from './routes/teacherClassRoute.js';
import teachersRoutes from './routes/teacherRoute.js';
import tuitionsRoutes from './routes/tuitionRoute.js';
import assistancesRoutes from './routes/assistanceRoute.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// rutas
app.use('/api/tutors', tutorRoutes); // usa tu router
app.use('/api/academic-data', academicDataRoutes);
app.use('/api/discounts', discountRoutes);
app.use('/api/final-class-grades', finalClassGradeRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/grade-classes', gradeClassesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/school-grades-classes', schoolGradesClassesRoutes);
app.use('/api/school-grades', schoolGradesRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/students-tutors', studentsTutorsRoutes);
app.use('/api/student-tuitions', studentTuitionsRoutes);
app.use('/api/teacher-classes', teacherClassesRoutes);
app.use('/api/teachers', teachersRoutes);
app.use('/api/tuitions', tuitionsRoutes);
app.use('/api/assistances', assistancesRoutes);

// Ruta base
app.get('/', (req, res) => {
  res.send('Server is working!');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});