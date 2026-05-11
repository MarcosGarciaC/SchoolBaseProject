import {
  getGrades,
  getGrade,
  createGrade,
  editGrade,
  removeGrade,
  getStudentsWithGradesByAssignmentController,
  getStudentReportCardsController
} from '../controllers/gradeController.js'

// Mock de servicios
jest.mock('../services/gradesService.js', () => ({
  getAllGrades: jest.fn(),
  getGradeById: jest.fn(),
  addGrade: jest.fn(),
  updateGrade: jest.fn(),
  deleteGrade: jest.fn(),
  getStudentsWithGradesByAssignment: jest.fn(),
  getStudentReportCards: jest.fn()
}))

import {
  getAllGrades,
  getGradeById,
  addGrade,
  updateGrade,
  deleteGrade,
  getStudentsWithGradesByAssignment,
  getStudentReportCards
} from '../services/gradesService.js'

function mockResponse() {
  const res = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  res.send = jest.fn().mockReturnValue(res)
  return res
}

describe('Grades Controller', () => {
  test('getGrades debe devolver lista de notas con res.json()', async () => {
    const mockData = [{ id: 1, grade: 95 }]
    getAllGrades.mockResolvedValue(mockData)

    const req = {}
    const res = mockResponse()

    await getGrades(req, res)

    expect(getAllGrades).toHaveBeenCalled()
    expect(res.json).toHaveBeenCalledWith(mockData)
  })

  test('getGrade debe devolver una nota específica', async () => {
    const mockGrade = { id: 1, grade: 90 }
    getGradeById.mockResolvedValue(mockGrade)

    const req = { params: { id: 1 } }
    const res = mockResponse()

    await getGrade(req, res)

    expect(getGradeById).toHaveBeenCalledWith(1)
    expect(res.json).toHaveBeenCalledWith(mockGrade)
  })

  test('createGrade debe crear una nota y devolver status 201', async () => {
    const body = { studentId: 1, assignmentId: 2, grade: 85 }
    addGrade.mockResolvedValue(body)

    const req = { body }
    const res = mockResponse()

    await createGrade(req, res)

    expect(addGrade).toHaveBeenCalledWith(body)
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith(body)
  })

  test('editGrade debe actualizar una nota', async () => {
    const updated = { id: 1, grade: 88 }
    updateGrade.mockResolvedValue(updated)

    const req = { params: { id: 1 }, body: { grade: 88 } }
    const res = mockResponse()

    await editGrade(req, res)

    expect(updateGrade).toHaveBeenCalledWith(1, { grade: 88 })
    expect(res.json).toHaveBeenCalledWith(updated)
  })

  test('removeGrade debe borrar una nota y responder 204', async () => {
    deleteGrade.mockResolvedValue()

    const req = { params: { id: 1 } }
    const res = mockResponse()

    await removeGrade(req, res)

    expect(deleteGrade).toHaveBeenCalledWith(1)
    expect(res.status).toHaveBeenCalledWith(204)
    expect(res.send).toHaveBeenCalled()
  })

  test('getStudentsWithGradesByAssignmentController debe devolver lista de estudiantes con notas', async () => {
    const mockResult = [
      { student: 'Ana', grade: 90 },
      { student: 'Luis', grade: 88 }
    ]

    getStudentsWithGradesByAssignment.mockResolvedValue(mockResult)

    const req = { params: { classID: 5, assignmentID: 2 } }
    const res = mockResponse()

    await getStudentsWithGradesByAssignmentController(req, res)

    expect(getStudentsWithGradesByAssignment)
      .toHaveBeenCalledWith(5, 2)

    expect(res.json).toHaveBeenCalledWith(mockResult)
  })

  test('getStudentReportCardsController debe devolver boletines de un nivel escolar', async () => {
    const mockData = [{ student: 'Carlos', avg: 92 }]

    getStudentReportCards.mockResolvedValue(mockData)

    const req = { params: { schoolLevelId: 3 } }
    const res = mockResponse()

    await getStudentReportCardsController(req, res)

    expect(getStudentReportCards).toHaveBeenCalledWith(3)
    expect(res.json).toHaveBeenCalledWith(mockData)
  })

  test('getStudentReportCardsController debe devolver 400 si falta schoolLevelId', async () => {
    const req = { params: {} }
    const res = mockResponse()

    await getStudentReportCardsController(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({ error: 'schoolLevelId is required' })
  })
})