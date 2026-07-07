const http = require('node:http');
const { URL } = require('node:url');
const { students: seedStudents, interests: seedInterests } = require('./data.cjs');

const PORT = Number(process.env.MOCK_SERVER_PORT || 3000);

let students = structuredClone(seedStudents);
let interests = structuredClone(seedInterests);

const server = http.createServer(async (request, response) => {
  setCorsHeaders(response);

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const path = requestUrl.pathname;

  try {
    if (request.method === 'GET' && path === '/health') {
      sendJson(response, 200, { status: 'ok' });
      return;
    }

    if (request.method === 'GET' && path === '/students') {
      const filters = getFiltersFromQuery(requestUrl.searchParams);
      sendJson(
        response,
        200,
        students
          .filter((student) => matchesFilters(student, filters))
          .map((student) => ({
            ...student,
            interests:
              interests.find((interest) => interest.studentId === student.id)?.interests ?? []
          }))
      );
      return;
    }

    if (request.method === 'POST' && path === '/students') {
      const payload = await readJsonBody(request);
      const student = validateStudentPayload(payload, { requireId: false });
      const newStudent = {
        ...student,
        id: createStudentId()
      };

      students.push(newStudent);
      interests.push({
        studentId: newStudent.id,
        interests: Array.isArray(payload.interests) ? sanitizeInterests(payload.interests) : []
      });

      sendJson(response, 201, newStudent);
      return;
    }

    const studentMatch = path.match(/^\/students\/([^/]+)$/);
    if (studentMatch) {
      const studentId = decodeURIComponent(studentMatch[1]);

      if (request.method === 'PUT') {
        const payload = await readJsonBody(request);
        const updatedStudent = validateStudentPayload(payload, { requireId: true, expectedId: studentId });
        const index = students.findIndex((student) => student.id === studentId);

        if (index === -1) {
          sendJson(response, 404, { message: 'Student not found.' });
          return;
        }

        students[index] = updatedStudent;
        sendJson(response, 200, updatedStudent);
        return;
      }

      if (request.method === 'DELETE') {
        const studentIndex = students.findIndex((student) => student.id === studentId);

        if (studentIndex === -1) {
          sendJson(response, 404, { message: 'Student not found.' });
          return;
        }

        students.splice(studentIndex, 1);
        interests = interests.filter((interest) => interest.studentId !== studentId);
        response.writeHead(204);
        response.end();
        return;
      }
    }

    const interestsMatch = path.match(/^\/students\/([^/]+)\/interests$/);
    if (interestsMatch) {
      const studentId = decodeURIComponent(interestsMatch[1]);

      if (!students.some((student) => student.id === studentId)) {
        sendJson(response, 404, { message: 'Student not found.' });
        return;
      }

      if (request.method === 'GET') {
        const record = interests.find((interest) => interest.studentId === studentId);
        sendJson(response, 200, record?.interests ?? []);
        return;
      }

      if (request.method === 'PUT') {
        const payload = await readJsonBody(request);

        if (!Array.isArray(payload.interests)) {
          sendJson(response, 400, { message: 'The interests field must be an array.' });
          return;
        }

        const sanitized = sanitizeInterests(payload.interests);
        const existingRecord = interests.find((interest) => interest.studentId === studentId);

        if (existingRecord) {
          existingRecord.interests = sanitized;
        } else {
          interests.push({ studentId, interests: sanitized });
        }

        sendJson(response, 200, { studentId, interests: sanitized });
        return;
      }

      if (request.method === 'DELETE') {
        interests = interests.filter((interest) => interest.studentId !== studentId);
        response.writeHead(204);
        response.end();
        return;
      }
    }

    sendJson(response, 404, { message: 'Route not found.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected server error.';
    const statusCode =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? error.statusCode
        : 500;

    sendJson(response, statusCode, { message });
  }
});

server.listen(PORT, () => {
  console.log(`Mock students API running on http://localhost:${PORT}`);
});

function setCorsHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}

function getFiltersFromQuery(searchParams) {
  return {
    studentNameOperator: searchParams.get('studentNameOperator') || 'equals',
    studentNameValue: searchParams.get('studentNameValue') || '',
    departmentOperator: searchParams.get('departmentOperator') || 'equals',
    departmentValue: searchParams.get('departmentValue') || '',
    enrolmentDateOperator: searchParams.get('enrolmentDateOperator') || 'before',
    enrolmentDateValue: searchParams.get('enrolmentDateValue') || ''
  };
}

function matchesFilters(student, filters) {
  return (
    matchesTextFilter(
      student.name,
      filters.studentNameValue,
      filters.studentNameOperator
    ) &&
    matchesTextFilter(
      student.department,
      filters.departmentValue,
      filters.departmentOperator
    ) &&
    matchesDateFilter(
      student.enrolmentDate,
      filters.enrolmentDateValue,
      filters.enrolmentDateOperator
    )
  );
}

function matchesTextFilter(sourceValue, filterValue, operator) {
  if (!filterValue.trim()) {
    return true;
  }

  const normalizedSource = sourceValue.trim().toLowerCase();
  const normalizedFilter = filterValue.trim().toLowerCase();

  return operator === 'equals'
    ? normalizedSource.includes(normalizedFilter)
    : !normalizedSource.includes(normalizedFilter);
}

function matchesDateFilter(sourceValue, filterValue, operator) {
  if (!filterValue) {
    return true;
  }

  const sourceDate = parseDate(sourceValue);
  const comparisonDate = parseDate(filterValue);

  return operator === 'before'
    ? sourceDate < comparisonDate
    : sourceDate > comparisonDate;
}

function parseDate(value) {
  return new Date(`${value}T00:00:00`).getTime();
}

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString('utf8');

  if (!rawBody) {
    return {};
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw createHttpError(400, 'Request body must be valid JSON.');
  }
}

function validateStudentPayload(payload, options) {
  const id = typeof payload.id === 'string' ? payload.id.trim() : '';
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const department =
    typeof payload.department === 'string' ? payload.department.trim() : '';
  const enrolmentDate =
    typeof payload.enrolmentDate === 'string' ? payload.enrolmentDate.trim() : '';
  const status = typeof payload.status === 'string' ? payload.status.trim() : '';
  const allowedStatuses = new Set([
    'alumni',
    'recentPassOut',
    'currentStudent',
    'upcoming'
  ]);

  if (options.requireId) {
    if (!id) {
      throw createHttpError(400, 'Student id is required.');
    }

    if (id !== options.expectedId) {
      throw createHttpError(400, 'Student id must match the route id.');
    }
  }

  if (!name || !department || !enrolmentDate || !status) {
    throw createHttpError(
      400,
      'Student name, department, enrolment date, and status are required.'
    );
  }

  if (Number.isNaN(parseDate(enrolmentDate))) {
    throw createHttpError(400, 'Enrolment date must use YYYY-MM-DD format.');
  }

  if (!allowedStatuses.has(status)) {
    throw createHttpError(400, 'Status must be a supported student status.');
  }

  return {
    id: options.requireId ? id : '',
    name,
    department,
    enrolmentDate,
    status
  };
}

function sanitizeInterests(values) {
  return values
    .filter((value) => typeof value === 'string')
    .map((value) => value.trim())
    .filter(Boolean);
}

function createStudentId() {
  const numericIds = students
    .map((student) => Number(student.id.replace('ST-', '')))
    .filter((value) => Number.isFinite(value));
  const nextId = (Math.max(0, ...numericIds) + 1).toString().padStart(4, '0');

  return `ST-${nextId}`;
}

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}
