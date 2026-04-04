/**
 * ATELIER ONYX CLINIC — SHARED DATA ENGINE
 * clinic-data.js
 *
 * Single source of truth for all clinic screens.
 * In production: replace STATE reads/writes with Firestore real-time listeners.
 * Each screen imports this file and calls ClinicEngine methods.
 */

/* ─────────────────────────────────────────
   DESIGN TOKENS (shared across all screens)
───────────────────────────────────────── */
const DESIGN = {
  fonts: {
    display: "'Cormorant Garamond', Georgia, serif",
    body:    "'Jost', sans-serif",
    mono:    "'DM Mono', monospace",
    google:  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=Jost:wght@200;300;400;500&family=DM+Mono:wght@300;400&display=swap"
  },
  colors: {
    bg:      '#0E0C0A', bg2: '#151210', bg3: '#1C1916',
    bg4:     '#222018', bg5: '#2A2520',
    border:  'rgba(255,255,255,0.07)',
    borderG: 'rgba(201,169,110,0.30)',
    gold:    '#C9A96E', gold2: '#E2C98A',
    goldBg:  'rgba(201,169,110,0.10)',
    cream:   '#F7F3EE',
    tp:      'rgba(237,232,226,0.92)',
    ts:      'rgba(237,232,226,0.52)',
    tm:      'rgba(237,232,226,0.26)',
    ok:      '#6EAD7A', okBg: 'rgba(110,173,122,0.12)',
    err:     '#C47A7A', errBg: 'rgba(196,122,122,0.10)',
    blue:    '#7A9AC4', blueBg: 'rgba(122,154,196,0.12)',
    purple:  '#9E8EC4', purpleBg: 'rgba(158,142,196,0.12)',
    amber:   '#C4A87A', amberBg: 'rgba(196,168,122,0.12)',
  }
};

/* ─────────────────────────────────────────
   SERVICE CATALOGUE
───────────────────────────────────────── */
const SERVICES = [
  {
    id:'s1', category:'Manicure',
    name:'Classic Manicure',        price:35,  duration:45,  commission:0.40,
    skillLevel:1, color:'var(--gold)',
    recipe:{ 'Acetone':5,'Cuticle Oil':2,'Base Coat':1,'Top Coat':1,'Nail Polish':1 }
  },
  {
    id:'s2', category:'Manicure',
    name:'Gel Manicure',             price:55,  duration:60,  commission:0.40,
    skillLevel:2, color:'var(--gold)',
    recipe:{ 'Gel Base':1,'Gel Color':1,'Gel Top':1,'Slip Solution':5,'IPA Wipes':3 }
  },
  {
    id:'s3', category:'Manicure',
    name:'Gel-X Extensions',         price:85,  duration:90,  commission:0.40,
    skillLevel:3, color:'var(--gold)',
    recipe:{ 'Gel-X Tips (set)':1,'Gel Base':1,'Gel Color':1,'Gel Top':1,'Slip Solution':8,'IPA Wipes':4,'Nail Glue':2 }
  },
  {
    id:'s4', category:'Pedicure',
    name:'Classic Pedicure',         price:45,  duration:50,  commission:0.40,
    skillLevel:1, color:'var(--blue)',
    recipe:{ 'Foot Soak Salts':15,'Cuticle Oil':3,'Base Coat':1,'Top Coat':1,'Nail Polish':1,'Pumice Stone':0 }
  },
  {
    id:'s5', category:'Pedicure',
    name:'Spa Pedicure',             price:65,  duration:70,  commission:0.40,
    skillLevel:2, color:'var(--blue)',
    recipe:{ 'Foot Soak Salts':20,'Exfoliant Scrub':10,'Mask':15,'Cuticle Oil':3,'Base Coat':1,'Top Coat':1,'Nail Polish':1 }
  },
  {
    id:'s6', category:'Nail Art',
    name:'Nail Art — Simple',        price:25,  duration:30,  commission:0.40,
    skillLevel:2, color:'var(--purple)',
    recipe:{ 'Nail Art Brushes':0,'Nail Art Polish':2,'Top Coat':1 }
  },
  {
    id:'s7', category:'Nail Art',
    name:'Nail Art — Complex',       price:55,  duration:60,  commission:0.40,
    skillLevel:3, color:'var(--purple)',
    recipe:{ 'Nail Art Brushes':0,'Nail Art Polish':4,'Gel Top':1,'Rhinestones':10,'Foil':5 }
  },
  {
    id:'s8', category:'Add-On',
    name:'Paraffin Wax',             price:15,  duration:10,  commission:0.40,
    skillLevel:1, color:'var(--amber)',
    recipe:{ 'Paraffin Wax':50,'Paraffin Bags':1 }
  },
  {
    id:'s9', category:'Add-On',
    name:'Nail Repair (per nail)',    price:8,   duration:10,  commission:0.40,
    skillLevel:2, color:'var(--amber)',
    recipe:{ 'Nail Glue':1,'Gel Base':1,'Gel Top':1 }
  },
  {
    id:'s10', category:'Add-On',
    name:'Chrome Powder',            price:20,  duration:15,  commission:0.40,
    skillLevel:3, color:'var(--amber)',
    recipe:{ 'Chrome Powder (pinch)':1,'Gel Top':1,'IPA Wipes':1 }
  },
];

