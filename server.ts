import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { isBloodCompatible, calculatePriorityScore, calculateMatchScore, MatchingEngine } from "./src/lib/algorithms.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock database (in-memory for this simulation)
  const db = {
    donors: [
      { id: '1', name: 'Rajesh Kumar', bloodGroup: 'A+', location: 'Delhi', organs: ['Kidney'], isVerified: true, isAvailable: true, hlaProfile: 'A1,A2,B8,B44,DR3,DR4', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      { id: '2', name: 'Priya Sharma', bloodGroup: 'O+', location: 'Mumbai', organs: ['Liver'], isVerified: true, isAvailable: true, hlaProfile: 'A3,A24,B7,B35,DR1,DR15', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
      { id: '3', name: 'Amit Patel', bloodGroup: 'B+', location: 'Ahmedabad', organs: ['Kidney', 'Heart'], isVerified: false, isAvailable: true, hlaProfile: 'A2,A11,B18,B51,DR4,DR11', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      { id: '4', name: 'Sunita Gupta', bloodGroup: 'A+', location: 'Bangalore', organs: ['Lung'], isVerified: false, isAvailable: true, hlaProfile: 'A1,A3,B8,B7,DR3,DR15', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { id: '5', name: 'Vikram Singh', bloodGroup: 'A+', location: 'Delhi', organs: ['Kidney'], isVerified: true, isAvailable: true, hlaProfile: 'A1,A2,B8,B44,DR3,DR4', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    recipients: [
      { id: 'r1', name: 'Anjali Verma', bloodGroup: 'A+', location: 'Delhi', organNeeded: 'Kidney', urgency: 8, waitingSince: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), matched: false, hlaProfile: 'A1,A2,B8,B44,DR3,DR4', isVerified: true, createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), contactedDonors: [] },
      { id: 'r2', name: 'Rahul Reddy', bloodGroup: 'B-', location: 'Hyderabad', organNeeded: 'Liver', urgency: 5, waitingSince: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), matched: false, hlaProfile: 'A2,A24,B18,B35,DR4,DR1', isVerified: false, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), contactedDonors: [] },
    ],
    matches: [],
    records: [
      { id: 'rec1', patient: 'Anjali Verma', type: 'Eligibility Check', status: 'Passed', date: '2024-03-20', hospital: 'City General', details: 'No contraindications found for kidney transplant. Patient is in stable condition and ready for the procedure.', reportUrl: 'https://simulated-storage.com/reports/rec1.pdf' },
      { id: 'rec2', patient: 'Rajesh Kumar', type: 'Donor Screening', status: 'Verified', date: '2024-03-18', hospital: 'St. Mary\'s', details: 'All viral markers negative. Organ health: Excellent. HLA profile confirmed.', reportUrl: 'https://simulated-storage.com/reports/rec2.pdf' },
      { id: 'rec3', patient: 'Rahul Reddy', type: 'Blood Analysis', status: 'Warning', date: '2024-03-15', hospital: 'University Medical', details: 'High creatinine levels detected. Further testing required to confirm eligibility.', reportUrl: 'https://simulated-storage.com/reports/rec3.pdf' },
      { id: 'rec4', patient: 'Suresh Raina', type: 'Transplant Success', status: 'Completed', date: '2024-01-12', hospital: 'Apollo Hospital', details: 'Successful Kidney transplant completed. Patient discharged after 14 days of observation. No signs of rejection.', reportUrl: 'https://simulated-storage.com/reports/rec4.pdf' },
      { id: 'rec5', patient: 'Meena Kumari', type: 'Transplant Success', status: 'Completed', date: '2023-11-05', hospital: 'Max Healthcare', details: 'Liver transplant successful. Normal liver function restored. Patient on immunosuppressants.', reportUrl: 'https://simulated-storage.com/reports/rec5.pdf' },
      { id: 'rec6', patient: 'Anjali Verma', type: 'Transplant Success', status: 'Completed', date: '2024-03-22', hospital: 'City General', details: 'Kidney transplant successfully completed. Immediate graft function observed.', reportUrl: 'https://simulated-storage.com/reports/rec6.pdf' },
    ],
    alerts: [],
    historicalDemand: [
      { month: 'Oct 2023', demand: 45, supply: 30, shortage: 15 },
      { month: 'Nov 2023', demand: 52, supply: 32, shortage: 20 },
      { month: 'Dec 2023', demand: 48, supply: 35, shortage: 13 },
      { month: 'Jan 2024', demand: 60, supply: 38, shortage: 22 },
      { month: 'Feb 2024', demand: 65, supply: 40, shortage: 25 },
      { month: 'Mar 2024', demand: 72, supply: 42, shortage: 30 },
    ]
  };

  const matchingEngine = new MatchingEngine(db.donors, db.recipients);

  // WebSocket Setup
  let wss: WebSocketServer;
  const broadcast = (data: any) => {
    if (!wss) return;
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/stats", (req, res) => {
    const organStats = ['Kidney', 'Liver', 'Heart', 'Lung', 'Pancreas'].map(organ => ({
      name: organ,
      donors: db.donors.filter(d => d.organs.includes(organ)).length,
      recipients: db.recipients.filter(r => r.organNeeded === organ).length
    }));

    const bloodStats = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'].map(bg => ({
      name: bg,
      value: db.donors.filter(d => d.bloodGroup === bg).length + db.recipients.filter(r => r.bloodGroup === bg).length
    })).filter(s => s.value > 0);

    res.json({
      totalDonors: db.donors.length,
      activeRequests: db.recipients.filter(r => !r.matched).length,
      matchesFound: db.matches.length,
      successfulTransplants: db.records.filter(r => r.status === 'Completed').length,
      efficiency: 94,
      organStats,
      bloodStats
    });
  });

  app.get("/api/records", (req, res) => {
    const { patient } = req.query;
    if (patient) {
      const filtered = db.records.filter(r => r.patient.toLowerCase().includes((patient as string).toLowerCase()));
      return res.json(filtered);
    }
    res.json(db.records);
  });

  app.post("/api/matches/initiate", (req, res) => {
    const { recipientId, donorId, recipientName, donorName, organ } = req.body;
    
    const recipient = db.recipients.find(r => r.id === recipientId);
    if (recipient) {
      if (!recipient.contactedDonors) recipient.contactedDonors = [];
      if (!recipient.contactedDonors.includes(donorId)) {
        recipient.contactedDonors.push(donorId);
      }
    }

    const newRecord = {
      id: `rec-${Math.random().toString(36).substr(2, 5)}`,
      patient: recipientName,
      type: 'Contact Initiated',
      status: 'In Progress',
      date: new Date().toISOString().split('T')[0],
      details: `Transplant coordination started between recipient ${recipientName} and donor ${donorName} for ${organ}.`
    };
    
    db.records.unshift(newRecord);
    
    broadcast({
      type: 'CONTACT_INITIATED',
      message: `Coordination started: ${recipientName} ↔ ${donorName} (${organ})`,
      data: { recipientId, donorId }
    });

    res.status(201).json({ status: 'ok', record: newRecord });
  });

  app.get("/api/donors", (req, res) => {
    res.json(db.donors);
  });

  app.get("/api/donors/:id", (req, res) => {
    const donor = db.donors.find(d => d.id === req.params.id);
    if (!donor) return res.status(404).json({ error: "Donor not found" });
    res.json(donor);
  });

  app.post("/api/donors", (req, res) => {
    const donor = { 
      ...req.body, 
      id: Math.random().toString(36).substr(2, 9), 
      isVerified: false, 
      isAvailable: true,
      hlaProfile: req.body.hlaProfile || 'A1,A2,B8,B44,DR3,DR4', // Default if missing
      createdAt: new Date().toISOString()
    };
    db.donors.push(donor);
    matchingEngine.addDonor(donor);
    
    broadcast({
      type: 'NEW_DONOR',
      message: `New donor registered: ${donor.name} (${donor.bloodGroup}). Awaiting verification.`,
      data: donor
    });

    res.status(201).json(donor);
  });

  app.patch("/api/donors/:id/verify", (req, res) => {
    const { isVerified } = req.body;
    const donor = db.donors.find(d => d.id === req.params.id);
    if (!donor) return res.status(404).json({ error: "Donor not found" });
    
    donor.isVerified = isVerified;
    matchingEngine.addDonor(donor); // Re-add to update indices if verified
    
    broadcast({
      type: 'DONOR_VERIFIED',
      message: `Donor ${donor.name} has been ${isVerified ? 'verified' : 'unverified'}.`,
      data: donor
    });

    // If verified, trigger matching using the engine
    if (isVerified) {
      const matches = matchingEngine.findMatchesForDonor(donor);
      matches.forEach(({ recipient, score, reasons }) => {
        broadcast({
          type: 'MATCH_FOUND',
          message: `High-priority match: ${recipient.name} ↔ ${donor.name} (${recipient.organNeeded})`,
          data: {
            recipientId: recipient.id,
            recipientName: recipient.name,
            donorName: donor.name,
            organ: recipient.organNeeded,
            score,
            reasons
          }
        });
      });
    }

    res.json(donor);
  });

  app.get("/api/recipients", (req, res) => {
    res.json(db.recipients);
  });

  app.get("/api/recipients/:id", (req, res) => {
    const recipient = db.recipients.find(r => r.id === req.params.id);
    if (!recipient) return res.status(404).json({ error: "Recipient not found" });
    res.json(recipient);
  });

  app.post("/api/recipients", (req, res) => {
    const recipient = { 
      ...req.body, 
      id: Math.random().toString(36).substr(2, 9), 
      waitingSince: new Date().toISOString(), 
      matched: false,
      isVerified: false,
      hlaProfile: req.body.hlaProfile || 'A1,A2,B8,B44,DR3,DR4',
      createdAt: new Date().toISOString()
    };
    db.recipients.push(recipient);
    matchingEngine.addRecipient(recipient);
    
    broadcast({
      type: 'NEW_RECIPIENT',
      message: `New recipient ${recipient.name} needs ${recipient.organNeeded}. Awaiting verification.`,
      data: recipient
    });

    res.status(201).json(recipient);
  });

  app.patch("/api/recipients/:id/verify", (req, res) => {
    const { isVerified } = req.body;
    const recipient = db.recipients.find(r => r.id === req.params.id);
    if (!recipient) return res.status(404).json({ error: "Recipient not found" });
    
    recipient.isVerified = isVerified;
    matchingEngine.addRecipient(recipient); // Re-add to update indices if verified
    
    broadcast({
      type: 'RECIPIENT_VERIFIED',
      message: `Recipient ${recipient.name} has been ${isVerified ? 'verified' : 'unverified'}.`,
      data: recipient
    });

    // If verified, trigger matching using the engine
    if (isVerified) {
      const matches = matchingEngine.findMatchesForRecipient(recipient);
      matches.forEach(({ donor, score, reasons }) => {
        broadcast({
          type: 'MATCH_FOUND',
          message: `Immediate match found: ${recipient.name} ↔ ${donor.name} (${recipient.organNeeded})`,
          data: {
            recipientId: recipient.id,
            recipientName: recipient.name,
            donorName: donor.name,
            organ: recipient.organNeeded,
            score,
            reasons
          }
        });
      });
    }

    res.json(recipient);
  });

  app.post("/api/matches/notify", (req, res) => {
    const { recipientName, donorName, organ, score } = req.body;
    broadcast({
      type: 'MATCH_FOUND',
      message: `Match Found! ${recipientName} matched with ${donorName} for ${organ} (Score: ${score})`,
      data: { ...req.body }
    });
    res.json({ status: 'ok' });
  });

  app.get("/api/matches/:recipientId", (req, res) => {
    const recipient = db.recipients.find(r => r.id === req.params.recipientId);
    if (!recipient) return res.status(404).json({ error: "Recipient not found" });

    // Use engine to find matches
    const scoredMatches = matchingEngine.findMatchesForRecipient(recipient);

    // Add contacted status
    const matchesWithStatus = scoredMatches.map(m => ({
      ...m,
      isContacted: recipient.contactedDonors?.includes(m.donor.id) || false
    }));

    res.json(matchesWithStatus);
  });

  app.post("/api/upload-verification", (req, res) => {
    // Simulated upload
    res.json({ 
      status: 'ok', 
      url: `https://simulated-storage.com/docs/${Math.random().toString(36).substr(2, 9)}.pdf`,
      timestamp: new Date().toISOString()
    });
  });

  app.get("/api/analytics", (req, res) => {
    // Simple prediction logic: linear growth based on last 3 months
    const history = db.historicalDemand;
    const lastThree = history.slice(-3);
    const avgGrowth = (lastThree[2].demand - lastThree[0].demand) / 2;
    
    const predictions = [
      { month: 'Apr 2024', predictedDemand: Math.round(history[history.length-1].demand + avgGrowth) },
      { month: 'May 2024', predictedDemand: Math.round(history[history.length-1].demand + avgGrowth * 2) },
      { month: 'Jun 2024', predictedDemand: Math.round(history[history.length-1].demand + avgGrowth * 3) },
    ];

    const regionalDemand = [
      { region: 'Delhi NCR', demand: 28, trend: 'up' },
      { region: 'Mumbai', demand: 22, trend: 'stable' },
      { region: 'Bangalore', demand: 15, trend: 'up' },
      { region: 'Ahmedabad', demand: 12, trend: 'down' },
      { region: 'Hyderabad', demand: 18, trend: 'up' },
    ];

    res.json({
      history,
      predictions,
      regionalDemand,
      summary: {
        currentShortage: 30,
        projectedShortage: 45,
        criticalOrgan: 'Kidney'
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  wss = new WebSocketServer({ server });
  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');
    ws.send(JSON.stringify({ type: 'CONNECTED', message: 'Connected to LifeLink Real-time Alert System' }));
  });
}

startServer();
