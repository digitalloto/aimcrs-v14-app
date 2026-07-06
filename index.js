const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// DATABASE (In-Memory)
// ============================================
const DB = {
  users: [
    // Drivers
    { odyserId: 'DRV-001', username: 'driver1', password: 'pass123', name: 'Rajesh Kumar', role: 'DRIVER', phone: '+91-9876543201', status: 'AVAILABLE', currentLocation: { lat: 13.0827, lng: 80.2707 }, socketId: null },
    { odyserId: 'DRV-002', username: 'driver2', password: 'pass123', name: 'Suresh Babu', role: 'DRIVER', phone: '+91-9876543202', status: 'AVAILABLE', currentLocation: { lat: 13.0600, lng: 80.2500 }, socketId: null },
    { odyserId: 'DRV-003', username: 'driver3', password: 'pass123', name: 'Karthik Rajan', role: 'DRIVER', phone: '+91-9876543203', status: 'AVAILABLE', currentLocation: { lat: 13.0450, lng: 80.2400 }, socketId: null },
    // Paramedics
    { odyserId: 'PARA-001', username: 'para1', password: 'pass123', name: 'Dr. Priya Sharma', role: 'PARAMEDIC', phone: '+91-9876543301', status: 'AVAILABLE', qualification: 'BLS/ACLS', currentLocation: { lat: 13.0827, lng: 80.2707 }, socketId: null },
    { odyserId: 'PARA-002', username: 'para2', password: 'pass123', name: 'Dr. Arun Venkat', role: 'PARAMEDIC', phone: '+91-9876543302', status: 'AVAILABLE', qualification: 'BLS/ACLS', currentLocation: { lat: 13.0600, lng: 80.2500 }, socketId: null },
    { odyserId: 'PARA-003', username: 'para3', password: 'pass123', name: 'Dr. Meena Krishnan', role: 'PARAMEDIC', phone: '+91-9876543303', status: 'AVAILABLE', qualification: 'ALS', currentLocation: { lat: 13.0450, lng: 80.2400 }, socketId: null },
    // Riders
    { odyserId: 'RIDER-001', username: 'rider1', password: 'pass123', name: 'Vijay Anand', role: 'RIDER', phone: '+91-9876543401', status: 'AVAILABLE', riderType: 'MOBILE', currentLocation: { lat: 13.0750, lng: 80.2600 }, socketId: null, stats: { corridors: 12, junctions: 48, score: 95 } },
    { odyserId: 'RIDER-002', username: 'rider2', password: 'pass123', name: 'Ganesh Moorthy', role: 'RIDER', phone: '+91-9876543402', status: 'AVAILABLE', riderType: 'MOBILE', currentLocation: { lat: 13.0650, lng: 80.2550 }, socketId: null, stats: { corridors: 8, junctions: 32, score: 88 } },
    { odyserId: 'RIDER-003', username: 'rider3', password: 'pass123', name: 'Senthil Raja', role: 'RIDER', phone: '+91-9876543403', status: 'AVAILABLE', riderType: 'MOBILE', currentLocation: { lat: 13.0550, lng: 80.2450 }, socketId: null, stats: { corridors: 15, junctions: 60, score: 97 } },
    { odyserId: 'RIDER-004', username: 'rider4', password: 'pass123', name: 'Manoj Kumar', role: 'RIDER', phone: '+91-9876543404', status: 'AVAILABLE', riderType: 'STATIONARY', currentLocation: { lat: 13.0500, lng: 80.2350 }, socketId: null, stats: { corridors: 6, junctions: 24, score: 82 } },
    // Hospital Staff
    { odyserId: 'HOSP-001', username: 'hospital1', password: 'pass123', name: 'Apollo ER Team', role: 'HOSPITAL', hospitalId: 'APOLLO-001', phone: '+91-44-28290200', socketId: null },
    { odyserId: 'HOSP-002', username: 'hospital2', password: 'pass123', name: 'MIOT ER Team', role: 'HOSPITAL', hospitalId: 'MIOT-001', phone: '+91-44-42002288', socketId: null },
    { odyserId: 'HOSP-003', username: 'hospital3', password: 'pass123', name: 'Kauvery ER Team', role: 'HOSPITAL', hospitalId: 'KAUVERY-001', phone: '+91-44-40006000', socketId: null },
    // Admin
    { odyserId: 'ADMIN-001', username: 'admin', password: 'admin123', name: 'Control Room', role: 'ADMIN', socketId: null }
  ],
  
  ambulances: [
    { ambulanceId: 'AMB-001', vehicleNumber: 'TN-01-AB-1234', type: 'ALS', status: 'AVAILABLE', currentDriver: 'DRV-001', currentParamedic: 'PARA-001', currentLocation: { lat: 13.0827, lng: 80.2707 }, equipment: ['Defibrillator', 'Ventilator', 'Cardiac Monitor'] },
    { ambulanceId: 'AMB-002', vehicleNumber: 'TN-01-CD-5678', type: 'BLS', status: 'AVAILABLE', currentDriver: 'DRV-002', currentParamedic: 'PARA-002', currentLocation: { lat: 13.0600, lng: 80.2500 }, equipment: ['Oxygen', 'First Aid', 'Stretcher'] },
    { ambulanceId: 'AMB-003', vehicleNumber: 'TN-01-EF-9012', type: 'ALS', status: 'AVAILABLE', currentDriver: 'DRV-003', currentParamedic: 'PARA-003', currentLocation: { lat: 13.0450, lng: 80.2400 }, equipment: ['Defibrillator', 'Ventilator', 'IV Equipment'] },
    { ambulanceId: 'AMB-004', vehicleNumber: 'TN-01-GH-3456', type: 'BLS', status: 'AVAILABLE', currentDriver: null, currentParamedic: null, currentLocation: { lat: 13.0300, lng: 80.2300 }, equipment: ['Oxygen', 'First Aid'] },
    { ambulanceId: 'AMB-005', vehicleNumber: 'TN-01-IJ-7890', type: 'PATIENT_TRANSPORT', status: 'AVAILABLE', currentDriver: null, currentParamedic: null, currentLocation: { lat: 13.0200, lng: 80.2200 }, equipment: ['Stretcher', 'Wheelchair'] }
  ],
  
  bikes: [
    { bikeId: 'BIKE-001', vehicleNumber: 'TN-01-X-0001', status: 'AVAILABLE', currentRider: null, ledMode: 'OFF' },
    { bikeId: 'BIKE-002', vehicleNumber: 'TN-01-X-0002', status: 'AVAILABLE', currentRider: null, ledMode: 'OFF' },
    { bikeId: 'BIKE-003', vehicleNumber: 'TN-01-X-0003', status: 'AVAILABLE', currentRider: null, ledMode: 'OFF' },
    { bikeId: 'BIKE-004', vehicleNumber: 'TN-01-X-0004', status: 'AVAILABLE', currentRider: null, ledMode: 'OFF' }
  ],
  
  hospitals: [
    { 
      hospitalId: 'APOLLO-001', name: 'Apollo Hospital', address: '21, Greams Lane, Off Greams Road, Chennai',
      location: { lat: 13.0604, lng: 80.2496 }, phone: '+91-44-28290200',
      specialties: ['Cardiology', 'Neurology', 'Trauma', 'Emergency Medicine', 'Orthopedics'],
      capacity: { total: 500, available: 45, er: 12, icu: 8 },
      insuranceAccepted: ['Star Health', 'ICICI Lombard', 'Max Bupa', 'HDFC Ergo', 'New India Assurance', 'United India'],
      erContact: 'Dr. Ramesh Kumar', erPhone: '+91-44-28290201'
    },
    { 
      hospitalId: 'MIOT-001', name: 'MIOT International', address: '4/112, Mount Poonamallee Road, Manapakkam, Chennai',
      location: { lat: 13.0285, lng: 80.1736 }, phone: '+91-44-42002288',
      specialties: ['Orthopedics', 'Cardiology', 'Neurosurgery', 'Trauma', 'Burns'],
      capacity: { total: 600, available: 52, er: 15, icu: 10 },
      insuranceAccepted: ['Star Health', 'Bajaj Allianz', 'ICICI Lombard', 'Religare', 'Apollo Munich'],
      erContact: 'Dr. Srinivasan', erPhone: '+91-44-42002289'
    },
    { 
      hospitalId: 'KAUVERY-001', name: 'Kauvery Hospital', address: '199, Luz Church Road, Mylapore, Chennai',
      location: { lat: 13.0339, lng: 80.2676 }, phone: '+91-44-40006000',
      specialties: ['Cardiology', 'Neurology', 'Gastroenterology', 'Emergency Medicine'],
      capacity: { total: 300, available: 28, er: 8, icu: 5 },
      insuranceAccepted: ['Star Health', 'New India Assurance', 'Oriental Insurance', 'National Insurance'],
      erContact: 'Dr. Lakshmi Narayanan', erPhone: '+91-44-40006001'
    }
  ],
  
  emergencies: [],
  sosLogs: [],
  maintenanceLogs: [],
  insuranceVerifications: []
};

