"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Bell,
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  Trash2,
  Plus,
  Mail,
  Zap,
} from "lucide-react";
import {
  getLeads,
  updateLead,
  deleteLead,
  createLead,
  getInquiries,
  createInquiry,
  deleteInquiry,
  updateInquiry,
  getAutomationRules,
  createAutomationRule,
  deleteAutomationRule,
  getStats,
} from "@/lib/api";

interface Lead {
  _id: string;
  name: string;
  service: string;
  budget: number;
  status: string;
  createdAt: string;
}

interface Inquiry {
  _id: string;
  name: string;
  service: string;
  budget: number;
  email: string;
  message: string;
  status: string;
  autoApprovalRuleApplied: boolean;
  createdAt: string;
}

interface AutomationRule {
  _id: string;
  name: string;
  description: string;
  enabled: boolean;
  minBudget: number;
  maxBudget: number;
  services: string[];
  action: string;
  followUpDays: number;
}

type Tab = "leads" | "inquiries" | "automation" | "stats";

export default function PremiumDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("leads");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([]);
  const [stats, setStats] = useState({
    totalLeads: 0,
    bookedLeads: 0,
    conversionRate: 0,
    totalInquiries: 0,
    convertedInquiries: 0,
    automatedBookings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);

  const [newLead, setNewLead] = useState({
    name: "",
    service: "",
    budget: "",
    status: "New",
  });

  const [newInquiry, setNewInquiry] = useState({
    name: "",
    service: "",
    budget: "",
    email: "",
    message: "",
    status: "New",
  });

  const [newRule, setNewRule] = useState({
    name: "",
    description: "",
    enabled: true,
    minBudget: "",
    maxBudget: "",
    services: "",
    action: "auto_approve",
    followUpDays: "1",
  });

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [leadsRes, inquiriesRes, rulesRes, statsRes] = await Promise.all([
        getLeads(),
        getInquiries(),
        getAutomationRules(),
        getStats(),
      ]);
      setLeads(leadsRes.data);
      setInquiries(inquiriesRes.data);
      setAutomationRules(rulesRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLead = async () => {
    if (!newLead.name || !newLead.service || !newLead.budget) {
      alert("Please fill all fields");
      return;
    }
    try {
      await createLead({
        ...newLead,
        budget: parseInt(newLead.budget),
      });
      setNewLead({ name: "", service: "", budget: "", status: "New" });
      setShowLeadForm(false);
      fetchAllData();
    } catch (error) {
      console.error("Error creating lead:", error);
    }
  };

  const handleAddInquiry = async () => {
    if (
      !newInquiry.name ||
      !newInquiry.service ||
      !newInquiry.budget ||
      !newInquiry.email
    ) {
      alert("Please fill all required fields");
      return;
    }
    try {
      await createInquiry({
        ...newInquiry,
        budget: parseInt(newInquiry.budget),
      });
      setNewInquiry({
        name: "",
        service: "",
        budget: "",
        email: "",
        message: "",
        status: "New",
      });
      setShowInquiryForm(false);
      fetchAllData();
    } catch (error) {
      console.error("Error creating inquiry:", error);
    }
  };

  const handleAddRule = async () => {
    if (!newRule.name || !newRule.action) {
      alert("Please fill required fields");
      return;
    }
    try {
      await createAutomationRule({
        name: newRule.name,
        description: newRule.description,
        enabled: newRule.enabled,
        minBudget: newRule.minBudget ? parseInt(newRule.minBudget) : null,
        maxBudget: newRule.maxBudget ? parseInt(newRule.maxBudget) : null,
        services: newRule.services
          ? newRule.services.split(",").map((s) => s.trim())
          : [],
        action: newRule.action,
        followUpDays: newRule.followUpDays ? parseInt(newRule.followUpDays) : 1,
      });
      setNewRule({
        name: "",
        description: "",
        enabled: true,
        minBudget: "",
        maxBudget: "",
        services: "",
        action: "auto_approve",
        followUpDays: "1",
      });
      setShowRuleForm(false);
      fetchAllData();
    } catch (error) {
      console.error("Error creating rule:", error);
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await deleteLead(id);
      fetchAllData();
    } catch (error) {
      console.error("Error deleting lead:", error);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiry(id);
      fetchAllData();
    } catch (error) {
      console.error("Error deleting inquiry:", error);
    }
  };

  const handleDeleteRule = async (id: string) => {
    try {
      await deleteAutomationRule(id);
      fetchAllData();
    } catch (error) {
      console.error("Error deleting rule:", error);
    }
  };

  const handleUpdateLead = async (id: string, newStatus: string) => {
    try {
      await updateLead(id, newStatus);
      fetchAllData();
    } catch (error) {
      console.error("Error updating lead:", error);
    }
  };

  const handleUpdateInquiry = async (id: string, data: any) => {
    try {
      await updateInquiry(id, data);
      fetchAllData();
    } catch (error) {
      console.error("Error updating inquiry:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6 grid grid-cols-5 gap-6">
      {/* Sidebar */}
      <div className="col-span-1 bg-gray-950 rounded-2xl p-5 shadow-xl flex flex-col justify-between h-fit sticky top-6">
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Zap className="text-yellow-400" /> AutoClient
          </h2>
          <ul className="space-y-4 text-sm">
            <li
              onClick={() => setActiveTab("leads")}
              className={`flex items-center gap-2 cursor-pointer p-2 rounded transition ${
                activeTab === "leads"
                  ? "text-blue-400 bg-gray-800"
                  : "text-gray-300 hover:text-blue-400"
              }`}
            >
              <LayoutDashboard size={18} /> Leads
            </li>
            <li
              onClick={() => setActiveTab("inquiries")}
              className={`flex items-center gap-2 cursor-pointer p-2 rounded transition ${
                activeTab === "inquiries"
                  ? "text-blue-400 bg-gray-800"
                  : "text-gray-300 hover:text-blue-400"
              }`}
            >
              <Mail size={18} /> Inquiries
            </li>
            <li
              onClick={() => setActiveTab("automation")}
              className={`flex items-center gap-2 cursor-pointer p-2 rounded transition ${
                activeTab === "automation"
                  ? "text-blue-400 bg-gray-800"
                  : "text-gray-300 hover:text-blue-400"
              }`}
            >
              <Zap size={18} /> Automation
            </li>
            <li
              onClick={() => setActiveTab("stats")}
              className={`flex items-center gap-2 cursor-pointer p-2 rounded transition ${
                activeTab === "stats"
                  ? "text-blue-400 bg-gray-800"
                  : "text-gray-300 hover:text-blue-400"
              }`}
            >
              <BarChart3 size={18} /> Stats
            </li>
            <li className="flex items-center gap-2 text-gray-300">
              <Settings size={18} /> Settings
            </li>
          </ul>
        </div>
        <div className="text-xs text-gray-500">v2.0 Automation</div>
      </div>

      {/* Main Content */}
      <div className="col-span-4 space-y-6">
        {/* Top Bar */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold">
            {activeTab === "leads"
              ? "Leads Management"
              : activeTab === "inquiries"
                ? "Client Inquiries"
                : activeTab === "automation"
                  ? "Automation Rules"
                  : "Dashboard Statistics"}
          </h1>
          <Bell className="cursor-pointer hover:text-blue-400 transition" />
        </div>

        {/* LEADS TAB */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            {/* Metrics */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Leads", value: stats.totalLeads },
                { label: "Booked", value: stats.bookedLeads },
                {
                  label: "Conversion Rate",
                  value: `${stats.conversionRate}%`,
                },
              ].map((item, i) => (
                <motion.div key={i} whileHover={{ scale: 1.05 }}>
                  <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-gray-400">{item.label}</p>
                      <h2 className="text-2xl font-bold">{item.value}</h2>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Add Lead Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setShowLeadForm(!showLeadForm)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition"
            >
              <Plus size={18} /> Add Lead
            </motion.button>

            {showLeadForm && (
              <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Create New Lead</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Name"
                      value={newLead.name}
                      onChange={(e) =>
                        setNewLead({ ...newLead, name: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <input
                      type="text"
                      placeholder="Service"
                      value={newLead.service}
                      onChange={(e) =>
                        setNewLead({ ...newLead, service: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <input
                      type="number"
                      placeholder="Budget"
                      value={newLead.budget}
                      onChange={(e) =>
                        setNewLead({ ...newLead, budget: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAddLead}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Save
                      </Button>
                      <Button
                        onClick={() => setShowLeadForm(false)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Leads Table */}
            <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">All Leads</h3>
                {loading ? (
                  <p className="text-gray-400">Loading leads...</p>
                ) : leads.length === 0 ? (
                  <p className="text-gray-400">No leads yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-700 text-gray-400">
                          <th className="pb-2">Name</th>
                          <th>Service</th>
                          <th>Budget</th>
                          <th>Status</th>
                          <th></th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {leads.map((lead) => (
                          <tr
                            key={lead._id}
                            className="border-b border-gray-800 hover:bg-gray-800/50"
                          >
                            <td className="py-3">{lead.name}</td>
                            <td>{lead.service}</td>
                            <td>₱{lead.budget.toLocaleString()}</td>
                            <td>
                              <span
                                className={`px-3 py-1 rounded-full text-xs ${
                                  lead.status === "Booked"
                                    ? "bg-green-600"
                                    : lead.status === "Qualified"
                                      ? "bg-yellow-600"
                                      : lead.status === "Done"
                                        ? "bg-purple-600"
                                        : "bg-blue-600"
                                }`}
                              >
                                {lead.status}
                              </span>
                            </td>
                            <td>
                              <select
                                value={lead.status}
                                onChange={(e) =>
                                  handleUpdateLead(lead._id, e.target.value)
                                }
                                className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white cursor-pointer"
                              >
                                <option>New</option>
                                <option>Qualified</option>
                                <option>Booked</option>
                                <option>Done</option>
                              </select>
                            </td>
                            <td>
                              <button
                                onClick={() => handleDeleteLead(lead._id)}
                                className="text-red-400 hover:text-red-600 transition"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            {/* Inquiry Metrics */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Inquiries", value: stats.totalInquiries },
                { label: "Converted", value: stats.convertedInquiries },
                {
                  label: "Auto-Approved",
                  value: stats.automatedBookings,
                },
              ].map((item, i) => (
                <motion.div key={i} whileHover={{ scale: 1.05 }}>
                  <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-gray-400">{item.label}</p>
                      <h2 className="text-2xl font-bold">{item.value}</h2>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Add Inquiry Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setShowInquiryForm(!showInquiryForm)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition"
            >
              <Plus size={18} /> New Inquiry
            </motion.button>

            {showInquiryForm && (
              <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">
                    Create New Inquiry
                  </h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Client Name"
                      value={newInquiry.name}
                      onChange={(e) =>
                        setNewInquiry({ ...newInquiry, name: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={newInquiry.email}
                      onChange={(e) =>
                        setNewInquiry({ ...newInquiry, email: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <input
                      type="text"
                      placeholder="Service"
                      value={newInquiry.service}
                      onChange={(e) =>
                        setNewInquiry({
                          ...newInquiry,
                          service: e.target.value,
                        })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <input
                      type="number"
                      placeholder="Budget"
                      value={newInquiry.budget}
                      onChange={(e) =>
                        setNewInquiry({ ...newInquiry, budget: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <textarea
                      placeholder="Message"
                      value={newInquiry.message}
                      onChange={(e) =>
                        setNewInquiry({
                          ...newInquiry,
                          message: e.target.value,
                        })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500 h-20"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAddInquiry}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Submit
                      </Button>
                      <Button
                        onClick={() => setShowInquiryForm(false)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Inquiries Table */}
            <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Client Inquiries</h3>
                {loading ? (
                  <p className="text-gray-400">Loading inquiries...</p>
                ) : inquiries.length === 0 ? (
                  <p className="text-gray-400">No inquiries yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-700 text-gray-400">
                          <th className="pb-2">Name</th>
                          <th>Email</th>
                          <th>Service</th>
                          <th>Budget</th>
                          <th>Status</th>
                          <th>Auto</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {inquiries.map((inquiry) => (
                          <tr
                            key={inquiry._id}
                            className="border-b border-gray-800 hover:bg-gray-800/50"
                          >
                            <td className="py-3">{inquiry.name}</td>
                            <td className="text-xs text-gray-400">
                              {inquiry.email}
                            </td>
                            <td>{inquiry.service}</td>
                            <td>₱{inquiry.budget.toLocaleString()}</td>
                            <td>
                              <span
                                className={`px-3 py-1 rounded-full text-xs ${
                                  inquiry.status === "Converted"
                                    ? "bg-green-600"
                                    : inquiry.status === "Pending"
                                      ? "bg-yellow-600"
                                      : inquiry.status === "Contacted"
                                        ? "bg-blue-600"
                                        : "bg-gray-600"
                                }`}
                              >
                                {inquiry.status}
                              </span>
                            </td>
                            <td>
                              {inquiry.autoApprovalRuleApplied ? (
                                <span className="text-green-400 text-xs">✓</span>
                              ) : (
                                <span className="text-gray-500 text-xs">-</span>
                              )}
                            </td>
                            <td>
                              <button
                                onClick={() => handleDeleteInquiry(inquiry._id)}
                                className="text-red-400 hover:text-red-600 transition"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* AUTOMATION TAB */}
        {activeTab === "automation" && (
          <div className="space-y-6">
            {/* Add Rule Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setShowRuleForm(!showRuleForm)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition"
            >
              <Plus size={18} /> New Rule
            </motion.button>

            {showRuleForm && (
              <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">
                    Create Automation Rule
                  </h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Rule Name"
                      value={newRule.name}
                      onChange={(e) =>
                        setNewRule({ ...newRule, name: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <textarea
                      placeholder="Description"
                      value={newRule.description}
                      onChange={(e) =>
                        setNewRule({
                          ...newRule,
                          description: e.target.value,
                        })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500 h-16"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="number"
                        placeholder="Min Budget (optional)"
                        value={newRule.minBudget}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            minBudget: e.target.value,
                          })
                        }
                        className="bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                      />
                      <input
                        type="number"
                        placeholder="Max Budget (optional)"
                        value={newRule.maxBudget}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            maxBudget: e.target.value,
                          })
                        }
                        className="bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Services (comma-separated, optional)"
                      value={newRule.services}
                      onChange={(e) =>
                        setNewRule({ ...newRule, services: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                    />
                    <select
                      value={newRule.action}
                      onChange={(e) =>
                        setNewRule({ ...newRule, action: e.target.value })
                      }
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white"
                    >
                      <option value="auto_approve">Auto Approve</option>
                      <option value="schedule_followup">
                        Schedule Follow-up
                      </option>
                    </select>
                    {newRule.action === "schedule_followup" && (
                      <input
                        type="number"
                        placeholder="Follow-up Days"
                        value={newRule.followUpDays}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            followUpDays: e.target.value,
                          })
                        }
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white placeholder-gray-500"
                      />
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={handleAddRule}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Create
                      </Button>
                      <Button
                        onClick={() => setShowRuleForm(false)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Automation Rules Table */}
            <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Automation Rules</h3>
                {loading ? (
                  <p className="text-gray-400">Loading rules...</p>
                ) : automationRules.length === 0 ? (
                  <p className="text-gray-400">
                    No automation rules. Create one to get started!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {automationRules.map((rule) => (
                      <div
                        key={rule._id}
                        className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex justify-between items-start"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-blue-400">
                            {rule.name}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1">
                            {rule.description}
                          </p>
                          <div className="text-xs text-gray-500 mt-2 space-y-1">
                            {rule.minBudget && (
                              <p>
                                Min Budget: ₱{rule.minBudget.toLocaleString()}
                              </p>
                            )}
                            {rule.maxBudget && (
                              <p>
                                Max Budget: ₱{rule.maxBudget.toLocaleString()}
                              </p>
                            )}
                            {rule.services.length > 0 && (
                              <p>Services: {rule.services.join(", ")}</p>
                            )}
                            <p>
                              Action:{" "}
                              <span className="text-yellow-400">
                                {rule.action === "auto_approve"
                                  ? "Auto Approve"
                                  : "Schedule Follow-up"}
                              </span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${
                              rule.enabled
                                ? "bg-green-600/20 text-green-400"
                                : "bg-gray-600/20 text-gray-400"
                            }`}
                          >
                            {rule.enabled ? "Active" : "Inactive"}
                          </span>
                          <button
                            onClick={() => handleDeleteRule(rule._id)}
                            className="text-red-400 hover:text-red-600 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* STATS TAB */}
        {activeTab === "stats" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: "Total Leads",
                  value: stats.totalLeads,
                  icon: "📊",
                },
                {
                  label: "Booked Leads",
                  value: stats.bookedLeads,
                  icon: "✅",
                },
                {
                  label: "Conversion Rate",
                  value: `${stats.conversionRate}%`,
                  icon: "📈",
                },
                {
                  label: "Total Inquiries",
                  value: stats.totalInquiries,
                  icon: "📧",
                },
                {
                  label: "Converted Inquiries",
                  value: stats.convertedInquiries,
                  icon: "🎯",
                },
                {
                  label: "Auto-Approved Bookings",
                  value: stats.automatedBookings,
                  icon: "🤖",
                },
              ].map((stat, i) => (
                <motion.div key={i} whileHover={{ scale: 1.05 }}>
                  <Card className="bg-gray-900 border border-gray-700 rounded-2xl shadow-lg">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-2">{stat.icon}</div>
                      <p className="text-sm text-gray-400">{stat.label}</p>
                      <h2 className="text-3xl font-bold text-blue-400 mt-2">
                        {stat.value}
                      </h2>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