/* ─────────────────────────────────────────
   INVENTORY
───────────────────────────────────────── */
const INVENTORY = {
  'Acetone':          { qty:500,  unit:'ml',   minStock:100,  cost:0.02,  reorderQty:500  },
  'Cuticle Oil':      { qty:120,  unit:'ml',   minStock:30,   cost:0.05,  reorderQty:200  },
  'Base Coat':        { qty:8,    unit:'bottle',minStock:3,   cost:1.50,  reorderQty:12   },
  'Top Coat':         { qty:6,    unit:'bottle',minStock:3,   cost:1.50,  reorderQty:12   },
  'Nail Polish':      { qty:45,   unit:'bottle',minStock:10,  cost:2.00,  reorderQty:30   },
  'Gel Base':         { qty:4,    unit:'bottle',minStock:2,   cost:8.00,  reorderQty:6    },
  'Gel Color':        { qty:32,   unit:'bottle',minStock:8,   cost:6.00,  reorderQty:20   },
  'Gel Top':          { qty:3,    unit:'bottle',minStock:2,   cost:8.00,  reorderQty:6    },
  'Slip Solution':    { qty:280,  unit:'ml',   minStock:50,   cost:0.03,  reorderQty:300  },
  'IPA Wipes':        { qty:85,   unit:'wipe', minStock:30,   cost:0.08,  reorderQty:200  },
  'Gel-X Tips (set)': { qty:14,   unit:'set',  minStock:5,    cost:4.00,  reorderQty:20   },
  'Nail Glue':        { qty:18,   unit:'ml',   minStock:5,    cost:0.50,  reorderQty:20   },
  'Foot Soak Salts':  { qty:800,  unit:'g',    minStock:200,  cost:0.01,  reorderQty:1000 },
  'Cuticle Remover':  { qty:200,  unit:'ml',   minStock:50,   cost:0.04,  reorderQty:300  },
  'Exfoliant Scrub':  { qty:400,  unit:'g',    minStock:100,  cost:0.02,  reorderQty:500  },
  'Mask':             { qty:350,  unit:'g',    minStock:80,   cost:0.02,  reorderQty:500  },
  'Nail Art Brushes': { qty:12,   unit:'set',  minStock:4,    cost:3.00,  reorderQty:10   },
  'Nail Art Polish':  { qty:28,   unit:'bottle',minStock:6,   cost:3.00,  reorderQty:20   },
  'Rhinestones':      { qty:420,  unit:'pc',   minStock:100,  cost:0.05,  reorderQty:500  },
  'Foil':             { qty:15,   unit:'sheet',minStock:5,    cost:0.50,  reorderQty:20   },
  'Paraffin Wax':     { qty:1200, unit:'g',    minStock:300,  cost:0.01,  reorderQty:2000 },
  'Paraffin Bags':    { qty:35,   unit:'bag',  minStock:10,   cost:0.25,  reorderQty:50   },
  'Chrome Powder (pinch)':{ qty:22, unit:'pc', minStock:5,    cost:1.50,  reorderQty:20   },
  'Pump Dispenser':   { qty:6,    unit:'pc',   minStock:2,    cost:2.00,  reorderQty:6    },
};

