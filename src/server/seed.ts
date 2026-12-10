import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcrypt';
import { getDb, insertMany, query } from './sqlite';

const LIB_DIR = path.join(process.cwd(), 'src', 'lib');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayNumber(day: string): number {
  const index = DAY_NAMES.findIndex((d) => d.toLowerCase() === String(day || '').toLowerCase());
  return index !== -1 ? index : 1;
}

async function readJsonSeed(filename: string): Promise<any[]> {
  try {
    const raw = await fs.readFile(path.join(LIB_DIR, filename), 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function isTableEmpty(tableName: string): Promise<boolean> {
  const rows = await query<{ count: number }>(`SELECT COUNT(*) as count FROM ${tableName}`);
  return !rows[0] || Number(rows[0].count) === 0;
}

const DEFAULT_LABS = [
  {
    id: 'lab_cse_001',
    name: 'Programming Lab 1',
    labCode: 'CSE-PL1',
    departmentCode: 'CSE',
    capacity: 30,
    equipment: ['Computers', 'Projector', 'Whiteboard'],
    labIncharge: 'T001',
    isActive: true,
    location: 'Block A, Floor 2',
    description: 'Programming and software development lab',
  },
  {
    id: 'lab_cse_002',
    name: 'Network Lab',
    labCode: 'CSE-NL1',
    departmentCode: 'CSE',
    capacity: 25,
    equipment: ['Routers', 'Switches', 'Cables', 'Computers'],
    labIncharge: 'T002',
    isActive: true,
    location: 'Block A, Floor 3',
    description: 'Network configuration and testing lab',
  },
  {
    id: 'lab_ece_001',
    name: 'Electronics Lab',
    labCode: 'ECE-EL1',
    departmentCode: 'ECE',
    capacity: 20,
    equipment: ['Oscilloscopes', 'Function Generators', 'Multimeters', 'Breadboards'],
    labIncharge: 'T003',
    isActive: true,
    location: 'Block B, Floor 1',
    description: 'Basic electronics and circuits lab',
  },
  {
    id: 'lab_eee_001',
    name: 'Power Systems Lab',
    labCode: 'EEE-PS1',
    departmentCode: 'EEE',
    capacity: 15,
    equipment: ['Power Supplies', 'Transformers', 'Motors', 'Control Panels'],
    labIncharge: 'T004',
    isActive: true,
    location: 'Block B, Floor 2',
    description: 'Power systems and electrical machines lab',
  },
  {
    id: 'lab_mech_001',
    name: 'Manufacturing Lab',
    labCode: 'MECH-ML1',
    departmentCode: 'MECH',
    capacity: 12,
    equipment: ['Lathes', 'Milling Machines', 'Drill Press', 'Measuring Tools'],
    labIncharge: 'T005',
    isActive: true,
    location: 'Workshop Block',
    description: 'Mechanical manufacturing and machining lab',
  },
  {
    id: 'lab_chem_001',
    name: 'Organic Chemistry Lab',
    labCode: 'CHEM-OL1',
    departmentCode: 'CHEM',
    capacity: 18,
    equipment: ['Fume Hoods', 'Glassware', 'Heating Mantles', 'Rotary Evaporator'],
    labIncharge: 'T006',
    isActive: true,
    location: 'Block C, Floor 1',
    description: 'Organic chemistry synthesis and analysis lab',
  },
];

export async function seedDatabase(options: { force?: boolean } = {}): Promise<Record<string, number>> {
  getDb();
  const counts: Record<string, number> = {};

  if (options.force) {
    const tables = [
      'change_requests',
      'timetables',
      'students',
      'teachers',
      'courses',
      'rooms',
      'sections',
      'programs',
      'labs',
      'departments',
      'users',
    ];
    for (const table of tables) {
      await query(`DELETE FROM ${table}`);
    }
  }

  // 1. Departments
  if (await isTableEmpty('departments')) {
    const depts = await readJsonSeed('departments.json');
    if (depts.length > 0) {
      await insertMany(
        'departments',
        depts.map((d) => ({
          custom_id: d.code,
          code: d.code,
          name: d.name,
          description: d.description || '',
          is_active: d.isActive !== false,
        }))
      );
      counts.departments = depts.length;
    }
  }

  // 2. Labs
  if (await isTableEmpty('labs')) {
    await insertMany(
      'labs',
      DEFAULT_LABS.map((l) => ({
        custom_id: l.id,
        name: l.name,
        lab_code: l.labCode,
        department_code: l.departmentCode,
        capacity: l.capacity,
        equipment: l.equipment,
        lab_incharge: l.labIncharge || null,
        is_active: l.isActive,
        location: l.location || '',
        description: l.description || '',
      }))
    );
    counts.labs = DEFAULT_LABS.length;
  }

  // 3. Programs
  if (await isTableEmpty('programs')) {
    const programs = await readJsonSeed('programs.json');
    if (programs.length > 0) {
      await insertMany(
        'programs',
        programs.map((p) => ({
          custom_id: p.id,
          name: p.name,
          code: p.code || p.id,
          total_semesters: Number(p.totalSemesters) || 8,
          description: p.description || '',
          is_nep: Boolean(p.isNEP),
        }))
      );
      counts.programs = programs.length;
    }
  }

  // 4. Courses
  if (await isTableEmpty('courses')) {
    const courses = await readJsonSeed('courses.json');
    if (courses.length > 0) {
      await insertMany(
        'courses',
        courses.map((c) => ({
          custom_id: c.id,
          name: c.name,
          department: c.department || 'CSE',
          credits: Number(c.credits) || 3,
          classes_per_week: Number(c.classesPerWeek) || 3,
          is_lab: Boolean(c.isLab),
          semester: Number(c.semester) || 1,
          program_id: c.programId || 'BTCSE',
          is_nep: Boolean(c.isNEP),
          nep_course_type: c.nepCourseType || null,
        }))
      );
      counts.courses = courses.length;
    }
  }

  // 5. Rooms
  if (await isTableEmpty('rooms')) {
    const rooms = await readJsonSeed('rooms.json');
    if (rooms.length > 0) {
      await insertMany(
        'rooms',
        rooms.map((r) => ({
          custom_id: r.id,
          name: r.name,
          capacity: Number(r.capacity) || 60,
          is_lab: Boolean(r.isLab),
        }))
      );
      counts.rooms = rooms.length;
    }
  }

  // 6. Students
  if (await isTableEmpty('students')) {
    const students = await readJsonSeed('students.json');
    if (students.length > 0) {
      const seenStudentIds = new Set<string>();
      const uniqueStudents = students.filter((s) => {
        const key = s.studentId || s.id;
        if (seenStudentIds.has(key)) return false;
        seenStudentIds.add(key);
        return true;
      });
      await insertMany(
        'students',
        uniqueStudents.map((s) => ({
          custom_id: s.id,
          name: s.name,
          student_id: s.studentId,
          program_id: s.programId || 'BTCSE',
          current_semester: Number(s.currentSemester) || 1,
          section_id: s.sectionId || null,
          electives: Array.isArray(s.electives) ? s.electives : [],
          credits: Number(s.credits) || 0,
          enrolled_courses: Array.isArray(s.enrolledCourses) ? s.enrolledCourses : [],
          department: s.department || 'CSE',
        }))
      );
      counts.students = uniqueStudents.length;
    }
  }

  // 7. Teachers
  if (await isTableEmpty('teachers')) {
    const teachers = await readJsonSeed('teachers.json');
    if (teachers.length > 0) {
      const seenTeacherIds = new Set<string>();
      const uniqueTeachers = teachers.filter((t) => {
        const key = t.teacherId || t.id;
        if (seenTeacherIds.has(key)) return false;
        seenTeacherIds.add(key);
        return true;
      });
      await insertMany(
        'teachers',
        uniqueTeachers.map((t) => ({
          custom_id: t.id,
          name: t.name,
          teacher_id: t.teacherId,
          subjects: Array.isArray(t.subjects) ? t.subjects : [],
          availability: t.availability || {},
          department: t.department || 'CSE',
          designation: t.designation || 'Assistant Professor',
          qualification: t.qualification || null,
          working_hours: t.workingHours || null,
          departmental_role: t.departmentalRole || 'Teacher',
          departmental_permissions: t.departmentalPermissions || {},
          is_active: t.isActive !== false,
        }))
      );
      counts.teachers = uniqueTeachers.length;
    }
  }

  // 8. Timetables
  if (await isTableEmpty('timetables')) {
    const timetable = await readJsonSeed('timetable.json');
    if (timetable.length > 0) {
      await insertMany(
        'timetables',
        timetable.map((slot, index) => {
          const day = slot.day || DAY_NAMES[slot.day_of_week ?? 1] || 'Monday';
          return {
            custom_id: slot._id || slot.id || slot.custom_id || `TT_SEED_${index}`,
            day,
            day_of_week: typeof slot.day_of_week === 'number' ? slot.day_of_week : getDayNumber(day),
            time_start: slot.timeStart || slot.start_time || '09:30',
            time_end: slot.timeEnd || slot.end_time || '10:30',
            course_id: slot.courseId || slot.course_id || '',
            teacher_id: slot.teacherId || slot.teacher_id || '',
            room_id: slot.roomId || slot.room_id || '',
            semester: Number(slot.semester) || 1,
            program_id: slot.programId || slot.program_id || 'BTCSE',
            section: slot.section || 'A',
            section_id: slot.sectionId || slot.section_id || slot.section || 'A',
            academic_year: slot.academic_year || '2024-25',
            is_active: slot.is_active !== false,
          };
        })
      );
      counts.timetables = timetable.length;
    }
  }

  // 9. Change Requests
  if (await isTableEmpty('change_requests')) {
    const requests = await readJsonSeed('changeRequests.json');
    if (requests.length > 0) {
      await insertMany(
        'change_requests',
        requests.map((r, index) => ({
          custom_id: r._id || r.id || `req-seed-${index}`,
          requester_id: r.requesterId || '',
          requester_name: r.requesterName || 'Unknown',
          slot_id: r.slotId || '',
          request_details: r.requestDetails || '',
          status: ['pending', 'approved', 'rejected'].includes(r.status) ? r.status : 'pending',
          created_at: r.createdAt || new Date().toISOString(),
        }))
      );
      counts.change_requests = requests.length;
    }
  }

  // 10. Users
  if (await isTableEmpty('users')) {
    const users = await readJsonSeed('users.json');
    if (users.length > 0) {
      const seenUsernames = new Set<string>();
      const preparedUsers = [];
      for (const u of users) {
        const username = String(u.username || u.userId || u.id || '').trim();
        const customId = String(u.id || u.userId || username).trim();
        if (!username || seenUsernames.has(username)) continue;
        seenUsernames.add(username);

        const rawPassword = String(u.password || 'password123');
        const passwordHash = rawPassword.startsWith('$2')
          ? rawPassword
          : await bcrypt.hash(rawPassword, 10);

        preparedUsers.push({
          custom_id: customId,
          username,
          password: passwordHash,
          name: u.name || username,
          role: ['admin', 'teacher', 'student'].includes(u.role) ? u.role : 'student',
          email: u.email || null,
        });
      }

      if (preparedUsers.length > 0) {
        await insertMany('users', preparedUsers);
        counts.users = preparedUsers.length;
      }
    }
  }

  return counts;
}

