import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import SparePartsDashboard from "./SparePartsDashboard.jsx";
import SparePartsFormModal from "./SparePartsFormModal.jsx";
import SparePartsTable from "./SparePartsTable.jsx";
import { Plus, Search } from "lucide-react";

function SparePartsApp() {
  // Debug: Log API base URL
  useEffect(() => {
    console.log("[DEBUG] API_BASE:", API_BASE);
  }, []);
  const [spares, setSpares] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    id: null,
    division: "",
    work_center: "",
    area: "",
    category: "",
    machine: "",
    equipment_number: "",
    tml_part_number: "",
    module: "",
    mlfb: "",
    installed_qty: 0,
    availability: 0,
    location: "",
    contingency_plan: "",
    spare_type: "",
    ordered_quantity: 0,
    indent_ref_number: "",
    indent_status: "",
    entry_date: "",
    consequences: "",
    unit_price: 0,
    usage_make: "",
    criticality: "",
  });

  // Prefer VITE_SPARES_API_URL, then window.__SPARES_API__, then fallback to localhost:5000 for spares API
  const API_BASE =
    import.meta.env.VITE_SPARES_API_URL ||
    (typeof window !== "undefined" && window.__SPARES_API__) ||
    "http://localhost:5000";
  const axiosInstance = axios.create({ baseURL: API_BASE });

  const fetchSpares = async () => {
    try {
      const res = await axiosInstance.get("/api/spares");
      const data = res?.data;
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data?.rows)
        ? data.rows
        : [];
      console.log("[DEBUG] /api/spares response:", data);
      setSpares(normalized);
    } catch (e) {
      console.error(
        `[spares] GET failed at ${API_BASE}/api/spares:`,
        e?.message || e
      );
      setSpares([]);
    }
  };

  useEffect(() => {
    fetchSpares().catch(() => setSpares([]));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedForm = { ...form };
    const numberFields = [
      "installed_qty",
      "availability",
      "ordered_quantity",
      "unit_price",
    ];
    numberFields.forEach((field) => {
      cleanedForm[field] =
        form[field] === "" ? null : parseInt(form[field], 10);
    });

    Object.keys(cleanedForm).forEach((key) => {
      if (cleanedForm[key] === "") {
        cleanedForm[key] = null;
      }
    });

    if (!form.id) delete cleanedForm.id;

    try {
      if (form.id) {
        await axiosInstance.put(`/api/spares/${form.id}`, cleanedForm);
      } else {
        await axiosInstance.post("/api/spares", cleanedForm);
      }
      resetForm();
      fetchSpares();
    } catch (error) {
      console.error("Submission error:", error);
      alert("Submission failed");
    }
  };

  const resetForm = () => {
    setForm({
      id: null,
      division: "",
      work_center: "",
      area: "",
      category: "",
      machine: "",
      equipment_number: "",
      tml_part_number: "",
      module: "",
      mlfb: "",
      installed_qty: 0,
      availability: 0,
      location: "",
      contingency_plan: "",
      spare_type: "",
      ordered_quantity: 0,
      indent_ref_number: "",
      indent_status: "",
      entry_date: "",
      consequences: "",
      unit_price: 0,
      usage_make: "",
      criticality: "",
    });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      await axiosInstance.delete(`/api/spares/${id}`);
      fetchSpares();
    }
  };

  const handleEdit = (spare) => {
    setForm(spare);
    setShowForm(true);
  };

  const query = (searchQuery || "").toLowerCase();
  const safeSpares = Array.isArray(spares) ? spares : [];
  const filteredSpares = safeSpares.filter((spare) =>
    query === ""
      ? true
      : Object.values(spare).some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query)
        )
  );

  const addSample = async () => {
    const sample = {
      division: "Division A",
      work_center: "WC-01",
      area: "Area 1",
      category: "Electrical",
      machine: "Pump A",
      equipment_number: "EQ-1001",
      tml_part_number: "TML-1234",
      module: "Module X",
      mlfb: "MLFB-77",
      installed_qty: 5,
      availability: 2,
      location: "Rack 1",
      contingency_plan: "Bring backup",
      spare_type: "Consumable",
      ordered_quantity: 1,
      indent_ref_number: "IND-0001",
      indent_status: "Ordered",
      entry_date: new Date().toISOString().slice(0, 10),
      consequences: "Potential downtime",
      unit_price: 5000,
      usage_make: "MakeX",
      criticality: 2,
    };
    await axiosInstance.post("/api/spares", sample);
    fetchSpares();
  };

  return (
    <div className="animate-fade-in px-4 overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Spare Parts Management
          </h1>
          <p className="text-white/70">Track, search and update spare parts</p>
          <p className="text-white/40 text-xs">API: {API_BASE}/api/spares</p>
        </div>
        <button
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          onClick={() => setShowForm(true)}
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Spare
        </button>
      </div>

      {spares.length === 0 && (
        <div className="glass-card rounded-2xl p-4 mb-6 text-white/80 flex items-center justify-between">
          <span>No spare parts found. Add some to get started.</span>
          <button
            onClick={addSample}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15"
          >
            Add sample
          </button>
        </div>
      )}

      {/* Dashboard cards */}
      <div className="glass-card rounded-2xl p-4 mb-6 overflow-hidden">
        <div className="flex items-center justify-between mb-2 text-white/70 text-sm">
          <span>
            Records:{" "}
            <span className="text-white font-semibold">
              {safeSpares.length}
            </span>
          </span>
          <span>
            Shown:{" "}
            <span className="text-white font-semibold">
              {filteredSpares.length}
            </span>
          </span>
        </div>
        <div className="mx-auto w-full max-w-6xl">
          <SparePartsDashboard spares={safeSpares} />
        </div>
      </div>

      {/* Search */}
      <div className="glass-card rounded-2xl p-4 mb-6 mx-auto w-full max-w-6xl">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search"
              type="text"
              placeholder="Search spare parts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-600/60"
            />
          </div>
          <button
            className="inline-flex items-center px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            onClick={() => setShowForm(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            New
          </button>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="mx-auto w-full max-w-6xl md:max-w-[90rem]">
        <SparePartsTable
          columns={Object.keys(form)}
          rows={filteredSpares}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Modal */}
      <SparePartsFormModal
        show={showForm}
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />
    </div>
  );
}