/* ─────────────────────────────────────────
   STUDENTS
───────────────────────────────────────── */
const STUDENTS = [
  { id:'STU-001', name:'Maya Okonkwo',   first:'Maya',    pin:'1234', photo:'M',
    skills:[1,2,3], cohort:'Sep 2026', wallet:342.50,
    stats:{ servicesTotal:47, servicesToday:2, ratingAvg:4.8, ratingCount:44,
            helpRequests:3, helpToday:0, lastServiceEnd:null, skipped:false,
            commissionTotal:628.40, efficiency:0.91 },
    performance:{ theory:88, technique:92, clinic:94, overall:92 } },
  { id:'STU-002', name:'Jordyn Rivera',  first:'Jordyn',  pin:'2345', photo:'J',
    skills:[1,2], cohort:'Sep 2026', wallet:215.00,
    stats:{ servicesTotal:38, servicesToday:3, ratingAvg:4.6, ratingCount:35,
            helpRequests:8, helpToday:1, lastServiceEnd:Date.now()-25*60000, skipped:false,
            commissionTotal:498.20, efficiency:0.84 },
    performance:{ theory:82, technique:85, clinic:88, overall:85 } },
  { id:'STU-003', name:'Tara Mensah',    first:'Tara',    pin:'3456', photo:'T',
    skills:[1,2,3], cohort:'Sep 2026', wallet:389.75,
    stats:{ servicesTotal:52, servicesToday:2, ratingAvg:4.9, ratingCount:50,
            helpRequests:1, helpToday:0, lastServiceEnd:Date.now()-45*60000, skipped:false,
            commissionTotal:714.80, efficiency:0.96 },
    performance:{ theory:94, technique:96, clinic:97, overall:96 } },
  { id:'STU-004', name:'Camille Dubois', first:'Camille', pin:'4567', photo:'C',
    skills:[1,2,3], cohort:'Jan 2027', wallet:128.25,
    stats:{ servicesTotal:22, servicesToday:1, ratingAvg:4.7, ratingCount:20,
            helpRequests:5, helpToday:0, lastServiceEnd:Date.now()-70*60000, skipped:true,
            commissionTotal:287.50, efficiency:0.88 },
    performance:{ theory:78, technique:82, clinic:85, overall:82 } },
  { id:'STU-005', name:'Aaliyah Torres', first:'Aaliyah', pin:'5678', photo:'A',
    skills:[1,2], cohort:'Sep 2026', wallet:176.50,
    stats:{ servicesTotal:31, servicesToday:2, ratingAvg:4.5, ratingCount:28,
            helpRequests:6, helpToday:1, lastServiceEnd:Date.now()-15*60000, skipped:false,
            commissionTotal:392.00, efficiency:0.82 },
    performance:{ theory:80, technique:84, clinic:82, overall:82 } },
];

/* ─────────────────────────────────────────
   QUEUE & ACTIVE SERVICES STATE
───────────────────────────────────────── */
let QUEUE = [
  { id:'Q001', guest:'Serena Adeyemi',  phone:'555-0101', service:'s2', addons:['s10'],
    requestedStudent:null, requestType:null,
    arrivedAt:Date.now()-22*60000, source:'walkin',  status:'waiting', priority:0 },
  { id:'Q002', guest:'Priya Nair',      phone:'555-0133', service:'s5', addons:[],
    requestedStudent:'STU-003', requestType:'soft',
    arrivedAt:Date.now()-18*60000, source:'walkin',  status:'waiting', priority:0 },
  { id:'Q003', guest:'Rachel Kim',      phone:'555-0188', service:'s3', addons:['s9'],
    requestedStudent:null, requestType:null,
    arrivedAt:Date.now()-10*60000, source:'booking', status:'waiting', priority:0 },
  { id:'Q004', guest:'Destiny Morgan',  phone:'555-0177', service:'s1', addons:['s8'],
    requestedStudent:'STU-001', requestType:'soft',
    arrivedAt:Date.now()-5*60000,  source:'walkin',  status:'waiting', priority:0 },
];