// ============================================
// HELPER FUNCTIONS
// ============================================
const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

const haversineDistance = (p1, p2) => {
  const R = 6371;
  const dLat = (p2.lat - p1.lat) * Math.PI / 180;
  const dLng = (p2.lng - p1.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(p1.lat*Math.PI/180)*Math.cos(p2.lat*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const findNearestAmbulance = (location) => {
  const available = DB.ambulances.filter(a => a.status === 'AVAILABLE' && a.currentDriver);
  if (!available.length) return null;
  return available.sort((a, b) => haversineDistance(location, a.currentLocation) - haversineDistance(location, b.currentLocation))[0];
};

const findAvailableRiders = (location, count = 3) => {
  const available = DB.users.filter(u => u.role === 'RIDER' && u.status === 'AVAILABLE' && u.socketId);
  return available.sort((a, b) => haversineDistance(location, a.currentLocation) - haversineDistance(location, b.currentLocation)).slice(0, count);
};

const findUserSocket = (odyserId) => {
  const user = DB.users.find(u => u.odyserId === odyserId);
  return user?.socketId || null;
};

// Emit to specific user
const emitToUser = (odyserId, event, data) => {
  const socketId = findUserSocket(odyserId);
  if (socketId) {
    io.to(socketId).emit(event, data);
    console.log(`[EMIT] ${event} to ${odyserId}`);
  } else {
    console.log(`[WARN] No socket for ${odyserId}`);
  }
};

// ============================================
// WEBSOCKET
// ============================================
io.on('connection', (socket) => {
  console.log(`[WS] Connected: ${socket.id}`);
  
  socket.on('authenticate', ({ odyserId }) => {
    const user = DB.users.find(u => u.odyserId === odyserId);
    if (user) {
      user.socketId = socket.id;
      user.status = user.role === 'ADMIN' ? user.status : 'AVAILABLE';
      socket.odyserId = odyserId;
      socket.userRole = user.role;
      console.log(`[AUTH] ${user.name} (${user.role}) authenticated`);
      
      // Join role-based room
      socket.join(user.role);
      socket.join(odyserId);
      
      // If hospital, join hospital room
      if (user.hospitalId) socket.join(user.hospitalId);
    }
  });
  
  socket.on('disconnect', () => {
    const user = DB.users.find(u => u.socketId === socket.id);
    if (user) {
      user.socketId = null;
      console.log(`[WS] ${user.name} disconnected`);
    }
  });
  
  socket.on('sos_trigger', (data) => {
    const log = {
      sosId: generateId('SOS'),
      timestamp: new Date().toISOString(),
      triggeredBy: socket.odyserId,
      role: socket.userRole,
      location: data.location,
      emergencyId: data.emergencyId,
      bikeId: data.bikeId,
      status: 'ACTIVE',
      notes: []
    };
    DB.sosLogs.push(log);
    
    // Broadcast to all admins and dashboard
    io.to('ADMIN').emit('sos_alert', log);
    io.emit('sos_alert', log);
    console.log(`[SOS] Alert from ${socket.odyserId}:`, log.sosId);
  });
  
  socket.on('led_control', (data) => {
    const bike = DB.bikes.find(b => b.bikeId === data.bikeId);
    if (bike) {
      bike.ledMode = data.mode;
      io.emit('led_update', { bikeId: data.bikeId, mode: data.mode });
    }
  });
});

// ============================================
// AUTH ROUTES
// ============================================
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = DB.users.find(u => u.username === username && u.password === password);
  if (!user) return res.json({ success: false, error: 'Invalid credentials' });
  res.json({ success: true, user: { ...user, password: undefined } });
});

app.post('/api/auth/logout', (req, res) => {
  const { odyserId } = req.body;
  const user = DB.users.find(u => u.odyserId === odyserId);
  if (user) {
    user.socketId = null;
    user.status = 'OFFLINE';
  }
  res.json({ success: true });
});

// ============================================
// CONFIG
// ============================================
app.get('/api/config', (req, res) => {
  res.json({ googleMapsKey: process.env.GOOGLE_MAPS_API_KEY || '' });
});

// ============================================
// USER ROUTES
// ============================================
app.get('/api/users', (req, res) => {
  res.json(DB.users.map(u => ({ ...u, password: undefined })));
});

app.get('/api/users/:odyserId', (req, res) => {
  const user = DB.users.find(u => u.odyserId === req.params.odyserId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ ...user, password: undefined });
});

