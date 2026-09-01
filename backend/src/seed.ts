import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { User } from './users/user.entity';
import { Role } from './common/decorators/roles.decorator';
import { Project, ProjectStatus } from './projects/project.entity';
import { ProjectImage } from './projects/project-image.entity';
import { ProjectFeature } from './projects/project-feature.entity';
import { ProjectTool } from './projects/project-tool.entity';
import { Group } from './groups/group.entity';
import { Document, DocumentType, DocumentStatus } from './documents/document.entity';
import { LogbookEntry, LogbookCategory } from './logbook/logbook-entry.entity';
import { Announcement, AnnouncementType } from './announcements/announcement.entity';
import { Assessment } from './assessments/assessment.entity';

const dbType = (process.env.DB_TYPE || 'postgres') as 'postgres' | 'mysql';

const AppDataSource = new DataSource({
  type: dbType,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || (dbType === 'mysql' ? '3306' : '5432'), 10),
  username: process.env.DB_USER || 'simponi',
  password: process.env.DB_PASSWORD || 'simponi_secret_2026',
  database: process.env.DB_NAME || 'simponi_dteo',
  ssl: dbType === 'postgres' && process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  entities: [
    User,
    Project,
    ProjectImage,
    ProjectFeature,
    ProjectTool,
    Group,
    Document,
    LogbookEntry,
    Announcement,
    Assessment,
  ],
  synchronize: true,
});

