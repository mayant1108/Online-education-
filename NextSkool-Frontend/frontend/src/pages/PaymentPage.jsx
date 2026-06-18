import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  RefreshCw, 
  Edit2, 
  Trash2, 
  Search, 
  Filter,
  ChevronDown,
  DollarSign,
  Calendar,
  User,
  Hash,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const PaymentPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    User_id: '',
    student_id: '',
    order_id: '',
    is_paid: true,
    amount: '',
    emi_discount: '',
    emi_type: 'monthly',
    emi_number: '',
    total_emis: '',
    payment_date: ''
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const API_BASE_URL = 'http://localhost:5000/api/payments';

  const getHeaders = () => {
    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    return headers;
  };

  // Fetch payments
  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'GET',
        headers: getHeaders(),
      });
      const result = await response.json();
      
      if (response.ok) {
        setPayments(Array.isArray(result) ? result : []);
      } else {
        throw new Error(result.message || 'Failed to fetch payments');
      }
    } catch (error) {
      setError(error.message);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  // Create payment
  const createPayment = async (paymentData) => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(paymentData),
      });
      const result = await response.json();
      
      if (response.ok) {
        await fetchPayments();
        resetForm();
        setShowForm(false);
        showToast('Payment created successfully!', 'success');
      } else {
        throw new Error(result.message || 'Failed to create payment');
      }
    } catch (error) {
      setError(error.message);
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Update payment
  const updatePayment = async (id, paymentData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(paymentData),
      });
      const result = await response.json();
      
      if (response.ok) {
        await fetchPayments();
        resetForm();
        setShowForm(false);
        showToast('Payment updated successfully!', 'success');
      } else {
        throw new Error(result.message || 'Failed to update payment');
      }
    } catch (error) {
      setError(error.message);
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Delete payment
  const deletePayment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment?')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const result = await response.json();
      
      if (response.ok) {
        await fetchPayments();
        showToast('Payment deleted successfully!', 'success');
      } else {
        throw new Error(result.message || 'Failed to delete payment');
      }
    } catch (error) {
      setError(error.message);
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Toast notification
  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 24px;
      background: ${type === 'success' ? '#10B981' : '#EF4444'};
      color: white;
      border-radius: 12px;
      font-weight: 500;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      z-index: 9999;
      animation: slideIn 0.3s ease;
      font-family: 'Inter', sans-serif;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const resetForm = () => {
    setFormData({
      User_id: '',
      student_id: '',
      order_id: '',
      is_paid: true,
      amount: '',
      emi_discount: '',
      emi_type: 'monthly',
      emi_number: '',
      total_emis: '',
      payment_date: ''
    });
    setIsEditing(false);
    setEditId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const requiredFields = ['User_id', 'student_id', 'order_id', 'amount', 'payment_date'];
    for (let field of requiredFields) {
      if (!formData[field]) {
        showToast(`Please fill ${field} field`, 'error');
        return;
      }
    }

    const paymentData = {
      ...formData,
      amount: parseFloat(formData.amount),
      emi_discount: formData.emi_discount ? parseFloat(formData.emi_discount) : 0,
      emi_number: formData.emi_number ? parseInt(formData.emi_number) : 0,
      total_emis: formData.total_emis ? parseInt(formData.total_emis) : 0
    };

    if (isEditing && editId) {
      updatePayment(editId, paymentData);
    } else {
      createPayment(paymentData);
    }
  };

  const handleEdit = (payment) => {
    setIsEditing(true);
    setEditId(payment._id || payment.id);
    setFormData({
      User_id: payment.User_id || '',
      student_id: payment.student_id || '',
      order_id: payment.order_id || '',
      is_paid: payment.is_paid || false,
      amount: payment.amount || '',
      emi_discount: payment.emi_discount || '',
      emi_type: payment.emi_type || 'monthly',
      emi_number: payment.emi_number || '',
      total_emis: payment.total_emis || '',
      payment_date: payment.payment_date || ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter payments
  const filteredPayments = Array.isArray(payments) ? payments.filter(payment => {
    const matchesSearch = 
      payment.order_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.User_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.student_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'paid' && payment.is_paid) ||
      (filterStatus === 'unpaid' && !payment.is_paid);
    
    return matchesSearch && matchesFilter;
  }) : [];

  const totalAmount = filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const paidCount = filteredPayments.filter(p => p.is_paid).length;
  const unpaidCount = filteredPayments.filter(p => !p.is_paid).length;

  useEffect(() => {
    fetchPayments();
  }, []);

  // Add keyframe animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes fadeInUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
      .animate-fadeInUp {
        animation: fadeInUp 0.5s ease;
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
      }}>
        {/* Header */}
        <div style={{
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '30px 40px',
          marginBottom: '30px',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px'
          }}>
            <div>
              <h1 style={{
                color: 'white',
                fontSize: '32px',
                fontWeight: '700',
                margin: '0 0 8px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <CreditCard size={32} />
                Payment Management
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '16px' }}>
                Manage all your payments in one place
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowForm(!showForm);
                if (!showForm) window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                background: 'white',
                color: '#667eea',
                border: 'none',
                padding: '14px 28px',
                borderRadius: '50px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.05)';
                e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
              }}
            >
              <Plus size={20} />
              {showForm ? 'Close Form' : 'New Payment'}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '16px',
            padding: '16px 24px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: 'white'
          }}>
            <AlertCircle size={24} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '40px',
            marginBottom: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'fadeInUp 0.5s ease'
          }}>
            <h2 style={{
              color: '#1a1a2e',
              fontSize: '24px',
              fontWeight: '700',
              margin: '0 0 8px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              {isEditing ? <Edit2 size={24} /> : <Plus size={24} />}
              {isEditing ? 'Update Payment' : 'Create New Payment'}
            </h2>
            <p style={{ color: '#666', margin: '0 0 30px 0' }}>
              {isEditing ? 'Edit payment details' : 'Fill in the details to create a new payment'}
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px'
              }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    <User size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    User ID *
                  </label>
                  <input
                    type="text"
                    name="User_id"
                    value={formData.User_id}
                    onChange={handleInputChange}
                    placeholder="Enter User ID"
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    <User size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    Student ID *
                  </label>
                  <input
                    type="text"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleInputChange}
                    placeholder="Enter Student ID"
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    <Hash size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    Order ID *
                  </label>
                  <input
                    type="text"
                    name="order_id"
                    value={formData.order_id}
                    onChange={handleInputChange}
                    placeholder="Enter Order ID"
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    <DollarSign size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    Amount *
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="Enter Amount"
                    required
                    step="0.01"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    EMI Discount
                  </label>
                  <input
                    type="number"
                    name="emi_discount"
                    value={formData.emi_discount}
                    onChange={handleInputChange}
                    placeholder="Enter EMI Discount"
                    step="0.01"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    EMI Type
                  </label>
                  <select
                    name="emi_type"
                    value={formData.emi_type}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: 'white',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-Weekly</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    EMI Number
                  </label>
                  <input
                    type="number"
                    name="emi_number"
                    value={formData.emi_number}
                    onChange={handleInputChange}
                    placeholder="Enter EMI Number"
                    min="0"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    Total EMIs
                  </label>
                  <input
                    type="number"
                    name="total_emis"
                    value={formData.total_emis}
                    onChange={handleInputChange}
                    placeholder="Enter Total EMIs"
                    min="0"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                    <Calendar size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    name="payment_date"
                    value={formData.payment_date}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      transition: 'all 0.3s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontWeight: '500',
                    color: '#333',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      name="is_paid"
                      checked={formData.is_paid}
                      onChange={handleInputChange}
                      style={{
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        accentColor: '#667eea'
                      }}
                    />
                    <CheckCircle size={18} color={formData.is_paid ? '#10B981' : '#9CA3AF'} />
                    Payment Status: {formData.is_paid ? 'Paid' : 'Unpaid'}
                  </label>
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '30px',
                paddingTop: '24px',
                borderTop: '2px solid #f3f4f6'
              }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '14px 40px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                  }}
                >
                  {loading ? 'Processing...' : (isEditing ? 'Update Payment' : 'Create Payment')}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    style={{
                      padding: '14px 30px',
                      background: '#e5e7eb',
                      color: '#333',
                      border: 'none',
                      borderRadius: '50px',
                      fontSize: '16px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#d1d5db';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = '#e5e7eb';
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '24px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1a1a2e' }}>
              {filteredPayments.length}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>Total Payments</div>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '24px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#10B981' }}>
              ₹{totalAmount.toFixed(2)}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>Total Amount</div>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '24px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#10B981' }}>
              {paidCount}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>Paid</div>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '24px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#EF4444' }}>
              {unpaidCount}
            </div>
            <div style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>Unpaid</div>
          </div>
        </div>

        {/* Search and Filter */}
        <div style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px',
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          alignItems: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={20} style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#9CA3AF'
            }} />
            <input
              type="text"
              placeholder="Search by Order ID, User ID, or Student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 46px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                fontSize: '14px',
                transition: 'all 0.3s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: '12px 20px',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '14px',
              background: 'white',
              cursor: 'pointer',
              transition: 'all 0.3s',
              minWidth: '150px'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e5e7eb';
              e.target.style.boxShadow = 'none';
            }}
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>

          <button
            onClick={fetchPayments}
            style={{
              padding: '12px 20px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#5a67d8';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#667eea';
              e.target.style.transform = 'scale(1)';
            }}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Payments Table */}
        <div style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '14px'
            }}>
              <thead>
                <tr style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white'
                }}>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>ID</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Order ID</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>User</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '600' }}>Date</th>
                  <th style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '60px 20px', color: '#6b7280' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
                        <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
                        Loading payments...
                      </div>
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '60px 20px' }}>
                      <div style={{ fontSize: '48px', marginBottom: '12px' }}>💳</div>
                      <div style={{ color: '#6b7280', fontSize: '18px', fontWeight: '500' }}>No payments found</div>
                      <div style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '4px' }}>
                        {searchTerm ? 'Try adjusting your search or filter' : 'Create your first payment'}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment, index) => (
                    <tr
                      key={payment._id || payment.id}
                      style={{
                        borderBottom: '1px solid #f3f4f6',
                        animation: 'fadeInUp 0.3s ease',
                        animationDelay: `${index * 0.05}s`,
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f9fafb';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'white';
                      }}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: '500' }}>
                        <span style={{
                          background: '#f3f4f6',
                          padding: '4px 12px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#6b7280'
                        }}>
                          {(payment._id || payment.id)?.slice(-6) || 'N/A'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: '500', color: '#1a1a2e' }}>
                        {payment.order_id || 'N/A'}
                      </td>
                      <td style={{ padding: '16px 20px', color: '#4b5563' }}>
                        <div style={{ fontSize: '12px', color: '#9CA3AF' }}>
                          User: {payment.User_id?.slice(-8) || 'N/A'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#9CA3AF' }}>
                          Student: {payment.student_id?.slice(-8) || 'N/A'}
                        </div>
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: '700', color: '#1a1a2e' }}>
                        ₹{payment.amount?.toFixed(2) || '0.00'}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 16px',
                          borderRadius: '50px',
                          fontSize: '12px',
                          fontWeight: '600',
                          background: payment.is_paid ? '#10B981' : '#EF4444',
                          color: 'white'
                        }}>
                          {payment.is_paid ? (
                            <CheckCircle size={14} />
                          ) : (
                            <XCircle size={14} />
                          )}
                          {payment.is_paid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', color: '#4b5563' }}>
                        {payment.payment_date ? new Date(payment.payment_date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : 'N/A'}
                      </td>
                      <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleEdit(payment)}
                            style={{
                              padding: '8px',
                              background: 'rgba(102, 126, 234, 0.1)',
                              color: '#667eea',
                              border: 'none',
                              borderRadius: '10px',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = 'rgba(102, 126, 234, 0.2)';
                              e.target.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(102, 126, 234, 0.1)';
                              e.target.style.transform = 'scale(1)';
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => deletePayment(payment._id || payment.id)}
                            style={{
                              padding: '8px',
                              background: 'rgba(239, 68, 68, 0.1)',
                              color: '#EF4444',
                              border: 'none',
                              borderRadius: '10px',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.target.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                              e.target.style.transform = 'scale(1)';
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;