export default SparePartsApp;



// import './index.css'

// import React, { useState, useEffect } from 'react';
// import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { 
//   Search, 
//   Plus, 
//   Filter, 
//   Edit, 
//   Trash2, 
//   ClipboardList, 
//   X, 
//   BarChart3, 
//   PieChart, 
//   TrendingUp,
//   Package,
//   AlertTriangle,
//   CheckCircle2
// } from 'lucide-react';

// // Query Client Setup
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       queryFn: async ({ queryKey }) => {
//         const res = await fetch(queryKey.join('/'), {
//           credentials: 'include',
//         });
//         if (!res.ok) {
//           throw new Error(`${res.status}: ${res.statusText}`);
//         }
//         return await res.json();
//       },
//       refetchInterval: false,
//       refetchOnWindowFocus: false,
//       staleTime: Infinity,
//       retry: false,
//     },
//     mutations: {
//       retry: false,
//     },
//   },
// });

// async function apiRequest(method, url, data) {
//   const res = await fetch(url, {
//     method,
//     headers: data ? { 'Content-Type': 'application/json' } : {},
//     body: data ? JSON.stringify(data) : undefined,
//     credentials: 'include',
//   });

//   if (!res.ok) {
//     const text = await res.text() || res.statusText;
//     throw new Error(`${res.status}: ${text}`);
//   }
//   return res.json();
// }

// // Dashboard Component
// function SparePartsDashboard({ spares = [] }) {
//   const totalParts = spares.length;
//   const criticalParts = spares.filter(spare => (spare.criticality || 1) >= 2).length;
//   const lowStockParts = spares.filter(spare => (spare.availability || 0) <= 2).length;
//   const outOfStockParts = spares.filter(spare => (spare.availability || 0) === 0).length;

//   const availabilityData = {
//     inStock: spares.filter(spare => (spare.availability || 0) > 2).length,
//     lowStock: lowStockParts,
//     outOfStock: outOfStockParts
//   };

//   const criticalityData = {
//     nonCritical: spares.filter(spare => (spare.criticality || 1) === 1).length,
//     critical: spares.filter(spare => (spare.criticality || 1) === 2).length,
//     highlyCritical: spares.filter(spare => (spare.criticality || 1) === 3).length
//   };

//   return (
//     <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
//       {/* KPI Cards */}
//       <div className="glass-card rounded-xl p-6 text-center">
//         <div className="flex items-center justify-center mb-3">
//           <Package className="w-8 h-8 text-blue-accent" />
//         </div>
//         <div className="text-3xl font-bold text-white mb-1">{totalParts}</div>
//         <div className="text-white/60 text-sm">Total Parts</div>
//       </div>

//       <div className="glass-card rounded-xl p-6 text-center">
//         <div className="flex items-center justify-center mb-3">
//           <AlertTriangle className="w-8 h-8 text-red-400" />
//         </div>
//         <div className="text-3xl font-bold text-red-400 mb-1">{criticalParts}</div>
//         <div className="text-white/60 text-sm">Critical Parts</div>
//       </div>

//       <div className="glass-card rounded-xl p-6 text-center">
//         <div className="flex items-center justify-center mb-3">
//           <TrendingUp className="w-8 h-8 text-yellow-400" />
//         </div>
//         <div className="text-3xl font-bold text-yellow-400 mb-1">{lowStockParts}</div>
//         <div className="text-white/60 text-sm">Low Stock</div>
//       </div>

//       <div className="glass-card rounded-xl p-6 text-center">
//         <div className="flex items-center justify-center mb-3">
//           <CheckCircle2 className="w-8 h-8 text-green-400" />
//         </div>
//         <div className="text-3xl font-bold text-green-400 mb-1">
//           {Math.round((availabilityData.inStock / Math.max(totalParts, 1)) * 100)}%
//         </div>
//         <div className="text-white/60 text-sm">In Stock</div>
//       </div>
//     </div>
//   );
// }

// // Modal Component
// function SparePartsModal({ isOpen, onClose, onSubmit, editData, isLoading }) {
//   const [formData, setFormData] = useState({
//     division: '',
//     work_center: '',
//     area: '',
//     category: '',
//     machine: '',
//     equipment_number: '',
//     tml_part_number: '',
//     module: '',
//     mlfb: '',
//     installed_qty: 0,
//     availability: 0,
//     location: '',
//     contingency_plan: '',
//     spare_type: '',
//     ordered_quantity: 0,
//     indent_ref_number: '',
//     indent_status: '',
//     entry_date: '',
//     consequences: '',
//     unit_price: '0',
//     usage_make: '',
//     criticality: 1,
//   });

//   useEffect(() => {
//     if (editData) {
//       setFormData({
//         division: editData.division || '',
//         work_center: editData.work_center || '',
//         area: editData.area || '',
//         category: editData.category || '',
//         machine: editData.machine || '',
//         equipment_number: editData.equipment_number || '',
//         tml_part_number: editData.tml_part_number || '',
//         module: editData.module || '',
//         mlfb: editData.mlfb || '',
//         installed_qty: editData.installed_qty || 0,
//         availability: editData.availability || 0,
//         location: editData.location || '',
//         contingency_plan: editData.contingency_plan || '',
//         spare_type: editData.spare_type || '',
//         ordered_quantity: editData.ordered_quantity || 0,
//         indent_ref_number: editData.indent_ref_number || '',
//         indent_status: editData.indent_status || '',
//         entry_date: editData.entry_date ? editData.entry_date.split('T')[0] : '',
//         consequences: editData.consequences || '',
//         unit_price: editData.unit_price || '0',
//         usage_make: editData.usage_make || '',
//         criticality: editData.criticality || 1,
//       });
//     } else {
//       setFormData({
//         division: '',
//         work_center: '',
//         area: '',
//         category: '',
//         machine: '',
//         equipment_number: '',
//         tml_part_number: '',
//         module: '',
//         mlfb: '',
//         installed_qty: 0,
//         availability: 0,
//         location: '',
//         contingency_plan: '',
//         spare_type: '',
//         ordered_quantity: 0,
//         indent_ref_number: '',
//         indent_status: '',
//         entry_date: '',
//         consequences: '',
//         unit_price: '0',
//         usage_make: '',
//         criticality: 1,
//       });
//     }
//   }, [editData, isOpen]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     onSubmit(formData);
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: name === 'installed_qty' || name === 'availability' || name === 'ordered_quantity' || name === 'criticality'
//         ? parseInt(value) || 0
//         : value
//     }));
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50">
//       <div className="modal-backdrop fixed inset-0" onClick={onClose}></div>
//       <div className="fixed inset-0 flex items-center justify-center p-4">
//         <div className="glass-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scale-in">
//           {/* Modal Header */}
//           <div className="bg-blue-primary/80 backdrop-blur-sm px-6 py-4 border-b border-white/10">
//             <div className="flex items-center justify-between">
//               <h2 className="text-xl font-semibold text-white">
//                 {editData ? 'Edit Spare Part' : 'Add New Spare Part'}
//               </h2>
//               <button
//                 onClick={onClose}
//                 className="text-white/60 hover:text-white transition-colors"
//               >
//                 <X className="w-6 h-6" />
//               </button>
//             </div>
//           </div>

//           {/* Modal Body */}
//           <div className="px-6 py-6 overflow-y-auto max-h-[calc(90vh-140px)]">
//             <form onSubmit={handleSubmit}>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Division</label>
//                   <input
//                     type="text"
//                     name="division"
//                     value={formData.division}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter division"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Work Center</label>
//                   <input
//                     type="text"
//                     name="work_center"
//                     value={formData.work_center}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter work center"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Area</label>
//                   <input
//                     type="text"
//                     name="area"
//                     value={formData.area}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter area"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Category</label>
//                   <select
//                     name="category"
//                     value={formData.category}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white text-sm"
//                   >
//                     <option value="">Select category</option>
//                     <option value="Electrical">Electrical</option>
//                     <option value="Mechanical">Mechanical</option>
//                     <option value="Hydraulic">Hydraulic</option>
//                     <option value="Pneumatic">Pneumatic</option>
//                     <option value="Electronics">Electronics</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Machine</label>
//                   <input
//                     type="text"
//                     name="machine"
//                     value={formData.machine}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter machine name"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Equipment Number</label>
//                   <input
//                     type="text"
//                     name="equipment_number"
//                     value={formData.equipment_number}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter equipment number"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">TML Part Number</label>
//                   <input
//                     type="text"
//                     name="tml_part_number"
//                     value={formData.tml_part_number}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter TML part number"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Module</label>
//                   <input
//                     type="text"
//                     name="module"
//                     value={formData.module}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter module"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">MLFB</label>
//                   <input
//                     type="text"
//                     name="mlfb"
//                     value={formData.mlfb}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter MLFB"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Installed Quantity</label>
//                   <input
//                     type="number"
//                     name="installed_qty"
//                     value={formData.installed_qty}
//                     onChange={handleChange}
//                     min="0"
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Availability</label>
//                   <input
//                     type="number"
//                     name="availability"
//                     value={formData.availability}
//                     onChange={handleChange}
//                     min="0"
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Location</label>
//                   <input
//                     type="text"
//                     name="location"
//                     value={formData.location}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter storage location"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Spare Type</label>
//                   <select
//                     name="spare_type"
//                     value={formData.spare_type}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white text-sm"
//                   >
//                     <option value="">Select type</option>
//                     <option value="Critical">Critical</option>
//                     <option value="Non-Critical">Non-Critical</option>
//                     <option value="Consumable">Consumable</option>
//                     <option value="Rotable">Rotable</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Ordered Quantity</label>
//                   <input
//                     type="number"
//                     name="ordered_quantity"
//                     value={formData.ordered_quantity}
//                     onChange={handleChange}
//                     min="0"
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Indent Reference</label>
//                   <input
//                     type="text"
//                     name="indent_ref_number"
//                     value={formData.indent_ref_number}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter indent reference"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Indent Status</label>
//                   <select
//                     name="indent_status"
//                     value={formData.indent_status}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white text-sm"
//                   >
//                     <option value="">Select status</option>
//                     <option value="Pending">Pending</option>
//                     <option value="Ordered">Ordered</option>
//                     <option value="Delivered">Delivered</option>
//                     <option value="Cancelled">Cancelled</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Entry Date</label>
//                   <input
//                     type="date"
//                     name="entry_date"
//                     value={formData.entry_date}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Unit Price</label>
//                   <input
//                     type="number"
//                     name="unit_price"
//                     value={formData.unit_price}
//                     onChange={handleChange}
//                     step="0.01"
//                     min="0"
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Usage/Make</label>
//                   <input
//                     type="text"
//                     name="usage_make"
//                     value={formData.usage_make}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                     placeholder="Enter make/manufacturer"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-white/80 mb-2">Criticality</label>
//                   <select
//                     name="criticality"
//                     value={formData.criticality}
//                     onChange={handleChange}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white text-sm"
//                   >
//                     <option value={1}>Non-Critical</option>
//                     <option value={2}>Critical</option>
//                     <option value={3}>Highly Critical</option>
//                   </select>
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-white/80 mb-2">Contingency Plan</label>
//                   <textarea
//                     name="contingency_plan"
//                     value={formData.contingency_plan}
//                     onChange={handleChange}
//                     rows={3}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm resize-none"
//                     placeholder="Enter contingency plan"
//                   />
//                 </div>

//                 <div className="md:col-span-2">
//                   <label className="block text-sm font-medium text-white/80 mb-2">Consequences</label>
//                   <textarea
//                     name="consequences"
//                     value={formData.consequences}
//                     onChange={handleChange}
//                     rows={3}
//                     className="search-input w-full px-4 py-3 rounded-xl text-white placeholder-white/50 text-sm resize-none"
//                     placeholder="Enter consequences if not available"
//                   />
//                 </div>
//               </div>

//               <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-white/10">
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   className="px-6 py-3 text-white/80 hover:text-white transition-colors"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={isLoading}
//                   className="glass-button px-8 py-3 text-white font-semibold rounded-xl hover:scale-105 transition-transform duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {isLoading ? 'Saving...' : (editData ? 'Update' : 'Create')}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // Table Component
// function SparePartsTable({ spares, isLoading, onEdit, onDelete }) {
//   const getAvailabilityStatus = (availability, criticality) => {
//     if (availability === 0) {
//       return { label: 'Out of Stock', className: 'bg-red-100 text-red-800' };
//     } else if (availability <= 2 && criticality > 1) {
//       return { label: `Low Stock (${availability})`, className: 'bg-yellow-100 text-yellow-800' };
//     } else {
//       return { label: `In Stock (${availability})`, className: 'bg-green-100 text-green-800' };
//     }
//   };

//   const getCriticalityStatus = (criticality) => {
//     switch (criticality) {
//       case 3:
//         return { label: 'Highly Critical', className: 'bg-red-100 text-red-800' };
//       case 2:
//         return { label: 'Critical', className: 'bg-blue-100 text-blue-800' };
//       default:
//         return { label: 'Non-Critical', className: 'bg-yellow-100 text-yellow-800' };
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="glass-card rounded-2xl overflow-hidden">
//         <div className="bg-blue-primary/80 backdrop-blur-sm px-6 py-4 border-b border-white/10">
//           <h2 className="text-xl font-semibold text-white flex items-center gap-3">
//             <ClipboardList className="w-6 h-6" />
//             Spare Parts Inventory
//           </h2>
//         </div>
//         <div className="p-12 text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
//           <p className="text-white/70 mt-4">Loading spare parts...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="glass-card rounded-2xl overflow-hidden">
//       {/* Table Header */}
//       <div className="bg-blue-primary/80 backdrop-blur-sm px-6 py-4 border-b border-white/10">
//         <h2 className="text-xl font-semibold text-white flex items-center gap-3">
//           <ClipboardList className="w-6 h-6" />
//           Spare Parts Inventory
//         </h2>
//       </div>

//       {/* Responsive Table Container */}
//       <div className="overflow-x-auto">
//         <table className="w-full min-w-[1200px]">
//           <thead className="bg-blue-800/50 backdrop-blur-sm">
//             <tr>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Division</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Work Center</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Area</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Category</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Machine</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Equipment No.</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">TML Part No.</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Module</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Availability</th>
//               <th className="px-6 py-4 text-left text-sm font-semibold text-white tracking-wider">Criticality</th>
//               <th className="px-6 py-4 text-center text-sm font-semibold text-white tracking-wider">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-white/10">
//             {spares.map((spare) => {
//               const availabilityStatus = getAvailabilityStatus(spare.availability || 0, spare.criticality || 1);
//               const criticalityStatus = getCriticalityStatus(spare.criticality || 1);
              
//               return (
//                 <tr key={spare.id} className="table-row">
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.division || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.work_center || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.area || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.category || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.machine || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.equipment_number || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.tml_part_number || '—'}</td>
//                   <td className="px-6 py-4 text-sm text-white/90">{spare.module || '—'}</td>
//                   <td className="px-6 py-4 text-sm">
//                     <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${availabilityStatus.className}`}>
//                       {availabilityStatus.label}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 text-sm">
//                     <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${criticalityStatus.className}`}>
//                       {criticalityStatus.label}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 text-center">
//                     <div className="flex items-center justify-center gap-2">
//                       <button
//                         onClick={() => onEdit(spare)}
//                         className="text-blue-400 hover:text-blue-300 p-1 transition-colors"
//                       >
//                         <Edit className="w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={() => onDelete(spare.id)}
//                         className="text-red-400 hover:text-red-300 p-1 transition-colors"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>