async function seed() {
  console.log('Connecting to database...');
  await AppDataSource.initialize();
  console.log('Connected to database.');

  const queryRunner = AppDataSource.createQueryRunner();

  // -------------------------------------------------------------------
  // Clear existing data in dependency order
  // -------------------------------------------------------------------
  console.log('Clearing existing data...');
  // Quote identifiers per-dialect: MySQL 8+ reserves `groups` (window frame
  // syntax) so it must be back-ticked there, while PostgreSQL is happy with
  // it bare (double quotes work too, but plain works everywhere else).
  const q = (table: string) => (dbType === 'mysql' ? `\`${table}\`` : `"${table}"`);
  const tablesInDependencyOrder = [
    'assessments',
    'announcements',
    'logbook_entries',
    'documents',
    'project_images',
    'project_features',
    'project_tools',
    'project_members',
    'projects',
    'group_members',
    'groups',
    'users',
  ];
  for (const table of tablesInDependencyOrder) {
    await queryRunner.query(`DELETE FROM ${q(table)}`);
  }
  console.log('Existing data cleared.');

  const userRepo = AppDataSource.getRepository(User);
  const groupRepo = AppDataSource.getRepository(Group);
  const projectRepo = AppDataSource.getRepository(Project);
  const featureRepo = AppDataSource.getRepository(ProjectFeature);
  const toolRepo = AppDataSource.getRepository(ProjectTool);
  const imageRepo = AppDataSource.getRepository(ProjectImage);
  const documentRepo = AppDataSource.getRepository(Document);
  const logbookRepo = AppDataSource.getRepository(LogbookEntry);
  const announcementRepo = AppDataSource.getRepository(Announcement);
  const assessmentRepo = AppDataSource.getRepository(Assessment);

  // -------------------------------------------------------------------
  // 1. Users
  // -------------------------------------------------------------------
  console.log('Seeding users...');
  const hashPassword = async (pw: string) => bcrypt.hash(pw, 10);

  const admin = userRepo.create({
    email: 'admin@dteo.its.ac.id',
    password: await hashPassword('admin123'),
    fullName: 'Administrator',
    role: Role.ADMIN,
  });

  const dosen1 = userRepo.create({
    email: 'sarah@dteo.its.ac.id',
    password: await hashPassword('dosen123'),
    fullName: 'Dr. Sarah Wijaya, S.T., M.T.',
    role: Role.DOSEN,
  });

  const dosen2 = userRepo.create({
    email: 'andi@dteo.its.ac.id',
    password: await hashPassword('dosen123'),
    fullName: 'Prof. Andi Kurniawan, S.T., M.Eng.',
    role: Role.DOSEN,
  });

  const mhs1 = userRepo.create({
    email: 'anisa@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Anisa Putri Ramadhani',
    nim: '2040241001',
    role: Role.MAHASISWA,
  });

  const mhs2 = userRepo.create({
    email: 'aris@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Aris Setiawan',
    nim: '2040241002',
    role: Role.MAHASISWA,
  });

  const mhs3 = userRepo.create({
    email: 'maya@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Maya Putri Kusuma',
    nim: '2040241003',
    role: Role.MAHASISWA,
  });

  const mhs4 = userRepo.create({
    email: 'kevin@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Kevin Wijaya',
    nim: '2040241004',
    role: Role.MAHASISWA,
  });

  const mhs5 = userRepo.create({
    email: 'dimas@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Dimas Pratama',
    nim: '2040241005',
    role: Role.MAHASISWA,
  });

  const mhs6 = userRepo.create({
    email: 'laila@student.its.ac.id',
    password: await hashPassword('mhs123'),
    fullName: 'Laila Fitriani',
    nim: '2040241006',
    role: Role.MAHASISWA,
  });

  await userRepo.save([admin, dosen1, dosen2, mhs1, mhs2, mhs3, mhs4, mhs5, mhs6]);
  console.log(`  Created ${9} users.`);

  // -------------------------------------------------------------------
  // 2. Groups
  // -------------------------------------------------------------------
  console.log('Seeding groups...');

  const groupA1 = groupRepo.create({
    name: 'Kelompok A1',
    semester: 'Ganjil 2024/2025',
    department: 'Teknik Elektro Otomasi',
    supervisor: dosen1,
    members: [mhs1, mhs2, mhs3],
  });

  const groupA2 = groupRepo.create({
    name: 'Kelompok A2',
    semester: 'Ganjil 2024/2025',
    department: 'Teknik Elektro Otomasi',
    supervisor: dosen1,
    members: [mhs4],
  });

  const groupB1 = groupRepo.create({
    name: 'Kelompok B1',
    semester: 'Ganjil 2024/2025',
    department: 'Teknik Elektro Otomasi',
    supervisor: dosen2,
    members: [mhs5],
  });

  const groupB2 = groupRepo.create({
    name: 'Kelompok B2',
    semester: 'Ganjil 2024/2025',
    department: 'Teknik Elektro Otomasi',
    supervisor: dosen2,
    members: [mhs6],
  });

  await groupRepo.save([groupA1, groupA2, groupB1, groupB2]);
  console.log(`  Created 4 groups.`);

  // -------------------------------------------------------------------
  // 3. Projects
  // -------------------------------------------------------------------
  console.log('Seeding projects...');

  // Project 1 - Sistem Monitoring Emisi Karbon Berbasis IoT
  const project1 = projectRepo.create({
    title: 'Sistem Monitoring Emisi Karbon Berbasis IoT',
    description:
      'Sistem monitoring emisi karbon berbasis IoT yang dirancang untuk memantau tingkat emisi gas rumah kaca secara real-time di kawasan industri. Menggunakan sensor gas MQ-135 dan ESP32 sebagai mikrokontroler utama, data dikirim ke cloud untuk dianalisis. Dashboard web interaktif menampilkan visualisasi data emisi dan memberikan peringatan otomatis ketika kadar emisi melebihi ambang batas yang ditentukan.',
    category: 'Automation',
    batchYear: '2024',
    status: ProjectStatus.PUBLISHED,
    supervisor: dosen1,
    group: groupA1,
    members: [mhs1, mhs2, mhs3],
    thumbnailUrl: '/images/homepage-featured-1.jpg',
  });

  const project2 = projectRepo.create({
    title: 'Smart Grid Optimizer 2.0',
    description:
      'Sistem optimasi jaringan listrik pintar yang menggunakan algoritma machine learning untuk memprediksi pola konsumsi energi dan mengoptimalkan distribusi daya. Platform ini terintegrasi dengan inverter surya dan baterai penyimpanan untuk memaksimalkan penggunaan energi terbarukan. Dilengkapi dengan antarmuka monitoring real-time dan sistem pelaporan otomatis untuk operator jaringan.',
    category: 'Electrical',
    batchYear: '2024',
    status: ProjectStatus.PUBLISHED,
    supervisor: dosen1,
    group: groupA2,
    members: [mhs4],
    thumbnailUrl: '/images/homepage-featured-2.jpg',
  });

  const project3 = projectRepo.create({
    title: 'Biomimetic Turbine Design',
    description:
      'Desain turbin angin biomimetik yang terinspirasi dari struktur sirip paus humpback untuk meningkatkan efisiensi aerodinamis. Penelitian ini menerapkan tubercle leading edge pada bilah turbin untuk mengurangi stall dan meningkatkan output daya pada kecepatan angin rendah. Simulasi CFD dan pengujian wind tunnel menunjukkan peningkatan efisiensi hingga 15% dibandingkan desain konvensional.',
    category: 'Mechanical',
    batchYear: '2024',
    status: ProjectStatus.PUBLISHED,
    supervisor: dosen2,
    group: groupB1,
    members: [mhs5],
    thumbnailUrl: '/images/homepage-featured-3.jpg',
  });

  const project4 = projectRepo.create({
    title: 'Wireless EV-Charging Roadway',
    description:
      'Sistem pengisian daya nirkabel untuk kendaraan listrik yang terintegrasi dengan infrastruktur jalan raya. Menggunakan teknologi resonant inductive coupling untuk mentransfer energi secara efisien ke kendaraan yang sedang bergerak. Prototipe skala laboratorium telah berhasil mencapai efisiensi transfer daya sebesar 92% pada jarak air gap 15 cm.',
    category: 'Electrical',
    batchYear: '2024',
    status: ProjectStatus.PENDING_REVIEW,
    supervisor: dosen2,
    group: groupB2,
    members: [mhs6],
    thumbnailUrl: '/images/project-detail-1.jpg',
  });

  const project5 = projectRepo.create({
    title: 'Neural-Sync Autonomous Drone',
    description:
      'Drone otonom yang menggunakan jaringan saraf tiruan untuk navigasi dan penghindaran halangan secara real-time. Sistem ini mengintegrasikan kamera stereo, LiDAR, dan IMU untuk pemetaan lingkungan 3D. Algoritma path planning berbasis reinforcement learning memungkinkan drone beroperasi secara mandiri di lingkungan yang kompleks dan dinamis.',
    category: 'Automation',
    batchYear: '2024',
    status: ProjectStatus.DRAFT,
    supervisor: dosen1,
    thumbnailUrl: '/images/project-detail-2.jpg',
  });

  const project6 = projectRepo.create({
    title: 'IoT Waste Sorting System',
    description:
      'Sistem pemilahan sampah otomatis berbasis IoT yang menggunakan computer vision dan aktuator pneumatik untuk mengklasifikasikan dan memisahkan sampah berdasarkan jenisnya. Model deep learning YOLOv8 dilatih untuk mengenali sampah organik, plastik, kertas, dan logam dengan akurasi 96%. Data pemilahan dikirim ke dashboard cloud untuk monitoring dan pelaporan.',
    category: 'Automation',
    batchYear: '2023',
    status: ProjectStatus.PUBLISHED,
    supervisor: dosen2,
    thumbnailUrl: '/images/project-detail-3.jpg',
  });

  await projectRepo.save([project1, project2, project3, project4, project5, project6]);
  console.log(`  Created 6 projects.`);

  // -------------------------------------------------------------------
  // 3b. Project Features
  // -------------------------------------------------------------------
  console.log('Seeding project features...');

  const features = featureRepo.create([
    // Project 1 features
    { title: 'Monitoring Real-time', description: 'Pemantauan kadar emisi karbon secara real-time menggunakan sensor IoT yang terhubung ke cloud platform.', projectId: project1.id },
    { title: 'Dashboard Interaktif', description: 'Visualisasi data emisi dalam bentuk grafik dan peta heat-map yang dapat diakses melalui web browser.', projectId: project1.id },
    { title: 'Sistem Peringatan Otomatis', description: 'Notifikasi otomatis melalui email dan SMS ketika kadar emisi melebihi ambang batas yang telah ditentukan.', projectId: project1.id },
    { title: 'Laporan Analitik', description: 'Pembuatan laporan analitik berkala dengan tren emisi dan rekomendasi pengurangan karbon.', projectId: project1.id },
    // Project 2 features
    { title: 'Prediksi Konsumsi Energi', description: 'Algoritma ML memprediksi pola konsumsi energi 24 jam ke depan untuk optimasi distribusi daya.', projectId: project2.id },
    { title: 'Integrasi Energi Terbarukan', description: 'Manajemen otomatis inverter surya dan baterai penyimpanan untuk memaksimalkan penggunaan energi bersih.', projectId: project2.id },
    { title: 'Load Balancing Otomatis', description: 'Distribusi beban listrik secara otomatis untuk mencegah overload dan meningkatkan stabilitas jaringan.', projectId: project2.id },
    // Project 3 features
    { title: 'Tubercle Leading Edge', description: 'Desain bilah turbin dengan tubercle yang terinspirasi dari sirip paus untuk mengurangi stall aerodinamis.', projectId: project3.id },
    { title: 'Simulasi CFD', description: 'Analisis computational fluid dynamics untuk validasi performa aerodinamis desain biomimetik.', projectId: project3.id },
    { title: 'Optimasi Multi-Objektif', description: 'Penggunaan algoritma genetik untuk optimasi simultan antara efisiensi dan kekuatan struktural bilah.', projectId: project3.id },
    // Project 4 features
    { title: 'Resonant Inductive Coupling', description: 'Teknologi transfer energi nirkabel dengan efisiensi tinggi menggunakan kopling induktif resonan.', projectId: project4.id },
    { title: 'Dynamic Charging', description: 'Kemampuan pengisian daya kendaraan listrik sambil bergerak di atas roadway pad.', projectId: project4.id },
    { title: 'Power Management Unit', description: 'Unit manajemen daya cerdas yang mengatur aliran energi berdasarkan kebutuhan kendaraan.', projectId: project4.id },
    { title: 'Vehicle Detection System', description: 'Sistem deteksi kendaraan otomatis untuk mengaktifkan charging pad hanya saat kendaraan melintas.', projectId: project4.id },
    // Project 5 features
    { title: 'Neural Navigation', description: 'Sistem navigasi berbasis jaringan saraf tiruan untuk penerbangan otonom di lingkungan kompleks.', projectId: project5.id },
    { title: 'Obstacle Avoidance', description: 'Penghindaran halangan real-time menggunakan fusi data dari kamera stereo dan LiDAR.', projectId: project5.id },
    { title: '3D Environment Mapping', description: 'Pemetaan lingkungan tiga dimensi secara simultan dengan SLAM (Simultaneous Localization and Mapping).', projectId: project5.id },
    // Project 6 features
    { title: 'Computer Vision Sorting', description: 'Klasifikasi sampah otomatis menggunakan model YOLOv8 dengan akurasi 96%.', projectId: project6.id },
    { title: 'Pneumatic Actuator System', description: 'Sistem aktuator pneumatik untuk pemisahan sampah secara fisik berdasarkan hasil klasifikasi.', projectId: project6.id },
    { title: 'Cloud Dashboard', description: 'Dashboard monitoring berbasis cloud untuk melihat statistik pemilahan sampah secara real-time.', projectId: project6.id },
    { title: 'Multi-Category Detection', description: 'Deteksi empat kategori sampah: organik, plastik, kertas, dan logam secara bersamaan.', projectId: project6.id },
  ]);

  await featureRepo.save(features);
  console.log(`  Created ${features.length} project features.`);

  // -------------------------------------------------------------------
  // 3c. Project Tools
  // -------------------------------------------------------------------
  console.log('Seeding project tools...');

  const tools = toolRepo.create([
    // Project 1 tools
    { name: 'ESP32', projectId: project1.id },
    { name: 'MQ-135 Gas Sensor', projectId: project1.id },
    { name: 'Firebase', projectId: project1.id },
    { name: 'React.js', projectId: project1.id },
    // Project 2 tools
    { name: 'Python', projectId: project2.id },
    { name: 'TensorFlow', projectId: project2.id },
    { name: 'Modbus TCP', projectId: project2.id },
    { name: 'Grafana', projectId: project2.id },
    // Project 3 tools
    { name: 'ANSYS Fluent', projectId: project3.id },
    { name: 'SolidWorks', projectId: project3.id },
    { name: 'MATLAB', projectId: project3.id },
    // Project 4 tools
    { name: 'COMSOL Multiphysics', projectId: project4.id },
    { name: 'Altium Designer', projectId: project4.id },
    { name: 'STM32', projectId: project4.id },
    { name: 'LabVIEW', projectId: project4.id },
    // Project 5 tools
    { name: 'ROS 2', projectId: project5.id },
    { name: 'PyTorch', projectId: project5.id },
    { name: 'Gazebo Simulator', projectId: project5.id },
    { name: 'PX4 Autopilot', projectId: project5.id },
    // Project 6 tools
    { name: 'Raspberry Pi 4', projectId: project6.id },
    { name: 'YOLOv8', projectId: project6.id },
    { name: 'Arduino Mega', projectId: project6.id },
    { name: 'Node-RED', projectId: project6.id },
  ]);

  await toolRepo.save(tools);
  console.log(`  Created ${tools.length} project tools.`);

  // -------------------------------------------------------------------
  // 4. Documents
  // -------------------------------------------------------------------
  console.log('Seeding documents...');

  const documents = documentRepo.create([
    // Group A1 documents
    {
      type: DocumentType.CHARTER,
      fileUrl: '/uploads/documents/charter-a1.pdf',
      status: DocumentStatus.SUBMITTED,
      submittedAt: new Date('2024-09-15'),
      groupId: groupA1.id,
    },
    {
      type: DocumentType.LOGBOOK,
      fileUrl: '/uploads/documents/logbook-a1.pdf',
      status: DocumentStatus.SUBMITTED,
      submittedAt: new Date('2024-11-20'),
      groupId: groupA1.id,
    },
    {
      type: DocumentType.REPORT,
      status: DocumentStatus.NOT_UPLOADED,
      groupId: groupA1.id,
    },
    {
      type: DocumentType.CORRELATION,
      status: DocumentStatus.NOT_UPLOADED,
      groupId: groupA1.id,
    },
    // Group A2 documents
    {
      type: DocumentType.CHARTER,
      fileUrl: '/uploads/documents/charter-a2.pdf',
      status: DocumentStatus.SUBMITTED,
      submittedAt: new Date('2024-09-16'),
      groupId: groupA2.id,
    },
    {
      type: DocumentType.LOGBOOK,
      status: DocumentStatus.NOT_UPLOADED,
      groupId: groupA2.id,
    },
    {
      type: DocumentType.REPORT,
      status: DocumentStatus.NOT_UPLOADED,
      groupId: groupA2.id,
    },
    {
      type: DocumentType.CORRELATION,
      status: DocumentStatus.NOT_UPLOADED,
      groupId: groupA2.id,
    },
  ]);

  await documentRepo.save(documents);
  console.log(`  Created ${documents.length} documents.`);

  // -------------------------------------------------------------------
  // 5. Logbook Entries (Group A1, weeks 10-12)
  // -------------------------------------------------------------------
  console.log('Seeding logbook entries...');

  const logbookEntries = logbookRepo.create([
    {
      title: 'Pengembangan Modul Sensor Gas',
      description: 'Melakukan pengembangan dan kalibrasi modul sensor MQ-135 untuk deteksi gas CO2 dan CO. Mengintegrasikan sensor dengan ESP32 dan menguji pembacaan data di lingkungan terkontrol.',
      category: LogbookCategory.DEVELOPMENT,
      date: new Date('2024-11-04'),
      week: 10,
      attachments: ['sensor-wiring-diagram.pdf', 'calibration-data.xlsx'],
      groupId: groupA1.id,
      createdById: mhs1.id,
    },
    {
      title: 'Rapat Progress Mingguan dengan Dosen',
      description: 'Diskusi progress proyek bersama dosen pembimbing. Membahas hasil kalibrasi sensor dan rencana pengembangan dashboard monitoring. Dosen memberikan masukan terkait threshold nilai emisi.',
      category: LogbookCategory.MEETING,
      date: new Date('2024-11-05'),
      week: 10,
      attachments: ['notulensi-rapat-w10.pdf'],
      groupId: groupA1.id,
      createdById: mhs2.id,
    },
    {
      title: 'Studi Literatur Standar Emisi',
      description: 'Melakukan review literatur terkait standar emisi karbon di Indonesia berdasarkan regulasi Kementerian Lingkungan Hidup. Menyusun rangkuman parameter ambang batas yang akan digunakan dalam sistem.',
      category: LogbookCategory.RESEARCH,
      date: new Date('2024-11-11'),
      week: 11,
      attachments: ['review-literatur-emisi.pdf'],
      groupId: groupA1.id,
      createdById: mhs3.id,
    },
    {
      title: 'Implementasi Backend API',
      description: 'Mengembangkan REST API untuk menerima data sensor dari ESP32 melalui protokol MQTT. Membuat endpoint untuk penyimpanan data time-series dan implementasi WebSocket untuk notifikasi real-time.',
      category: LogbookCategory.DEVELOPMENT,
      date: new Date('2024-11-12'),
      week: 11,
      attachments: ['api-documentation.pdf', 'postman-collection.json'],
      groupId: groupA1.id,
      createdById: mhs1.id,
    },
    {
      title: 'Pengembangan Dashboard Frontend',
      description: 'Membuat komponen dashboard menggunakan React.js dan Chart.js untuk visualisasi data emisi. Menambahkan fitur filter berdasarkan rentang waktu dan lokasi sensor.',
      category: LogbookCategory.DEVELOPMENT,
      date: new Date('2024-11-18'),
      week: 12,
      attachments: ['dashboard-screenshot.png'],
      groupId: groupA1.id,
      createdById: mhs2.id,
    },
    {
      title: 'Rapat Evaluasi dan Persiapan Showcase',
      description: 'Rapat evaluasi keseluruhan progress proyek dan persiapan materi untuk showcase. Membagi tugas untuk pembuatan poster, video demo, dan finalisasi laporan akhir proyek.',
      category: LogbookCategory.MEETING,
      date: new Date('2024-11-19'),
      week: 12,
      attachments: ['notulensi-rapat-w12.pdf', 'task-assignment.xlsx'],
      groupId: groupA1.id,
      createdById: mhs1.id,
    },
  ]);

  await logbookRepo.save(logbookEntries);
  console.log(`  Created ${logbookEntries.length} logbook entries.`);

  // -------------------------------------------------------------------
  // 6. Announcements
  // -------------------------------------------------------------------
  console.log('Seeding announcements...');

  const announcements = announcementRepo.create([
    {
      title: 'Pendaftaran Showcase 2024 Dibuka',
      content:
        'Pendaftaran Showcase PjBL Semester Ganjil 2024/2025 telah dibuka. Setiap kelompok diwajibkan untuk mendaftarkan proyek mereka melalui platform SIMPONI DTEO paling lambat tanggal 30 November 2024. Pastikan semua dokumen pendukung (project charter, logbook, dan laporan korelasi) telah diunggah sebelum batas waktu pendaftaran. Untuk informasi lebih lanjut, silakan hubungi koordinator PjBL masing-masing departemen.',
      type: AnnouncementType.GENERAL,
      createdById: admin.id,
      expiresAt: new Date('2024-12-01'),
    },
    {
      title: 'Deadline Upload Laporan Korelasi',
      content:
        'Mengingatkan seluruh kelompok PjBL bahwa batas waktu pengumpulan Laporan Korelasi adalah tanggal 25 November 2024 pukul 23:59 WIB. Laporan harus diunggah dalam format PDF melalui menu Documents pada platform SIMPONI DTEO. Keterlambatan pengumpulan akan berpengaruh pada nilai akhir. Format laporan mengikuti template terbaru yang telah disediakan.',
      type: AnnouncementType.DEADLINE,
      createdById: admin.id,
      expiresAt: new Date('2024-11-26'),
    },
    {
      title: 'Template Laporan PJBL Terbaru',
      content:
        'Template laporan PjBL terbaru telah tersedia untuk diunduh. Template ini mencakup format baru untuk bagian metodologi dan analisis hasil yang disesuaikan dengan standar akreditasi program studi. Seluruh kelompok diharapkan menggunakan template ini untuk penyusunan laporan akhir. Template dapat diunduh melalui menu Resources pada platform SIMPONI DTEO.',
      type: AnnouncementType.GENERAL,
      createdById: dosen1.id,
    },
  ]);

  await announcementRepo.save(announcements);
  console.log(`  Created ${announcements.length} announcements.`);

  // -------------------------------------------------------------------
  // 7. Assessments (published projects only)
  // -------------------------------------------------------------------
  console.log('Seeding assessments...');

  const assessments = assessmentRepo.create([
    {
      score: 85.75,
      feedback: 'Proyek menunjukkan inovasi yang baik dalam penerapan IoT untuk monitoring lingkungan. Dokumentasi teknis cukup lengkap, namun perlu ditingkatkan pada bagian analisis data dan validasi sensor.',
      criteria: { innovation: 85, technical: 90, presentation: 80, documentation: 88 },
      projectId: project1.id,
      assessorId: dosen1.id,
    },
    {
      score: 88.50,
      feedback: 'Implementasi smart grid optimizer sangat baik dengan integrasi ML yang solid. Presentasi dan demo menunjukkan pemahaman mendalam terhadap domain permasalahan.',
      criteria: { innovation: 88, technical: 92, presentation: 85, documentation: 89 },
      projectId: project2.id,
      assessorId: dosen1.id,
    },
    {
      score: 90.25,
      feedback: 'Penelitian biomimetik yang sangat menarik dengan hasil simulasi CFD yang convincing. Pendekatan multi-objektif memberikan nilai tambah signifikan pada riset ini.',
      criteria: { innovation: 92, technical: 91, presentation: 88, documentation: 90 },
      projectId: project3.id,
      assessorId: dosen2.id,
    },
    {
      score: 82.00,
      feedback: 'Sistem pemilahan sampah otomatis bekerja dengan baik. Akurasi deteksi tinggi dan integrasi cloud dashboard menambah nilai. Perlu perbaikan pada kecepatan sorting untuk produksi skala besar.',
      criteria: { innovation: 80, technical: 85, presentation: 82, documentation: 81 },
      projectId: project6.id,
      assessorId: dosen2.id,
    },
  ]);

  await assessmentRepo.save(assessments);
  console.log(`  Created ${assessments.length} assessments.`);

  // -------------------------------------------------------------------
  // Done
  // -------------------------------------------------------------------
  console.log('\nSeeding completed successfully!');
  console.log('Summary:');
  console.log('  - 9 users (1 admin, 2 dosen, 6 mahasiswa)');
  console.log('  - 4 groups');
  console.log('  - 6 projects');
  console.log(`  - ${features.length} project features`);
  console.log(`  - ${tools.length} project tools`);
  console.log(`  - ${documents.length} documents`);
  console.log(`  - ${logbookEntries.length} logbook entries`);
  console.log(`  - ${announcements.length} announcements`);
  console.log(`  - ${assessments.length} assessments`);

  await AppDataSource.destroy();
  console.log('Database connection closed.');
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
