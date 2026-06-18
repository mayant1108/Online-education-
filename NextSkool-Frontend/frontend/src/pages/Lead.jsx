import React, { useEffect, useState, useCallback, useMemo, useContext, createContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPlus, FaSync, FaSearch, FaEdit, FaTrash, FaExclamationTriangle,
  FaUserPlus, FaUsers, FaChartLine, FaUserCheck, FaFilter, FaTimes,
  FaChevronLeft, FaChevronRight, FaEnvelope, FaPhone, FaGraduationCap,
  FaTag, FaMoneyBillWave, FaSpinner, FaCheckCircle, FaTimesCircle,
  FaInfoCircle, FaTrashAlt, FaPen, FaWindowClose, FaUser
} from "react-icons/fa";

// ---------- Toast Context (optional, but recommended) ----------
const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    if (duration > 0) {
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    }
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useMemo(() => ({
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur),
    info: (msg, dur) => addToast(msg, 'info', dur),
    warning: (msg, dur) => addToast(msg, 'warning', dur),
    remove: removeToast,
  }), [addToast, removeToast]);

  return (
    <ToastContext.Provider value={toast}>
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => {
            const icons = {
              success: <FaCheckCircle className="text-emerald-500" />,
              error: <FaTimesCircle className="text-rose-500" />,
              warning: <FaExclamationTriangle className="text-amber-500" />,
              info: <FaInfoCircle className="text-blue-500" />,
            };
            const bgColors = {
              success: 'bg-emerald-50 border-emerald-200',
              error: 'bg-rose-50 border-rose-200',
              warning: 'bg-amber-50 border-amber-200',
              info: 'bg-blue-50 border-blue-200',
            };
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 40, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: 'spring', damping: 20 }}
                className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border ${bgColors[t.type] || bgColors.info} backdrop-blur-sm bg-white/80`}
              >
                <div className="mt-0.5 flex-shrink-0">{icons[t.type] || icons.info}</div>
                <p className="text-sm text-slate-700 flex-1 leading-relaxed">{t.message}</p>
                <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-slate-600 transition p-0.5 -mt-0.5">
                  <FaTimes size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

// ---------- Main Lead Component ----------
const Lead = () => {
  const toast = useToast();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit state
  const [editingLead, setEditingLead] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Delete state
  const [deletingLead, setDeletingLead] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    courseInterested: '',
    source: '',
    status: 'New',
    notes: '',
    budget: '',
  });

  const ITEMS_PER_PAGE = 5;
  const API_BASE = 'http://localhost:5000/api/leads';

  // ---- Fetch Leads ----
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setLeads(list);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to connect to server.');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // ---- Form Handlers ----
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      courseInterested: '',
      source: '',
      status: 'New',
      notes: '',
      budget: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        budget: Number(formData.budget) || 0,
      };

      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to add lead');
      }

      await fetchLeads();
      resetForm();
      setShowForm(false);
      toast.success('Lead added successfully! 🎉');
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Could not add lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---- Edit Lead ----
  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({
      fullName: lead.fullName || '',
      email: lead.email || '',
      phone: lead.phone || '',
      courseInterested: lead.courseInterested || '',
      source: lead.source || '',
      status: lead.status || 'New',
      notes: lead.notes || '',
      budget: String(lead.budget || ''),
    });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingLead(null);
    resetForm();
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingLead?._id) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        budget: Number(formData.budget) || 0,
      };

      const res = await fetch(`${API_BASE}/${editingLead._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to update lead');
      }

      await fetchLeads();
      closeEditModal();
      toast.success('Lead updated successfully! ✨');
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Could not update lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---- Delete Lead ----
  const openDeleteConfirm = (lead) => {
    setDeletingLead(lead);
    setShowDeleteConfirm(true);
  };

  const closeDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    setDeletingLead(null);
  };

  const handleDelete = async () => {
    if (!deletingLead?._id) return;
    setIsDeleting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/${deletingLead._id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to delete lead');
      }

      await fetchLeads();
      closeDeleteConfirm();
      toast.success('Lead deleted successfully! 🗑️');
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Could not delete lead.');
    } finally {
      setIsDeleting(false);
    }
  };

  // ---- Filter & Search ----
  const filteredLeads = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();
    return leads.filter(lead => {
      const matchSearch =
        lead.fullName?.toLowerCase().includes(search) ||
        lead.email?.toLowerCase().includes(search) ||
        lead.courseInterested?.toLowerCase().includes(search) ||
        lead.source?.toLowerCase().includes(search) ||
        lead.phone?.includes(search);
      const matchStatus = filterStatus === 'all' || lead.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [leads, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredLeads.length / ITEMS_PER_PAGE);
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus]);

  // ---- Stats ----
  const stats = useMemo(() => {
    const total = leads.length;
    const newL = leads.filter(l => l.status === 'New').length;
    const contacted = leads.filter(l => l.status === 'Contacted').length;
    const converted = leads.filter(l => l.status === 'Converted').length;
    const lost = leads.filter(l => l.status === 'Lost').length;
    return { total, new: newL, contacted, converted, lost };
  }, [leads]);

  // ---- Status Badge ----
  const StatusBadge = ({ status }) => {
    const map = {
      New: 'bg-blue-50 text-blue-700 border-blue-200',
      Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
      Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Lost: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    const dotMap = {
      New: 'bg-blue-500',
      Contacted: 'bg-amber-500',
      Converted: 'bg-emerald-500',
      Lost: 'bg-rose-500',
    };
    const s = status || 'New';
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${map[s] || map.New}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotMap[s] || dotMap.New}`} />
        {s}
      </span>
    );
  };

  // ---- Render ----
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-3">
              <span className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-200">
                <FaUsers size={22} />
              </span>
              Lead Management
            </h1>
            <p className="text-slate-500 text-sm mt-1 flex items-center gap-2 ml-1">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              Track and manage your prospective students
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowForm(!showForm)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-indigo-200 ${showForm ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-indigo-300'}`}
            >
              <FaPlus /> {showForm ? 'Close Form' : 'New Lead'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={fetchLeads}
              disabled={loading}
              className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2.5 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-all disabled:opacity-50 text-sm font-medium text-slate-700"
            >
              <FaSync className={loading ? 'animate-spin' : ''} />
              Refresh
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, icon: FaUsers, color: 'indigo' },
            { label: 'New', value: stats.new, icon: FaUserPlus, color: 'blue' },
            { label: 'Contacted', value: stats.contacted, icon: FaUserCheck, color: 'amber' },
            { label: 'Converted', value: stats.converted, icon: FaChartLine, color: 'emerald' },
            { label: 'Lost', value: stats.lost, icon: FaTimesCircle, color: 'rose' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 border border-slate-100/60 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{stat.label}</p>
                  <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{stat.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl bg-${stat.color}-50 text-${stat.color}-500`}>
                  <stat.icon className="text-base" />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mb-6 p-4 bg-rose-50/80 backdrop-blur-sm border-l-4 border-rose-500 rounded-2xl flex items-start gap-3 text-rose-700 shadow-sm">
              <FaExclamationTriangle className="mt-0.5 text-rose-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-sm">Something went wrong</p>
                <p className="text-sm text-rose-600">{error}</p>
                {error.includes('Failed to fetch') && (
                  <p className="text-sm mt-1 text-rose-600 bg-rose-100/50 px-3 py-1 rounded-lg inline-block">
                    💡 Make sure backend is running at <code className="bg-rose-200 px-1.5 py-0.5 rounded">http://localhost:5000</code>
                  </p>
                )}
              </div>
              <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-600 p-1">
                <FaTimes />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Form */}
          <AnimatePresence>
            {showForm && (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="lg:col-span-4 bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-100/60 p-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-5">
                  <span className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-xl text-white shadow-md">
                    <FaUserPlus size={16} />
                  </span>
                  Add New Lead
                </h2>
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Full Name *</label>
                    <div className="relative">
                      <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={15} />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Email *</label>
                      <div className="relative">
                        <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                          placeholder="john@email.com"
                          required
                        />
                      </div>
                    </div>
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Phone</label>
                      <div className="relative">
                        <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                        <input
                          type="text"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Course</label>
                      <div className="relative">
                        <FaGraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                        <input
                          type="text"
                          name="courseInterested"
                          value={formData.courseInterested}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                          placeholder="Web Development"
                        />
                      </div>
                    </div>
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Source</label>
                      <div className="relative">
                        <FaTag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                        <input
                          type="text"
                          name="source"
                          value={formData.source}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                          placeholder="Google, Referral..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Budget (₹)</label>
                      <div className="relative">
                        <FaMoneyBillWave className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                        <input
                          type="number"
                          name="budget"
                          value={formData.budget}
                          onChange={handleChange}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm placeholder:text-slate-400"
                          placeholder="50000"
                          min="0"
                          step="1000"
                        />
                      </div>
                    </div>
                    <div className="group">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Converted">Converted</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Notes</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows="2"
                      className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all resize-none text-sm placeholder:text-slate-400"
                      placeholder="Any additional notes..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200/60 transition-all disabled:opacity-70 flex items-center justify-center gap-2 text-sm hover:shadow-indigo-300"
                  >
                    {isSubmitting ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <FaPlus /> Add Lead
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Lead Table */}
          <div className={`${showForm ? 'lg:col-span-8' : 'lg:col-span-12'} bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-100/60 p-6`}>
            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="bg-gradient-to-br from-indigo-500 to-purple-500 p-1.5 rounded-lg text-white shadow-md">
                  <FaSearch size={14} />
                </span>
                Leads <span className="text-sm font-normal text-slate-400">({filteredLeads.length})</span>
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[160px]">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input
                    type="text"
                    placeholder="Search leads..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 transition-all text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-50/80 border border-slate-200 rounded-xl px-2 py-1.5">
                  <FaFilter className="text-slate-400 ml-1" size={13} />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-transparent border-none focus:ring-0 text-sm text-slate-600 pr-6 outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="text-slate-400 hover:text-slate-600 p-1.5">
                    <FaTimes size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            {loading && leads.length === 0 ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3">
                    <div className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 bg-slate-200 rounded animate-pulse" />
                      <div className="h-3 w-1/4 bg-slate-200 rounded animate-pulse" />
                    </div>
                    <div className="h-6 w-16 bg-slate-200 rounded-full animate-pulse" />
                  </div>
                ))}
              </div>
            ) : paginatedLeads.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-xl font-bold text-slate-700">No leads found</h3>
                <p className="text-slate-400 text-sm mt-1">
                  {searchTerm || filterStatus !== 'all' ? 'Try adjusting your search or filters.' : 'Start by adding your first lead!'}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50/60 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                        <th className="px-4 py-3.5 text-left rounded-l-xl">Name</th>
                        <th className="px-4 py-3.5 text-left">Email</th>
                        <th className="px-4 py-3.5 text-left hidden md:table-cell">Course</th>
                        <th className="px-4 py-3.5 text-left hidden sm:table-cell">Source</th>
                        <th className="px-4 py-3.5 text-left hidden lg:table-cell">Budget</th>
                        <th className="px-4 py-3.5 text-left">Status</th>
                        <th className="px-4 py-3.5 text-center rounded-r-xl">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/60">
                      {paginatedLeads.map((lead, idx) => (
                        <motion.tr
                          key={lead._id || idx}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="hover:bg-indigo-50/30 transition-colors"
                        >
                          <td className="px-4 py-3.5 font-semibold text-slate-800">
                            <div className="flex items-center gap-2.5">
                              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                                {lead.fullName?.charAt(0) || '?'}
                              </div>
                              <span className="truncate max-w-[120px]">{lead.fullName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 text-sm truncate max-w-[130px]">{lead.email}</td>
                          <td className="px-4 py-3.5 text-slate-600 text-sm hidden md:table-cell truncate max-w-[100px]">{lead.courseInterested || '—'}</td>
                          <td className="px-4 py-3.5 text-slate-600 text-sm hidden sm:table-cell truncate max-w-[100px]">{lead.source || '—'}</td>
                          <td className="px-4 py-3.5 font-semibold text-indigo-700 hidden lg:table-cell">₹{lead.budget || 0}</td>
                          <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                          <td className="px-4 py-3.5 text-center">
                            <div className="flex justify-center gap-1.5">
                              <button onClick={() => openEditModal(lead)} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all hover:scale-110 shadow-sm" title="Edit">
                                <FaPen size={13} />
                              </button>
                              <button onClick={() => openDeleteConfirm(lead)} className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-all hover:scale-110 shadow-sm" title="Delete">
                                <FaTrashAlt size={13} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100/60">
                    <p className="text-sm text-slate-500">
                      Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredLeads.length)} of {filteredLeads.length}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <FaChevronLeft size={12} />
                      </button>
                      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        let page;
                        if (totalPages <= 7) page = i + 1;
                        else if (currentPage <= 4) page = i + 1;
                        else if (currentPage >= totalPages - 3) page = totalPages - 6 + i;
                        else page = currentPage - 3 + i;
                        if (page < 1 || page > totalPages) return null;
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-xl text-sm font-semibold transition ${currentPage === page ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'hover:bg-slate-100 text-slate-600'}`}
                          >
                            {page}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        <FaChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showEditModal && editingLead && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={closeEditModal}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25 }} className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-100/60" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="bg-gradient-to-br from-indigo-500 to-purple-500 p-2 rounded-xl text-white shadow-md">
                    <FaPen size={16} />
                  </span>
                  Edit Lead
                </h2>
                <button onClick={closeEditModal} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition">
                  <FaWindowClose size={22} />
                </button>
              </div>
              <form onSubmit={handleEditSubmit} className="space-y-3.5">
                {/* same fields as add form */}
                <div className="group">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Full Name *</label>
                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={15} />
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Email *</label>
                    <div className="relative">
                      <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                      <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" required />
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Phone</label>
                    <div className="relative">
                      <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                      <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Course</label>
                    <div className="relative">
                      <FaGraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                      <input type="text" name="courseInterested" value={formData.courseInterested} onChange={handleChange} className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" />
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Source</label>
                    <div className="relative">
                      <FaTag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                      <input type="text" name="source" value={formData.source} onChange={handleChange} className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Budget (₹)</label>
                    <div className="relative">
                      <FaMoneyBillWave className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition" size={14} />
                      <input type="number" name="budget" value={formData.budget} onChange={handleChange} className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm" min="0" step="1000" />
                    </div>
                  </div>
                  <div className="group">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Status</label>
                    <select name="status" value={formData.status} onChange={handleChange} className="w-full px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all text-sm">
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                </div>
                <div className="group">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Notes</label>
                  <textarea name="notes" value={formData.notes} onChange={handleChange} rows="2" className="w-full px-4 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 focus:bg-white transition-all resize-none text-sm" placeholder="Any additional notes..." />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200/60 transition-all disabled:opacity-70 flex items-center justify-center gap-2 text-sm hover:shadow-indigo-300">
                    {isSubmitting ? <><FaSpinner className="animate-spin" /> Updating...</> : <><FaCheckCircle /> Update Lead</>}
                  </button>
                  <button type="button" onClick={closeEditModal} className="py-3 px-5 bg-slate-100 text-slate-600 font-semibold rounded-xl hover:bg-slate-200 transition text-sm">Cancel</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {showDeleteConfirm && deletingLead && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={closeDeleteConfirm}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25 }} className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-100/60 text-center" onClick={(e) => e.stopPropagation()}>
              <div className="w-16 h-16 mx-auto bg-rose-50 rounded-2xl flex items-center justify-center mb-4">
                <FaTrashAlt className="text-rose-500 text-3xl" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Delete Lead</h3>
              <p className="text-slate-500 text-sm mt-1">
                Are you sure you want to delete <span className="font-semibold text-slate-700">{deletingLead.fullName}</span>?<br />
                This action cannot be undone.
              </p>
              <div className="flex gap-3 mt-6">
                <button onClick={handleDelete} disabled={isDeleting} className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-200/60 transition-all disabled:opacity-70 flex items-center justify-center gap-2 text-sm hover:shadow-rose-300">
                  {isDeleting ? <><FaSpinner className="animate-spin" /> Deleting...</> : <><FaTrash /> Yes, Delete</>}
                </button>
                <button onClick={closeDeleteConfirm} className="flex-1 py-3 bg-slate-100 text-slate-600 font-semibold rounded-xl hover:bg-slate-200 transition text-sm">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Lead;