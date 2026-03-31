const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/autoclient").catch((err) => {
  console.error("MongoDB connection error:", err);
});

// Lead Schema
const leadSchema = new mongoose.Schema({
  name: String,
  service: String,
  budget: Number,
  status: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Inquiry Schema (NEW)
const inquirySchema = new mongoose.Schema({
  name: String,
  service: String,
  budget: Number,
  email: String,
  message: String,
  status: {
    type: String,
    enum: ["New", "Contacted", "Pending", "Converted", "Rejected"],
    default: "New",
  },
  followUpDate: Date,
  autoApprovalRuleApplied: Boolean,
  convertedToLeadId: mongoose.Schema.Types.ObjectId,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// AutomationRule Schema (NEW)
const automationRuleSchema = new mongoose.Schema({
  name: String,
  description: String,
  enabled: { type: Boolean, default: true },
  minBudget: Number,
  maxBudget: Number,
  services: [String],
  action: {
    type: String,
    enum: ["auto_approve", "auto_contact", "schedule_followup"],
    default: "auto_approve",
  },
  followUpDays: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Lead = mongoose.model("Lead", leadSchema);
const Inquiry = mongoose.model("Inquiry", inquirySchema);
const AutomationRule = mongoose.model("AutomationRule", automationRuleSchema);

// ============ LEADS ENDPOINTS ============

// GET ALL LEADS
app.get("/leads", async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE LEAD
app.post("/leads", async (req, res) => {
  try {
    const lead = new Lead(req.body);
    await lead.save();
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE LEAD STATUS
app.put("/leads/:id", async (req, res) => {
  try {
    const updated = await Lead.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE LEAD
app.delete("/leads/:id", async (req, res) => {
  try {
    const deleted = await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: "Lead deleted", deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ INQUIRY ENDPOINTS (NEW) ============

// GET ALL INQUIRIES
app.get("/inquiries", async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE INQUIRY
app.post("/inquiries", async (req, res) => {
  try {
    const inquiry = new Inquiry(req.body);
    await inquiry.save();

    // Check automation rules
    const rules = await AutomationRule.find({ enabled: true });
    for (const rule of rules) {
      if (
        (!rule.minBudget || inquiry.budget >= rule.minBudget) &&
        (!rule.maxBudget || inquiry.budget <= rule.maxBudget) &&
        (!rule.services.length || rule.services.includes(inquiry.service))
      ) {
        if (rule.action === "auto_approve") {
          inquiry.status = "Converted";
          inquiry.autoApprovalRuleApplied = true;

          // Auto-create Lead from Inquiry
          const newLead = new Lead({
            name: inquiry.name,
            service: inquiry.service,
            budget: inquiry.budget,
            status: "Booked",
          });
          await newLead.save();
          inquiry.convertedToLeadId = newLead._id;
        } else if (rule.action === "schedule_followup") {
          const followUpDate = new Date();
          followUpDate.setDate(
            followUpDate.getDate() + (rule.followUpDays || 1)
          );
          inquiry.followUpDate = followUpDate;
          inquiry.status = "Pending";
        }
      }
    }

    await inquiry.save();
    res.json(inquiry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE INQUIRY
app.put("/inquiries/:id", async (req, res) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE INQUIRY
app.delete("/inquiries/:id", async (req, res) => {
  try {
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ message: "Inquiry deleted", deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ AUTOMATION RULE ENDPOINTS (NEW) ============

// GET ALL AUTOMATION RULES
app.get("/automation-rules", async (req, res) => {
  try {
    const rules = await AutomationRule.find().sort({ createdAt: -1 });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE AUTOMATION RULE
app.post("/automation-rules", async (req, res) => {
  try {
    const rule = new AutomationRule(req.body);
    await rule.save();
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE AUTOMATION RULE
app.put("/automation-rules/:id", async (req, res) => {
  try {
    const updated = await AutomationRule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE AUTOMATION RULE
app.delete("/automation-rules/:id", async (req, res) => {
  try {
    const deleted = await AutomationRule.findByIdAndDelete(req.params.id);
    res.json({ message: "Rule deleted", deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ DASHBOARD STATS (NEW) ============

// GET DASHBOARD STATS
app.get("/stats", async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const bookedLeads = await Lead.countDocuments({ status: "Booked" });
    const totalInquiries = await Inquiry.countDocuments();
    const convertedInquiries = await Inquiry.countDocuments({
      status: "Converted",
    });

    res.json({
      totalLeads,
      bookedLeads,
      conversionRate:
        totalLeads > 0 ? Math.round((bookedLeads / totalLeads) * 100) : 0,
      totalInquiries,
      convertedInquiries,
      automatedBookings: await Inquiry.countDocuments({
        autoApprovalRuleApplied: true,
      }),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
