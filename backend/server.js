import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
//Me quiero matar :)
// Import all route files
import tutorRoutes from './routes/tutorRoute.js';
import academicDataRoutes from './routes/academicDataRoute.js';
import discountRoutes from './routes/discountRoute.js';
import finalClassGradeRoutes from './routes/finalClassGradeRoute.js';
import gradeRoutes from './routes/gradeRoute.js';
import gradeClassesRoutes from './routes/gradeClassRoute.js';
import paymentsRoutes from './routes/paymentRoute.js';
import schoolGradesClassesRoutes from './routes/schoolGradesClassRoute.js';
import schoolGradesRoutes from './routes/schoolGradeRoute.js';
import studentsRoutes from './routes/studentRoute.js';
import studentsTutorsRoutes from './routes/studentTutorRoute.js';
import studentTuitionsRoutes from './routes/studentTuitionRoute.js';
import teacherClassesRoutes from './routes/teacherClassRoute.js';
import teachersRoutes from './routes/teacherRoute.js';
import tuitionsRoutes from './routes/tuitionRoute.js';
import assistancesRoutes from './routes/assistanceRoute.js';
import usersRoute from './routes/usersRoute.js';
import actaRoute from './routes/actaRoute.js';
import evaluative_cutRoute from './routes/evaluative_cutRoute.js';
import debtorsRoutes from './routes/debtorsRoute.js';
import assignmentRoute from './routes/assignmentRoute.js';
import iaRoute from './routes/iaRoute.js'
import reportRoutes from './routes/reportRoute.js';
import reportAdminRoutes from './routes/reportAdminRoute.js'
import emailRoute from './routes/emailRoute.js';
import SettingsRoute from './routes/SettingsRoute.js';
dotenv.config();

const app = express();
/*
Usar el cors para poder añadir seguridad extra entre el dominio de vercell y render 
dentro del server añadir la variable .env de donde tengas almacenado el frontend
ejemplo: PORT=4000
CLIENT_URL=https://tu-frontend.vercel.app
donde dice app.use(cors())
poner 
app.use(cors({
  origin: process.env.CLIENT_URL, // Permitir solo el dominio del frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
*/ 


app.use(cors());
app.use(express.json());

// rutas
app.use('/api/tutors', tutorRoutes);
app.use('/api/academic-data', academicDataRoutes);
app.use('/api/discounts', discountRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/grade-classes', gradeClassesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/school-grades-classes', schoolGradesClassesRoutes);
app.use('/api/school-grades', schoolGradesRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/student-tutors', studentsTutorsRoutes);
app.use('/api/student-tuitions', studentTuitionsRoutes);
app.use('/api/teacher-classes', teacherClassesRoutes);
app.use('/api/teachers', teachersRoutes);
app.use('/api/tuitions', tuitionsRoutes);
app.use('/api/assistances', assistancesRoutes);
app.use('/api/users', usersRoute);
app.use('/api/acta', actaRoute);
app.use('/api/evaluative_cut', evaluative_cutRoute);
app.use('/api/debtors', debtorsRoutes);
app.use('/api/assignments', assignmentRoute)
app.use('/api/ia',iaRoute)
app.use('/api/reports', reportRoutes);
app.use('/api/admin/reports', reportAdminRoutes);
app.use('/api/email',emailRoute);
app.use('/api/settings',SettingsRoute);
app.get('/', (req, res) => {
  res.send('Server is working!');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