let ACTIVE_SERVICES = [
  { id:'SVC-001', guest:'Camille B.',    studentId:'STU-001', serviceId:'s2', addons:['s6'],
    startedAt:Date.now()-28*60000, estimatedEnd:Date.now()+32*60000,
    status:'active', helpRequested:false, notes:'',
    checklistDone:{ prep:true, consultation:true, service:false, cleanup:false } },
  { id:'SVC-002', guest:'Jasmine T.',    studentId:'STU-003', serviceId:'s4', addons:[],
    startedAt:Date.now()-18*60000, estimatedEnd:Date.now()+32*60000,
    status:'active', helpRequested:false, notes:'',
    checklistDone:{ prep:true, consultation:true, service:false, cleanup:false } },
  { id:'SVC-003', guest:'Naomi W.',      studentId:'STU-002', serviceId:'s1', addons:['s8'],
    startedAt:Date.now()-35*60000, estimatedEnd:Date.now()+20*60000,
    status:'active', helpRequested:true, notes:'Gel lamp not working',
    checklistDone:{ prep:true, consultation:true, service:true, cleanup:false } },
];

let COMPLETED_TODAY = [];
let HELP_ALERTS = [
  { studentId:'STU-002', message:'Gel lamp not working', time:Date.now()-4*60000, resolved:false }
];