// ============================================
// AMBULANCE ROUTES
// ============================================
app.get('/api/ambulances', (req, res) => res.json(DB.ambulances));

app.get('/api/ambulances/available', (req, res) => {
  const available = DB.ambulances.filter(a => a.status === 'AVAILABLE');
  res.json({ ambulances: available });
});

app.put('/api/ambulances/:id/status', (req, res) => {
  const amb = DB.ambulances.find(a => a.ambulanceId === req.params.id);
  if (!amb) return res.status(404).json({ error: 'Not found' });
  Object.assign(amb, req.body);
  res.json(amb);
});

app.put('/api/ambulances/:id/location', (req, res) => {
  const amb = DB.ambulances.find(a => a.ambulanceId === req.params.id);
  if (!amb) return res.status(404).json({ error: 'Not found' });
  amb.currentLocation = { lat: req.body.lat, lng: req.body.lng };
  io.emit('location_update', { type: 'ambulance', ambulanceId: amb.ambulanceId, location: amb.currentLocation });
  res.json(amb);
});

// ============================================
// BIKE ROUTES
// ============================================
app.get('/api/bikes', (req, res) => res.json(DB.bikes));

app.get('/api/bikes/available', (req, res) => {
  const available = DB.bikes.filter(b => b.status === 'AVAILABLE');
  res.json({ bikes: available });
});

app.put('/api/bikes/:id/status', (req, res) => {
  const bike = DB.bikes.find(b => b.bikeId === req.params.id);
  if (!bike) return res.status(404).json({ error: 'Not found' });
  Object.assign(bike, req.body);
  res.json(bike);
});

app.put('/api/bikes/:id/led', (req, res) => {
  const bike = DB.bikes.find(b => b.bikeId === req.params.id);
  if (!bike) return res.status(404).json({ error: 'Not found' });
  bike.ledMode = req.body.ledMode;
  io.emit('led_update', { bikeId: bike.bikeId, mode: bike.ledMode });
  res.json(bike);
});