//       {/* Table Footer */}
//       <div className="bg-blue-900/30 backdrop-blur-sm px-6 py-4 border-t border-white/10">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div className="text-sm text-white/70">
//             Showing <span className="font-medium text-white">{spares.length}</span> spare parts
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // Main App Component
// function SparePartsPage() {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingSparePart, setEditingSparePart] = useState(null);
//   const queryClient = useQueryClient();

//   const { data: spares = [], isLoading } = useQuery({
//     queryKey: ['/api/spares'],
//   });

//   const createMutation = useMutation({
//     mutationFn: (data) => apiRequest('POST', '/api/spares', data),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['/api/spares'] });
//       setIsModalOpen(false);
//       setEditingSparePart(null);
//       alert('Spare part created successfully');
//     },
//     onError: () => {
//       alert('Failed to create spare part');
//     },
//   });

//   const updateMutation = useMutation({
//     mutationFn: ({ id, data }) => apiRequest('PUT', `/api/spares/${id}`, data),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['/api/spares'] });
//       setIsModalOpen(false);
//       setEditingSparePart(null);
//       alert('Spare part updated successfully');
//     },
//     onError: () => {
//       alert('Failed to update spare part');
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: (id) => apiRequest('DELETE', `/api/spares/${id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['/api/spares'] });
//       alert('Spare part deleted successfully');
//     },
//     onError: () => {
//       alert('Failed to delete spare part');
//     },
//   });

//   const filteredSpares = spares.filter((spare) =>
//     Object.values(spare).some((value) =>
//       String(value || '').toLowerCase().includes(searchQuery.toLowerCase())
//     )
//   );

//   const handleEdit = (spare) => {
//     setEditingSparePart(spare);
//     setIsModalOpen(true);
//   };

//   const handleDelete = async (id) => {
//     if (window.confirm('Are you sure you want to delete this spare part?')) {
//       deleteMutation.mutate(id);
//     }
//   };

//   const handleSubmit = (data) => {
//     if (editingSparePart) {
//       updateMutation.mutate({ id: editingSparePart.id, data });
//     } else {
//       createMutation.mutate(data);
//     }
//   };

//   return (
//     <div className="min-h-screen overflow-x-hidden">
//       {/* Video Background */}
//       <div className="fixed inset-0 z-0">
//         <video autoPlay muted loop className="w-full h-full object-cover">
//           <source src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4" type="video/mp4" />
//         </video>
//         <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-blue-900/90"></div>
//       </div>

//       {/* Main Content */}
//       <div className="relative z-10 min-h-screen">
//         <div className="container mx-auto px-4 py-6 max-w-7xl">
//           {/* Header */}
//           <div className="animate-fade-in mb-8">
//             <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
//               <div className="flex items-center gap-4">
//                 <div className="glass-card rounded-xl p-3">
//                   <Filter className="w-8 h-8 text-blue-accent" />
//                 </div>
//                 <div>
//                   <h1 className="text-3xl lg:text-4xl font-bold text-white mb-1">
//                     Spare Parts Management
//                   </h1>
//                   <p className="text-white/70 text-lg">Track, search and update spare parts</p>
//                 </div>
//               </div>
//               <button
//                 onClick={() => setIsModalOpen(true)}
//                 className="glass-button text-white px-6 py-3 rounded-xl flex items-center gap-3 font-semibold hover:scale-105 transition-transform duration-200"
//               >
//                 <Plus className="w-5 h-5" />
//                 Add Spare Part
//               </button>
//             </div>
//           </div>

//           {/* Dashboard */}
//           <div className="animate-slide-up mb-8">
//             <div className="glass-card rounded-2xl p-6">
//               <div className="flex items-center justify-between mb-6">
//                 <div className="flex items-center gap-6">
//                   <div className="text-center">
//                     <div className="text-3xl font-bold text-white">{spares.length}</div>
//                     <div className="text-white/60 text-sm font-medium">Total Records</div>
//                   </div>
//                   <div className="w-px h-12 bg-white/20"></div>
//                   <div className="text-center">
//                     <div className="text-3xl font-bold text-blue-accent">{filteredSpares.length}</div>
//                     <div className="text-white/60 text-sm font-medium">Displayed</div>
//                   </div>
//                 </div>
//               </div>

//               <SparePartsDashboard spares={spares} />
//             </div>
//           </div>

//           {/* Search and Filters */}
//           <div className="animate-slide-up mb-8" style={{ animationDelay: '0.1s' }}>
//             <div className="glass-card rounded-2xl p-6">
//               <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
//                 <div className="relative flex-1 max-w-lg">
//                   <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/60" />
//                   <input
//                     type="text"
//                     placeholder="Search spare parts by any field..."
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                     className="search-input w-full pl-12 pr-4 py-3 rounded-xl text-white placeholder-white/50 text-sm"
//                   />
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <button
//                     onClick={() => setIsModalOpen(true)}
//                     className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2"
//                   >
//                     <Plus className="w-4 h-4" />
//                     Add New
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
//             <SparePartsTable
//               spares={filteredSpares}
//               isLoading={isLoading}
//               onEdit={handleEdit}
//               onDelete={handleDelete}
//             />
//           </div>

//           {/* Modal */}
//           <SparePartsModal
//             isOpen={isModalOpen}
//             onClose={() => {
//               setIsModalOpen(false);
//               setEditingSparePart(null);
//             }}
//             onSubmit={handleSubmit}
//             editData={editingSparePart}
//             isLoading={createMutation.isPending || updateMutation.isPending}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

// // Main App with Query Provider
// function App() {
//   return (
//     <QueryClientProvider client={queryClient}>
//       <div className="App">
//         <SparePartsPage />
//       </div>
//     </QueryClientProvider>
//   );
// }

// export default App;