/* ─────────────────────────────────────────
   TURN ALGORITHM ENGINE
───────────────────────────────────────── */
const TurnEngine = {
  /**
   * Score a student for the next assignment.
   * Lower score = higher priority.
   */
  scoreStudent(student, queueItem) {
    const s = student.stats;
    const now = Date.now();
    let score = 0;

    // 1. Waiting time reward — longer wait = lower score
    const minsWaiting = s.lastServiceEnd
      ? (now - s.lastServiceEnd) / 60000
      : 999;
    score -= Math.min(minsWaiting, 120) * 0.40;

    // 2. Services today penalty — overloaded students score higher
    score += s.servicesToday * 2.5;

    // 3. Help requests today penalty — struggling students score higher
    score += s.helpToday * 1.8;

    // 4. Performance bonus — high performers score lower (rewarded)
    score -= (student.performance.overall / 100) * 1.2;

    // 5. Was skipped? Strong priority boost
    if(s.skipped) score -= 3.0;

    // 6. Requested student match bonus
    if(queueItem && queueItem.requestedStudent === student.id) {
      if(queueItem.requestType === 'soft') score -= 2.0;
      if(queueItem.requestType === 'hard') score -= 5.0;
    }

    // 7. Qualification check — must be able to do the service
    if(queueItem) {
      const svc = SERVICES.find(s=>s.id===queueItem.service);
      if(svc && !student.skills.includes(svc.skillLevel)) score += 999; // disqualify
    }

    return score;
  },

  /**
   * Get sorted list of eligible students for a queue item.
   */
  rankStudentsFor(queueItem) {
    const available = STUDENTS.filter(stu => {
      // Must not be in an active service
      return !ACTIVE_SERVICES.find(svc => svc.studentId === stu.id && svc.status === 'active');
    });

    return available
      .map(stu => ({ student:stu, score:this.scoreStudent(stu, queueItem) }))
      .filter(x => x.score < 500) // disqualified students have score >= 999
      .sort((a,b) => a.score - b.score);
  },

  /**
   * Auto-assign the next queue item.
   * Returns { student, queueItem } or null.
   */
  assignNext() {
    const nextItem = QUEUE.find(q => q.status === 'waiting');
    if(!nextItem) return null;

    // Check for hard request first
    if(nextItem.requestedStudent && nextItem.requestType === 'hard') {
      const requested = STUDENTS.find(s=>s.id===nextItem.requestedStudent);
      const isAvailable = requested && !ACTIVE_SERVICES.find(svc=>svc.studentId===requested.id&&svc.status==='active');
      if(isAvailable) {
        return { student:requested, queueItem:nextItem };
      }
      // Hard request but student unavailable — keep in queue
      return null;
    }

    const ranked = this.rankStudentsFor(nextItem);
    if(!ranked.length) return null;

    return { student:ranked[0].student, queueItem:nextItem };
  },

  /**
   * Actually assign — updates state.
   */
  executeAssignment(studentId, queueItemId) {
    const student   = STUDENTS.find(s=>s.id===studentId);
    const queueItem = QUEUE.find(q=>q.id===queueItemId);
    if(!student||!queueItem) return null;

    const svc = SERVICES.find(s=>s.id===queueItem.service);
    const now = Date.now();

    const newService = {
      id: 'SVC-' + Math.random().toString(36).substr(2,4).toUpperCase(),
      guest: queueItem.guest,
      studentId, serviceId: queueItem.service,
      addons: queueItem.addons||[],
      startedAt: now,
      estimatedEnd: now + (svc.duration * 60000),
      status: 'active',
      helpRequested: false, notes: '',
      checklistDone: { prep:false, consultation:false, service:false, cleanup:false }
    };

    ACTIVE_SERVICES.push(newService);
    queueItem.status = 'assigned';
    student.stats.lastServiceEnd = null; // currently serving
    student.stats.skipped = false;

    // Boost skipped students who weren't picked this round
    STUDENTS.forEach(s => {
      if(s.id !== studentId && this.rankStudentsFor(queueItem).find(r=>r.student.id===s.id)) {
        s.stats.skipped = true;
      }
    });

    return newService;
  },

  /**
   * Complete a service — triggers all downstream effects.
   */
  completeService(serviceId, rating) {
    const svc = ACTIVE_SERVICES.find(s=>s.id===serviceId);
    if(!svc) return;

    const student = STUDENTS.find(s=>s.id===svc.studentId);
    const service = SERVICES.find(s=>s.id===svc.serviceId);
    if(!student||!service) return;

    const duration = (Date.now() - svc.startedAt) / 60000;
    const efficiency = Math.min(1.2, service.duration / Math.max(duration, 1));
    const commission = service.price * service.commission;
    let bonus = 0;
    if(rating >= 5)  bonus += 2.00;
    if(rating >= 4.8) bonus += 1.00;
    if(efficiency >= 1.0) bonus += 1.50;

    // Update student
    student.wallet += commission + bonus;
    student.stats.servicesTotal++;
    student.stats.servicesToday++;
    student.stats.commissionTotal += commission + bonus;
    student.stats.lastServiceEnd = Date.now();
    student.stats.skipped = false;
    if(rating) {
      const prev = student.stats.ratingAvg * student.stats.ratingCount;
      student.stats.ratingCount++;
      student.stats.ratingAvg = (prev + rating) / student.stats.ratingCount;
    }

    // Deduct inventory
    this.deductInventory(service.recipe);
    svc.addons.forEach(addonId => {
      const addon = SERVICES.find(s=>s.id===addonId);
      if(addon) this.deductInventory(addon.recipe);
    });

    // Archive
    svc.status = 'complete';
    svc.completedAt = Date.now();
    svc.rating = rating;
    svc.commission = commission + bonus;
    COMPLETED_TODAY.push({...svc});
    ACTIVE_SERVICES = ACTIVE_SERVICES.filter(s=>s.id!==serviceId);

    return { commission: commission + bonus, bonus, rating };
  },

  /**
   * Deduct inventory for a recipe.
   */
  deductInventory(recipe) {
    Object.entries(recipe).forEach(([item, qty]) => {
      if(INVENTORY[item] && qty > 0) {
        INVENTORY[item].qty = Math.max(0, INVENTORY[item].qty - qty);
      }
    });
  },

  /**
   * Get low-stock alerts.
   */
  getLowStockAlerts() {
    return Object.entries(INVENTORY)
      .filter(([,v]) => v.qty <= v.minStock)
      .map(([name, v]) => ({ name, ...v, pct: v.qty/v.minStock }));
  },

  /**
   * Estimate wait time for a queue position.
   */
  estimateWait(queuePosition) {
    const avgService = 55; // minutes
    const available = STUDENTS.filter(s =>
      !ACTIVE_SERVICES.find(svc=>svc.studentId===s.id&&svc.status==='active')
    ).length;
    if(available > 0 && queuePosition === 0) return 5;
    const capacityFactor = Math.max(1, Math.ceil(queuePosition / Math.max(available, 1)));
    return Math.round(avgService * capacityFactor * 0.7);
  }
};