// ============================================
// HOSPITAL ROUTES
// ============================================
app.get('/api/hospitals', (req, res) => res.json(DB.hospitals));

app.get('/api/hospitals/:id', (req, res) => {
  const hospital = DB.hospitals.find(h => h.hospitalId === req.params.id);
  if (!hospital) return res.status(404).json({ error: 'Not found' });
  res.json(hospital);
});

app.put('/api/hospitals/:id', (req, res) => {
  const hospital = DB.hospitals.find(h => h.hospitalId === req.params.id);
  if (!hospital) return res.status(404).json({ error: 'Not found' });
  Object.assign(hospital, req.body);
  res.json(hospital);
});

app.post('/api/hospitals', (req, res) => {
  const hospital = { hospitalId: generateId('HOSP'), ...req.body };
  DB.hospitals.push(hospital);
  res.json(hospital);
});

// ============================================
// INSURANCE VERIFICATION
// ============================================
app.post('/api/insurance/verify', (req, res) => {
  const { emergencyId, patientName, insuranceProvider, policyNumber, procedureType } = req.body;
  
  // Simulate insurance verification (in real system, this would call insurance API)
  const verification = {
    verificationId: generateId('INS'),
    emergencyId,
    patientName,
    insuranceProvider,
    policyNumber,
    procedureType,
    status: 'PENDING',
    requestedAt: new Date().toISOString(),
    estimatedResponse: '2-5 minutes'
  };
  
  DB.insuranceVerifications.push(verification);
  
  // Simulate async approval (in real system, webhook from insurance)
  setTimeout(() => {
    verification.status = Math.random() > 0.1 ? 'APPROVED' : 'REQUIRES_REVIEW';
    verification.approvedAt = new Date().toISOString();
    verification.coverageAmount = Math.floor(Math.random() * 500000) + 100000;
    verification.copayAmount = Math.floor(verification.coverageAmount * 0.1);
    verification.preAuthNumber = `PA-${Date.now()}`;
    
    // Notify relevant parties
    const emergency = DB.emergencies.find(e => e.emergencyId === emergencyId);
    if (emergency?.destination?.hospitalId) {
      io.to(emergency.destination.hospitalId).emit('insurance_verified', verification);
    }
    io.to('ADMIN').emit('insurance_verified', verification);
  }, 3000 + Math.random() * 5000);
  
  res.json(verification);
});

app.get('/api/insurance/status/:emergencyId', (req, res) => {
  const verifications = DB.insuranceVerifications.filter(v => v.emergencyId === req.params.emergencyId);
  res.json(verifications);
});

// ============================================
// EMERGENCY ROUTES
// ============================================
app.get('/api/emergencies', (req, res) => {
  let result = DB.emergencies;
  if (req.query.active === 'true') {
    result = result.filter(e => !['COMPLETED', 'CANCELLED'].includes(e.status));
  }
  res.json(result);
});

app.get('/api/emergencies/:id', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  res.json(emergency);
});

// CREATE EMERGENCY
app.post('/api/emergencies', (req, res) => {
  const emergency = {
    emergencyId: generateId('EMG'),
    ...req.body,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    timeline: [{ status: 'CREATED', timestamp: new Date().toISOString(), by: req.body.createdBy || 'SYSTEM' }],
    assignment: { ambulanceId: null, driverId: null, paramedicId: null, riders: [] },
    greenCorridor: { active: false, activatedAt: null, junctions: [] },
    vitals: [],
    notes: []
  };
  
  // Validate and enrich patient data
  if (!emergency.patient) emergency.patient = {};
  emergency.patient = {
    name: emergency.patient.name || 'Unknown',
    age: emergency.patient.age || null,
    gender: emergency.patient.gender || null,
    bloodType: emergency.patient.bloodType || null,
    phone: emergency.patient.phone || null,
    allergies: emergency.patient.allergies || [],
    medicalHistory: emergency.patient.medicalHistory || [],
    currentMedications: emergency.patient.currentMedications || [],
    emergencyContact: emergency.patient.emergencyContact || null,
    insurance: emergency.patient.insurance || null
  };
  
  DB.emergencies.push(emergency);
  console.log(`[EMERGENCY] Created: ${emergency.emergencyId}`);
  
  // Broadcast to all
  io.emit('new_emergency', emergency);
  
  // Notify destination hospital early
  if (emergency.destination?.hospitalId) {
    io.to(emergency.destination.hospitalId).emit('incoming_emergency', emergency);
    console.log(`[NOTIFY] Hospital ${emergency.destination.hospitalId} notified`);
  }
  
  // Auto-assign if requested
  if (req.body.autoAssign) {
    autoAssignEmergency(emergency);
  }
  
  res.json(emergency);
});

// UPDATE EMERGENCY (FULL EDIT)
app.put('/api/emergencies/:id', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  // Update allowed fields
  const allowedFields = ['category', 'priority', 'patient', 'pickup', 'destination', 'notes'];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      if (field === 'patient') {
        emergency.patient = { ...emergency.patient, ...req.body.patient };
      } else if (field === 'pickup') {
        emergency.pickup = { ...emergency.pickup, ...req.body.pickup };
      } else if (field === 'destination') {
        emergency.destination = { ...emergency.destination, ...req.body.destination };
        // Notify new hospital
        if (req.body.destination?.hospitalId) {
          io.to(req.body.destination.hospitalId).emit('incoming_emergency', emergency);
        }
      } else {
        emergency[field] = req.body[field];
      }
    }
  });
  
  emergency.timeline.push({ 
    status: 'UPDATED', 
    timestamp: new Date().toISOString(), 
    by: req.body.updatedBy || 'SYSTEM',
    changes: Object.keys(req.body).filter(k => allowedFields.includes(k))
  });
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// UPDATE STATUS
app.put('/api/emergencies/:id/status', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const oldStatus = emergency.status;
  emergency.status = req.body.status;
  emergency.timeline.push({ 
    status: req.body.status, 
    timestamp: new Date().toISOString(), 
    by: req.body.by || 'SYSTEM',
    notes: req.body.notes
  });
  
  // Handle status-specific actions
  if (req.body.status === 'EN_ROUTE_HOSPITAL') {
    // Notify hospital patient is on the way
    if (emergency.destination?.hospitalId) {
      io.to(emergency.destination.hospitalId).emit('patient_enroute', emergency);
    }
  } else if (req.body.status === 'AT_HOSPITAL') {
    if (emergency.destination?.hospitalId) {
      io.to(emergency.destination.hospitalId).emit('patient_arrived', emergency);
    }
  } else if (req.body.status === 'COMPLETED') {
    // Release all resources
    if (emergency.assignment.ambulanceId) {
      const amb = DB.ambulances.find(a => a.ambulanceId === emergency.assignment.ambulanceId);
      if (amb) amb.status = 'AVAILABLE';
    }
    if (emergency.assignment.driverId) {
      const driver = DB.users.find(u => u.odyserId === emergency.assignment.driverId);
      if (driver) driver.status = 'AVAILABLE';
    }
    if (emergency.assignment.paramedicId) {
      const para = DB.users.find(u => u.odyserId === emergency.assignment.paramedicId);
      if (para) para.status = 'AVAILABLE';
    }
    emergency.assignment.riders.forEach(r => {
      const rider = DB.users.find(u => u.odyserId === r.odyserId);
      if (rider) rider.status = 'AVAILABLE';
      emitToUser(r.odyserId, 'emergency_completed', { emergencyId: emergency.emergencyId });
    });
    emergency.greenCorridor.active = false;
  }
  
  io.emit('emergency_update', emergency);
  console.log(`[STATUS] ${emergency.emergencyId}: ${oldStatus} -> ${req.body.status}`);
  res.json(emergency);
});