/* ─────────────────────────────────────────
   MERCH STORE CATALOGUE
───────────────────────────────────────── */
const STORE_PRODUCTS = [
  // Tools
  { id:'P001', category:'Tools', name:'Professional Nail File Set', price:24.99, studentPrice:18.99, stock:15, img:'◈', tags:['manicure','pedicure'] },
  { id:'P002', category:'Tools', name:'Cuticle Pusher + Cutter Kit', price:34.99, studentPrice:26.99, stock:8, img:'◇', tags:['manicure'] },
  { id:'P003', category:'Tools', name:'Nail Art Brush Collection (12pc)', price:42.99, studentPrice:32.99, stock:12, img:'◉', tags:['nail art'] },
  { id:'P004', category:'Tools', name:'Gel Lamp 48W UV/LED', price:89.99, studentPrice:69.99, stock:4, img:'◈', tags:['gel'] },
  { id:'P005', category:'Tools', name:'Electric Nail Drill Pro', price:149.99, studentPrice:119.99, stock:3, img:'◇', tags:['gel','extensions'] },
  // Supplies
  { id:'P006', category:'Supplies', name:'Gel-X Tip Collection Full Kit', price:65.99, studentPrice:49.99, stock:9, img:'◉', tags:['extensions'] },
  { id:'P007', category:'Supplies', name:'Chrome Powder Set (8 colors)', price:38.99, studentPrice:28.99, stock:11, img:'◈', tags:['nail art'] },
  { id:'P008', category:'Supplies', name:'Nail Art Rhinestone Bundle', price:19.99, studentPrice:14.99, stock:22, img:'◇', tags:['nail art'] },
  { id:'P009', category:'Supplies', name:'Gel Polish Starter Set (12 colors)', price:79.99, studentPrice:59.99, stock:6, img:'◉', tags:['gel'] },
  { id:'P010', category:'Supplies', name:'Cuticle Oil — 30ml Pro', price:12.99, studentPrice:9.99, stock:30, img:'◈', tags:['manicure','pedicure'] },
  // Kits
  { id:'P011', category:'Kits', name:'Atelier Onyx Starter Kit', price:189.99, studentPrice:149.99, stock:5, img:'◇', tags:['starter','all'] },
  { id:'P012', category:'Kits', name:'Gel Specialist Kit', price:249.99, studentPrice:199.99, stock:3, img:'◉', tags:['gel','extensions'] },
  // Apparel
  { id:'P013', category:'Apparel', name:'AO Academy Apron — Black', price:45.00, studentPrice:35.00, stock:18, img:'◈', tags:['apparel'] },
  { id:'P014', category:'Apparel', name:'AO Tote Bag', price:28.00, studentPrice:22.00, stock:25, img:'◇', tags:['apparel'] },
  { id:'P015', category:'Apparel', name:'AO Embroidered Cap', price:32.00, studentPrice:25.00, stock:14, img:'◉', tags:['apparel'] },
];

/* ─────────────────────────────────────────
   UTILITY FUNCTIONS
───────────────────────────────────────── */
const Utils = {
  fmtMoney: v => '$' + v.toFixed(2),
  fmtTime: d => new Date(d).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),
  fmtDur: ms => {
    const m = Math.floor(ms/60000);
    return m >= 60 ? `${Math.floor(m/60)}h ${m%60}m` : `${m}m`;
  },
  fmtDurSecs: s => `${Math.floor(s/3600)}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,
  stars: n => '★'.repeat(Math.round(n)) + '☆'.repeat(5-Math.round(n)),
  getService: id => SERVICES.find(s=>s.id===id),
  getStudent: id => STUDENTS.find(s=>s.id===id),
  getActiveService: studentId => ACTIVE_SERVICES.find(s=>s.studentId===studentId&&s.status==='active'),
  waitMinutes: q => Math.round((Date.now()-q.arrivedAt)/60000),
  serviceName: id => { const s=SERVICES.find(x=>x.id===id); return s?s.name:'—'; },
};

// Export for use in all clinic screens
if(typeof module!=='undefined') module.exports={DESIGN,SERVICES,STUDENTS,QUEUE,ACTIVE_SERVICES,COMPLETED_TODAY,HELP_ALERTS,INVENTORY,STORE_PRODUCTS,TurnEngine,Utils};