// MANUAL ASSIGN AMBULANCE
app.put('/api/emergencies/:id/assign', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const { ambulanceId, driverId, paramedicId } = req.body;
  
  // Update ambulance
  const amb = DB.ambulances.find(a => a.ambulanceId === ambulanceId);
  if (amb) {
    amb.status = 'ON_EMERGENCY';
    emergency.assignment.ambulanceId = ambulanceId;
  }
  
  // Update driver
  if (driverId) {
    const driver = DB.users.find(u => u.odyserId === driverId);
    if (driver) {
      driver.status = 'ON_EMERGENCY';
      emergency.assignment.driverId = driverId;
      // EMIT to driver
      emitToUser(driverId, 'emergency_assigned', emergency);
    }
  }
  
  // Update paramedic
  if (paramedicId) {
    const para = DB.users.find(u => u.odyserId === paramedicId);
    if (para) {
      para.status = 'ON_EMERGENCY';
      emergency.assignment.paramedicId = paramedicId;
      // EMIT to paramedic - CRITICAL FIX
      emitToUser(paramedicId, 'emergency_assigned', emergency);
      console.log(`[ASSIGN] Paramedic ${paramedicId} notified`);
    }
  }
  
  emergency.status = 'ASSIGNED';
  emergency.timeline.push({ status: 'ASSIGNED', timestamp: new Date().toISOString(), by: req.body.by || 'DISPATCH' });
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ASSIGN PARAMEDIC SEPARATELY
app.put('/api/emergencies/:id/assign-paramedic', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const { paramedicId } = req.body;
  const para = DB.users.find(u => u.odyserId === paramedicId);
  
  if (para) {
    para.status = 'ON_EMERGENCY';
    emergency.assignment.paramedicId = paramedicId;
    // EMIT to paramedic - CRITICAL FIX
    emitToUser(paramedicId, 'emergency_assigned', emergency);
    console.log(`[ASSIGN] Paramedic ${paramedicId} assigned and notified`);
  }
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ADD RIDERS
app.post('/api/emergencies/:id/riders', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const { riders } = req.body;
  riders.forEach(r => {
    const rider = DB.users.find(u => u.odyserId === r.odyserId);
    if (rider) {
      rider.status = 'ON_EMERGENCY';
      const riderAssignment = { 
        odyserId: r.odyserId, 
        name: rider.name, 
        role: r.role || 'SCOUT',
        junction: r.junction || `Junction ${emergency.assignment.riders.length + 1}`,
        status: 'ASSIGNED'
      };
      emergency.assignment.riders.push(riderAssignment);
      
      // Calculate junction location (between ambulance and pickup)
      const amb = DB.ambulances.find(a => a.ambulanceId === emergency.assignment.ambulanceId);
      const ambLoc = amb?.currentLocation || emergency.pickup?.location;
      const fraction = (emergency.assignment.riders.length) / 4;
      const junctionLocation = {
        lat: ambLoc.lat + (emergency.pickup.location.lat - ambLoc.lat) * fraction,
        lng: ambLoc.lng + (emergency.pickup.location.lng - ambLoc.lng) * fraction
      };
      
      // EMIT to rider - CRITICAL FIX
      emitToUser(r.odyserId, 'rider_assignment', {
        emergency,
        role: riderAssignment.role,
        junction: riderAssignment.junction,
        junctionLocation,
        ambulanceLocation: ambLoc
      });
      console.log(`[ASSIGN] Rider ${r.odyserId} assigned as ${riderAssignment.role}`);
    }
  });
  
  // Activate green corridor if we have riders
  if (emergency.assignment.riders.length > 0) {
    emergency.greenCorridor.active = true;
    emergency.greenCorridor.activatedAt = new Date().toISOString();
    io.emit('corridor_activated', { emergencyId: emergency.emergencyId });
  }
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// UPDATE RIDER STATUS
app.put('/api/emergencies/:id/riders/:odyserId', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const rider = emergency.assignment.riders.find(r => r.odyserId === req.params.odyserId);
  if (rider) {
    rider.status = req.body.status;
    if (req.body.status === 'RELEASED') {
      const user = DB.users.find(u => u.odyserId === req.params.odyserId);
      if (user) user.status = 'AVAILABLE';
    }
  }
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// REMOVE RIDER
app.delete('/api/emergencies/:id/riders/:odyserId', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const idx = emergency.assignment.riders.findIndex(r => r.odyserId === req.params.odyserId);
  if (idx >= 0) {
    const rider = DB.users.find(u => u.odyserId === req.params.odyserId);
    if (rider) rider.status = 'AVAILABLE';
    emergency.assignment.riders.splice(idx, 1);
    emitToUser(req.params.odyserId, 'rider_released', { emergencyId: emergency.emergencyId });
  }
  
  if (emergency.assignment.riders.length === 0) {
    emergency.greenCorridor.active = false;
  }
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ACCEPT/REJECT EMERGENCY
app.post('/api/emergencies/:id/accept', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  emergency.status = 'EN_ROUTE_PATIENT';
  emergency.timeline.push({ status: 'EN_ROUTE_PATIENT', timestamp: new Date().toISOString(), by: req.body.odyserId });
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

app.post('/api/emergencies/:id/reject', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  // Release driver and try reassign
  if (emergency.assignment.driverId) {
    const driver = DB.users.find(u => u.odyserId === emergency.assignment.driverId);
    if (driver) driver.status = 'AVAILABLE';
  }
  emergency.assignment.driverId = null;
  emergency.status = 'PENDING';
  emergency.timeline.push({ status: 'REJECTED', timestamp: new Date().toISOString(), by: req.body.odyserId });
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ADD VITALS
app.post('/api/emergencies/:id/vitals', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  const vitals = { ...req.body, timestamp: new Date().toISOString() };
  emergency.vitals.push(vitals);
  
  // Notify hospital of new vitals
  if (emergency.destination?.hospitalId) {
    io.to(emergency.destination.hospitalId).emit('vitals_update', { emergencyId: emergency.emergencyId, vitals });
  }
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ADD NOTE
app.post('/api/emergencies/:id/notes', (req, res) => {
  const emergency = DB.emergencies.find(e => e.emergencyId === req.params.id);
  if (!emergency) return res.status(404).json({ error: 'Not found' });
  
  emergency.notes.push({
    text: req.body.text,
    by: req.body.by,
    timestamp: new Date().toISOString()
  });
  
  io.emit('emergency_update', emergency);
  res.json(emergency);
});

// ============================================
// AUTO-ASSIGN LOGIC
// ============================================
function autoAssignEmergency(emergency) {
  console.log(`[AUTO-ASSIGN] Starting for ${emergency.emergencyId}`);
  
  // Find nearest ambulance
  const amb = findNearestAmbulance(emergency.pickup?.location || { lat: 13.0827, lng: 80.2707 });
  if (!amb) {
    console.log('[AUTO-ASSIGN] No available ambulance');
    return;
  }
  
  // Assign ambulance
  amb.status = 'ON_EMERGENCY';
  emergency.assignment.ambulanceId = amb.ambulanceId;
  
  // Assign driver
  if (amb.currentDriver) {
    const driver = DB.users.find(u => u.odyserId === amb.currentDriver);
    if (driver) {
      driver.status = 'ON_EMERGENCY';
      emergency.assignment.driverId = driver.odyserId;
      emitToUser(driver.odyserId, 'emergency_assigned', emergency);
      console.log(`[AUTO-ASSIGN] Driver ${driver.name} assigned`);
    }
  }
  
  // Assign paramedic - CRITICAL FIX
  if (amb.currentParamedic) {
    const para = DB.users.find(u => u.odyserId === amb.currentParamedic);
    if (para) {
      para.status = 'ON_EMERGENCY';
      emergency.assignment.paramedicId = para.odyserId;
      emitToUser(para.odyserId, 'emergency_assigned', emergency);
      console.log(`[AUTO-ASSIGN] Paramedic ${para.name} assigned and NOTIFIED`);
    }
  }
  
  // Find and assign riders
  const riders = findAvailableRiders(emergency.pickup?.location || { lat: 13.0827, lng: 80.2707 }, 3);
  const roles = ['LEAD', 'SCOUT', 'SUPPORT'];
  
  riders.forEach((rider, i) => {
    rider.status = 'ON_EMERGENCY';
    const role = roles[i] || 'SUPPORT';
    const junction = `Junction ${i + 1}`;
    
    emergency.assignment.riders.push({
      odyserId: rider.odyserId,
      name: rider.name,
      role,
      junction,
      status: 'ASSIGNED'
    });
    
    // Calculate junction location
    const fraction = (i + 1) / 4;
    const junctionLocation = {
      lat: amb.currentLocation.lat + (emergency.pickup.location.lat - amb.currentLocation.lat) * fraction,
      lng: amb.currentLocation.lng + (emergency.pickup.location.lng - amb.currentLocation.lng) * fraction
    };
    
    // EMIT to rider - CRITICAL FIX
    emitToUser(rider.odyserId, 'rider_assignment', {
      emergency,
      role,
      junction,
      junctionLocation,
      ambulanceLocation: amb.currentLocation
    });
    console.log(`[AUTO-ASSIGN] Rider ${rider.name} assigned as ${role}`);
  });
  
  // Update emergency status
  emergency.status = 'ASSIGNED';
  emergency.timeline.push({ status: 'AUTO_ASSIGNED', timestamp: new Date().toISOString(), by: 'SYSTEM' });
  
  // Activate green corridor
  if (emergency.assignment.riders.length > 0) {
    emergency.greenCorridor.active = true;
    emergency.greenCorridor.activatedAt = new Date().toISOString();
    io.emit('corridor_activated', { emergencyId: emergency.emergencyId });
  }
  
  // Notify hospital
  if (emergency.destination?.hospitalId) {
    io.to(emergency.destination.hospitalId).emit('incoming_emergency', emergency);
    console.log(`[AUTO-ASSIGN] Hospital ${emergency.destination.hospitalId} notified`);
  }
  
  io.emit('emergency_update', emergency);
  console.log(`[AUTO-ASSIGN] Complete for ${emergency.emergencyId}`);
}

// ============================================
// GPS UPDATES
// ============================================
app.post('/api/gps/update', (req, res) => {
  const { driverId, riderId, paramedicId, latitude, longitude } = req.body;
  const odyserId = driverId || riderId || paramedicId;
  
  const user = DB.users.find(u => u.odyserId === odyserId);
  if (user) {
    user.currentLocation = { lat: latitude, lng: longitude };
    io.emit('location_update', { 
      type: 'user', 
      odyserId, 
      role: user.role,
      location: user.currentLocation 
    });
  }
  
  res.json({ success: true });
});

// ============================================
// SHIFTS
// ============================================
app.post('/api/shifts/start', (req, res) => {
  const { driverId, riderId, ambulanceId, bikeId } = req.body;
  
  if (driverId && ambulanceId) {
    const amb = DB.ambulances.find(a => a.ambulanceId === ambulanceId);
    const driver = DB.users.find(u => u.odyserId === driverId);
    if (amb) amb.currentDriver = driverId;
    if (driver) driver.status = 'AVAILABLE';
  }
  
  if (riderId && bikeId) {
    const bike = DB.bikes.find(b => b.bikeId === bikeId);
    const rider = DB.users.find(u => u.odyserId === riderId);
    if (bike) bike.currentRider = riderId;
    if (rider) rider.status = 'AVAILABLE';
  }
  
  res.json({ success: true });
});

// ============================================
// MAINTENANCE
// ============================================
app.post('/api/maintenance', (req, res) => {
  const log = {
    logId: generateId('MAINT'),
    ...req.body,
    timestamp: new Date().toISOString()
  };
  DB.maintenanceLogs.push(log);
  res.json(log);
});

app.get('/api/maintenance', (req, res) => {
  let logs = DB.maintenanceLogs;
  if (req.query.odyserId) logs = logs.filter(l => l.odyserId === req.query.odyserId);
  if (req.query.vehicleId) logs = logs.filter(l => l.vehicleId === req.query.vehicleId);
  res.json(logs);
});

// ============================================
// SOS
// ============================================
app.get('/api/sos', (req, res) => res.json(DB.sosLogs));

app.put('/api/sos/:id', (req, res) => {
  const sos = DB.sosLogs.find(s => s.sosId === req.params.id);
  if (!sos) return res.status(404).json({ error: 'Not found' });
  Object.assign(sos, req.body);
  if (req.body.note) {
    sos.notes.push({ text: req.body.note, by: req.body.by, timestamp: new Date().toISOString() });
  }
  io.emit('sos_update', sos);
  res.json(sos);
});

// ============================================
// DASHBOARD STATS
// ============================================
app.get('/api/dashboard/stats', (req, res) => {
  const active = DB.emergencies.filter(e => !['COMPLETED', 'CANCELLED'].includes(e.status));
  res.json({
    activeEmergencies: active.length,
    onlineAmbulances: DB.ambulances.filter(a => a.status !== 'OFFLINE' && a.currentDriver).length,
    totalAmbulances: DB.ambulances.length,
    onlineRiders: DB.users.filter(u => u.role === 'RIDER' && u.socketId).length,
    totalRiders: DB.users.filter(u => u.role === 'RIDER').length,
    activeCorridors: active.filter(e => e.greenCorridor?.active).length,
    activeSOS: DB.sosLogs.filter(s => s.status === 'ACTIVE').length
  });
});

// ============================================
// DEMO ENDPOINT
// ============================================
app.post('/api/demo/emergency', (req, res) => {
  const hospital = DB.hospitals[Math.floor(Math.random() * DB.hospitals.length)];
  const categories = ['CARDIAC ARREST', 'STROKE', 'TRAUMA', 'ACCIDENT', 'BREATHING EMERGENCY'];
  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const insuranceProviders = ['Star Health', 'ICICI Lombard', 'Max Bupa', 'HDFC Ergo'];
  
  const baseLoc = req.body.location || { lat: 13.0827, lng: 80.2707 };
  const offset = () => (Math.random() - 0.5) * 0.03;
  
  const emergency = {
    emergencyId: generateId('EMG'),
    category: categories[Math.floor(Math.random() * categories.length)],
    priority: Math.random() > 0.3 ? 'CRITICAL' : 'HIGH',
    patient: {
      name: ['Ravi Kumar', 'Lakshmi Devi', 'Mohammed Ali', 'Priya Sharma', 'Ganesh Iyer'][Math.floor(Math.random() * 5)],
      age: Math.floor(Math.random() * 50) + 20,
      gender: Math.random() > 0.5 ? 'MALE' : 'FEMALE',
      bloodType: bloodTypes[Math.floor(Math.random() * bloodTypes.length)],
      phone: `+91-98765${Math.floor(Math.random() * 90000) + 10000}`,
      allergies: Math.random() > 0.7 ? ['Penicillin', 'Aspirin'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      medicalHistory: Math.random() > 0.5 ? ['Diabetes', 'Hypertension', 'Asthma'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      currentMedications: Math.random() > 0.6 ? ['Metformin', 'Amlodipine'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      emergencyContact: { name: 'Family Member', phone: `+91-98765${Math.floor(Math.random() * 90000) + 10000}` },
      insurance: Math.random() > 0.3 ? {
        provider: insuranceProviders[Math.floor(Math.random() * insuranceProviders.length)],
        policyNumber: `POL-${Math.floor(Math.random() * 900000) + 100000}`,
        validUntil: '2025-12-31'
      } : null
    },
    pickup: {
      address: ['123 Anna Nagar', '456 T Nagar Main Road', '789 Adyar Bridge Road', '321 Mylapore Tank Street'][Math.floor(Math.random() * 4)] + ', Chennai',
      location: { lat: baseLoc.lat + offset(), lng: baseLoc.lng + offset() },
      landmark: 'Near Bus Stop'
    },
    destination: {
      hospitalId: hospital.hospitalId,
      hospitalName: hospital.name,
      location: hospital.location
    },
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    timeline: [{ status: 'CREATED', timestamp: new Date().toISOString(), by: 'DEMO' }],
    assignment: { ambulanceId: null, driverId: null, paramedicId: null, riders: [] },
    greenCorridor: { active: false, activatedAt: null, junctions: [] },
    vitals: [],
    notes: []
  };
  
  DB.emergencies.push(emergency);
  console.log(`[DEMO] Created emergency: ${emergency.emergencyId}`);
  
  // Broadcast to all
  io.emit('new_emergency', emergency);
  
  // Notify hospital
  io.to(hospital.hospitalId).emit('incoming_emergency', emergency);
  
  // Auto-assign
  autoAssignEmergency(emergency);
  
  res.json(emergency);
});

// ============================================
// STATIC FILES
// ============================================
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/driver', (req, res) => res.sendFile(path.join(__dirname, 'public', 'driver-app.html')));
app.get('/rider', (req, res) => res.sendFile(path.join(__dirname, 'public', 'rider-app.html')));
app.get('/paramedic', (req, res) => res.sendFile(path.join(__dirname, 'public', 'paramedic-app.html')));
app.get('/hospital', (req, res) => res.sendFile(path.join(__dirname, 'public', 'hospital-app.html')));

// ============================================
// START SERVER
// ============================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚑 AIMCRS V14 Server running on port ${PORT}`);
  console.log(`📍 Dashboard: http://localhost:${PORT}/dashboard.html`);
  console.log(`🚑 Driver:    http://localhost:${PORT}/driver-app.html`);
  console.log(`🏍️  Rider:     http://localhost:${PORT}/rider-app.html`);
  console.log(`⚕️  Paramedic: http://localhost:${PORT}/paramedic-app.html`);
  console.log(`🏥 Hospital:  http://localhost:${PORT}/hospital-app.html`);
  console.log(`\n✅ All WebSocket events configured for alerts`);
  console.log(`✅ Paramedic alerts fixed`);
  console.log(`✅ Insurance verification ready`);
  console.log(`✅ Full patient data support\n`);
});
